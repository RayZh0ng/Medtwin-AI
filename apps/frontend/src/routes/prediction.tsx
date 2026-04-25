import { Layout } from '@/components/layout';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Loading } from '@/components/ui';
import { diseasePredictionsApi } from '@/lib/api';
import type { DiseasePrediction } from '@/types';
import { createFileRoute } from '@tanstack/react-router';
import { Activity, AlertTriangle, Brain, Droplets, Info, Scale, TrendingUp } from 'lucide-react';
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
                      <Badge variant={variant}>{level}</Badge>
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
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-emerald-500" />
                健康建议
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {prediction.diabetes_risk > 20 && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <h4 className="font-medium text-slate-900 dark:text-white mb-2">糖尿病预防</h4>
                    <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                      <li>控制糖分摄入</li>
                      <li>保持规律运动</li>
                      <li>定期监测血糖</li>
                    </ul>
                  </div>
                )}
                {prediction.hypertension_risk > 20 && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <h4 className="font-medium text-slate-900 dark:text-white mb-2">高血压预防</h4>
                    <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                      <li>减少盐分摄入</li>
                      <li>戒烟限酒</li>
                      <li>保持情绪稳定</li>
                    </ul>
                  </div>
                )}
                {prediction.obesity_risk > 20 && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <h4 className="font-medium text-slate-900 dark:text-white mb-2">肥胖预防</h4>
                    <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                      <li>控制饮食热量</li>
                      <li>增加运动量</li>
                      <li>保持充足睡眠</li>
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/prediction')({
  component: PredictionPage,
});

export default PredictionPage;
