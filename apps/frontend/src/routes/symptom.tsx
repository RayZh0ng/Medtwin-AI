import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Input, Textarea, Badge, Loading } from '@/components/ui';
import { Stethoscope, Upload, Lightbulb, X, FileText, Calendar, Sparkles, ListChecks, AlertCircle } from 'lucide-react';
import { buildApiUrl, symptomAnalysisApi, uploadApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { SymptomAnalysis, SymptomAnalysisDetail } from '@/types';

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
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [detailData, setDetailData] = React.useState<SymptomAnalysisDetail | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [detailError, setDetailError] = React.useState('');
  const [detailRetryId, setDetailRetryId] = React.useState<number | null>(null);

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

  const resolveImageSrc = (url?: string | null) => {
    if (!url) return undefined;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return buildApiUrl(url.startsWith('/') ? url.slice(1) : url);
  };

  const closeHistoryDetail = React.useCallback(() => {
    setDetailOpen(false);
    setDetailData(null);
    setDetailError('');
    setDetailRetryId(null);
    setDetailLoading(false);
  }, []);

  React.useEffect(() => {
    if (!detailOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeHistoryDetail();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailOpen, closeHistoryDetail]);

  const fetchHistoryDetail = async (id: number) => {
    setDetailLoading(true);
    setDetailError('');
    setDetailData(null);
    setDetailRetryId(id);
    try {
      const res = await symptomAnalysisApi.getDetail(id);
      setDetailData(res.data);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setDetailError(msg ?? '加载详情失败，请稍后重试');
    } finally {
      setDetailLoading(false);
    }
  };

  const openHistoryDetail = (item: SymptomAnalysis) => {
    setDetailOpen(true);
    void fetchHistoryDetail(item.id);
  };

  const aiResult = result?.ai_result as any;
  const possibleDiseases = aiResult?.possible_conditions ?? aiResult?.possible_diseases ?? [];
  const suggestions = aiResult?.suggestions ?? '';
  const isResultPending =
    !!result &&
    (!Array.isArray(possibleDiseases) || possibleDiseases.length === 0) &&
    !String(suggestions ?? '').trim();

  const detailRisk = detailData?.analysis?.risk_level;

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
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      className={cn(
                        'group rounded-xl border border-transparent p-3 transition-all cursor-pointer',
                        'bg-slate-50 dark:bg-slate-800/50 hover:border-emerald-200/80 hover:bg-white hover:shadow-md',
                        'dark:hover:border-emerald-900/50 dark:hover:bg-slate-800'
                      )}
                      onClick={() => openHistoryDetail(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openHistoryDetail(item);
                        }
                      }}
                    >
                      <p className="text-sm text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                        {item.symptom_text}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-slate-400">{String(item.created_at).split('T')[0]}</span>
                        {getRiskBadge(item.risk_level)}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">点击查看完整症状与分析详情</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {detailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="symptom-detail-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px]"
            aria-label="关闭详情"
            onClick={closeHistoryDetail}
          />
          <div
            className={cn(
              'relative z-10 flex w-full max-w-4xl max-h-[min(90vh,920px)] flex-col overflow-hidden rounded-2xl',
              'border border-slate-200/90 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900'
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-shrink-0 border-b border-slate-100 bg-gradient-to-r from-emerald-50/95 via-white to-cyan-50/60 px-5 py-4 dark:border-slate-800 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <h2 id="symptom-detail-title" className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    记录详情
                  </h2>
                  {detailData?.created_at && (
                    <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      {String(detailData.created_at).replace('T', ' ').slice(0, 16)}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {!detailLoading && (detailData || detailError) &&
                    getRiskBadge(detailData ? (detailRisk ?? undefined) : undefined)}
                  <button
                    type="button"
                    onClick={closeHistoryDetail}
                    className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    aria-label="关闭"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
              {detailLoading && (
                <div className="py-12">
                  <Loading
                    size="lg"
                    inline={false}
                    label="正在加载详情"
                    subLabel="从服务器获取完整症状与 AI 分析结果"
                    fullWidth
                  />
                </div>
              )}

              {!detailLoading && detailError && (
                <div className="space-y-4 rounded-xl border border-red-200/80 bg-red-50/90 p-5 dark:border-red-900/40 dark:bg-red-950/30">
                  <div className="flex gap-3">
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
                    <p className="text-sm text-red-800 dark:text-red-200">{detailError}</p>
                  </div>
                  {detailRetryId != null && (
                    <Button variant="outline" size="sm" onClick={() => void fetchHistoryDetail(detailRetryId)}>
                      重试
                    </Button>
                  )}
                </div>
              )}

              {!detailLoading && detailData && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card className="border-slate-200/90 shadow-sm dark:border-slate-700">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Stethoscope className="h-5 w-5 text-emerald-500" />
                        症状描述
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {detailData.symptom.text?.trim() || '（无文字描述）'}
                      </p>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                          <p className="text-xs text-slate-500 dark:text-slate-400">持续时间</p>
                          <p className="font-medium text-slate-900 dark:text-white">{detailData.symptom.duration || '—'}</p>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                          <p className="text-xs text-slate-500 dark:text-slate-400">疼痛程度</p>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {detailData.symptom.pain_level != null ? `${detailData.symptom.pain_level} / 10` : '—'}
                          </p>
                        </div>
                      </div>
                      {resolveImageSrc(detailData.symptom.image_url) && (
                        <div>
                          <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">附件图片</p>
                          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                            <img
                              src={resolveImageSrc(detailData.symptom.image_url)}
                              alt="症状附图"
                              className="max-h-64 w-full object-contain bg-slate-50 dark:bg-slate-800/50"
                            />
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    <Card className="border-slate-200/90 shadow-sm dark:border-slate-700">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Sparkles className="h-5 w-5 text-cyan-500" />
                          分析结果
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {detailData.analysis.raw && typeof detailData.analysis.raw.error === 'string' && (
                          <div className="rounded-lg border border-amber-200/80 bg-amber-50/90 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                            <p className="font-medium">分析异常</p>
                            <p className="mt-1 opacity-90">{detailData.analysis.raw.error}</p>
                            {detailData.analysis.raw.detail != null && (
                              <p className="mt-2 text-xs opacity-75 break-all">{String(detailData.analysis.raw.detail)}</p>
                            )}
                          </div>
                        )}

                        {Array.isArray(detailData.analysis.possible_conditions) &&
                          detailData.analysis.possible_conditions.length > 0 && (
                            <div>
                              <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">可能疾病</h4>
                              <ul className="space-y-3">
                                {detailData.analysis.possible_conditions.map((disease, index) => (
                                  <li key={`${disease.name}-${index}`} className="rounded-lg border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-sm font-medium text-slate-900 dark:text-white">{disease.name}</span>
                                      <span className="text-sm tabular-nums text-slate-500">
                                        {Math.round((disease.probability ?? 0) * 100)}%
                                      </span>
                                    </div>
                                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                      <div
                                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600"
                                        style={{ width: `${Math.min(100, Math.round((disease.probability ?? 0) * 100))}%` }}
                                      />
                                    </div>
                                    {disease.description && (
                                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                        {disease.description}
                                      </p>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        {(detailData.suggestions_text?.trim() ||
                          (detailData.analysis.suggestions_list && detailData.analysis.suggestions_list.length > 0)) && (
                          <div className="rounded-xl border border-blue-100 bg-blue-50/80 p-4 dark:border-blue-900/40 dark:bg-blue-950/25">
                            <div className="flex items-start gap-3">
                              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
                              <div className="min-w-0 space-y-2">
                                <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-200">健康建议</h4>
                                {detailData.suggestions_text?.trim() && (
                                  <p className="text-sm leading-relaxed whitespace-pre-line text-blue-800/95 dark:text-blue-100/90">
                                    {detailData.suggestions_text}
                                  </p>
                                )}
                                {detailData.analysis.suggestions_list && detailData.analysis.suggestions_list.length > 0 && (
                                  <ul className="list-inside list-disc space-y-1 text-sm text-blue-800 dark:text-blue-200/90">
                                    {detailData.analysis.suggestions_list.map((line, i) => (
                                      <li key={i}>{line}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {detailData.analysis.recommended_actions && detailData.analysis.recommended_actions.length > 0 && (
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-900/35 dark:bg-emerald-950/20">
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                              <ListChecks className="h-4 w-4" />
                              推荐行动
                            </div>
                            <ul className="space-y-2">
                              {detailData.analysis.recommended_actions.map((action, i) => (
                                <li
                                  key={i}
                                  className="flex gap-2 text-sm text-emerald-900/95 dark:text-emerald-100/90"
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300">
                                    {i + 1}
                                  </span>
                                  <span className="pt-0.5 leading-relaxed">{action}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {!detailData.analysis.possible_conditions?.length &&
                          !detailData.suggestions_text?.trim() &&
                          !(detailData.analysis.suggestions_list && detailData.analysis.suggestions_list.length) &&
                          !(detailData.analysis.recommended_actions && detailData.analysis.recommended_actions.length) &&
                          !detailData.analysis.raw?.error && (
                            <p className="text-center text-sm text-slate-400 py-6">暂无结构化分析结果，可稍后重试分析。</p>
                          )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export const Route = createFileRoute('/symptom')({
  component: SymptomPage,
});

export default SymptomPage;
