import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Input, Badge } from '@/components/ui';
import {
  Activity,
  Heart,
  Droplets,
  Flame,
  Moon,
  Plus,
  Calendar,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { Line } from '@antv/g2plot';
import type { HealthRecord } from '@/types';

const mockRecords: HealthRecord[] = [
  {
    id: 1,
    user_id: 1,
    blood_pressure: '120/80',
    blood_sugar: 5.6,
    heart_rate: 72,
    weight: 70,
    sleep_hours: 7.5,
    exercise_minutes: 30,
    record_date: '2024-01-20',
  },
  {
    id: 2,
    user_id: 1,
    blood_pressure: '118/78',
    blood_sugar: 5.4,
    heart_rate: 70,
    weight: 70.5,
    sleep_hours: 8,
    exercise_minutes: 45,
    record_date: '2024-01-19',
  },
  {
    id: 3,
    user_id: 1,
    blood_pressure: '122/82',
    blood_sugar: 5.8,
    heart_rate: 75,
    weight: 71,
    sleep_hours: 6.5,
    exercise_minutes: 20,
    record_date: '2024-01-18',
  },
];

const healthFields = [
  { key: 'blood_pressure', label: '血压', unit: 'mmHg', icon: Activity, normal: '90-140/60-90' },
  { key: 'blood_sugar', label: '血糖', unit: 'mmol/L', icon: Droplets, normal: '3.9-6.1' },
  { key: 'heart_rate', label: '心率', unit: 'bpm', icon: Heart, normal: '60-100' },
  { key: 'weight', label: '体重', unit: 'kg', icon: Flame, normal: '标准范围' },
  { key: 'sleep_hours', label: '睡眠', unit: '小时', icon: Moon, normal: '7-9' },
  { key: 'exercise_minutes', label: '运动', unit: '分钟', icon: Flame, normal: '≥30' },
];

export const HealthPage = () => {
  const [records, setRecords] = React.useState<HealthRecord[]>(mockRecords);
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [chartRef, setChartRef] = React.useState<HTMLDivElement | null>(null);
  const [newRecord, setNewRecord] = React.useState({
    blood_pressure: '',
    blood_sugar: '',
    heart_rate: '',
    weight: '',
    sleep_hours: '',
    exercise_minutes: '',
  });

  const handleAddRecord = () => {
    const record: HealthRecord = {
      id: records.length + 1,
      user_id: 1,
      blood_pressure: newRecord.blood_pressure || undefined,
      blood_sugar: newRecord.blood_sugar ? parseFloat(newRecord.blood_sugar) : undefined,
      heart_rate: newRecord.heart_rate ? parseInt(newRecord.heart_rate) : undefined,
      weight: newRecord.weight ? parseFloat(newRecord.weight) : undefined,
      sleep_hours: newRecord.sleep_hours ? parseFloat(newRecord.sleep_hours) : undefined,
      exercise_minutes: newRecord.exercise_minutes
        ? parseInt(newRecord.exercise_minutes)
        : undefined,
      record_date: new Date().toISOString().split('T')[0],
    };
    setRecords([record, ...records]);
    setShowAddForm(false);
    setNewRecord({
      blood_pressure: '',
      blood_sugar: '',
      heart_rate: '',
      weight: '',
      sleep_hours: '',
      exercise_minutes: '',
    });
  };

  React.useEffect(() => {
    if (chartRef) {
      const chart = new Line(chartRef, {
        data: records.map((r) => ({ date: r.record_date, value: r.blood_sugar || 0 })),
        xField: 'date',
        yField: 'value',
        smooth: true,
        color: '#10b981',
        point: { size: 4, shape: 'circle' },
        xAxis: {
          line: null,
          tickLine: null,
        },
        yAxis: {
          grid: true,
          gridLineDash: [4, 4],
        },
      });
      chart.render();
      return () => chart.destroy();
    }
  }, [records, chartRef]);

  const getAverage = (key: keyof HealthRecord) => {
    const values = records.map((r) => r[key]).filter((v): v is number => typeof v === 'number');
    if (values.length === 0) return 0;
    return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">健康数据管理</h1>
            <p className="text-slate-500 dark:text-slate-400">记录和追踪您的健康指标</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="w-4 h-4 mr-2" />
            添加记录
          </Button>
        </div>

        {/* 添加记录表单 */}
        {showAddForm && (
          <Card>
            <CardHeader>
              <CardTitle>添加新记录</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <Input
                  label="血压"
                  placeholder="120/80"
                  value={newRecord.blood_pressure}
                  onChange={(e) => setNewRecord({ ...newRecord, blood_pressure: e.target.value })}
                />
                <Input
                  label="血糖"
                  placeholder="5.6"
                  type="number"
                  value={newRecord.blood_sugar}
                  onChange={(e) => setNewRecord({ ...newRecord, blood_sugar: e.target.value })}
                />
                <Input
                  label="心率"
                  placeholder="72"
                  type="number"
                  value={newRecord.heart_rate}
                  onChange={(e) => setNewRecord({ ...newRecord, heart_rate: e.target.value })}
                />
                <Input
                  label="体重"
                  placeholder="70"
                  type="number"
                  value={newRecord.weight}
                  onChange={(e) => setNewRecord({ ...newRecord, weight: e.target.value })}
                />
                <Input
                  label="睡眠"
                  placeholder="7.5"
                  type="number"
                  value={newRecord.sleep_hours}
                  onChange={(e) => setNewRecord({ ...newRecord, sleep_hours: e.target.value })}
                />
                <Input
                  label="运动"
                  placeholder="30"
                  type="number"
                  value={newRecord.exercise_minutes}
                  onChange={(e) => setNewRecord({ ...newRecord, exercise_minutes: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <Button variant="secondary" onClick={() => setShowAddForm(false)}>
                  取消
                </Button>
                <Button onClick={handleAddRecord}>保存</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {healthFields.map((field) => {
            const Icon = field.icon;
            const value = getAverage(field.key as keyof HealthRecord);
            return (
              <Card key={field.key}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {field.label}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">
                    {value}
                    <span className="text-sm font-normal ml-1">{field.unit}</span>
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">正常: {field.normal}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 趋势图表 */}
        <Card>
          <CardHeader>
            <CardTitle>血糖趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div ref={setChartRef} className="h-[300px]" />
          </CardContent>
        </Card>

        {/* 记录列表 */}
        <Card>
          <CardHeader>
            <CardTitle>记录历史</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      日期
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      血压
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      血糖
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      心率
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      体重
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      睡眠
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      运动
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.record_date}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.blood_pressure || '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.blood_sugar ? (
                          <span className="flex items-center gap-1">
                            {record.blood_sugar}
                            <span className="text-slate-400">mmol/L</span>
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.heart_rate ? (
                          <span className="flex items-center gap-1">
                            {record.heart_rate}
                            <span className="text-slate-400">bpm</span>
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.weight ? (
                          <span className="flex items-center gap-1">
                            {record.weight}
                            <span className="text-slate-400">kg</span>
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.sleep_hours ? (
                          <span className="flex items-center gap-1">
                            {record.sleep_hours}
                            <span className="text-slate-400">小时</span>
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                        {record.exercise_minutes ? (
                          <span className="flex items-center gap-1">
                            {record.exercise_minutes}
                            <span className="text-slate-400">分钟</span>
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/health')({
  component: HealthPage,
});

export default HealthPage;
