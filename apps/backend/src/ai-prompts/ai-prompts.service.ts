import { Injectable } from '@nestjs/common';

@Injectable()
export class AiPromptsService {
  readonly healthAssistantSystem = `你是一位专业的 AI 健康助手。请根据用户的问题，提供科学、准确、易懂的健康建议。
注意：
- 只提供健康信息和建议，不能进行医疗诊断
- 如涉及严重症状，建议用户及时就医
- 回答应清晰、有条理，使用通俗易懂的语言`;

  readonly symptomAnalysisSystem = `你是一位专业的AI医学辅助筛查助手。请根据用户提供的症状信息进行辅助分析。
注意：你不能进行医疗诊断，只能提供可能的原因和健康建议。如果症状严重，请建议及时就医。`;

  readonly diseasePredictionSystem = `你是一位专业的疾病风险评估AI助手。请根据用户提供的健康数据，评估其未来患各类疾病的风险概率。
请基于医学知识给出客观评估，同时考虑BMI、血压、血糖、运动习惯、饮食习惯、家族病史等因素。`;

  readonly healthSimulationSystem = `你是一位专业的健康干预模拟AI助手。请根据用户提出的生活方式改变方案，预测其对未来健康指标的影响。
请基于医学知识和统计数据，给出客观的预测结果。`;

  readonly reportParsingSystem = `你是一位专业的体检报告解读AI助手。请从用户上传的体检报告内容中提取关键健康指标，识别异常项，并给出健康评分和风险提示。
请注意：本系统不能替代医生诊断，仅提供参考性健康建议。`;

  readonly healthTrendSystem = `你是一位专业的健康趋势预测AI助手。请根据用户的历史健康数据，预测未来健康指标的变化趋势。
请基于医学知识和统计学方法，给出合理的预测结果。如果历史数据不足，请注明预测的局限性。`;

  buildSymptomPrompt(data: {
    symptom_text?: string;
    duration?: string;
    pain_level?: number;
    image_url?: string;
  }): string {
    let prompt = '请分析以下症状：\n';
    if (data.symptom_text) prompt += `症状描述：${data.symptom_text}\n`;
    if (data.duration) prompt += `持续时间：${data.duration}\n`;
    if (data.pain_level !== undefined) prompt += `疼痛程度（1-10）：${data.pain_level}\n`;
    if (data.image_url) prompt += `图片URL：${data.image_url}\n`;
    return prompt;
  }

  buildDiseasePredictionPrompt(inputData: Record<string, unknown>): string {
    return `请评估以下健康数据的疾病风险：\n${JSON.stringify(inputData, null, 2)}`;
  }

  buildSimulationPrompt(data: {
    daily_exercise_minutes: number;
    sleep_hours: number;
    sugar_intake: number;
    daily_calories: number;
  }): string {
    return `请模拟以下生活方式干预对健康的影响：
每日运动时间：${data.daily_exercise_minutes}分钟
睡眠时间：${data.sleep_hours}小时
每日糖摄入量：${data.sugar_intake}克
每日热量摄入：${data.daily_calories}千卡`;
  }

  buildReportParsingPrompt(data: {
    file_type?: string;
    report_name?: string;
    report_url?: string;
  }): string {
    return `请解析以下体检报告内容：
报告类型：${data.file_type ?? '未知'}
报告名称：${data.report_name ?? '未命名'}
报告URL：${data.report_url}`;
  }

  buildTrendPredictionPrompt(
    historicalData: Record<string, unknown>[],
    predictDays: number,
  ): string {
    return `请根据以下历史健康数据，预测未来${predictDays}天的健康指标变化趋势。\n历史数据：\n${JSON.stringify(historicalData, null, 2)}`;
  }
}
