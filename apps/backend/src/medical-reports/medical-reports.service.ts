import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { SeaweedfsService } from '../upload/seaweedfs.service';
import { CreateMedicalReportDto, UpdateMedicalReportDto } from './dto/medical-report.dto';
import {
  guessMediaTypeFromFilename,
  loadFileBuffer,
  mediaTypeForUploadedFileUrl,
} from '../common/storage-file.helpers';
import {
  extractTextFromPdfBuffer,
  loadReportPdfBuffer,
  truncateForPrompt,
} from './report-pdf.helpers';

const RASTER_IMAGE_EXT = /^(png|jpe?g|jpeg|webp|gif)$/i;

function isRasterImageReport(fileType: string, reportName?: string | null): boolean {
  const ft = fileType.toLowerCase().replace(/^\./, '');
  if (RASTER_IMAGE_EXT.test(ft)) return true;
  const name = (reportName ?? '').toLowerCase();
  const m = name.match(/\.([a-z0-9]+)$/i);
  return m ? RASTER_IMAGE_EXT.test(m[1]) : false;
}

/** Prefer文件名 / file_type，避免 URL 无扩展名时误用默认 image/jpeg */
function resolveReportImageMediaType(
  reportUrl: string,
  fileType: string,
  reportName?: string | null
): string {
  const name = reportName?.trim() ?? '';
  if (/\.(png|jpe?g|jpeg|webp|gif)$/i.test(name)) {
    return guessMediaTypeFromFilename(name);
  }
  const ft = fileType.toLowerCase().replace(/^\./, '');
  if (RASTER_IMAGE_EXT.test(ft)) {
    return guessMediaTypeFromFilename(`report.${ft === 'jpg' ? 'jpeg' : ft}`);
  }
  return mediaTypeForUploadedFileUrl(reportUrl);
}

/** 单类检验指标：网关要求 object 须 additionalProperties:false，且 required 覆盖全部 properties */
const REPORT_METRIC_CATEGORY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    content: {
      type: 'string',
      description: '该类指标的结构化摘要或键值说明（简体中文；无则填「未见异常」或「未提供」）',
    },
  },
  required: ['content'],
} as const;

const REPORT_PARSING_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    health_score: {
      type: 'number',
      description: '综合健康评分 0-100',
    },
    parsed_data: {
      type: 'object',
      additionalProperties: false,
      description: '从报告中提取的指标数据',
      properties: {
        blood_glucose: REPORT_METRIC_CATEGORY_SCHEMA,
        cholesterol: REPORT_METRIC_CATEGORY_SCHEMA,
        uric_acid: REPORT_METRIC_CATEGORY_SCHEMA,
        liver_function: REPORT_METRIC_CATEGORY_SCHEMA,
        blood_routine: REPORT_METRIC_CATEGORY_SCHEMA,
        urine_routine: REPORT_METRIC_CATEGORY_SCHEMA,
        other: REPORT_METRIC_CATEGORY_SCHEMA,
      },
      required: [
        'blood_glucose',
        'cholesterol',
        'uric_acid',
        'liver_function',
        'blood_routine',
        'urine_routine',
        'other',
      ],
    },
    abnormal_indicators: {
      type: 'array',
      items: { type: 'string' },
      description: '异常指标列表',
    },
    risk_warnings: {
      type: 'array',
      items: { type: 'string' },
      description: '风险警告列表',
    },
    summary: { type: 'string', description: '报告总体解读（简体中文，含关键结论）' },
    recommendations: {
      type: 'array',
      items: { type: 'string' },
      description: '基于体检报告的可执行建议（4-8 条）',
    },
  },
  required: [
    'health_score',
    'parsed_data',
    'abnormal_indicators',
    'risk_warnings',
    'summary',
    'recommendations',
  ],
};

@Injectable()
export class MedicalReportsService {
  private readonly logger = new Logger(MedicalReportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService,
    private readonly seaweedfs: SeaweedfsService
  ) {}

