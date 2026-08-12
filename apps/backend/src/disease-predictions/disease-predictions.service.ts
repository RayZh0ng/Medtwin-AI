import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { CreatePredictionDto, UpdatePredictionDto } from './dto/disease-prediction.dto';

const HEALTH_RECORDS_LIMIT = 20;
const MEDICAL_REPORTS_LIMIT = 5;
const SYMPTOM_ANALYSIS_LIMIT = 10;
const PREVIOUS_PREDICTIONS_LIMIT = 3;
const PARSED_DATA_MAX_CHARS = 6000;

/** 列表与 latest 共用：先按预测日期，同日再按创建时间、主键，避免并列时误取最早插入行 */
const diseasePredictionOrderByNewestFirst = [
  { prediction_date: { sort: 'desc' as const, nulls: 'last' as const } },
  { created_at: 'desc' as const },
  { id: 'desc' as const },
] as const;

const DISEASE_PREDICTION_SCHEMA = {
  type: 'object',
  properties: {
    diabetes_risk: {
      type: 'object',
      additionalProperties: false,
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
      required: ['probability', 'level', 'factors'],
    },
    heart_disease_risk: {
      type: 'object',
      additionalProperties: false,
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
      required: ['probability', 'level', 'factors'],
    },
    hypertension_risk: {
      type: 'object',
      additionalProperties: false,
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
      required: ['probability', 'level', 'factors'],
    },
    obesity_risk: {
      type: 'object',
      additionalProperties: false,
      properties: {
        probability: { type: 'number', description: '风险概率 0-1' },
        level: { type: 'string', enum: ['low', 'medium', 'high'], description: '风险等级' },
        factors: { type: 'array', items: { type: 'string' }, description: '主要风险因素' },
      },
      required: ['probability', 'level', 'factors'],
    },
    summary: { type: 'string', description: '综合健康建议' },
  },
  required: ['diabetes_risk', 'heart_disease_risk', 'hypertension_risk', 'obesity_risk', 'summary'],
  additionalProperties: false,
};

function truncateParsedData(parsed: unknown): unknown {
  if (parsed === null || parsed === undefined) return parsed;
  const raw = typeof parsed === 'string' ? parsed : JSON.stringify(parsed);
  if (raw.length <= PARSED_DATA_MAX_CHARS) return parsed;
  return `${raw.slice(0, PARSED_DATA_MAX_CHARS)}…[已截断]`;
}

/** AI 返回 probability 为 0–1，库存储为 0–100 便于前端展示 */
function probabilityToStoredPercent(probability: number | undefined): number | undefined {
  if (probability === undefined || Number.isNaN(probability)) return undefined;
  if (probability <= 1) return Math.round(probability * 1000) / 10;
  return probability;
}

const RISK_DETAIL_KEYS = [
  'diabetes_risk',
  'heart_disease_risk',
  'hypertension_risk',
  'obesity_risk',
] as const;

/** 仅保留 schema 内字段，限制 factors 条数，避免冗余过大 */
function normalizeAiPredictionDetail(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of RISK_DETAIL_KEYS) {
    const v = raw[key];
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const o = v as Record<string, unknown>;
    const block: Record<string, unknown> = {};
    if (typeof o.probability === 'number' && !Number.isNaN(o.probability)) {
      block.probability = o.probability;
    }
    if (typeof o.level === 'string') block.level = o.level;
    if (Array.isArray(o.factors)) {
      block.factors = o.factors.filter((f): f is string => typeof f === 'string').slice(0, 24);
    }
    if (Object.keys(block).length > 0) out[key] = block;
  }
  if (typeof raw.summary === 'string' && raw.summary.trim()) {
    out.summary = raw.summary.trim();
  }
  return out;
}

@Injectable()
export class DiseasePredictionsService {
  private readonly logger = new Logger(DiseasePredictionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService
  ) {}

