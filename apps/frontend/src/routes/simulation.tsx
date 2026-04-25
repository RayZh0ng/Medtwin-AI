import { Layout } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Loading,
} from '@/components/ui';
import { healthSimulationsApi } from '@/lib/api';
import {
  effectFieldKeyToLabel,
  predictedEffectKeyToLabel,
  riskLabelToBadgeVariant,
} from '@/lib/simulation-display';
import type {
  HealthEffectBlock,
  HealthSimulation,
  SimulationEstimatedOutcomes,
  SimulationInputSummary,
  SimulationResultPayload,
} from '@/types';
import { createFileRoute } from '@tanstack/react-router';
import {
  Activity,
  CalendarClock,
  ClipboardList,
  FlaskConical,
  ListOrdered,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import * as React from 'react';

function asSimulationPayload(
  raw: HealthSimulation['simulation_result']
): SimulationResultPayload | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  return raw as SimulationResultPayload;
}

function formatCreatedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString('zh-CN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function inputSummaryHasValues(s: SimulationInputSummary): boolean {
  return [s.sleep_hours, s.daily_sugar_grams, s.daily_calories_kcal, s.daily_exercise_minutes].some(
    (v) => v != null
  );
}

function outcomesHasMeaningfulContent(o?: SimulationEstimatedOutcomes): boolean {
  return !!(o?.time_frame?.trim() || (o?.likely_changes && o.likely_changes.length > 0));
}

function simulationHasVisibleSections(payload: SimulationResultPayload | undefined): boolean {
  if (!payload) return false;
  if (payload.overall_assessment) return true;
  if (payload.input_summary && inputSummaryHasValues(payload.input_summary)) return true;
  if (payload.recommendations?.medical_advice?.trim()) return true;
  if ((payload.recommendations?.priority_actions?.length ?? 0) > 0) return true;
  if (payload.predicted_health_effects && Object.keys(payload.predicted_health_effects).length > 0)
    return true;
  if (
    outcomesHasMeaningfulContent(payload.estimated_short_term_outcomes) ||
    outcomesHasMeaningfulContent(payload.estimated_long_term_outcomes)
  ) {
    return true;
  }
  return false;
}

function SimulationInputSummaryGrid({ summary }: { summary: SimulationInputSummary }) {
  const items: { label: string; value: string }[] = [];
  if (summary.sleep_hours != null) {
    items.push({ label: '睡眠', value: `${summary.sleep_hours} 小时/晚` });
  }
  if (summary.daily_sugar_grams != null) {
    items.push({ label: '添加糖', value: `${summary.daily_sugar_grams} 克/日` });
  }
  if (summary.daily_calories_kcal != null) {
    items.push({ label: '热量', value: `${summary.daily_calories_kcal} 千卡/日` });
  }
  if (summary.daily_exercise_minutes != null) {
    items.push({ label: '运动', value: `${summary.daily_exercise_minutes} 分钟/日` });
  }
  if (items.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((row) => (
        <div
          key={row.label}
          className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/40"
        >
          <p className="text-xs text-slate-500 dark:text-slate-400">{row.label}</p>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{row.value}</p>
        </div>
      ))}
    </div>
  );
}

