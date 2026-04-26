import { Layout } from '@/components/layout';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Loading } from '@/components/ui';
import { diseasePredictionsApi } from '@/lib/api';
import type { DiseasePrediction } from '@/types';
import { createFileRoute } from '@tanstack/react-router';
import {
  Activity,
  AlertTriangle,
  Brain,
  Droplets,
  Info,
  ListChecks,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import * as React from 'react';

const riskItems = [
  {
    key: 'diabetes_risk',
    label: '糖尿病风险',
    icon: Droplets,
    color: '#ef4444',
    description: '基于血糖水平、生活习惯等因素评估',
  },
  {
    key: 'heart_disease_risk',
    label: '心脏病风险',
    icon: Activity,
    color: '#f97316',
    description: '基于心率、胆固醇等因素评估',
  },
  {
    key: 'hypertension_risk',
    label: '高血压风险',
    icon: TrendingUp,
    color: '#eab308',
    description: '基于血压水平、生活习惯等因素评估',
  },
  {
    key: 'obesity_risk',
    label: '肥胖风险',
    icon: Scale,
    color: '#8b5cf6',
    description: '基于BMI、运动习惯等因素评估',
  },
];

const FALLBACK_HEALTH_TIPS = [
  '均衡饮食，控制油盐糖，多吃蔬菜与优质蛋白。',
  '每周至少 150 分钟中等强度运动，并避免久坐。',
  '保证睡眠与情绪稳定，定期测量血压、体重等基础指标。',
  '有家族史或慢性症状时，按医嘱复查，勿自行停药或加药。',
];

function aiLevelLabel(level: string | undefined): string | null {
  if (!level) return null;
  const map: Record<string, string> = { low: '低', medium: '中', high: '高' };
  return map[level] ?? level;
}

export const PredictionPage = () => {
  const [prediction, setPrediction] = React.useState<DiseasePrediction | null>(null);
  const [loading, setLoading] = React.useState(true);
  const isPredictionPending =
    !!prediction &&
    [prediction.diabetes_risk, prediction.heart_disease_risk, prediction.hypertension_risk, prediction.obesity_risk].some(
      (value) => typeof value !== 'number' || Number.isNaN(value)
    );

  const loadPrediction = async () => {
    setLoading(true);
    try {
      const res = await diseasePredictionsApi.latest();
      setPrediction(res.data);
    } catch {
      try {
        const res = await diseasePredictionsApi.list({ limit: 1 });
        if (res.data?.data?.[0]) setPrediction(res.data.data[0]);
      } catch {
        /* ignore */
      }
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadPrediction();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const res = await diseasePredictionsApi.create({});
      setPrediction(res.data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevel = (value: number) => {
    if (value < 20) return { level: '低风险', variant: 'success' as const };
    if (value < 40) return { level: '中等风险', variant: 'warning' as const };
    return { level: '高风险', variant: 'danger' as const };
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">疾病预测</h1>
            <p className="text-slate-500 dark:text-slate-400">基于AI模型预测您的疾病风险</p>
          </div>
          <Button onClick={handleRefresh} disabled={loading}>
            {loading ? <Loading size="sm" inline className="mr-2" /> : <Brain className="w-4 h-4 mr-2" />}
            重新预测
          </Button>
        </div>

        {prediction && (prediction.diabetes_risk > 30 || prediction.hypertension_risk > 30) && (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-amber-800 dark:text-amber-200">风险提示</h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    您的某些疾病风险偏高，建议密切关注相关指标变化，并考虑咨询医生。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <Card className="border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 to-cyan-50/50 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:to-slate-900">
            <CardContent className="py-14">
              <Loading
                size="lg"
                inline={false}
                label="AI 正在努力分析，请耐心等待"
                subLabel="正在基于您的健康数据生成风险预测"
                fullWidth
              />
            </CardContent>
          </Card>
        ) : !prediction ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-500 dark:text-slate-400 mb-4">暂无预测记录</p>
              <Button onClick={handleRefresh}>创建首次预测</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {riskItems.map((item) => {
              const value = (prediction[item.key as keyof DiseasePrediction] as number) ?? 0;
              const { level, variant } = getRiskLevel(value);
              const Icon = item.icon;
              const detail = prediction.prediction_detail?.[item.key as keyof typeof prediction.prediction_detail];
              const factors =
                detail && typeof detail === 'object' && 'factors' in detail && Array.isArray(detail.factors)
                  ? detail.factors.filter((f): f is string => typeof f === 'string')
                  : [];
              const aiLevel = detail && typeof detail === 'object' && 'level' in detail ? aiLevelLabel(String(detail.level)) : null;
              return (
                <Card key={item.key}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${item.color}20` }}
                        >
                          <Icon className="w-6 h-6" style={{ color: item.color }} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {item.label}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={variant}>{level}</Badge>
                        {aiLevel ? (
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">模型等级 · {aiLevel}</span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-4xl font-bold" style={{ color: item.color }}>
                        {value}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 mb-1">%</span>
                    </div>
                    <div className="mt-4">
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${value}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">主要风险因素</p>
                      {factors.length > 0 ? (
                        <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1.5 list-disc list-inside leading-relaxed">
                          {factors.map((f, idx) => (
                            <li key={`${item.key}-${idx}`}>{f}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-slate-400 dark:text-slate-500">暂无细分因素（可尝试重新预测以获取 AI 解读）</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {isPredictionPending && (
          <Card className="border-blue-200/70 bg-blue-50/70 dark:border-blue-900/40 dark:bg-blue-900/10">
            <CardContent className="py-6">
              <Loading
                size="md"
                inline={false}
                label="预测结果仍在生成中"
                subLabel="系统正在处理，请稍后点击“重新预测”获取最新结果"
                fullWidth
              />
            </CardContent>
          </Card>
        )}

        {prediction && (
          <div className="space-y-4">
            <Card className="overflow-hidden border-emerald-200/70 dark:border-emerald-900/40 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Sparkles className="w-5 h-5 text-emerald-500" />
                  综合健康建议
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {prediction.prediction_detail?.summary ? (
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-50/95 via-teal-50/80 to-cyan-50/60 dark:from-emerald-950/40 dark:via-slate-900/60 dark:to-slate-900/40 border border-emerald-100/80 dark:border-emerald-900/30 p-5 md:p-6">
                    <p className="text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed text-[15px] md:text-base">
                      {prediction.prediction_detail.summary}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 p-5 md:p-6">
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-3 flex items-start gap-2">
                      <Info className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      当前记录暂无 AI 综合总结。您可参考下列通用要点，或点击「重新预测」以生成个性化解读。
                    </p>
                    <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2 list-disc list-inside leading-relaxed">
                      {FALLBACK_HEALTH_TIPS.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-start gap-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100/70 dark:border-emerald-900/30 px-4 py-3">
                  <ListChecks className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">下一步</p>
                    <p className="text-sm text-emerald-800/90 dark:text-emerald-300/90 mt-1">
                      结合上方结论关注对应指标；若风险偏高或症状持续，建议携带本页结果咨询专业医师。
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="w-5 h-5 text-emerald-500" />
                  分项要点
                </CardTitle>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-normal mt-1">
                  当 AI 返回各疾病风险因素时在此汇总；无数据时仅显示通用提示。
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {riskItems.map((item) => {
                    const detail = prediction.prediction_detail?.[item.key as keyof typeof prediction.prediction_detail];
                    const factors =
                      detail && typeof detail === 'object' && 'factors' in detail && Array.isArray(detail.factors)
                        ? detail.factors.filter((f): f is string => typeof f === 'string')
                        : [];
                    if (factors.length === 0) return null;
                    return (
                      <div
                        key={item.key}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/80"
                      >
                        <h4 className="font-medium text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.label}
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {factors.map((f, idx) => (
                            <span
                              key={`${item.key}-tag-${idx}`}
                              className="text-xs px-2 py-1 rounded-md bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-600"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {riskItems.every((item) => {
                  const detail = prediction.prediction_detail?.[item.key as keyof typeof prediction.prediction_detail];
                  const factors =
                    detail && typeof detail === 'object' && 'factors' in detail && Array.isArray(detail.factors)
                      ? detail.factors
                      : [];
                  return !factors.length;
                }) && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                    暂无分项标签。完成一次「重新预测」后，系统将在此展示各疾病的重点因素。
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/prediction')({
  component: PredictionPage,
});

export default PredictionPage;
