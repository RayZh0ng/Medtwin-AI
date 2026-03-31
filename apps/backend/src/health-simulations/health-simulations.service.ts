import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { CreateSimulationDto } from './dto/health-simulation.dto';

const SIMULATION_SCHEMA = {
  type: 'object',
  properties: {
    bmi_change: { type: 'object', description: 'BMI变化预测' },
    blood_pressure_change: { type: 'string', description: '血压变化 (如 -5/-3)' },
    disease_risk_change: {
      type: 'object',
      properties: {
        diabetes: { type: 'number', description: '糖尿病风险变化百分比' },
        heart_disease: { type: 'number', description: '心血管疾病风险变化百分比' },
        hypertension: { type: 'number', description: '高血压风险变化百分比' },
        obesity: { type: 'number', description: '肥胖风险变化百分比' },
      },
    },
    summary: { type: 'string', description: '综合健康建议' },
    timeline: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          period: { type: 'string', description: '时间段' },
          expected_changes: { type: 'string', description: '预期变化' },
        },
      },
    },
  },
  required: ['bmi_change', 'blood_pressure_change', 'disease_risk_change', 'summary'],
};

@Injectable()
export class HealthSimulationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService,
  ) {}

  async create(userId: number, dto: CreateSimulationDto) {
    let simulationResult: Record<string, unknown>;

    try {
      const result = await this.aiService.analyze<{
        bmi_change: Record<string, unknown>;
        blood_pressure_change: string;
        disease_risk_change: Record<string, number>;
        summary: string;
        timeline?: Array<{ period: string; expected_changes: string }>;
      }>({
        system: this.prompts.healthSimulationSystem,
        prompt: this.prompts.buildSimulationPrompt(dto.input),
        schema: SIMULATION_SCHEMA,
      });
      simulationResult = result;
    } catch {
      simulationResult = this.calculateSimulationFallback(dto.input);
    }

    return this.prisma.health_simulations.create({
      data: {
        user_id: BigInt(userId),
        simulation_input: dto.input as any,
        simulation_result: simulationResult as any,
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.health_simulations.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const simulation = await this.prisma.health_simulations.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });
    if (!simulation) {
      throw new NotFoundException('模拟记录不存在');
    }
    return simulation;
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.health_simulations.delete({
      where: { id: BigInt(id) },
    });
  }

  private calculateSimulationFallback(input: {
    daily_exercise_minutes: number;
    sleep_hours: number;
    sugar_intake: number;
    daily_calories: number;
  }) {
    const bmiChange = Number(
      (
        (input.daily_exercise_minutes - 30) * 0.01 -
        (input.sleep_hours - 7) * 0.1
      ).toFixed(1)
    );

    let bloodPressureChange: string;
    if (input.daily_exercise_minutes > 45) {
      bloodPressureChange = '-5/-3';
    } else if (input.daily_exercise_minutes > 30) {
      bloodPressureChange = '-3/-2';
    } else {
      bloodPressureChange = '0/0';
    }

    const diabetesRisk = Math.round(
      -(input.daily_exercise_minutes / 60) * 10 - (input.sugar_intake / 100) * 5
    );
    const heartDiseaseRisk = Math.round(-(input.daily_exercise_minutes / 60) * 8);
    const hypertensionRisk = Math.round(-(input.sleep_hours - 7) * 5);

    return {
      bmi_change: { value: bmiChange, unit: 'kg/m²' },
      blood_pressure_change: bloodPressureChange,
      disease_risk_change: {
        diabetes: diabetesRisk,
        heart_disease: heartDiseaseRisk,
        hypertension: hypertensionRisk,
        obesity: Math.round(-(input.daily_calories / 1000) * 3),
      },
      summary: '基于算法的简化模拟结果（AI模拟不可用时）',
    };
  }
}
