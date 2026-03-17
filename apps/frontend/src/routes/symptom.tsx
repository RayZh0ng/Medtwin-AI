import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  Button,
  Textarea,
  Badge,
  Loading,
} from '@/components/ui';
import { Stethoscope, Upload, Image, AlertTriangle, CheckCircle, Lightbulb } from 'lucide-react';
import type { SymptomAnalysis } from '@/types';

const mockAnalyses: SymptomAnalysis[] = [
  {
    id: 1,
    user_id: 1,
    symptom_text: '最近经常头痛，尤其是早上起床后，伴有轻微恶心',
    ai_result: {
      possible_diseases: [
        { name: '紧张性头痛', probability: 75 },
        { name: '偏头痛', probability: 45 },
        { name: '高血压', probability: 30 },
      ],
      risk_level: 'medium',
      suggestions: '建议保证充足睡眠，减少压力。如症状持续或加重，建议就医检查血压和头部CT。',
    },
    created_at: '2024-01-18',
  },
];

export const SymptomPage = () => {
  const [symptomText, setSymptomText] = React.useState('');
  const [analyzing, setAnalyzing] = React.useState(false);
  const [result, setResult] = React.useState<SymptomAnalysis | null>(null);
  const [history] = React.useState<SymptomAnalysis[]>(mockAnalyses);

  const handleAnalyze = async () => {
    if (!symptomText.trim()) return;
    setAnalyzing(true);
    // 模拟AI分析
    setTimeout(() => {
      const analysis: SymptomAnalysis = {
        id: history.length + 1,
        user_id: 1,
        symptom_text: symptomText,
        ai_result: {
          possible_diseases: [
            { name: '普通感冒', probability: 60 },
            { name: '过敏性鼻炎', probability: 40 },
            { name: '上呼吸道感染', probability: 35 },
          ],
          risk_level: 'low',
          suggestions: '建议多休息，保持室内空气流通。如症状加重，请及时就医。',
        },
        created_at: new Date().toISOString().split('T')[0],
      };
      setResult(analysis);
      setAnalyzing(false);
    }, 2000);
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'low':
        return <Badge variant="success">低风险</Badge>;
      case 'medium':
        return <Badge variant="warning">中等风险</Badge>;
      case 'high':
        return <Badge variant="danger">高风险</Badge>;
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">症状分析</h1>
            <p className="text-slate-500 dark:text-slate-400">AI智能分析您的症状，评估健康风险</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 分析表单 */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-emerald-500" />
                  症状描述
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="请详细描述您的症状，例如：头痛、咳嗽、发热等，包括持续时间、频率和伴随症状..."
                  value={symptomText}
                  onChange={(e) => setSymptomText(e.target.value)}
                  className="min-h-[150px]"
                />
                <div className="flex items-center justify-between">
                  <Button variant="outline">
                    <Image className="w-4 h-4 mr-2" />
                    上传图片
                  </Button>
                  <Button onClick={handleAnalyze} disabled={analyzing || !symptomText.trim()}>
                    {analyzing ? (
                      <>
                        <Loading size="sm" className="mr-2" />
                        分析中...
                      </>
                    ) : (
                      <>
                        <Stethoscope className="w-4 h-4 mr-2" />
                        开始分析
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 分析结果 */}
            {result && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>分析结果</span>
                    {getRiskBadge(result.ai_result.risk_level)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-900 dark:text-white mb-3">可能疾病</h4>
                    <div className="space-y-2">
                      {result.ai_result.possible_diseases.map((disease, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-slate-900 dark:text-white">
                                {disease.name}
                              </span>
                              <span className="text-sm text-slate-500">{disease.probability}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
                                style={{ width: `${disease.probability}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-blue-500 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-800 dark:text-blue-200">建议</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                          {result.ai_result.suggestions}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* 历史记录 */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>历史记录</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                      onClick={() => setResult(item)}
                    >
                      <p className="text-sm text-slate-900 dark:text-white line-clamp-2">
                        {item.symptom_text}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-slate-400">{item.created_at}</span>
                        {getRiskBadge(item.ai_result.risk_level)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/symptom')({
  component: SymptomPage,
});

export default SymptomPage;
