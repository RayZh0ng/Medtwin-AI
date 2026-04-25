import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Input } from '@/components/ui';
import {
  Activity,
  Heart,
  Droplets,
  Flame,
  Moon,
  Plus,
  Calendar,
  Trash2,
} from 'lucide-react';
import { Line } from '@antv/g2plot';
import { healthRecordsApi } from '@/lib/api';
import type { HealthRecord, HealthStatistics } from '@/types';

const healthFields = [
  { key: 'blood_pressure', label: '血压', unit: 'mmHg', icon: Activity, normal: '90-140/60-90' },
  { key: 'blood_sugar', label: '血糖', unit: 'mmol/L', icon: Droplets, normal: '3.9-6.1' },
  { key: 'heart_rate', label: '心率', unit: 'bpm', icon: Heart, normal: '60-100' },
  { key: 'weight', label: '体重', unit: 'kg', icon: Flame, normal: '标准范围' },
  { key: 'sleep_hours', label: '睡眠', unit: '小时', icon: Moon, normal: '7-9' },
  { key: 'exercise_minutes', label: '运动', unit: '分钟', icon: Flame, normal: '≥30' },
];

export const HealthPage = () => {
  const [records, setRecords] = React.useState<HealthRecord[]>([]);
  const [stats, setStats] = React.useState<HealthStatistics | null>(null);
  const [loading, setLoading] = React.useState(true);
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

  const loadData = async () => {
    setLoading(true);
    try {
      const [recordsRes, statsRes] = await Promise.all([
        healthRecordsApi.list({ limit: 30 }),
        healthRecordsApi.statistics(),
      ]);
      setRecords(recordsRes.data);
      setStats(statsRes.data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { loadData(); }, []);

  React.useEffect(() => {
    if (chartRef && records.length > 0) {
      const chart = new Line(chartRef, {
        data: records.slice().reverse().map((r) => ({
          date: typeof r.record_date === 'string' ? r.record_date.split('T')[0] : String(r.record_date),
          value: r.blood_sugar ?? 0,
        })),
        xField: 'date',
        yField: 'value',
        smooth: true,
        color: '#10b981',
        point: { size: 4, shape: 'circle' },
        xAxis: { line: null, tickLine: null },
        yAxis: { grid: { line: { style: { lineDash: [4, 4] } } } },
      });
      chart.render();
      return () => chart.destroy();
    }
  }, [records, chartRef]);

  const handleAddRecord = async () => {
    try {
      await healthRecordsApi.create({
        blood_pressure: newRecord.blood_pressure || undefined,
        blood_sugar: newRecord.blood_sugar ? parseFloat(newRecord.blood_sugar) : undefined,
        heart_rate: newRecord.heart_rate ? parseInt(newRecord.heart_rate) : undefined,
        weight: newRecord.weight ? parseFloat(newRecord.weight) : undefined,
        sleep_hours: newRecord.sleep_hours ? parseFloat(newRecord.sleep_hours) : undefined,
        exercise_minutes: newRecord.exercise_minutes ? parseInt(newRecord.exercise_minutes) : undefined,
      });
      setShowAddForm(false);
      setNewRecord({ blood_pressure: '', blood_sugar: '', heart_rate: '', weight: '', sleep_hours: '', exercise_minutes: '' });
      loadData();
    } catch { /* ignore */ }
  };

  const handleDeleteRecord = async (id: number) => {
    try {
      await healthRecordsApi.delete(id);
      loadData();
    } catch { /* ignore */ }
  };

  const getAverage = (key: keyof HealthRecord) => {
    if (!stats) return '0';
    const map: Record<string, number | null> = {
      blood_sugar: stats.avg_blood_sugar,
      heart_rate: stats.avg_heart_rate,
      weight: stats.avg_weight,
      sleep_hours: stats.avg_sleep_hours,
      exercise_minutes: stats.avg_exercise_minutes,
    };
    const v = map[key];
    return v !== null && v !== undefined ? Number(v).toFixed(1) : '0';
  };

  const formatDate = (d: string | Date) =>
    typeof d === 'string' ? d.split('T')[0] : d.toISOString().split('T')[0];

  return (
    <Layout>
      <div className="space-y-6">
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

        {showAddForm && (
          <Card>
            <CardHeader><CardTitle>添加新记录</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <Input label="血压" placeholder="120/80" value={newRecord.blood_pressure}
                  onChange={(e) => setNewRecord({ ...newRecord, blood_pressure: e.target.value })} />
                <Input label="血糖" placeholder="5.6" type="number" value={newRecord.blood_sugar}
                  onChange={(e) => setNewRecord({ ...newRecord, blood_sugar: e.target.value })} />
                <Input label="心率" placeholder="72" type="number" value={newRecord.heart_rate}
                  onChange={(e) => setNewRecord({ ...newRecord, heart_rate: e.target.value })} />
                <Input label="体重" placeholder="70" type="number" value={newRecord.weight}
                  onChange={(e) => setNewRecord({ ...newRecord, weight: e.target.value })} />
                <Input label="睡眠" placeholder="7.5" type="number" value={newRecord.sleep_hours}
                  onChange={(e) => setNewRecord({ ...newRecord, sleep_hours: e.target.value })} />
                <Input label="运动" placeholder="30" type="number" value={newRecord.exercise_minutes}
                  onChange={(e) => setNewRecord({ ...newRecord, exercise_minutes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <Button variant="secondary" onClick={() => setShowAddForm(false)}>取消</Button>
                <Button onClick={handleAddRecord}>保存</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {healthFields.map((field) => {
            const Icon = field.icon;
            const value = getAverage(field.key as keyof HealthRecord);
            return (
              <Card key={field.key}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm text-slate-500 dark:text-slate-400">{field.label}</span>
                  </div>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">
                    {value}<span className="text-sm font-normal ml-1">{field.unit}</span>
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">正常: {field.normal}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader><CardTitle>血糖趋势</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[300px] flex items-center justify-center text-slate-400">加载中...</div>
            ) : records.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-slate-400">暂无数据</div>
            ) : (
              <div ref={setChartRef} className="h-[300px]" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>记录历史</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      <Calendar className="w-4 h-4 inline mr-1" />日期
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">血压</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">血糖</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">心率</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">体重</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">睡眠</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">运动</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{formatDate(record.record_date)}</td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{record.blood_pressure || '-'}</td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{record.blood_sugar ? `${record.blood_sugar} mmol/L` : '-'}</td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{record.heart_rate ? `${record.heart_rate} bpm` : '-'}</td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{record.weight ? `${record.weight} kg` : '-'}</td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{record.sleep_hours ? `${record.sleep_hours}h` : '-'}</td>
                      <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">{record.exercise_minutes ? `${record.exercise_minutes}min` : '-'}</td>
                      <td className="py-3 px-4">
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteRecord(record.id)}>
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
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