function PredictedEffectCard({
  effectKey,
  block,
}: {
  effectKey: string;
  block: HealthEffectBlock;
}) {
  const title = predictedEffectKeyToLabel(effectKey);
  const risk = block.risk;
  const entries = Object.entries(block).filter(
    ([k, v]) => k !== 'risk' && v != null && String(v).trim() !== ''
  );

  return (
    <Card className="overflow-hidden border-slate-200/80 dark:border-slate-800">
      <CardHeader className="pb-2 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {risk ? (
            <Badge variant={riskLabelToBadgeVariant(risk)} className="shrink-0">
              {risk}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pb-4">
        {entries.map(([fieldKey, value]) => (
          <div key={fieldKey}>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {effectFieldKeyToLabel(fieldKey)}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {value}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function OutcomesBlock({
  title,
  icon: Icon,
  outcomes,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  outcomes: { time_frame?: string; likely_changes?: string[] } | undefined;
}) {
  if (!outcomes?.time_frame && !(outcomes?.likely_changes && outcomes.likely_changes.length)) {
    return null;
  }
  return (
    <Card className="border-slate-200/80 dark:border-slate-800">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          {title}
        </CardTitle>
        {outcomes.time_frame ? (
          <CardDescription className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <CalendarClock className="h-3.5 w-3.5 shrink-0" />
            {outcomes.time_frame}
          </CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="pb-4">
        {outcomes.likely_changes && outcomes.likely_changes.length > 0 ? (
          <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {outcomes.likely_changes.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

export const SimulationPage = () => {
  const [simulationInput, setSimulationInput] = React.useState({
    daily_exercise_minutes: 30,
    sleep_hours: 7,
    sugar_intake: 50,
    daily_calories: 2200,
  });
  const [result, setResult] = React.useState<HealthSimulation | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await healthSimulationsApi.create({ input: simulationInput });
      setResult(res.data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSimulationInput({
      daily_exercise_minutes: 30,
      sleep_hours: 7,
      sugar_intake: 50,
      daily_calories: 2200,
    });
    setResult(null);
  };

  const payload = result ? asSimulationPayload(result.simulation_result) : undefined;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">健康模拟</h1>
            <p className="text-slate-500 dark:text-slate-400">模拟不同生活方式对健康的影响</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-emerald-500" />
                模拟参数设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Input
                label="每日运动时间 (分钟)"
                type="number"
                value={simulationInput.daily_exercise_minutes}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    daily_exercise_minutes: parseInt(e.target.value, 10) || 0,
                  })
                }
              />
              <Input
                label="每日睡眠时间 (小时)"
                type="number"
                value={simulationInput.sleep_hours}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    sleep_hours: parseFloat(e.target.value) || 0,
                  })
                }
              />
              <Input
                label="每日糖分摄入量 (克)"
                type="number"
                value={simulationInput.sugar_intake}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    sugar_intake: parseInt(e.target.value, 10) || 0,
                  })
                }
              />
              <Input
                label="每日热量摄入 (千卡)"
                type="number"
                value={simulationInput.daily_calories}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    daily_calories: parseInt(e.target.value, 10) || 0,
                  })
                }
              />
              <div className="flex gap-3">
                <Button className="flex-1" onClick={handleSimulate} disabled={loading}>
                  {loading ? (
                    <>
                      <Loading size="sm" inline className="mr-2" />
                      模拟中...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      开始模拟
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {loading && (
              <Card className="border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 to-cyan-50/50 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:to-slate-900">
                <CardContent className="py-10">
                  <Loading
                    size="lg"
                    inline={false}
                    label="AI 正在努力分析，请耐心等待"
                    subLabel="正在根据当前参数模拟短期与长期健康变化"
                    fullWidth
                  />
                </CardContent>
              </Card>
            )}
            {result ? (
              <>
                {/* 综合评估 */}
                {payload?.overall_assessment ? (
                  <Card className="border-emerald-200/60 bg-gradient-to-br from-emerald-50/90 to-white dark:border-emerald-900/40 dark:from-emerald-950/50 dark:to-slate-900">
                    <CardHeader>
                      <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
                        <ShieldAlert className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        综合评估
                        {payload.overall_assessment.risk_level ? (
                          <Badge
                            variant={riskLabelToBadgeVariant(payload.overall_assessment.risk_level)}
                          >
                            风险：{payload.overall_assessment.risk_level}
                          </Badge>
                        ) : null}
                        {payload.overall_assessment.confidence ? (
                          <Badge variant="info" className="font-normal">
                            置信度：{payload.overall_assessment.confidence}
                          </Badge>
                        ) : null}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {payload.overall_assessment.summary ? (
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                          {payload.overall_assessment.summary}
                        </p>
                      ) : (
                        <p className="text-sm text-slate-500">暂无摘要</p>
                      )}
                    </CardContent>
                  </Card>
                ) : null}

                {/* 输入摘要 */}
                {payload?.input_summary && inputSummaryHasValues(payload.input_summary) ? (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <ClipboardList className="h-4 w-4 text-slate-500" />
                        输入摘要
                      </CardTitle>
                      <CardDescription>本次分析所依据的生活方式参数</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <SimulationInputSummaryGrid summary={payload.input_summary} />
                    </CardContent>
                  </Card>
                ) : null}

                {/* 行动建议 */}
                {payload?.recommendations &&
                (payload.recommendations.medical_advice ||
                  (payload.recommendations.priority_actions &&
                    payload.recommendations.priority_actions.length > 0)) ? (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        行动建议
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {payload.recommendations.medical_advice ? (
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {payload.recommendations.medical_advice}
                        </p>
                      ) : null}
                      {payload.recommendations.priority_actions &&
                      payload.recommendations.priority_actions.length > 0 ? (
                        <div>
                          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            <ListOrdered className="h-3.5 w-3.5" />
                            优先行动
                          </p>
                          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {payload.recommendations.priority_actions.map((action, i) => (
                              <li key={i}>{action}</li>
                            ))}
                          </ol>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                ) : null}

                {/* 预测健康影响 */}
                {payload?.predicted_health_effects &&
                Object.keys(payload.predicted_health_effects).length > 0 ? (
                  <div>
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      预测健康影响
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {Object.entries(payload.predicted_health_effects).map(([key, block]) => (
                        <PredictedEffectCard key={key} effectKey={key} block={block} />
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* 短长期预后 */}
                {(outcomesHasMeaningfulContent(payload?.estimated_short_term_outcomes) ||
                  outcomesHasMeaningfulContent(payload?.estimated_long_term_outcomes)) && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <OutcomesBlock
                      title="短期预后"
                      icon={CalendarClock}
                      outcomes={payload?.estimated_short_term_outcomes}
                    />
                    <OutcomesBlock
                      title="长期预后"
                      icon={CalendarClock}
                      outcomes={payload?.estimated_long_term_outcomes}
                    />
                  </div>
                )}

                {result && !simulationHasVisibleSections(payload) ? (
                  <Card className="border-dashed border-slate-200 dark:border-slate-700">
                    <CardContent className="py-8 text-center">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        本次请求已保存，但未返回可展示的结构化模拟结果。
                      </p>
                    </CardContent>
                  </Card>
                ) : null}

                <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                  生成时间：{formatCreatedAt(result.created_at)}
                </p>
              </>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <FlaskConical className="mx-auto mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
                  <p className="text-slate-500 dark:text-slate-400">
                    设置参数后点击「开始模拟」查看结果
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/simulation')({
  component: SimulationPage,
});

export default SimulationPage;