  async create(userId: number, dto: CreateMedicalReportDto) {
    let aiResult: Record<string, unknown> = {};
    let healthScore = dto.health_score;
    let abnormalIndicators = dto.abnormal_indicators ?? [];
    let riskWarnings = dto.risk_warnings ?? [];
    let summary = dto.summary ?? '';
    let recommendations = dto.recommendations ?? [];
    let parsedData = dto.parsed_data;

    if (dto.report_url && dto.file_type) {
      try {
        let extractedText: string | undefined;
        const fileTypeLower = dto.file_type.toLowerCase();
        const isPdf = fileTypeLower === 'pdf' || fileTypeLower.includes('pdf');
        if (isPdf) {
          const buffer = await loadReportPdfBuffer(dto.report_url, (key) =>
            this.seaweedfs.getFile(key)
          );
          if (buffer) {
            try {
              const raw = await extractTextFromPdfBuffer(buffer);
              extractedText = truncateForPrompt(raw);
              if (!extractedText) {
                this.logger.warn(`PDF 无文本层（可能为扫描件）: ${dto.report_url}`);
              }
            } catch (e) {
              this.logger.warn(`PDF 文本提取失败: ${dto.report_url} ${e}`);
            }
          } else {
            this.logger.warn(`未能下载报告 PDF: ${dto.report_url}`);
          }
        }

        let reportImageAttached = false;
        let reportImageLoadFailed = false;
        let reportImageBuffer: Buffer | null = null;
        const isRaster = isRasterImageReport(dto.file_type, dto.report_name);
        if (isRaster) {
          reportImageBuffer = await loadFileBuffer(dto.report_url, (key) =>
            this.seaweedfs.getFile(key)
          );
          if (reportImageBuffer?.length) {
            reportImageAttached = true;
          } else {
            reportImageLoadFailed = true;
            this.logger.warn(`未能下载报告图片: ${dto.report_url}`);
          }
        }

        const result = await this.aiService.analyze<{
          health_score: number;
          parsed_data: Record<string, unknown>;
          abnormal_indicators: string[];
          risk_warnings: string[];
          summary: string;
          recommendations: string[];
        }>({
          system: this.prompts.reportParsingSystem,
          prompt: this.prompts.buildReportParsingPrompt(
            {
              file_type: dto.file_type,
              report_name: dto.report_name,
              report_url: dto.report_url,
              extracted_text: extractedText,
            },
            {
              reportImageAttached,
              reportImageLoadFailed: isRaster ? reportImageLoadFailed : false,
            }
          ),
          schema: REPORT_PARSING_SCHEMA,
          vision:
            reportImageAttached && reportImageBuffer
              ? {
                  images: [
                    {
                      data: reportImageBuffer,
                      mediaType: resolveReportImageMediaType(
                        dto.report_url,
                        dto.file_type,
                        dto.report_name
                      ),
                    },
                  ],
                }
              : undefined,
        });
        aiResult = result;
        healthScore = aiResult.health_score as number;
        abnormalIndicators = (aiResult.abnormal_indicators as string[]) ?? abnormalIndicators;
        riskWarnings = (aiResult.risk_warnings as string[]) ?? riskWarnings;
        summary = (aiResult.summary as string) ?? summary;
        recommendations = (aiResult.recommendations as string[]) ?? recommendations;
        const metrics = (aiResult.parsed_data ?? {}) as Record<string, unknown>;
        parsedData = {
          ...metrics,
          summary,
          recommendations,
        } as typeof parsedData;
      } catch (err) {
        aiResult = { error: 'AI解析失败', detail: String(err) };
      }
    }

    return this.prisma.medical_reports.create({
      data: {
        user_id: BigInt(userId),
        report_name: dto.report_name,
        report_url: dto.report_url,
        file_type: dto.file_type,
        parsed_data: parsedData as Prisma.InputJsonValue,
        health_score: healthScore,
        abnormal_indicators: abnormalIndicators,
        risk_warnings: riskWarnings,
        summary,
        recommendations,
        status: dto.status || 'completed',
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.medical_reports.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const report = await this.prisma.medical_reports.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });
    if (!report) {
      throw new NotFoundException('体检报告不存在');
    }
    return report;
  }

  async update(id: number, userId: number, dto: UpdateMedicalReportDto) {
    await this.findOne(id, userId);
    return this.prisma.medical_reports.update({
      where: { id: BigInt(id) },
      data: {
        report_name: dto.report_name,
        report_url: dto.report_url,
        parsed_data: dto.parsed_data as Prisma.InputJsonValue,
        health_score: dto.health_score,
        abnormal_indicators: dto.abnormal_indicators,
        risk_warnings: dto.risk_warnings,
        summary: dto.summary,
        recommendations: dto.recommendations,
        status: dto.status,
        updated_at: new Date(),
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.medical_reports.delete({
      where: { id: BigInt(id) },
    });
  }

  async getLatestReportWithWarnings(userId: number) {
    const reports = await this.prisma.medical_reports.findMany({
      where: {
        user_id: BigInt(userId),
        risk_warnings: { isEmpty: false },
      },
      orderBy: { created_at: 'desc' },
      take: 1,
    });
    return reports[0] || null;
  }
}
