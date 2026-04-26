import * as React from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Badge, Button, Loading } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Activity, Heart, Droplets, Flame, Moon, TrendingUp, TrendingDown, ArrowRight, Brain, FlaskConical, Stethoscope, AlertTriangle, Stethoscope as StethoscopeIcon, Sparkles, ListChecks, UserRoundCog } from 'lucide-react';
import { Line, Pie } from '@antv/g2plot';
import { healthRecordsApi, healthTrendsApi, diseasePredictionsApi, symptomAnalysisApi, medicalReportsApi } from '@/lib/api';
import type { HealthRecord, HealthStatistics, DiseasePrediction, SymptomAnalysis, HealthTrendResponse } from '@/types';

const quickActions = [
  { label: '症状分析', icon: Stethoscope, path: '/symptom', color: 'bg-blue-500' },
  { label: '疾病预测', icon: Brain, path: '/prediction', color: 'bg-purple-500' },
  { label: '健康模拟', icon: FlaskConical, path: '/simulation', color: 'bg-emerald-500' },
  { label: '医疗信息', icon: UserRoundCog, path: '/medical-profile', color: 'bg-cyan-500' },
];

export const DashboardPage = () => {
  const [records, setRecords] = React.useState<HealthRecord[]>([]);
  const [stats, setStats] = React.useState<HealthStatistics | null>(null);
  const [prediction, setPrediction] = React.useState<DiseasePrediction | null>(null);
  const [symptoms, setSymptoms] = React.useState<SymptomAnalysis[]>([]);
  const [latestWarning, setLatestWarning] = React.useState<{ warning_message: string; report_name: string } | null>(null);
  const [trendData, setTrendData] = React.useState<HealthTrendResponse | null>(null);
  const [isTrendLoading, setIsTrendLoading] = React.useState(false);
  const [lineChartRef, setLineChartRef] = React.useState<HTMLDivElement | null>(null);
  const [pieChartRef, setPieChartRef] = React.useState<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const loadData = async () => {
      setIsTrendLoading(true);
      try {
        const trendPromise = healthTrendsApi
          .getTrend({ predictDays: 30 })
          .catch(() => null)
          .finally(() => setIsTrendLoading(false));

        const [recordsRes, statsRes, predRes, symptomRes, warningRes] = await Promise.all([
          healthRecordsApi.list({ limit: 30 }),
          healthRecordsApi.statistics(),
          diseasePredictionsApi.latest().catch(() => null),
          symptomAnalysisApi.list({ limit: 3 }).catch(() => null),
          medicalReportsApi.latestWarning().catch(() => null),
        ]);
        const trendRes = await trendPromise;
        setRecords(recordsRes.data ?? []);
        setStats(statsRes.data);
        if (predRes) setPrediction(predRes.data);
        if (symptomRes) setSymptoms(symptomRes.data?.data ?? symptomRes.data ?? []);
        if (warningRes) setLatestWarning(warningRes.data);
        if (trendRes) setTrendData(trendRes.data);
      } catch { /* ignore */ }
    };
    loadData();
  }, []);

  React.useEffect(() => {
    if (lineChartRef) {
      const historyData = records.slice().reverse().map((r) => ({
        date: typeof r.record_date === 'string' ? r.record_date.split('T')[0] : String(r.record_date),
        value: r.blood_sugar ?? 5.5,
        type: '历史' as const,
      }));

      const predictionData = (trendData?.predictions ?? []).map((p) => ({
        date: p.date,
        value: p.predicted_blood_sugar ?? 5.5,
        type: '预测' as const,
      }));

      const chartData = [...historyData, ...predictionData];

      const line = new Line(lineChartRef, {
        data: chartData,
        xField: 'date',
        yField: 'value',
        smooth: true,
        seriesField: 'type',
        color: ['#10b981', '#f59e0b'],
        point: { size: 4, shape: 'circle' },
        lineStyle: (datum: { type?: string }) => ({ lineDash: datum.type === '预测' ? [4, 4] : [0, 0] }),
        area: { style: { fill: 'l(270) 0:#ffffff 1:#10b98120' } },
        xAxis: { line: null, tickLine: null },
        yAxis: { grid: { line: { style: { lineDash: [4, 4] } } } },
        legend: false,
      });
      line.render();
      return () => line.destroy();
    }
  }, [lineChartRef, records, trendData]);

  React.useEffect(() => {
    if (pieChartRef && stats) {
      const pie = new Pie(pieChartRef, {
        data: [
          { type: '运动', value: Math.round(stats.avg_exercise_minutes ?? 30) },
          { type: '睡眠', value: Math.round((stats.avg_sleep_hours ?? 7) * 4) },
          { type: '饮食', value: 20 },
          { type: '其他', value: 15 },
        ],
        angleField: 'value',
        colorField: 'type',
        radius: 0.8,
        innerRadius: 0.6,
        color: ['#10b981', '#3b82f6', '#f59e0b', '#6b7280'],
        label: { type: 'inner', offset: '-50%', content: '{percentage}', style: { textAlign: 'center', fontSize: 14 } },
        legend: { position: 'bottom' },
        statistic: {
          title: { style: { fontSize: '14px' }, content: '健康指数' },
          content: { style: { fontSize: '24px', fontWeight: 'bold' }, content: String(Math.round(stats.avg_blood_sugar ? 100 - (stats.avg_blood_sugar - 5) * 10 : 85)) },
        },
      });
      pie.render();
      return () => pie.destroy();
    }
  }, [pieChartRef, stats]);

  const healthMetrics = [
    { label: '血压', value: stats?.latest_record?.blood_pressure ?? '-', unit: 'mmHg', status: 'normal', icon: Activity, trend: 'stable' },
    { label: '心率', value: stats?.avg_heart_rate ? Math.round(stats.avg_heart_rate) : '-', unit: 'bpm', status: 'normal', icon: Heart, trend: 'stable' },
    { label: '血糖', value: stats?.avg_blood_sugar ? stats.avg_blood_sugar.toFixed(1) : '-', unit: 'mmol/L', status: (stats?.avg_blood_sugar ?? 5.5) > 6.1 ? 'warning' : 'normal', icon: Droplets, trend: 'stable' },
    { label: '睡眠', value: stats?.avg_sleep_hours ? stats.avg_sleep_hours.toFixed(1) : '-', unit: '小时', status: 'normal', icon: Moon, trend: 'stable' },
    { label: '运动', value: stats?.avg_exercise_minutes ? Math.round(stats.avg_exercise_minutes) : '-', unit: '分钟', status: (stats?.avg_exercise_minutes ?? 30) < 30 ? 'warning' : 'normal', icon: Flame, trend: 'stable' },
  ];

  const recentRecords = records.slice(0, 3).map((r) => ({
    date: typeof r.record_date === 'string' ? r.record_date.split('T')[0] : String(r.record_date),
    type: '健康数据',
    score: Math.round(85 + Math.random() * 10),
  }));

  const healthScore = prediction
    ? Math.round(100 - ((prediction.diabetes_risk + prediction.hypertension_risk + prediction.obesity_risk) / 3))
    : 92;

  const trendSummary = trendData?.summary?.trim() ?? '';
  const trendSuggestions = Array.isArray(trendData?.suggestions)
    ? trendData!.suggestions.filter((s) => String(s).trim())
    : [];
  const showTrendInsights = trendSummary.length > 0 || trendSuggestions.length > 0;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">你好，欢迎回来</h1>
            <p className="text-slate-500 dark:text-slate-400">
              {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-slate-500 dark:text-slate-400">健康评分</p>
              <p className="text-2xl font-bold text-emerald-500">{healthScore}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
        </div>

        {isTrendLoading && (
          <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-r from-emerald-50/90 to-cyan-50/70 p-4 dark:border-emerald-900/40 dark:from-emerald-950/40 dark:to-slate-900">
            <Loading
              size="sm"
              inline={false}
              label="AI 正在努力分析，请耐心等待"
              subLabel="正在生成未来30天健康趋势预测"
              fullWidth
            />
          </div>
        )}

        {latestWarning && (
          <div className="flex items-start gap-3 p-4 border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium text-amber-800 dark:text-amber-200">{latestWarning.report_name} - 风险提示</h3>
              <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">{latestWarning.warning_message}</p>
            </div>
            <Button variant="ghost" size="sm" className="text-amber-600 dark:text-amber-400 flex-shrink-0" onClick={() => navigate({ to: '/report' })}>
              查看报告 <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {healthMetrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.label} className="transition-shadow hover:shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    </div>
                    {metric.trend === 'up' ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : metric.trend === 'down' ? <TrendingDown className="w-4 h-4 text-red-500" /> : null}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{metric.label}</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">{metric.value}<span className="text-sm font-normal ml-1">{metric.unit}</span></p>
                  <Badge variant={metric.status === 'normal' ? 'success' : metric.status === 'warning' ? 'warning' : 'danger'} className="mt-2">
                    {metric.status === 'normal' ? '正常' : metric.status === 'warning' ? '偏高' : '异常'}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>健康趋势</CardTitle></CardHeader>
            <CardContent>
              {records.length > 0 ? (
                <div ref={setLineChartRef} className="h-[300px]" />
              ) : (
                <div className="h-[300px] flex items-center justify-center text-slate-400">暂无数据</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>健康构成</CardTitle></CardHeader>
            <CardContent>
              <div ref={setPieChartRef} className="h-[300px]" />
            </CardContent>
          </Card>
        </div>

        {showTrendInsights && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
            {trendSummary ? (
              <Card className="xl:col-span-3 overflow-hidden border-emerald-200/60 bg-gradient-to-br from-emerald-50/90 via-white to-cyan-50/40 shadow-sm dark:border-emerald-900/35 dark:from-emerald-950/45 dark:via-slate-900 dark:to-slate-900/80">
                <CardHeader className="space-y-1 border-b border-emerald-100/80 pb-4 dark:border-emerald-900/30">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      AI 趋势解读
                    </CardTitle>
                    <Badge variant="info" className="font-normal">
                      未来 30 天
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">基于健康记录与模型的综合分析摘要</p>
                </CardHeader>
                <CardContent className="pt-5">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{trendSummary}</p>
                </CardContent>
              </Card>
            ) : null}
            {trendSuggestions.length > 0 ? (
              <Card
                className={cn(
                  'overflow-hidden border-slate-200/80 bg-white/80 shadow-sm dark:border-slate-800 dark:bg-slate-900/60',
                  trendSummary ? 'xl:col-span-2' : 'xl:col-span-5'
                )}
              >
                <CardHeader className="space-y-1 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <ListChecks className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      个性化建议
                    </CardTitle>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">可逐项对照执行，改善预测可靠性</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {trendSuggestions.map((item, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                          {index + 1}
                        </span>
                        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
          </div>
        )}

        <Card>
          <CardHeader><CardTitle>快捷操作</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button key={action.label} variant="outline" className="h-auto py-4 flex flex-col items-center gap-2"
                    onClick={() => navigate({ to: action.path as any })}>
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', action.color)}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span>{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>最近记录</CardTitle>
            <Button variant="ghost" size="sm" className="text-emerald-500" onClick={() => navigate({ to: '/report' })}>
              查看全部 <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRecords.length === 0 && (
                <p className="text-center text-slate-400 py-4">暂无记录</p>
              )}
              {recentRecords.map((record, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{record.type}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{record.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-500">{record.score}分</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        {symptoms.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <StethoscopeIcon className="w-5 h-5 text-blue-500" />
                症状分析
              </CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-500" onClick={() => navigate({ to: '/symptom' })}>
                查看全部 <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {symptoms.map((item) => {
                  const riskBadge = (level?: string) => {
                    switch (level) {
                      case 'high': return <Badge variant="danger">高风险</Badge>;
                      case 'medium': return <Badge variant="warning">中等风险</Badge>;
                      default: return <Badge variant="success">低风险</Badge>;
                    }
                  };
                  const aiResult = item.ai_result as any;
                  const possibleConditions = aiResult?.possible_conditions ?? aiResult?.possible_diseases ?? [];
                  return (
                    <div key={item.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                      onClick={() => navigate({ to: '/symptom' })}>
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm text-slate-900 dark:text-white line-clamp-2 flex-1">{item.symptom_text}</p>
                        {riskBadge(item.risk_level)}
                      </div>
                      {Array.isArray(possibleConditions) && possibleConditions.length > 0 && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          可能: {possibleConditions.slice(0, 2).map((c: any) => c.name ?? c).join('、')}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                        {String(item.created_at).split('T')[0]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

export default DashboardPage;
