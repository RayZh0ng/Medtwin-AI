import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Input, Textarea, Badge, Loading } from '@/components/ui';
import { Stethoscope, Upload, Lightbulb, X, FileText } from 'lucide-react';
import { buildApiUrl, symptomAnalysisApi, uploadApi } from '@/lib/api';
import type { SymptomAnalysis } from '@/types';

export const SymptomPage = () => {
  const [symptomText, setSymptomText] = React.useState('');
  const [duration, setDuration] = React.useState('');
  const [painLevel, setPainLevel] = React.useState<number | undefined>(undefined);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [result, setResult] = React.useState<SymptomAnalysis | null>(null);
  const [history, setHistory] = React.useState<SymptomAnalysis[]>([]);
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await symptomAnalysisApi.list({ limit: 20 });
      setHistory(res.data ?? []);
    } catch { /* ignore */ }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setUploadedFile(file);
    // upload to get URL
    try {
      const res = await uploadApi.upload(file);
      const uploadedUrl = res.data?.url;
      const uploadedKey = res.data?.key;
      setImageUrl(uploadedUrl ?? (uploadedKey ? buildApiUrl(`/upload/preview?key=${uploadedKey}`) : undefined));
    } catch { /* ignore */ }
  };

  const handleAnalyze = async () => {
    if (!symptomText.trim() && !uploadedFile) return;
    setAnalyzing(true);
    try {
      const res = await symptomAnalysisApi.create({
        symptom_text: symptomText,
        image_url: imageUrl,
        duration,
        pain_level: painLevel,
      });
      setResult(res.data);
      loadHistory();
    } catch { /* ignore */ } finally {
      setAnalyzing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setUploadedFile(file);
        uploadApi.upload(file).then((res) => {
          const uploadedUrl = res.data?.url;
          const uploadedKey = res.data?.key;
          setImageUrl(uploadedUrl ?? (uploadedKey ? buildApiUrl(`/upload/preview?key=${uploadedKey}`) : undefined));
        }).catch(() => {});
      }
    }
  };

  const getRiskBadge = (level?: string) => {
    switch (level) {
      case 'low': return <Badge variant="success">低风险</Badge>;
      case 'medium': return <Badge variant="warning">中等风险</Badge>;
      case 'high': return <Badge variant="danger">高风险</Badge>;
      default: return <Badge variant="success">低风险</Badge>;
    }
  };

  const aiResult = result?.ai_result as any;
  const possibleDiseases = aiResult?.possible_conditions ?? aiResult?.possible_diseases ?? [];
  const suggestions = aiResult?.suggestions ?? '';
  const isResultPending =
    !!result &&
    (!Array.isArray(possibleDiseases) || possibleDiseases.length === 0) &&
    !String(suggestions ?? '').trim();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">症状分析</h1>
            <p className="text-slate-500 dark:text-slate-400">AI智能分析您的症状，评估健康风险</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                  className="min-h-[100px]"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="持续时间"
                    placeholder="如：3天"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                  <Input
                    label="疼痛程度 (1-10)"
                    placeholder="1-10"
                    type="number"
                    min={1}
                    max={10}
                    value={painLevel ?? ''}
                    onChange={(e) => setPainLevel(e.target.value ? parseInt(e.target.value) : undefined)}
                  />
                </div>

                {uploadedFile ? (
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 flex-shrink-0">
                      {uploadedFile.type.startsWith('image/') ? (
                        <img src={URL.createObjectURL(uploadedFile)} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><FileText className="w-8 h-8 text-slate-400" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{uploadedFile.name}</p>
                      <p className="text-xs text-slate-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button onClick={() => { setUploadedFile(null); setImageUrl(undefined); }} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded">
                      <X className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-emerald-400'}`}
                    onDragEnter={() => setDragActive(true)}
                    onDragLeave={() => setDragActive(false)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                  >
                    <input type="file" id="symptom-image-drop" className="hidden" accept="image/*" onChange={handleFileChange} />
                    <label htmlFor="symptom-image-drop" className="cursor-pointer">
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-600 dark:text-slate-400">拖拽图片到这里，或 <span className="text-emerald-500">点击上传</span></p>
                      <p className="text-xs text-slate-400 mt-1">支持 JPG、PNG 格式</p>
                    </label>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button onClick={handleAnalyze} disabled={analyzing || (!symptomText.trim() && !uploadedFile)}>
                    {analyzing ? <><Loading size="sm" inline className="mr-2" />分析中...</> : <><Stethoscope className="w-4 h-4 mr-2" />开始分析</>}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {analyzing && (
              <Card className="border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 to-cyan-50/50 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:to-slate-900">
                <CardContent className="py-10">
                  <Loading
                    size="lg"
                    inline={false}
                    label="AI 正在努力分析，请耐心等待"
                    subLabel="我们正在结合症状描述与上传资料生成结论"
                    fullWidth
                  />
                </CardContent>
              </Card>
            )}

            {result && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>分析结果</span>
                    {getRiskBadge(result.risk_level)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isResultPending && (
                    <div className="rounded-xl border border-blue-200/70 bg-blue-50/80 p-4 dark:border-blue-900/40 dark:bg-blue-900/10">
                      <Loading
                        size="md"
                        inline={false}
                        label="AI 分析结果正在生成中"
                        subLabel="当前为排队或处理中状态，请稍后刷新或查看历史记录"
                        fullWidth
                      />
                    </div>
                  )}
                  {Array.isArray(possibleDiseases) && possibleDiseases.length > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 dark:text-white mb-3">可能疾病</h4>
                      <div className="space-y-2">
                        {possibleDiseases.map((disease: any, index: number) => (
                          <div key={index} className="flex items-center gap-3">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-slate-900 dark:text-white">{disease.name}</span>
                                <span className="text-sm text-slate-500">{Math.round((disease.probability ?? 0) * 100)}%</span>
                              </div>
                              <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full" style={{ width: `${Math.round((disease.probability ?? 0) * 100)}%` }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {suggestions && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Lightbulb className="w-5 h-5 text-blue-500 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-blue-800 dark:text-blue-200">建议</h4>
                          <p className="text-sm text-blue-700 dark:text-blue-300 mt-1 whitespace-pre-line">{suggestions}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card>
              <CardHeader><CardTitle>历史记录</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {history.length === 0 && <p className="text-sm text-slate-400 text-center py-4">暂无记录</p>}
                  {history.map((item) => (
                    <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                      onClick={() => setResult(item)}>
                      <p className="text-sm text-slate-900 dark:text-white line-clamp-2">{item.symptom_text}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-slate-400">{String(item.created_at).split('T')[0]}</span>
                        {getRiskBadge(item.risk_level)}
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
