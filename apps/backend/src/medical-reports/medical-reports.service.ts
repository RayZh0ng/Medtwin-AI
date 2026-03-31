import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { CreateMedicalReportDto, UpdateMedicalReportDto } from './dto/medical-report.dto';

const REPORT_PARSING_SCHEMA = {
  type: 'object',
  properties: {
    health_score: {
      type: 'number',
      description: '综合健康评分 0-100',
    },
    parsed_data: {
      type: 'object',
      description: '从报告中提取的指标数据',
      properties: {
        blood_glucose: { type: 'object', description: '血糖指标' },
        cholesterol: { type: 'object', description: '胆固醇指标' },
        uric_acid: { type: 'object', description: '尿酸指标' },
        liver_function: { type: 'object', description: '肝功能指标' },
        blood_routine: { type: 'object', description: '血常规指标' },
        urine_routine: { type: 'object', description: '尿常规指标' },
        other: { type: 'object', description: '其他指标' },
      },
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
    summary: { type: 'string', description: '报告总体解读' },
  },
  required: ['health_score', 'parsed_data', 'abnormal_indicators', 'risk_warnings'],
};

@Injectable()
export class MedicalReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService,
  ) {}

  async create(userId: number, dto: CreateMedicalReportDto) {
    let aiResult: Record<string, unknown> = {};
    let healthScore = dto.health_score;
    let abnormalIndicators = dto.abnormal_indicators ?? [];
    let riskWarnings = dto.risk_warnings ?? [];
    let parsedData = dto.parsed_data;

    if (dto.report_url && dto.file_type) {
      try {
        const result = await this.aiService.analyze<{
          health_score: number;
          parsed_data: Record<string, unknown>;
          abnormal_indicators: string[];
          risk_warnings: string[];
          summary: string;
        }>({
          system: this.prompts.reportParsingSystem,
          prompt: this.prompts.buildReportParsingPrompt({
            file_type: dto.file_type,
            report_name: dto.report_name,
            report_url: dto.report_url,
          }),
          schema: REPORT_PARSING_SCHEMA,
        });
        aiResult = result;
        healthScore = aiResult.health_score as number;
        abnormalIndicators = (aiResult.abnormal_indicators as string[]) ?? abnormalIndicators;
        riskWarnings = (aiResult.risk_warnings as string[]) ?? riskWarnings;
        parsedData = aiResult.parsed_data as typeof parsedData;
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
        parsed_data: parsedData as any,
        health_score: healthScore,
        abnormal_indicators: abnormalIndicators,
        risk_warnings: riskWarnings,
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
        parsed_data: dto.parsed_data as any,
        health_score: dto.health_score,
        abnormal_indicators: dto.abnormal_indicators,
        risk_warnings: dto.risk_warnings,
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
