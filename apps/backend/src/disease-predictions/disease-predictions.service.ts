import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { CreatePredictionDto, UpdatePredictionDto } from './dto/disease-prediction.dto';

const DISEASE_PREDICTION_SCHEMA = {
  type: 'object',
  properties: {
    diabetes_risk: {
      type: 'object',
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
    },
    heart_disease_risk: {
      type: 'object',
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
    },
    hypertension_risk: {
      type: 'object',
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
    },
    obesity_risk: {
      type: 'object',
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
    },
    summary: { type: 'string', description: '综合健康建议' },
  },
  required: ['diabetes_risk', 'heart_disease_risk', 'hypertension_risk', 'obesity_risk'],
};

@Injectable()
export class DiseasePredictionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService,
  ) {}

  async create(userId: number, dto: CreatePredictionDto) {
    let aiResult: Record<string, unknown> = {};
    let diabetesRisk = dto.diabetes_risk;
    let heartDiseaseRisk = dto.heart_disease_risk;
    let hypertensionRisk = dto.hypertension_risk;
    let obesityRisk = dto.obesity_risk;

    if (dto.input_data) {
      try {
        const result = await this.aiService.analyze<{
          diabetes_risk: { probability: number; level: string; factors: string[] };
          heart_disease_risk: { probability: number; level: string; factors: string[] };
          hypertension_risk: { probability: number; level: string; factors: string[] };
          obesity_risk: { probability: number; level: string; factors: string[] };
          summary: string;
        }>({
          system: this.prompts.diseasePredictionSystem,
          prompt: this.prompts.buildDiseasePredictionPrompt(dto.input_data),
          schema: DISEASE_PREDICTION_SCHEMA,
        });
        aiResult = result as Record<string, unknown>;
        diabetesRisk = aiResult.diabetes_risk
          ? (aiResult.diabetes_risk as { probability: number }).probability
          : diabetesRisk;
        heartDiseaseRisk = aiResult.heart_disease_risk
          ? (aiResult.heart_disease_risk as { probability: number }).probability
          : heartDiseaseRisk;
        hypertensionRisk = aiResult.hypertension_risk
          ? (aiResult.hypertension_risk as { probability: number }).probability
          : hypertensionRisk;
        obesityRisk = aiResult.obesity_risk
          ? (aiResult.obesity_risk as { probability: number }).probability
          : obesityRisk;
      } catch (err) {
        aiResult = { error: 'AI预测失败', detail: String(err) };
      }
    }

    return this.prisma.disease_predictions.create({
      data: {
        user_id: BigInt(userId),
        diabetes_risk: diabetesRisk,
        heart_disease_risk: heartDiseaseRisk,
        hypertension_risk: hypertensionRisk,
        obesity_risk: obesityRisk,
        input_data: dto.input_data as any,
        prediction_date: dto.prediction_date || new Date(),
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.disease_predictions.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: { prediction_date: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const prediction = await this.prisma.disease_predictions.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });
    if (!prediction) {
      throw new NotFoundException('疾病预测不存在');
    }
    return prediction;
  }

  async findLatest(userId: number) {
    const prediction = await this.prisma.disease_predictions.findFirst({
      where: { user_id: BigInt(userId) },
      orderBy: { prediction_date: 'desc' },
    });
    if (!prediction) {
      throw new NotFoundException('暂无疾病预测记录');
    }
    return prediction;
  }

  async update(id: number, userId: number, dto: UpdatePredictionDto) {
    await this.findOne(id, userId);
    return this.prisma.disease_predictions.update({
      where: { id: BigInt(id) },
      data: {
        diabetes_risk: dto.diabetes_risk,
        heart_disease_risk: dto.heart_disease_risk,
        hypertension_risk: dto.hypertension_risk,
        obesity_risk: dto.obesity_risk,
        input_data: dto.input_data as any,
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.disease_predictions.delete({
      where: { id: BigInt(id) },
    });
  }
}
