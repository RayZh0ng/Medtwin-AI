import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';

import {
  Activity,
  Heart,
  Droplets,
  Flame,
  Moon,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Brain,
  FlaskConical,
  Stethoscope,
} from 'lucide-react';
import { Line, Pie } from '@antv/g2plot';

const healthMetrics = [
  { label: '血压', value: '120/80', unit: 'mmHg', status: 'normal', icon: Activity, trend: 'up' },
  { label: '心率', value: '72', unit: 'bpm', status: 'normal', icon: Heart, trend: 'down' },
  { label: '血糖', value: '5.6', unit: 'mmol/L', status: 'warning', icon: Droplets, trend: 'up' },
  { label: '热量', value: '1850', unit: 'kcal', status: 'normal', icon: Flame, trend: 'stable' },
  { label: '睡眠', value: '7.5', unit: '小时', status: 'normal', icon: Moon, trend: 'up' },
];

const quickActions = [
  { label: '症状分析', icon: Stethoscope, path: '/symptom', color: 'bg-blue-500' },
  { label: '疾病预测', icon: Brain, path: '/prediction', color: 'bg-purple-500' },
  { label: '健康模拟', icon: FlaskConical, path: '/simulation', color: 'bg-emerald-500' },
];

const recentRecords = [
  { date: '2024-01-15', type: '体检报告', score: 85 },
  { date: '2024-01-10', type: '健康数据', score: 92 },
  { date: '2024-01-05', type: '症状分析', score: 78 },
];

export const DashboardPage = () => {
  const [lineChartRef, setLineChartRef] = React.useState<HTMLDivElement | null>(null);
  const [pieChartRef, setPieChartRef] = React.useState<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (lineChartRef) {
      const line = new Line(lineChartRef, {
        data: [
          { month: '1月', value: 85 },
          { month: '2月', value: 88 },
          { month: '3月', value: 82 },
          { month: '4月', value: 90 },
          { month: '5月', value: 86 },
          { month: '6月', value: 92 },
        ],
        xField: 'month',
        yField: 'value',
        smooth: true,
        color: '#10b981',
        point: { size: 4, shape: 'circle' },
        area: {
          style: {
            fill: 'l(270) 0:#ffffff 1:#10b98120',
          },
        },
        xAxis: {
          line: null,
          tickLine: null,
        },
        yAxis: {
          grid: true,
          gridLineDash: [4, 4],
        },
      });
      line.render();
      return () => line.destroy();
    }
  }, [lineChartRef]);

  React.useEffect(() => {
    if (pieChartRef) {
      const pie = new Pie(pieChartRef, {
        data: [
          { type: '运动', value: 35 },
          { type: '睡眠', value: 30 },
          { type: '饮食', value: 20 },
          { type: '其他', value: 15 },
        ],
        angleField: 'value',
        colorField: 'type',
        radius: 0.8,
        innerRadius: 0.6,
        color: ['#10b981', '#3b82f6', '#f59e0b', '#6b7280'],
        label: {
          type: 'inner',
          offset: '-50%',
          content: '{percentage}',
          style: {
            textAlign: 'center',
            fontSize: 14,
          },
        },
        legend: {
          position: 'bottom',
        },
        statistic: {
          title: {
            style: {
              fontSize: '14px',
            },
            content: '健康指数',
          },
          content: {
            style: {
              fontSize: '24px',
              fontWeight: 'bold',
            },
            content: '92',
          },
        },
      });
      pie.render();
      return () => pie.destroy();
    }
  }, [pieChartRef]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* 欢迎区域 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">你好，张三</h1>
            <p className="text-slate-500 dark:text-slate-400">今天是2024年1月20日 星期六</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-slate-500 dark:text-slate-400">健康评分</p>
              <p className="text-2xl font-bold text-emerald-500">92</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
        </div>

        {/* 健康指标卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {healthMetrics.map((metric) => {
            const Icon = metric.icon;
            const statusColors = {
              normal: 'text-emerald-500',
              warning: 'text-amber-500',
              danger: 'text-red-500',
            };
            return (
              <Card key={metric.label} hover>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    </div>
                    {metric.trend === 'up' ? (
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                    ) : metric.trend === 'down' ? (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    ) : null}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{metric.label}</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">
                    {metric.value}
                    <span className="text-sm font-normal ml-1">{metric.unit}</span>
                  </p>
                  <Badge
                    variant={
                      metric.status === 'normal'
                        ? 'success'
                        : metric.status === 'warning'
                          ? 'warning'
                          : 'danger'
                    }
                    className="mt-2"
                  >
                    {metric.status === 'normal'
                      ? '正常'
                      : metric.status === 'warning'
                        ? '偏高'
                        : '异常'}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>健康趋势</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref={setLineChartRef} className="h-[300px]" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>健康构成</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref={setPieChartRef} className="h-[300px]" />
            </CardContent>
          </Card>
        </div>

        {/* 快捷操作 */}
        <Card>
          <CardHeader>
            <CardTitle>快捷操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.label}
                    variant="outline"
                    className="h-auto py-4 flex flex-col items-center gap-2"
                    onClick={() => (window.location.href = action.path)}
                  >
                    <div
                      className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center',
                        action.color
                      )}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span>{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* 最近记录 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>最近记录</CardTitle>
            <Button variant="ghost" size="sm" className="text-emerald-500">
              查看全部 <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRecords.map((record, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg"
                >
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
