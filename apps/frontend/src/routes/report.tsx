import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Badge, Loading } from '@/components/ui';
import {
  Upload,
  FileText,
  Download,
  Eye,
  Calendar,
  AlertTriangle,
  CheckCircle,
  X,
  File,
  Image,
  Sparkles,
  ListChecks,
} from 'lucide-react';
import { medicalReportsApi, uploadApi } from '@/lib/api';
import type { MedicalReport } from '@/types';

export const ReportPage = () => {
  const [reports, setReports] = React.useState<MedicalReport[]>([]);
  const [selectedReport, setSelectedReport] = React.useState<MedicalReport | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const [uploadSuccess, setUploadSuccess] = React.useState(false);
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);
  const [viewingReport, setViewingReport] = React.useState<MedicalReport | null>(null);
  const [downloadingReportId, setDownloadingReportId] = React.useState<number | null>(null);

  React.useEffect(() => { loadReports(); }, []);
  const loadReports = async () => {
    try {
      const res = await medicalReportsApi.list({ limit: 30 });
      setReports(res.data ?? []);
    } catch { /* ignore */ }
  };

  const closeModal = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsUploadModalOpen(false);
      setIsClosing(false);
      setUploadSuccess(false);
      setUploadedFile(null);
      setIsUploading(false);
    }, 200);
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'text-slate-500';
    if (score >= 80) return 'text-emerald-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreBg = (score?: number) => {
    if (!score) return 'bg-slate-100 dark:bg-slate-800';
    if (score >= 80) return 'bg-emerald-100 dark:bg-emerald-900/30';
    if (score >= 60) return 'bg-amber-100 dark:bg-amber-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  const categoryLabels: Array<{ key: keyof NonNullable<MedicalReport['parsed_data']>; label: string }> = [
    { key: 'blood_glucose', label: '血糖' },
    { key: 'cholesterol', label: '血脂' },
    { key: 'uric_acid', label: '尿酸' },
    { key: 'liver_function', label: '肝功能' },
    { key: 'blood_routine', label: '血常规' },
    { key: 'urine_routine', label: '尿常规' },
    { key: 'other', label: '其他项目' },
  ];

  const scoreLevel = (score?: number) => {
    if (!score) return '待评估';
    if (score >= 80) return '状态良好';
    if (score >= 60) return '轻中度风险';
    return '需重点关注';
  };

  const getCategoryContent = (
    report: MedicalReport,
    key: keyof NonNullable<MedicalReport['parsed_data']>
  ) => {
    const value = report.parsed_data?.[key] as { content?: string } | Record<string, unknown> | undefined;
    if (!value || typeof value !== 'object') return '';
    if (typeof (value as { content?: string }).content === 'string') {
      return ((value as { content?: string }).content ?? '').trim();
    }
    return '';
  };
  const getReportUrl = (report?: MedicalReport | null) => {
    const raw = report?.report_url?.trim();
    if (!raw) return '';
    return raw;
  };

  const getReportExt = (report?: MedicalReport | null) => {
    const fromType = (report?.file_type ?? '').toLowerCase().replace(/^\./, '');
    if (fromType) return fromType;
    const source = report?.report_name || report?.report_url || '';
    const m = source.toLowerCase().match(/\.([a-z0-9]+)(?:$|\?)/i);
    return m?.[1] ?? '';
  };

  const getPreviewKind = (report?: MedicalReport | null): 'pdf' | 'image' | 'unsupported' => {
    const ext = getReportExt(report);
    if (ext === 'pdf') return 'pdf';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'].includes(ext)) return 'image';
    return 'unsupported';
  };

  const downloadReport = async (report?: MedicalReport | null) => {
    const url = getReportUrl(report);
    if (!url) return;
    setDownloadingReportId(Number(report?.id ?? -1));
    try {
      const fileName = report?.report_name?.trim() || `medical-report.${getReportExt(report) || 'file'}`;
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } finally {
      setDownloadingReportId(null);
    }
  };

  const openInNewTab = (report?: MedicalReport | null) => {
    const url = getReportUrl(report);
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  const isReportPending = (report: MedicalReport) => {
    const explicitPending = (report.status ?? '').toLowerCase() === 'pending';
    const hasStructuredResult =
      (report.abnormal_indicators?.length ?? 0) > 0 ||
      (report.recommendations?.length ?? 0) > 0 ||
      typeof report.summary === 'string' ||
      typeof report.parsed_data?.summary === 'string' ||
      typeof report.parsed_data?.health_score === 'number' ||
      typeof report.health_score === 'number';
    return explicitPending || !hasStructuredResult;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">体检报告</h1>
            <p className="text-slate-500 dark:text-slate-400">上传和管理您的体检报告</p>
          </div>
          <Button onClick={() => { setIsUploadModalOpen(true); setIsClosing(false); setUploadSuccess(false); }}>
            <Upload className="w-4 h-4 mr-2" />
            上传报告
          </Button>
        </div>

        {reports.some((r) => (r.risk_warnings?.length ?? 0) > 0) && (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-amber-800 dark:text-amber-200">健康风险提示</h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    您最近的体检报告显示以下指标异常，请注意：
                    {reports.flatMap((r) => r.risk_warnings ?? []).slice(0, 3).join('、')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-400">暂无报告，上传第一份体检报告开始分析</div>
          )}
          {reports.map((report) => {
            const score = report.health_score ?? report.parsed_data?.health_score ?? 0;
            const pending = isReportPending(report);
            return (
              <Card key={report.id} onClick={() => setSelectedReport(report)}
                className={selectedReport?.id === report.id ? 'ring-2 ring-emerald-500' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-emerald-500" />
                    </div>
                    <Badge variant={pending ? 'info' : score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger'}>
                      {pending ? '分析中' : `${score}分`}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{report.report_name ?? '体检报告'}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <Calendar className="w-4 h-4" />
                    {String(report.created_at).split('T')[0]}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <Badge variant={pending ? 'info' : (report.risk_warnings?.length ?? 0) > 0 ? 'warning' : 'success'}>
                      {pending ? 'AI处理中' : (report.risk_warnings?.length ?? 0) > 0 ? '存在异常' : '全部正常'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setViewingReport(report); }}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadReport(report);
                        }}
                        disabled={downloadingReportId === Number(report.id)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {selectedReport && (
          <Card>
            <CardHeader><CardTitle>报告详情 - {String(selectedReport.created_at).split('T')[0]}</CardTitle></CardHeader>
            <CardContent>
              {isReportPending(selectedReport) && (
                <div className="mb-6 rounded-xl border border-blue-200/70 bg-blue-50/80 p-4 dark:border-blue-900/40 dark:bg-blue-900/10">
                  <Loading
                    size="md"
                    inline={false}
                    label="AI 解读结果生成中"
                    subLabel="报告已接收，正在提取指标与生成健康结论"
                    fullWidth
                  />
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                <div className="lg:col-span-1">
                  <div
                    className={`${getScoreBg(selectedReport.health_score ?? selectedReport.parsed_data?.health_score)} rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700/70`}
                  >
                    <div className="text-sm text-slate-500 dark:text-slate-400 mb-2">综合健康评分</div>
                    <div
                      className={`text-5xl font-bold tracking-tight ${getScoreColor(selectedReport.health_score ?? selectedReport.parsed_data?.health_score)}`}
                    >
                      {selectedReport.health_score ?? selectedReport.parsed_data?.health_score ?? 0}
                    </div>
                    <div className="mt-3">
                      <Badge
                        variant={
                          (selectedReport.health_score ?? selectedReport.parsed_data?.health_score ?? 0) >= 80
                            ? 'success'
                            : (selectedReport.health_score ?? selectedReport.parsed_data?.health_score ?? 0) >= 60
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {scoreLevel(selectedReport.health_score ?? selectedReport.parsed_data?.health_score)}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/70 p-6 bg-white/70 dark:bg-slate-900/40">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">报告总结</h3>
                    </div>
                    <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                      {selectedReport.summary ??
                        selectedReport.parsed_data?.summary ??
                        '暂无总结，系统正在整理体检报告重点。'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                <div className="rounded-2xl border border-amber-200/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-900/10 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <h3 className="font-semibold text-amber-900 dark:text-amber-200">异常参数</h3>
                  </div>
                  {(selectedReport.abnormal_indicators ?? []).length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {(selectedReport.abnormal_indicators ?? []).map((item, index) => (
                        <Badge key={`${item}-${index}`} variant="warning">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600 dark:text-slate-300">未识别到明确异常参数。</p>
                  )}
                </div>

                <div className="rounded-2xl border border-red-200/80 dark:border-red-800/70 bg-red-50/80 dark:bg-red-900/10 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <h3 className="font-semibold text-red-900 dark:text-red-200">风险提示</h3>
                  </div>
                  {(selectedReport.risk_warnings ?? []).length > 0 ? (
                    <ul className="space-y-2">
                      {(selectedReport.risk_warnings ?? []).map((warning, index) => (
                        <li key={`${warning}-${index}`} className="text-sm text-red-800 dark:text-red-200">
                          {index + 1}. {warning}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-600 dark:text-slate-300">暂无额外风险警告。</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-900/10 p-5 mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <ListChecks className="w-4 h-4 text-emerald-500" />
                  <h3 className="font-semibold text-emerald-900 dark:text-emerald-200">行动建议</h3>
                </div>
                {(selectedReport.recommendations ?? selectedReport.parsed_data?.recommendations ?? []).length > 0 ? (
                  <ul className="space-y-2">
                    {(selectedReport.recommendations ?? selectedReport.parsed_data?.recommendations ?? []).map((tip, index) => (
                      <li key={`${tip}-${index}`} className="text-sm text-emerald-900 dark:text-emerald-200">
                        {index + 1}. {tip}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-300">暂无建议内容。</p>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-3">分项解读</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {categoryLabels.map((item) => {
                    const content = getCategoryContent(selectedReport, item.key);
                    return (
                      <div
                        key={String(item.key)}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/40"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-slate-900 dark:text-white">{item.label}</span>
                          {content && content !== '未提供' ? (
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                          )}
                        </div>
                        <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                          {content || '未提供'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${isClosing ? 'opacity-0' : 'opacity-100'}`} onClick={closeModal} />
          <div className={`relative bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden transition-all duration-200 ${isClosing ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">上传体检报告</h2>
              <Button variant="ghost" size="sm" className="p-1" onClick={closeModal}><X className="w-5 h-5" /></Button>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">支持上传 PDF、图片等格式，AI 将自动解读</p>
              <div className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'}`}
                onDragEnter={() => setDragActive(true)}
                onDragLeave={() => setDragActive(false)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); setDragActive(false); const files = e.dataTransfer.files; if (files?.[0]) setUploadedFile(files[0]); }}>
                <input type="file" id="file-upload" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => setUploadedFile(e.target.files?.[0] ?? null)} />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                      <Upload className="w-6 h-6 text-emerald-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">点击或拖拽文件到此处上传</p>
                    <p className="text-xs text-slate-500">最大支持 10MB</p>
                  </div>
                </label>
              </div>
              {uploadedFile && (
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                  {uploadedFile.type.includes('image') ? <Image className="w-5 h-5 text-blue-500" /> : <File className="w-5 h-5 text-blue-500" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{uploadedFile.name}</p>
                    <p className="text-xs text-slate-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <Button variant="ghost" size="sm" className="p-1" onClick={() => setUploadedFile(null)}><X className="w-4 h-4" /></Button>
                </div>
              )}
              {!uploadSuccess ? (
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={closeModal}>取消</Button>
                  <Button className="flex-1" disabled={!uploadedFile || isUploading} onClick={async () => {
                    if (!uploadedFile) return;
                    setIsUploading(true);
                    try {
                      const uploadRes = await uploadApi.upload(uploadedFile);
                      const fileUrl = uploadRes.data?.url ?? uploadRes.data?.key;
                      const fileType = uploadedFile.name.split('.').pop() ?? '';
                      await medicalReportsApi.create({ report_name: uploadedFile.name, report_url: fileUrl, file_type: fileType });
                      setUploadSuccess(true);
                      setTimeout(() => { closeModal(); loadReports(); }, 1500);
                    } catch { /* ignore */ } finally { setIsUploading(false); }
                  }}>
                    {isUploading ? (
                      <>
                        <Loading size="sm" inline className="mr-2" />
                        上传中...
                      </>
                    ) : (
                      '开始上传'
                    )}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                  </div>
                  <Loading
                    size="md"
                    inline={false}
                    label="AI 正在努力分析，请耐心等待"
                    subLabel="文件上传成功，正在解读您的体检报告"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {viewingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setViewingReport(null)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-4xl h-[80vh] mx-4 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">查看原报告</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{viewingReport.report_name ?? '未命名报告'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => openInNewTab(viewingReport)}>
                  <Eye className="w-4 h-4 mr-1" />
                  新窗口打开
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadReport(viewingReport)}
                  disabled={downloadingReportId === Number(viewingReport.id)}
                >
                  <Download className="w-4 h-4 mr-1" />
                  下载
                </Button>
                <Button variant="ghost" size="sm" className="p-1" onClick={() => setViewingReport(null)}><X className="w-5 h-5" /></Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {getPreviewKind(viewingReport) === 'pdf' && getReportUrl(viewingReport) ? (
                <iframe
                  title={viewingReport.report_name ?? '体检报告'}
                  src={getReportUrl(viewingReport)}
                  className="w-full h-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white"
                />
              ) : null}
              {getPreviewKind(viewingReport) === 'image' && getReportUrl(viewingReport) ? (
                <div className="h-full w-full flex items-center justify-center">
                  <img
                    src={getReportUrl(viewingReport)}
                    alt={viewingReport.report_name ?? '体检报告图片'}
                    className="max-w-full max-h-full object-contain rounded-lg border border-slate-200 dark:border-slate-700"
                  />
                </div>
              ) : null}
              {(!getReportUrl(viewingReport) || getPreviewKind(viewingReport) === 'unsupported') && (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400 text-center">
                  <FileText className="w-16 h-16 mb-4" />
                  <p className="font-medium mb-2">暂不支持该格式的内嵌预览</p>
                  <p className="text-sm mb-4">请使用“新窗口打开”或“下载”查看原报告</p>
                  <Button variant="outline" onClick={() => downloadReport(viewingReport)}>
                    <Download className="w-4 h-4 mr-2" />
                    下载原报告
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export const Route = createFileRoute('/report')({
  component: ReportPage,
});

export default ReportPage;
