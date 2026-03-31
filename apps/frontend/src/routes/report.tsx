import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Badge } from '@/components/ui';
import { Upload, FileText, Download, Eye, Calendar, AlertTriangle, CheckCircle, X, File, Image } from 'lucide-react';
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

  const indicators = selectedReport?.parsed_data?.indicators ?? [];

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
            const score = report.parsed_data?.health_score ?? report.health_score ?? 0;
            return (
              <Card key={report.id} hover onClick={() => setSelectedReport(report)}
                className={selectedReport?.id === report.id ? 'ring-2 ring-emerald-500' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-emerald-500" />
                    </div>
                    <Badge variant={score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger'}>{score}分</Badge>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{report.report_name ?? '体检报告'}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <Calendar className="w-4 h-4" />
                    {String(report.created_at).split('T')[0]}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <Badge variant={(report.risk_warnings?.length ?? 0) > 0 ? 'warning' : 'success'}>
                      {(report.risk_warnings?.length ?? 0) > 0 ? '存在异常' : '全部正常'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setViewingReport(report); }}>
                        <Eye className="w-4 h-4" />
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
              <div className="flex items-center justify-center mb-8">
                <div className={`${getScoreBg(selectedReport.parsed_data?.health_score)} w-32 h-32 rounded-full flex flex-col items-center justify-center`}>
                  <span className={`text-4xl font-bold ${getScoreColor(selectedReport.parsed_data?.health_score)}`}>
                    {selectedReport.parsed_data?.health_score ?? selectedReport.health_score ?? 0}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">健康评分</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {indicators.map((indicator, index) => (
                  <div key={index}
                    className={`p-4 rounded-lg border ${indicator.status === 'normal' ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10' : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900 dark:text-white">{indicator.name}</span>
                      {indicator.status === 'normal' ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-2xl font-bold ${indicator.status === 'normal' ? 'text-emerald-600' : 'text-red-600'} dark:text-emerald-400`}>{indicator.value}</span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">{indicator.unit}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">正常范围: {indicator.normal_range}</p>
                  </div>
                ))}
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
                  }}>{isUploading ? '上传中...' : '开始上传'}</Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                  </div>
                  <p className="text-sm text-center text-slate-600 dark:text-slate-300">文件上传成功！<br />AI 正在解读您的体检报告...</p>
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
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">查看原报告</h2>
              <Button variant="ghost" size="sm" className="p-1" onClick={() => setViewingReport(null)}><X className="w-5 h-5" /></Button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400">
                <FileText className="w-16 h-16 mb-4" />
                <p>文件预览</p>
              </div>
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