  private async buildAggregatedInputData(userId: number): Promise<Record<string, unknown>> {
    const uid = BigInt(userId);

    const user = await this.prisma.users.findUnique({
      where: { id: uid },
      select: {
        age: true,
        gender: true,
        height: true,
        weight: true,
        family_history: true,
        pregnancy: true,
        medications: true,
        allergies: true,
        health_status: true,
        blood_type: true,
      },
    });

    const [healthRecords, medicalReports, symptomHistory, previousPredictions] = await Promise.all([
      this.prisma.health_records.findMany({
        where: { user_id: uid },
        orderBy: { record_date: 'desc' },
        take: HEALTH_RECORDS_LIMIT,
        select: {
          record_date: true,
          blood_pressure: true,
          blood_sugar: true,
          heart_rate: true,
          weight: true,
          sleep_hours: true,
          exercise_minutes: true,
        },
      }),
      this.prisma.medical_reports.findMany({
        where: { user_id: uid },
        orderBy: { created_at: 'desc' },
        take: MEDICAL_REPORTS_LIMIT,
        select: {
          report_name: true,
          created_at: true,
          health_score: true,
          abnormal_indicators: true,
          risk_warnings: true,
          parsed_data: true,
        },
      }),
      this.prisma.symptom_analysis.findMany({
        where: { user_id: uid },
        orderBy: { created_at: 'desc' },
        take: SYMPTOM_ANALYSIS_LIMIT,
        select: {
          symptom_text: true,
          duration: true,
          pain_level: true,
          risk_level: true,
          suggestions: true,
          created_at: true,
        },
      }),
      this.prisma.disease_predictions.findMany({
        where: { user_id: uid },
        orderBy: [...diseasePredictionOrderByNewestFirst],
        take: PREVIOUS_PREDICTIONS_LIMIT,
        select: {
          prediction_date: true,
          diabetes_risk: true,
          heart_disease_risk: true,
          hypertension_risk: true,
          obesity_risk: true,
        },
      }),
    ]);

    return {
      user_profile: user
        ? {
            age: user.age,
            gender: user.gender,
            height_cm: user.height,
            weight_kg: user.weight,
            family_history: user.family_history,
            pregnancy: user.pregnancy,
            medications: user.medications,
            allergies: user.allergies,
            health_status: user.health_status,
            blood_type: user.blood_type,
          }
        : {},
      recent_health_records: healthRecords.map((r) => ({
        record_date: r.record_date.toISOString().slice(0, 10),
        blood_pressure: r.blood_pressure,
        blood_sugar: r.blood_sugar,
        heart_rate: r.heart_rate,
        weight: r.weight,
        sleep_hours: r.sleep_hours,
        exercise_minutes: r.exercise_minutes,
      })),
      recent_medical_reports: medicalReports.map((r) => ({
        report_name: r.report_name,
        created_at: r.created_at?.toISOString(),
        health_score: r.health_score,
        abnormal_indicators: r.abnormal_indicators,
        risk_warnings: r.risk_warnings,
        parsed_data: truncateParsedData(r.parsed_data),
      })),
      symptom_analysis_history: symptomHistory.map((s) => ({
        symptom_text: s.symptom_text,
        duration: s.duration,
        pain_level: s.pain_level,
        risk_level: s.risk_level,
        suggestions: s.suggestions,
        created_at: s.created_at?.toISOString(),
      })),
      previous_disease_predictions: previousPredictions.map((p) => ({
        prediction_date: p.prediction_date?.toISOString().slice(0, 10),
        diabetes_risk: p.diabetes_risk,
        heart_disease_risk: p.heart_disease_risk,
        hypertension_risk: p.hypertension_risk,
        obesity_risk: p.obesity_risk,
      })),
    };
  }

  async create(userId: number, dto: CreatePredictionDto) {
    let diabetesRisk = dto.diabetes_risk;
    let heartDiseaseRisk = dto.heart_disease_risk;
    let hypertensionRisk = dto.hypertension_risk;
    let obesityRisk = dto.obesity_risk;

    const aggregated = await this.buildAggregatedInputData(userId);
    const clientOverride =
      dto.input_data && typeof dto.input_data === 'object' && !Array.isArray(dto.input_data)
        ? dto.input_data
        : {};
    const inputForAi: Record<string, unknown> = { ...aggregated, ...clientOverride };

    let predictionDetail: Record<string, unknown> | null = null;
    try {
      const result = await this.aiService.analyze<{
        diabetes_risk: { probability: number; level: string; factors: string[] };
        heart_disease_risk: { probability: number; level: string; factors: string[] };
        hypertension_risk: { probability: number; level: string; factors: string[] };
        obesity_risk: { probability: number; level: string; factors: string[] };
        summary: string;
      }>({
        system: this.prompts.diseasePredictionSystem,
        prompt: this.prompts.buildDiseasePredictionPrompt(inputForAi),
        schema: DISEASE_PREDICTION_SCHEMA,
      });
      const aiResult = result as Record<string, unknown>;
      predictionDetail = normalizeAiPredictionDetail(aiResult);
      if (Object.keys(predictionDetail).length === 0) predictionDetail = null;
      diabetesRisk =
        probabilityToStoredPercent(
          (aiResult.diabetes_risk as { probability?: number })?.probability
        ) ?? diabetesRisk;
      heartDiseaseRisk =
        probabilityToStoredPercent(
          (aiResult.heart_disease_risk as { probability?: number })?.probability
        ) ?? heartDiseaseRisk;
      hypertensionRisk =
        probabilityToStoredPercent(
          (aiResult.hypertension_risk as { probability?: number })?.probability
        ) ?? hypertensionRisk;
      obesityRisk =
        probabilityToStoredPercent(
          (aiResult.obesity_risk as { probability?: number })?.probability
        ) ?? obesityRisk;
    } catch (err) {
      this.logger.warn(`AI 疾病预测失败: ${err instanceof Error ? err.message : String(err)}`);
    }

    return this.prisma.disease_predictions.create({
      data: {
        user_id: BigInt(userId),
        diabetes_risk: diabetesRisk,
        heart_disease_risk: heartDiseaseRisk,
        hypertension_risk: hypertensionRisk,
        obesity_risk: obesityRisk,
        input_data: JSON.parse(JSON.stringify(inputForAi)) as Prisma.InputJsonValue,
        prediction_detail:
          predictionDetail === null
            ? null
            : (JSON.parse(JSON.stringify(predictionDetail)) as Prisma.InputJsonValue),
        prediction_date: dto.prediction_date ? new Date(dto.prediction_date) : new Date(),
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.disease_predictions.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: [...diseasePredictionOrderByNewestFirst],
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
      orderBy: [...diseasePredictionOrderByNewestFirst],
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
        input_data: dto.input_data !== undefined ? (dto.input_data as object) : undefined,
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
