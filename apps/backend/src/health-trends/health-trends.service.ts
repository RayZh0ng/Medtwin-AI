import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { GetHealthTrendDto, HealthTrendResponse } from './dto/health-trend.dto';

const TREND_PREDICTION_SCHEMA = {
  type: 'object',
  properties: {
    predictions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          date: { type: 'string', description: '预测日期' },
          predicted_weight: { type: ['number', 'null'], description: '预测体重 kg' },
          predicted_blood_sugar: { type: ['number', 'null'], description: '预测血糖 mmol/L' },
          predicted_blood_pressure: { type: ['number', 'null'], description: '预测收缩压 mmHg' },
          confidence: { type: 'number', description: '预测置信度 0-1' },
        },
        required: [
          'date',
          'predicted_weight',
          'predicted_blood_sugar',
          'predicted_blood_pressure',
          'confidence',
        ],
      },
    },
    summary: {
      type: 'string',
      description: '健康趋势总结',
    },
    suggestions: {
      type: 'array',
      items: { type: 'string' },
      description: '改善建议列表',
    },
  },
  required: ['predictions', 'summary', 'suggestions'],
  additionalProperties: false,
};

@Injectable()
export class HealthTrendsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService
  ) {}

  async getTrend(userId: number, dto: GetHealthTrendDto): Promise<HealthTrendResponse> {
    const endDate = dto.endDate ? new Date(dto.endDate) : new Date();
    const startDate = dto.startDate
      ? new Date(dto.startDate)
      : new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000);

    const records = await this.prisma.health_records.findMany({
      where: {
        user_id: BigInt(userId),
        record_date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { record_date: 'asc' },
    });

    if (records.length === 0) {
      throw new NotFoundException('暂无健康记录，无法生成趋势分析');
    }

    const historicalData = records.map((r) => ({
      date:
        r.record_date instanceof Date
          ? r.record_date.toISOString().split('T')[0]
          : String(r.record_date),
      blood_sugar: r.blood_sugar ?? undefined,
      heart_rate: r.heart_rate ?? undefined,
      weight: r.weight ?? undefined,
      sleep_hours: r.sleep_hours ?? undefined,
      exercise_minutes: r.exercise_minutes ?? undefined,
    }));

    const predictDays = dto.predictDays ?? 30;
    let aiResult: {
      predictions: Array<Record<string, unknown>>;
      summary: string;
      suggestions: string[];
    } | null = null;

    try {
      aiResult = await this.aiService.analyze({
        system: this.prompts.healthTrendSystem,
        prompt: this.prompts.buildTrendPredictionPrompt(historicalData, predictDays),
        schema: TREND_PREDICTION_SCHEMA,
      });
    } catch {
      aiResult = {
        predictions: this.generateSimplePredictions(historicalData, predictDays),
        summary: '基于历史数据的简单趋势推演（AI预测不可用时）',
        suggestions: ['建议保持良好的生活习惯', '定期监测健康指标'],
      };
    }

    return {
      data: historicalData,
      predictions: (aiResult?.predictions ?? []) as HealthTrendResponse['predictions'],
      summary: aiResult?.summary ?? '无法生成趋势总结',
      suggestions: aiResult?.suggestions ?? [],
    };
  }

  private generateSimplePredictions(
    historicalData: { date: string; weight?: number }[],
    days: number
  ) {
    if (historicalData.length < 2) return [];
    const last = historicalData[historicalData.length - 1];
    const predictions = [];
    for (let i = 1; i <= Math.min(days, 30); i++) {
      const predDate = new Date();
      predDate.setDate(predDate.getDate() + Math.round((i / days) * 30));
      predictions.push({
        date: predDate.toISOString().split('T')[0],
        predicted_weight: last.weight ? Number((last.weight - i * 0.01).toFixed(1)) : null,
        predicted_blood_sugar: null,
        predicted_blood_pressure: null,
        confidence: 0.5,
      });
    }
    return predictions;
  }
}
