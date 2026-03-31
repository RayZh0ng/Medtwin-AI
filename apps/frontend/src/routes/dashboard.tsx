import * as React from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Activity, Heart, Droplets, Flame, Moon, TrendingUp, TrendingDown, ArrowRight, Brain, FlaskConical, Stethoscope } from 'lucide-react';
import { Line, Pie } from '@antv/g2plot';
import { healthRecordsApi, healthTrendsApi, diseasePredictionsApi } from '@/lib/api';
import type { HealthRecord, HealthStatistics, DiseasePrediction } from '@/types';

const quickActions = [
  { label: '症状分析', icon: Stethoscope, path: '/symptom', color: 'bg-blue-500' },
  { label: '疾病预测', icon: Brain, path: '/prediction', color: 'bg-purple-500' },
  { label: '健康模拟', icon: FlaskConical, path: '/simulation', color: 'bg-emerald-500' },
];

export const DashboardPage = () => {
  const [records, setRecords] = React.useState<HealthRecord[]>([]);
  const [stats, setStats] = React.useState<HealthStatistics | null>(null);
  const [prediction, setPrediction] = React.useState<DiseasePrediction | null>(null);
  const [lineChartRef, setLineChartRef] = React.useState<HTMLDivElement | null>(null);
  const [pieChartRef, setPieChartRef] = React.useState<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [recordsRes, statsRes, predRes] = await Promise.all([
          healthRecordsApi.list({ limit: 30 }),
          healthRecordsApi.statistics(),
          diseasePredictionsApi.latest().catch(() => null),
        ]);
        setRecords(recordsRes.data ?? []);
        setStats(statsRes.data);
        if (predRes) setPrediction(predRes.data);
      } catch { /* ignore */ }
    };
    loadData();
  }, []);

  React.useEffect(() => {
    if (lineChartRef) {
      const line = new Line(lineChartRef, {
        data: records.slice().reverse().map((r, i) => ({
          month: String(i + 1) + '月',
          value: r.blood_sugar ?? 5.5,
        })),
        xField: 'month',
        yField: 'value',
        smooth: true,
        color: '#10b981',
        point: { size: 4, shape: 'circle' },
        area: { style: { fill: 'l(270) 0:#ffffff 1:#10b98120' } },
        xAxis: { line: null, tickLine: null },
        yAxis: { grid: true, gridLineDash: [4, 4] },
      });
      line.render();
      return () => line.destroy();
    }
  }, [lineChartRef, records]);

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

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {healthMetrics.map((metric) => {
            const Icon = metric.icon;
            const statusColors: Record<string, string> = { normal: 'text-emerald-500', warning: 'text-amber-500', danger: 'text-red-500' };
            return (
              <Card key={metric.label} hover>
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

        <Card>
          <CardHeader><CardTitle>快捷操作</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

export default DashboardPage;
