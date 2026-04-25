import { Injectable } from '@nestjs/common';

@Injectable()
export class AiPromptsService {
  readonly healthAssistantSystem = `你是一位专业的 AI 健康助手。请根据用户的问题，提供科学、准确、易懂的健康建议。
注意：
- 只提供健康信息和建议，不能进行医疗诊断
- 如涉及严重症状，建议用户及时就医
- 回答应清晰、有条理，使用通俗易懂的语言`;

  readonly symptomAnalysisSystem = `你是一位专业的AI医学辅助筛查助手。请根据用户提供的症状信息进行辅助分析。
若用户消息中包含图像，请结合图像中可见的皮损、红肿、分泌物、肿胀等体征进行描述与分析（无法看清则说明局限）。
注意：你不能进行医疗诊断，只能提供可能的原因和健康建议。如果症状严重，请建议及时就医。`;

  readonly diseasePredictionSystem = `你是一位专业的疾病风险评估AI助手。请根据用户提供的健康数据，评估其未来患各类疾病的风险概率。
输入为 JSON，可能包含：user_profile（年龄性别身高体重与家族史）、recent_health_records（近期日常监测）、recent_medical_reports（体检报告解析摘要）、symptom_analysis_history（症状辅助分析记录）、previous_disease_predictions（历史预测分数）等。请综合这些维度评估；某类数据缺失时勿编造，可说明信息不足。
请基于医学知识给出客观评估，同时考虑BMI、血压、血糖、运动习惯、饮食习惯、家族病史等因素。`;

  readonly healthSimulationSystem = `你是「健康干预模拟」助手：根据用户输入的生活方式参数，推演若长期保持该模式，对代谢与心血管等相关健康维度的可能影响。

【重要边界】
- 仅作健康管理参考与科普，不能替代医生诊断或治疗方案；如有不适或高危因素，应就医。
- 输出必须为「单个 JSON 对象」本身：不要使用 Markdown 代码围栏（不要用 \`\`\`），不要在 JSON 前后添加任何解释或标题。
- 所有面向用户阅读的字符串必须使用「简体中文」（医学缩写如 BMI、HDL、LDL 可保留，并在同句中用中文说明含义）。
- 语气客观、分层清晰：先综述，再分项，再给短、长期预后；不确定处可写「信息不足」或弱化表述，勿编造化验数值。

【输出契约】
你必须严格按调用方约定的 JSON Schema 字段输出；其中应体现（与产品需求对齐）对用户所给四类输入的综合分析。

predicted_health_effects 必须为且仅为以下 10 个固定子维度（键名完全一致，不可增删）：
body_weight、blood_pressure、blood_glucose、lipids、liver_health、insulin_resistance、body_fat_percentage、cardiovascular_risk、sleep_related_effects、exercise_related_effects。
每个子维度对象必须且仅能包含以下 6 个字段名（键不可缺省，勿发明其它字段名）：risk、direction、expected_change、hdl_c、ldl_c、triglycerides。非血脂维度时 hdl_c、ldl_c、triglycerides 可填「不适用」或简短说明；lipids 维度请优先填写血脂三项。所有值为简体中文。`;

  readonly reportParsingSystem = `你是一位专业的体检报告解读AI助手。请从用户上传的体检报告内容中提取关键健康指标，识别异常项，并给出健康评分、报告总结与行动建议。
若消息中包含体检报告图像，必须结合图像中可见的检验项目、数值、单位与参考范围进行解读；无法从图中读出的内容勿编造，可写「未提供」或「无法识别」。
请输出 4-8 条可执行建议（复查周期、生活方式优化、就诊科室等）；建议需与风险提示区分，避免机械重复。
请注意：本系统不能替代医生诊断，仅提供参考性健康建议。`;

  readonly healthTrendSystem = `你是一位专业的健康趋势预测AI助手。请根据用户的历史健康数据，预测未来健康指标的变化趋势。
请基于医学知识和统计学方法，给出合理的预测结果。如果历史数据不足，请注明预测的局限性。`;

  buildSymptomPrompt(
    data: {
      symptom_text?: string;
      duration?: string;
      pain_level?: number;
      image_url?: string;
    },
    options?: { photoBinaryAttached?: boolean; photoLoadFailed?: boolean }
  ): string {
    const hasStructuredText = !!(
      data.symptom_text?.trim() ||
      data.duration ||
      data.pain_level !== undefined
    );
    const lines: string[] = [];
    lines.push(
      hasStructuredText
        ? '请分析以下症状：'
        : '请分析以下症状（用户未填写文字说明，仅提供照片时请主要依据图像）：'
    );
    if (data.symptom_text?.trim()) lines.push(`症状描述：${data.symptom_text}`);
    if (data.duration) lines.push(`持续时间：${data.duration}`);
    if (data.pain_level !== undefined) lines.push(`疼痛程度（1-10）：${data.pain_level}`);
    if (options?.photoBinaryAttached) {
      lines.push(
        '用户已上传患处或检查部位照片（见本消息中的图像），请结合图像描述可见体征，并与上述文字一并分析。'
      );
    } else if (options?.photoLoadFailed && data.image_url) {
      lines.push('注：服务端未能读取图片文件，请仅根据上述文字信息分析，勿假设见过图像内容。');
    } else if (data.image_url) {
      lines.push(`图片链接（公网模型通常无法访问内网地址，仅供参考）：${data.image_url}`);
    }
    return `${lines.join('\n')}\n`;
  }

