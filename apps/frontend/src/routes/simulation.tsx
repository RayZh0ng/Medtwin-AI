import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Input, Loading } from '@/components/ui';
import { FlaskConical, Play, RotateCcw, TrendingDown, Activity, Droplets } from 'lucide-react';
import type { HealthSimulation } from '@/types';

const mockSimulation: HealthSimulation = {
  id: 1,
  user_id: 1,
  simulation_input: {
    daily_exercise_minutes: 60,
    sleep_hours: 8,
    sugar_intake: 30,
    daily_calories: 2000,
  },
  simulation_result: {
    bmi_change: -1.2,
    blood_pressure_change: '-5/-3',
    disease_risk_change: {
      diabetes: -8,
      heart_disease: -5,
      hypertension: -6,
    },
  },
  created_at: '2024-01-20',
};

export const SimulationPage = () => {
  const [simulationInput, setSimulationInput] = React.useState({
    daily_exercise_minutes: 30,
    sleep_hours: 7,
    sugar_intake: 50,
    daily_calories: 2200,
  });
  const [result, setResult] = React.useState<HealthSimulation | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSimulate = () => {
    setLoading(true);
    setTimeout(() => {
      const mockResult: HealthSimulation = {
        id: 1,
        user_id: 1,
        simulation_input: { ...simulationInput },
        simulation_result: {
          bmi_change: Number(
            (
              (simulationInput.daily_exercise_minutes - 30) * 0.01 -
              (simulationInput.sleep_hours - 7) * 0.1
            ).toFixed(1)
          ),
          blood_pressure_change:
            simulationInput.daily_exercise_minutes > 45
              ? '-5/-3'
              : simulationInput.daily_exercise_minutes > 30
                ? '-3/-2'
                : '0/0',
          disease_risk_change: {
            diabetes: Math.round(
              -(simulationInput.daily_exercise_minutes / 60) * 10 -
                (simulationInput.sugar_intake / 100) * 5
            ),
            heart_disease: Math.round(-(simulationInput.daily_exercise_minutes / 60) * 8),
            hypertension: Math.round(-(simulationInput.sleep_hours - 7) * 5),
          },
        },
        created_at: new Date().toISOString().split('T')[0],
      };
      setResult(mockResult);
      setLoading(false);
    }, 2000);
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

  return (
    <Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">健康模拟</h1>
            <p className="text-slate-500 dark:text-slate-400">模拟不同生活方式对健康的影响</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 输入表单 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-emerald-500" />
                模拟参数设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Input
                label="每日运动时间"
                type="number"
                value={simulationInput.daily_exercise_minutes}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    daily_exercise_minutes: parseInt(e.target.value) || 0,
                  })
                }
              />
              <Input
                label="每日睡眠时间"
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
                label="每日糖分摄入量"
                type="number"
                value={simulationInput.sugar_intake}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    sugar_intake: parseInt(e.target.value) || 0,
                  })
                }
              />
              <Input
                label="每日热量摄入"
                type="number"
                value={simulationInput.daily_calories}
                onChange={(e) =>
                  setSimulationInput({
                    ...simulationInput,
                    daily_calories: parseInt(e.target.value) || 0,
                  })
                }
              />
              <div className="flex gap-3">
                <Button className="flex-1" onClick={handleSimulate} disabled={loading}>
                  {loading ? (
                    <>
                      <Loading size="sm" className="mr-2" />
                      模拟中...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      开始模拟
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 模拟结果 */}
          <div className="space-y-6">
            {result ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>模拟结果</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingDown className="w-4 h-4 text-emerald-500" />
                          <span className="text-sm text-emerald-700 dark:text-emerald-300">
                            BMI变化
                          </span>
                        </div>
                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                          {result.simulation_result.bmi_change > 0 ? '+' : ''}
                          {result.simulation_result.bmi_change}
                        </p>
                      </div>
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Activity className="w-4 h-4 text-blue-500" />
                          <span className="text-sm text-blue-700 dark:text-blue-300">血压变化</span>
                        </div>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          {result.simulation_result.blood_pressure_change}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>疾病风险变化</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(result.simulation_result.disease_risk_change).map(
                      ([key, value]) => {
                        const labels: Record<string, string> = {
                          diabetes: '糖尿病',
                          heart_disease: '心脏病',
                          hypertension: '高血压',
                        };
                        const icons: Record<string, typeof Droplets> = {
                          diabetes: Droplets,
                          heart_disease: Activity,
                          hypertension: TrendingDown,
                        };
                        const Icon = icons[key];
                        return (
                          <div key={key} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Icon className="w-4 h-4 text-slate-500" />
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                  {labels[key]}
                                </span>
                              </div>
                              <span
                                className={`text-sm font-bold ${value < 0 ? 'text-emerald-500' : 'text-red-500'}`}
                              >
                                {value > 0 ? '+' : ''}
                                {value}%
                              </span>
                            </div>
                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${value < 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                                style={{ width: `${Math.abs(value)}%` }}
                              />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <FlaskConical className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400">
                    设置参数后点击"开始模拟"查看结果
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
