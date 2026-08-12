import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { AIService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSimulationDto } from './dto/health-simulation.dto';

/** 单维度影响块：与 Schema 一致，六键必填（不适用可填「不适用」或短横说明） */
export interface PredictedEffectBlock {
  risk: string;
  direction: string;
  expected_change: string;
  hdl_c: string;
  ldl_c: string;
  triglycerides: string;
}

/** 与前端 simulation-display 中英维度名一致，禁止新增其它子维度 key */
export interface PredictedHealthEffectsFixed {
  body_weight: PredictedEffectBlock;
  blood_pressure: PredictedEffectBlock;
  blood_glucose: PredictedEffectBlock;
  lipids: PredictedEffectBlock;
  liver_health: PredictedEffectBlock;
  insulin_resistance: PredictedEffectBlock;
  body_fat_percentage: PredictedEffectBlock;
  cardiovascular_risk: PredictedEffectBlock;
  sleep_related_effects: PredictedEffectBlock;
  exercise_related_effects: PredictedEffectBlock;
}

/** AI / fallback 与健康模拟前端契约一致的结构化结果 */
export interface SimulationAiResult {
  input_summary: {
    sleep_hours?: number;
    daily_sugar_grams?: number;
    daily_calories_kcal?: number;
    daily_exercise_minutes?: number;
  };
  overall_assessment: {
    summary: string;
    confidence: string;
    risk_level: string;
  };
  recommendations: {
    medical_advice: string;
    priority_actions: string[];
  };
  predicted_health_effects: PredictedHealthEffectsFixed;
  estimated_short_term_outcomes: {
    time_frame: string;
    likely_changes: string[];
  };
  estimated_long_term_outcomes: {
    time_frame: string;
    likely_changes: string[];
  };
}

/** 子块内仅允许这些字段，禁止额外 key */
const EFFECT_BLOCK_SCHEMA = {
  type: 'object',
  properties: {
    risk: { type: 'string', description: '风险等级（简体中文）' },
    direction: { type: 'string', description: '变化方向（简体中文）' },
    expected_change: { type: 'string', description: '预期变化说明（简体中文）' },
    hdl_c: { type: 'string', description: 'HDL-C（血脂维度可填，简体中文）' },
    ldl_c: { type: 'string', description: 'LDL-C（血脂维度可填，简体中文）' },
    triglycerides: { type: 'string', description: '甘油三酯（血脂维度可填，简体中文）' },
  },
  required: ['risk', 'direction', 'expected_change', 'hdl_c', 'ldl_c', 'triglycerides'],
  additionalProperties: false,
} as const;

const PREDICTED_HEALTH_EFFECTS_KEYS = [
  'body_weight',
  'blood_pressure',
  'blood_glucose',
  'lipids',
  'liver_health',
  'insulin_resistance',
  'body_fat_percentage',
  'cardiovascular_risk',
  'sleep_related_effects',
  'exercise_related_effects',
] as const;

const PREDICTED_HEALTH_EFFECTS_PROPERTIES = Object.fromEntries(
  PREDICTED_HEALTH_EFFECTS_KEYS.map((k) => [k, EFFECT_BLOCK_SCHEMA])
) as Record<(typeof PREDICTED_HEALTH_EFFECTS_KEYS)[number], typeof EFFECT_BLOCK_SCHEMA>;

const SIMULATION_SCHEMA = {
  type: 'object',
  properties: {
    input_summary: {
      type: 'object',
      properties: {
        sleep_hours: { type: 'number', description: '每日睡眠小时数' },
        daily_sugar_grams: { type: 'number', description: '每日糖摄入克数' },
        daily_calories_kcal: { type: 'number', description: '每日热量千卡' },
        daily_exercise_minutes: { type: 'number', description: '每日运动分钟' },
      },
      required: [
        'sleep_hours',
        'daily_sugar_grams',
        'daily_calories_kcal',
        'daily_exercise_minutes',
      ],
      additionalProperties: false,
    },
    overall_assessment: {
      type: 'object',
      properties: {
        summary: { type: 'string', description: '综合评估综述（简体中文）' },
        confidence: { type: 'string', description: '置信度，如：低/中/高' },
        risk_level: { type: 'string', description: '风险等级，如：低/中/高/极高' },
      },
      required: ['summary', 'confidence', 'risk_level'],
      additionalProperties: false,
    },
    recommendations: {
      type: 'object',
      properties: {
        medical_advice: { type: 'string', description: '医学/健康科普建议（简体中文）' },
        priority_actions: {
          type: 'array',
          items: { type: 'string' },
          description: '优先行动清单（简体中文短句）',
        },
      },
      required: ['medical_advice', 'priority_actions'],
      additionalProperties: false,
    },
    predicted_health_effects: {
      type: 'object',
      properties: PREDICTED_HEALTH_EFFECTS_PROPERTIES,
      required: [...PREDICTED_HEALTH_EFFECTS_KEYS],
      additionalProperties: false,
      description:
        '10 个固定子维度；每子维度必须包含 risk、direction、expected_change、hdl_c、ldl_c、triglycerides 六键（非血脂维度后三项可填「不适用」），简体中文',
    },
    estimated_short_term_outcomes: {
      type: 'object',
      properties: {
        time_frame: { type: 'string', description: '短期时间范围（中文）' },
        likely_changes: { type: 'array', items: { type: 'string' }, description: '短期可能变化' },
      },
      required: ['time_frame', 'likely_changes'],
      additionalProperties: false,
    },
    estimated_long_term_outcomes: {
      type: 'object',
      properties: {
        time_frame: { type: 'string', description: '长期时间范围（中文）' },
        likely_changes: { type: 'array', items: { type: 'string' }, description: '长期可能变化' },
      },
      required: ['time_frame', 'likely_changes'],
      additionalProperties: false,
    },
  },
  required: [
    'input_summary',
    'overall_assessment',
    'recommendations',
    'predicted_health_effects',
    'estimated_short_term_outcomes',
    'estimated_long_term_outcomes',
  ],
  additionalProperties: false,
} as const;

