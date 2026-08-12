import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { AIService } from '../ai/ai.service';
import { loadFileBuffer, mediaTypeForUploadedFileUrl } from '../common/storage-file.helpers';
import { PrismaService } from '../prisma/prisma.service';
import { SeaweedfsService } from '../upload/seaweedfs.service';
import { CreateSymptomAnalysisDto, UpdateSymptomAnalysisDto } from './dto/symptom-analysis.dto';
import type {
  PossibleConditionItemDto,
  SymptomAnalysisDetailResponseDto,
} from './dto/symptom-analysis-detail.dto';

type SymptomAnalysisRow = {
  id: bigint;
  symptom_text: string;
  image_url: string | null;
  duration: string | null;
  pain_level: number | null;
  ai_result: unknown;
  risk_level: string | null;
  suggestions: string | null;
  created_at: Date | null;
};

const SYMPTOM_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    possible_conditions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          name: { type: 'string', description: '可能疾病名称' },
          probability: { type: 'number', description: '概率 0-1' },
          description: { type: 'string', description: '疾病描述' },
        },
        required: ['name', 'probability', 'description'],
      },
    },
    risk_level: {
      type: 'string',
      enum: ['low', 'medium', 'high'],
      description: '风险等级：低/中/高',
    },
    suggestions: {
      type: 'array',
      items: { type: 'string' },
      description: '健康建议列表',
    },
    recommended_actions: {
      type: 'array',
      items: { type: 'string' },
      description: '推荐行动',
    },
  },
  required: ['possible_conditions', 'risk_level', 'suggestions', 'recommended_actions'],
  additionalProperties: false,
};

@Injectable()
export class SymptomAnalysisService {
  private readonly logger = new Logger(SymptomAnalysisService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService,
    private readonly seaweedfs: SeaweedfsService
  ) {}

  async create(userId: number, dto: CreateSymptomAnalysisDto) {
    let aiResult: Record<string, unknown> = {};
    let riskLevel = dto.risk_level ?? 'low';
    let suggestions = dto.suggestions ?? '';

    if (dto.symptom_text || dto.image_url) {
      let imageBuffer: Buffer | null = null;
      let photoBinaryAttached = false;
      let photoLoadFailed = false;
      if (dto.image_url) {
        imageBuffer = await loadFileBuffer(dto.image_url, (key) => this.seaweedfs.getFile(key));
        if (imageBuffer?.length) {
          photoBinaryAttached = true;
        } else {
          photoLoadFailed = true;
          this.logger.warn(`症状分析图片读取失败: ${dto.image_url}`);
        }
      }

      const prompt = this.prompts.buildSymptomPrompt(dto, {
        photoBinaryAttached,
        photoLoadFailed,
      });

      try {
        const result = await this.aiService.analyze<{
          possible_conditions: Array<{ name: string; probability: number; description?: string }>;
          risk_level: string;
          suggestions: string[];
          recommended_actions?: string[];
        }>({
          system: this.prompts.symptomAnalysisSystem,
          prompt,
          schema: SYMPTOM_ANALYSIS_SCHEMA,
          vision:
            photoBinaryAttached && imageBuffer && dto.image_url
              ? {
                  images: [
                    {
                      data: imageBuffer,
                      mediaType: mediaTypeForUploadedFileUrl(dto.image_url),
                    },
                  ],
                }
              : undefined,
        });
        aiResult = result;
        riskLevel = (aiResult.risk_level as string) ?? riskLevel;
        suggestions = Array.isArray(aiResult.suggestions)
          ? (aiResult.suggestions as string[]).join('\n')
          : ((aiResult.suggestions as string) ?? suggestions);
      } catch (err) {
        aiResult = { error: 'AI分析失败', detail: String(err) };
      }
    }

    return this.prisma.symptom_analysis.create({
      data: {
        user_id: BigInt(userId),
        symptom_text: dto.symptom_text,
        image_url: dto.image_url,
        duration: dto.duration,
        pain_level: dto.pain_level,
        ai_result: aiResult as any,
        risk_level: riskLevel,
        suggestions,
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.symptom_analysis.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const analysis = await this.prisma.symptom_analysis.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });
    if (!analysis) {
      throw new NotFoundException('症状分析不存在');
    }
    return analysis;
  }

  async findDetail(id: number, userId: number): Promise<SymptomAnalysisDetailResponseDto> {
    const row = await this.findOne(id, userId);
    return this.mapToDetailPayload(row);
  }

  private mapToDetailPayload(row: SymptomAnalysisRow): SymptomAnalysisDetailResponseDto {
    const ai =
      row.ai_result && typeof row.ai_result === 'object' && !Array.isArray(row.ai_result)
        ? (row.ai_result as Record<string, unknown>)
        : {};

    const rawList = ai.possible_conditions ?? ai.possible_diseases;
    const toText = (value: unknown): string => {
      if (typeof value === 'string') return value;
      if (typeof value === 'number' || typeof value === 'boolean') return String(value);
      return '';
    };
    const possible_conditions: PossibleConditionItemDto[] = [];
    if (Array.isArray(rawList)) {
      for (const item of rawList) {
        if (!item || typeof item !== 'object') continue;
        const o = item as Record<string, unknown>;
        const name = toText(o.name);
        if (!name) continue;
        const probability =
          typeof o.probability === 'number' ? o.probability : Number(o.probability) || 0;
        const description = toText(o.description) || undefined;
        possible_conditions.push({ name, probability, ...(description ? { description } : {}) });
      }
    }

    let suggestions_list: string[] = [];
    if (Array.isArray(ai.suggestions)) {
      suggestions_list = (ai.suggestions as unknown[]).map(toText).filter(Boolean);
    } else if (typeof ai.suggestions === 'string' && ai.suggestions.trim()) {
      suggestions_list = [ai.suggestions];
    }

    let recommended_actions: string[] = [];
    if (Array.isArray(ai.recommended_actions)) {
      recommended_actions = (ai.recommended_actions as unknown[]).map(toText).filter(Boolean);
    }

    return {
      id: Number(row.id),
      created_at: row.created_at,
      symptom: {
        text: row.symptom_text,
        duration: row.duration,
        pain_level: row.pain_level,
        image_url: row.image_url,
      },
      suggestions_text: row.suggestions,
      analysis: {
        risk_level: row.risk_level ?? (typeof ai.risk_level === 'string' ? ai.risk_level : null),
        possible_conditions,
        suggestions_list,
        recommended_actions,
        raw: ai,
      },
    };
  }

  async update(id: number, userId: number, dto: UpdateSymptomAnalysisDto) {
    await this.findOne(id, userId);
    return this.prisma.symptom_analysis.update({
      where: { id: BigInt(id) },
      data: {
        symptom_text: dto.symptom_text,
        image_url: dto.image_url,
        duration: dto.duration,
        pain_level: dto.pain_level,
        ai_result: dto.ai_result as any,
        risk_level: dto.risk_level,
        suggestions: dto.suggestions,
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.symptom_analysis.delete({
      where: { id: BigInt(id) },
    });
  }

  async findByRiskLevel(userId: number, riskLevel: string) {
    return this.prisma.symptom_analysis.findMany({
      where: { user_id: BigInt(userId), risk_level: riskLevel },
      orderBy: { created_at: 'desc' },
    });
  }
}