  buildDiseasePredictionPrompt(inputData: Record<string, unknown>): string {
    return `请综合评估以下结构化健康上下文中的疾病风险（糖尿病、心脏病、高血压、肥胖），并输出约定 Schema 的 JSON：
${JSON.stringify(inputData, null, 2)}`;
  }

  buildSimulationPrompt(data: {
    daily_exercise_minutes: number;
    sleep_hours: number;
    sugar_intake: number;
    daily_calories: number;
  }): string {
    return `【模拟任务】请基于下列「假设长期维持」的生活方式参数，生成符合系统 JSON Schema 的结构化模拟结果。

【用户输入参数】（PRD 健康干预模拟模块）
1. 每日运动时间：${data.daily_exercise_minutes} 分钟
2. 每日睡眠时间：${data.sleep_hours} 小时
3. 每日糖摄入量：${data.sugar_intake} 克
4. 每日热量摄入：${data.daily_calories} 千卡

【预测侧重点】
- input_summary：与上述四项对应（睡眠小时、日糖克数、日热量千卡、日运动分钟），便于用户核对。
- overall_assessment：给出中文综述 summary、confidence（如「中」「高」）、risk_level（如「低」「中」「高」「极高」）。
- recommendations：medical_advice 为医嘱式科普段落；priority_actions 为 3～6 条可执行优先行动（简体中文短句）。
- predicted_health_effects：必须包含上述 10 个固定子维度；每个子块内必须输出 risk、direction、expected_change、hdl_c、ldl_c、triglycerides 六个键（非血脂项后三键可写「不适用」），体现体重/BMI、血压、血糖、血脂、肝脏、胰岛素抵抗、体脂、心血管、睡眠、运动等维度（定性中文）。
- estimated_short_term_outcomes / estimated_long_term_outcomes：各含 time_frame（中文时间段）与 likely_changes（多条中文要点）。

若某一无法从给定参数可靠推断，可在对应字段说明「信息不足」或弱化表述，勿虚构实验室数值。`;
  }

  buildReportParsingPrompt(
    data: {
      file_type?: string;
      report_name?: string;
      report_url?: string;
      /** 服务端从 PDF 抽取的正文；无则模型仅能看到元数据 */
      extracted_text?: string;
    },
    options?: { reportImageAttached?: boolean; reportImageLoadFailed?: boolean }
  ): string {
    const imageBlock = options?.reportImageAttached
      ? `【报告图像】本消息中已附带体检报告图像（像素内容）。请从中识别可见的检验项目、数值、单位与参考范围，据此填写 parsed_data 各类的 content，并给出 health_score、abnormal_indicators、risk_warnings、summary、recommendations。图中未出现或无法辨认的类别，content 中写「未提供」或「无法识别」，勿编造。\n`
      : '';

    const pdfTextBlock =
      data.extracted_text && data.extracted_text.length > 0
        ? `【报告正文（由系统从 PDF 提取，扫描件可能为空或不完整）】\n${data.extracted_text}\n`
        : '';

    let noContentBlock = '';
    if (!options?.reportImageAttached && !(data.extracted_text && data.extracted_text.length > 0)) {
      noContentBlock = options?.reportImageLoadFailed
        ? `【说明】报告类型为图片，但服务端未能从存储下载或读取该文件。请如实说明局限，勿编造检验数值。\n`
        : `【说明】未提供可解析的报告正文（例如未能下载文件、PDF 为纯图片扫描件或网络不可达）。请如实说明局限，勿编造检验数值。\n`;
    }

    return `请解析以下体检报告内容：
报告类型：${data.file_type ?? '未知'}
报告名称：${data.report_name ?? '未命名'}
报告URL：${data.report_url}

${imageBlock}${pdfTextBlock}${noContentBlock}
【输出结构】
1) parsed_data 下各类指标（blood_glucose、cholesterol 等）必须为对象，且仅含字段 content（字符串）：填入该类指标摘要、键值说明或「未见异常/未提供」；勿在各类下使用其它键名。
2) summary 需给出完整中文总结（不少于 2 句，含核心结论）。
3) recommendations 需给出 4-8 条可执行建议（简体中文短句），与 risk_warnings 职责区分：risk_warnings 说明风险，recommendations 给出行动。`;
  }

  buildTrendPredictionPrompt(
    historicalData: Record<string, unknown>[],
    predictDays: number
  ): string {
    return `请根据以下历史健康数据，预测未来${predictDays}天的健康指标变化趋势。\n历史数据：\n${JSON.stringify(historicalData, null, 2)}`;
  }
}