@Injectable()
export class HealthSimulationsService {
  private readonly logger = new Logger(HealthSimulationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService
  ) {}

  async create(userId: number, dto: CreateSimulationDto) {
    let simulationResult: SimulationAiResult;

    try {
      const result = await this.aiService.analyze<SimulationAiResult>({
        system: this.prompts.healthSimulationSystem,
        prompt: this.prompts.buildSimulationPrompt(dto.input),
        schema: SIMULATION_SCHEMA,
      });
      simulationResult = result;
    } catch (err) {
      this.logger.warn(
        `健康模拟 AI 调用失败，使用算法降级结果: ${err instanceof Error ? err.message : err}`
      );
      simulationResult = this.calculateSimulationFallback(dto.input);
    }

    return this.prisma.health_simulations.create({
      data: {
        user_id: BigInt(userId),
        simulation_input: JSON.parse(JSON.stringify(dto.input)) as Prisma.InputJsonValue,
        simulation_result: JSON.parse(JSON.stringify(simulationResult)) as Prisma.InputJsonValue,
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
  }): SimulationAiResult {
    const caloriesScore = Math.min(1, Math.abs(input.daily_calories - 2000) / 8000);
    const sleepDebt = Math.max(0, 8 - input.sleep_hours);
    const sugarHigh = input.sugar_intake > 50 ? 1 : input.sugar_intake / 50;
    const exerciseBonus = Math.min(1, input.daily_exercise_minutes / 90);

    const rawRisk =
      caloriesScore * 0.35 + sleepDebt * 0.15 + sugarHigh * 0.25 + (1 - exerciseBonus) * 0.25;
    let risk_level: string;
    if (rawRisk < 0.35) risk_level = '低';
    else if (rawRisk < 0.55) risk_level = '中';
    else if (rawRisk < 0.75) risk_level = '高';
    else risk_level = '极高';

    const bpHint =
      input.daily_exercise_minutes >= 45
        ? '偏向有利：规律活动有助于血压控制（定性）。'
        : input.daily_exercise_minutes >= 30
          ? '中性偏有利：当前运动量一般。'
          : '不利倾向：运动量偏低时更易伴随体重与血压不利变化（定性）。';

    const weightHint =
      input.daily_calories > 2800
        ? '热量显著偏高时，体重/BMI 更易上升（定性推演）。'
        : input.daily_calories < 1400
          ? '热量偏低时需结合个体消耗评估，勿自行极端节食。'
          : '热量处于常见可评估区间，体重变化更受长期平衡影响。';

    return {
      input_summary: {
        sleep_hours: input.sleep_hours,
        daily_sugar_grams: input.sugar_intake,
        daily_calories_kcal: input.daily_calories,
        daily_exercise_minutes: input.daily_exercise_minutes,
      },
      overall_assessment: {
        summary:
          `此为算法降级结果（AI 不可用）。基于当前输入：每日运动 ${input.daily_exercise_minutes} 分钟、` +
          `睡眠约 ${input.sleep_hours} 小时、添加糖约 ${input.sugar_intake} 克/日、` +
          `热量约 ${input.daily_calories} 千卡/日的组合，给出定性风险评估为「${risk_level}」。` +
          `仅供参考，不能替代诊疗。`,
        confidence: '低',
        risk_level,
      },
      recommendations: {
        medical_advice:
          '本结果为离线规则估算，若您有慢性病、服药中或计划大幅改变饮食与运动，请咨询医生或营养师。',
        priority_actions: [
          sleepDebt > 1 ? '优先将睡眠逐步调整到更接近 7～9 小时/晚（个体化）' : '保持相对稳定作息',
          input.sugar_intake > 50
            ? '减少添加糖与含糖饮料，优先整全食物'
            : '关注整体饮食结构而非单一指标',
          input.daily_calories > 2800
            ? '评估总热量是否与消耗匹配，避免长期热量过剩'
            : '维持与身体需求匹配的热量摄入',
          input.daily_exercise_minutes < 30
            ? '在医生允许下逐步增加有氧与力量训练频率'
            : '保持当前运动习惯并循序渐进加量',
        ],
      },
      predicted_health_effects: {
        body_weight: {
          risk: risk_level === '极高' || risk_level === '高' ? '中高' : risk_level,
          direction:
            input.daily_calories > 2600
              ? '倾向于上升'
              : input.daily_calories < 1600
                ? '可能波动'
                : '相对稳定',
          expected_change: weightHint,
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        blood_pressure: {
          risk: rawRisk > 0.55 ? '中' : '低到中',
          direction: input.sleep_hours < 6 || input.daily_calories > 3000 ? '不利倾向' : '中性',
          expected_change: bpHint,
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        blood_glucose: {
          risk: input.sugar_intake > 60 || input.daily_calories > 3000 ? '中' : '低到中',
          direction: input.sugar_intake > 50 ? '不利倾向' : '中性',
          expected_change: '超高热量与高添加糖摄入可能加重餐后血糖波动与胰岛素抵抗风险（定性）。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        lipids: {
          risk: input.daily_calories > 3000 || input.sugar_intake > 60 ? '中' : '低到中',
          direction: input.daily_calories > 2800 ? '不利倾向' : '中性',
          expected_change:
            '高热量与精制糖摄入偏多时，甘油三酯等指标更易不利（定性）；本降级无法给出具体化验值。',
          hdl_c: '信息不足，仅作定性提示',
          ldl_c: '信息不足，仅作定性提示',
          triglycerides: input.daily_calories > 3000 ? '不利倾向（定性）' : '中性（定性）',
        },
        liver_health: {
          risk: input.daily_calories > 3000 ? '中' : '低到中',
          direction: '中性',
          expected_change:
            '长期热量过剩与体重增加时，非酒精性脂肪肝风险可能上升（定性）；本降级为规则估算。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        insulin_resistance: {
          risk: input.sugar_intake > 50 || input.daily_calories > 2800 ? '中' : '低到中',
          direction: input.sleep_hours < 6 ? '不利倾向' : '中性',
          expected_change: '睡眠不足叠加高热量与高糖摄入时，胰岛素敏感性可能更差（定性）。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        body_fat_percentage: {
          risk: risk_level === '极高' || risk_level === '高' ? '中高' : risk_level,
          direction: input.daily_calories > 2600 ? '倾向于上升' : '相对稳定',
          expected_change: '体脂变化与长期能量平衡及运动相关；本规则仅作定性提示。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        cardiovascular_risk: {
          risk: risk_level,
          direction: '中性',
          expected_change:
            '代谢与心血管慢性病风险受体重、血压、血糖、血脂与家族史等多因素影响；本降级结果仅基于少量生活方式字段做定性提示。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        sleep_related_effects: {
          risk: input.sleep_hours < 6 ? '中高' : '低到中',
          direction: input.sleep_hours < 6 ? '不利倾向' : '中性',
          expected_change:
            input.sleep_hours < 6
              ? '睡眠明显不足可能与食欲、压力激素与代谢指标不利相关（定性）。'
              : '睡眠尚可时，有利于恢复与激素节律稳定。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
        exercise_related_effects: {
          risk: input.daily_exercise_minutes < 20 ? '中' : '低',
          direction: '中性',
          expected_change:
            input.daily_exercise_minutes >= 30
              ? '当前运动量对心肺与代谢有一定益处；是否抵消饮食与睡眠不足需综合看待。'
              : '运动量偏低时，代谢获益有限，建议循序渐进增加活动量。',
          hdl_c: '不适用',
          ldl_c: '不适用',
          triglycerides: '不适用',
        },
      },
      estimated_short_term_outcomes: {
        time_frame: '约 1～4 周',
        likely_changes: [
          '主观精力与食欲可能随睡眠与热量波动而变化',
          '体重可能出现早期波动（水分与胃肠内容物影响为主）',
        ],
      },
      estimated_long_term_outcomes: {
        time_frame: '约 3～12 个月及以上',
        likely_changes: [
          '长期热量与体重趋势受持续能量平衡主导',
          '血压、血糖、血脂等慢性风险与生活方式持续累积相关',
        ],
      },
    };
  }
}
