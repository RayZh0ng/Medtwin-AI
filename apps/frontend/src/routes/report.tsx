import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Badge } from '@/components/ui';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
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
  FileSpreadsheet,
  FileIcon,
} from 'lucide-react';
import type { MedicalReport } from '@/types';
import { ensureChineseFont, PDF_CHINESE_FONT_ID } from '@/lib/pdfFont';

const mockReports: MedicalReport[] = [
  {
    id: 1,
    user_id: 1,
    report_url: '/reports/report1.pdf',
    parsed_data: {
      blood_sugar: 5.6,
      cholesterol: 5.2,
      uric_acid: 320,
      blood_liver_function: 45,
      indicators: [
        { name: '空腹血糖', value: 5.6, unit: 'mmol/L', normal_range: '3.9-6.1', status: 'normal' },
        { name: '总胆固醇', value: 5.2, unit: 'mmol/L', normal_range: '3.1-5.7', status: 'normal' },
        { name: '尿酸', value: 320, unit: 'μmol/L', normal_range: '150-440', status: 'normal' },
        { name: '肝功能', value: 45, unit: 'U/L', normal_range: '0-50', status: 'normal' },
      ],
      health_score: 92,
      risk_warnings: [],
    },
    created_at: '2024-01-15',
  },
  {
    id: 2,
    user_id: 1,
    report_url: '/reports/report2.pdf',
    parsed_data: {
      blood_sugar: 6.5,
      cholesterol: 6.1,
      uric_acid: 450,
      blood_liver_function: 55,
      indicators: [
        {
          name: '空腹血糖',
          value: 6.5,
          unit: 'mmol/L',
          normal_range: '3.9-6.1',
          status: 'abnormal',
        },
        {
          name: '总胆固醇',
          value: 6.1,
          unit: 'mmol/L',
          normal_range: '3.1-5.7',
          status: 'abnormal',
        },
        { name: '尿酸', value: 450, unit: 'μmol/L', normal_range: '150-440', status: 'abnormal' },
        { name: '肝功能', value: 55, unit: 'U/L', normal_range: '0-50', status: 'abnormal' },
      ],
      health_score: 68,
      risk_warnings: ['血糖偏高', '胆固醇偏高', '尿酸偏高'],
    },
    created_at: '2023-12-10',
  },
];

export const ReportPage = () => {
  const [reports] = React.useState<MedicalReport[]>(mockReports);
  const [selectedReport, setSelectedReport] = React.useState<MedicalReport | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const [uploadSuccess, setUploadSuccess] = React.useState(false);
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);
  const [viewingReport, setViewingReport] = React.useState<MedicalReport | null>(null);
  const [downloadingReportId, setDownloadingReportId] = React.useState<number | null>(null);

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

  const openModal = () => {
    setUploadSuccess(false);
    setIsClosing(false);
    setIsUploadModalOpen(true);
  };

  const handleViewReport = (report: MedicalReport) => {
    setViewingReport(report);
  };

  const handleDownloadReport = async (report: MedicalReport) => {
    setDownloadingReportId(report.id);
    try {
      const doc = new jsPDF();
      await ensureChineseFont(doc);

      const pageWidth = doc.internal.pageSize.getWidth();
      const primaryColor: [number, number, number] = [5, 150, 105];
      const score = report.parsed_data.health_score || 0;

      doc.setFillColor(...primaryColor);
      doc.rect(0, 0, pageWidth, 45, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont(PDF_CHINESE_FONT_ID, 'normal');
      doc.text('MedTwin AI', 20, 20);

      doc.setFontSize(12);
      doc.text('智能体检报告分析', 20, 30);

      doc.setFontSize(10);
      doc.text(`生成日期: ${new Date().toLocaleDateString('zh-CN')}`, pageWidth - 20, 20, {
        align: 'right',
      });
      doc.text(`体检日期: ${report.created_at}`, pageWidth - 20, 28, { align: 'right' });

      const scoreY = 60;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont(PDF_CHINESE_FONT_ID, 'normal');
      doc.text('健康评分', 20, scoreY);

      doc.setFontSize(36);
      const scoreColorR = score >= 80 ? 16 : score >= 60 ? 245 : 239;
      const scoreColorG = score >= 80 ? 185 : score >= 60 ? 158 : 68;
      const scoreColorB = score >= 80 ? 129 : score >= 60 ? 11 : 68;
      doc.setTextColor(scoreColorR, scoreColorG, scoreColorB);
      doc.text(`${score}`, 25, scoreY + 20);

      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      const scoreLabel = score >= 80 ? '优秀' : score >= 60 ? '良好' : '需关注';
      doc.text(scoreLabel, 25, scoreY + 32);

      doc.setFillColor(245, 247, 250);
      doc.roundedRect(60, scoreY - 5, pageWidth - 80, 50, 3, 3, 'F');

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont(PDF_CHINESE_FONT_ID, 'normal');
      doc.text('体检指标概览', 70, scoreY + 8);

      doc.setFontSize(10);
      const totalIndicators = report.parsed_data.indicators?.length || 0;
      const normalIndicators =
        report.parsed_data.indicators?.filter((i) => i.status === 'normal').length || 0;
      const abnormalIndicators = totalIndicators - normalIndicators;

      doc.text(`总指标数: ${totalIndicators}`, 70, scoreY + 20);
      doc.setTextColor(16, 185, 129);
      doc.text(`正常: ${normalIndicators}`, 70, scoreY + 28);
      doc.setTextColor(
        abnormalIndicators > 0 ? 239 : 100,
        abnormalIndicators > 0 ? 68 : 100,
        abnormalIndicators > 0 ? 68 : 100
      );
      doc.text(`异常: ${abnormalIndicators}`, 110, scoreY + 28);

      let finalY = 130;
      if (report.parsed_data.indicators && report.parsed_data.indicators.length > 0) {
        const tableData = report.parsed_data.indicators.map((ind) => [
          ind.name,
          `${ind.value} ${ind.unit}`,
          ind.normal_range,
          ind.status === 'normal' ? '正常' : '异常',
        ]);

        const tableResult = autoTable(doc, {
          startY: 115,
          head: [['指标名称', '检测数值', '正常范围', '状态']],
          body: tableData,
          theme: 'striped',
          headStyles: {
            font: PDF_CHINESE_FONT_ID,
            fontStyle: 'normal',
            fillColor: primaryColor,
            textColor: [255, 255, 255],
            fontSize: 10,
          },
          bodyStyles: {
            font: PDF_CHINESE_FONT_ID,
            fontStyle: 'normal',
            fontSize: 9,
          },
          alternateRowStyles: {
            fillColor: [249, 250, 251],
          },
          columnStyles: {
            0: { cellWidth: 50 },
            1: { cellWidth: 35 },
            2: { cellWidth: 45 },
            3: { cellWidth: 25 },
          },
          didParseCell: (data: any) => {
            if (data.section === 'body' && data.column.index === 3 && data.raw === '异常') {
              data.styles.textColor = [239, 68, 68];
              data.styles.font = PDF_CHINESE_FONT_ID;
              data.styles.fontStyle = 'normal';
            }
          },
        });
        finalY = (tableResult as any)?.finalY ? (tableResult as any).finalY + 15 : 130;
      }

      if (report.parsed_data.risk_warnings && report.parsed_data.risk_warnings.length > 0) {
        doc.setFillColor(254, 249, 195);
        doc.roundedRect(
          15,
          finalY,
          pageWidth - 30,
          25 + report.parsed_data.risk_warnings.length * 6,
          3,
          3,
          'F'
        );

        doc.setTextColor(180, 83, 9);
        doc.setFontSize(11);
        doc.setFont(PDF_CHINESE_FONT_ID, 'normal');
        doc.text('风险警告', 20, finalY + 10);

        doc.setFontSize(10);
        doc.setTextColor(180, 83, 9);
        report.parsed_data.risk_warnings.forEach((warning, index) => {
          doc.text(`• ${warning}`, 20, finalY + 18 + index * 6);
        });
      }

      const riskWarningHeight =
        (report.parsed_data.risk_warnings?.length || 0) > 0
          ? 30 + (report.parsed_data.risk_warnings?.length || 0) * 6
          : 0;
      const adviceY = finalY + riskWarningHeight + 10;

      doc.setFillColor(219, 234, 254);
      doc.roundedRect(15, adviceY, pageWidth - 30, 35, 3, 3, 'F');

      doc.setTextColor(29, 78, 216);
      doc.setFontSize(11);
      doc.setFont(PDF_CHINESE_FONT_ID, 'normal');
      doc.text('健康建议', 20, adviceY + 10);

      doc.setFontSize(10);
      let advice = '';
      if (score >= 80) {
        advice = '您的体检结果整体良好，请继续保持健康的生活方式。';
      } else if (score >= 60) {
        advice = '您的体检结果显示部分指标需要关注，建议调整饮食结构，适当增加运动。';
      } else {
        advice = '您的体检结果显示多项指标异常，建议尽快就医咨询。';
      }

      const splitAdvice = doc.splitTextToSize(advice, pageWidth - 50);
      doc.text(splitAdvice, 20, adviceY + 20);

      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFillColor(245, 247, 250);
      doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');

      doc.setTextColor(150, 150, 150);
      doc.setFontSize(8);
      doc.text('此报告由 MedTwin AI 智能生成，仅供参考', pageWidth / 2, pageHeight - 8, {
        align: 'center',
      });

      doc.save(`体检报告分析_${report.created_at}.pdf`);
    } finally {
      setDownloadingReportId(null);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-100 dark:bg-emerald-900/30';
    if (score >= 60) return 'bg-amber-100 dark:bg-amber-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">体检报告</h1>
            <p className="text-slate-500 dark:text-slate-400">上传和管理您的体检报告</p>
          </div>
          <Button onClick={() => openModal()}>
            <Upload className="w-4 h-4 mr-2" />
            上传报告
          </Button>
        </div>

        {/* 风险警告 */}
        {reports.some(
          (r) => r.parsed_data.risk_warnings && r.parsed_data.risk_warnings.length > 0
        ) && (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-amber-800 dark:text-amber-200">健康风险提示</h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    您最近的体检报告显示以下指标异常，请注意：
                    {reports
                      .flatMap((r) => r.parsed_data.risk_warnings || [])
                      .slice(0, 3)
                      .join('、')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 报告列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report) => (
            <Card
              key={report.id}
              hover
              onClick={() => setSelectedReport(report)}
              className={selectedReport?.id === report.id ? 'ring-2 ring-emerald-500' : ''}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-emerald-500" />
                  </div>
                  <Badge
                    variant={
                      report.parsed_data.health_score >= 80
                        ? 'success'
                        : report.parsed_data.health_score >= 60
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {report.parsed_data.health_score}分
                  </Badge>
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">体检报告</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Calendar className="w-4 h-4" />
                  {report.created_at}
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-1">
                    {report.parsed_data.risk_warnings &&
                    report.parsed_data.risk_warnings.length > 0 ? (
                      <Badge variant="warning">存在异常</Badge>
                    ) : (
                      <Badge variant="success">全部正常</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleViewReport(report)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={downloadingReportId === report.id}
                      onClick={() => handleDownloadReport(report)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 报告详情 */}
        {selectedReport && (
          <Card>
            <CardHeader>
              <CardTitle>报告详情 - {selectedReport.created_at}</CardTitle>
            </CardHeader>
            <CardContent>
              {/* 健康评分 */}
              <div className="flex items-center justify-center mb-8">
                <div
                  className={`${getScoreBg(selectedReport.parsed_data.health_score || 0)} w-32 h-32 rounded-full flex flex-col items-center justify-center`}
                >
                  <span
                    className={`text-4xl font-bold ${getScoreColor(selectedReport.parsed_data.health_score || 0)}`}
                  >
                    {selectedReport.parsed_data.health_score}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">健康评分</span>
                </div>
              </div>

              {/* 指标列表 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedReport.parsed_data.indicators?.map((indicator, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      indicator.status === 'normal'
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10'
                        : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {indicator.name}
                      </span>
                      {indicator.status === 'normal' ? (
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-2xl font-bold ${
                          indicator.status === 'normal' ? 'text-emerald-600' : 'text-red-600'
                        } dark:text-emerald-400`}
                      >
                        {indicator.value}
                      </span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {indicator.unit}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      正常范围: {indicator.normal_range}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* 上传弹窗 */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 遮罩层 */}
          <div
            className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
            onClick={closeModal}
          />
          {/* 弹窗内容 */}
          <div
            className={`relative bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden transition-all duration-200 ${isClosing ? 'opacity-0 scale-95 translate-y-4' : 'opacity-100 scale-100 translate-y-0'}`}
          >
            {/* 弹窗标题 */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">上传体检报告</h2>
              <Button variant="ghost" size="sm" className="p-1" onClick={closeModal}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* 弹窗内容 */}
            <div className="p-4 space-y-4">
              {/* 支持格式说明 */}
              <p className="text-sm text-slate-500 dark:text-slate-400">
                支持上传 PDF、图片（JPG、PNG）、Word、Excel 等格式，AI 将自动解读您的体检报告
              </p>

              {/* 拖拽上传区域 */}
              <div
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'
                }`}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                  const files = e.dataTransfer.files;
                  if (files && files.length > 0) {
                    setUploadedFile(files[0]);
                  }
                }}
              >
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files.length > 0) {
                      setUploadedFile(files[0]);
                    }
                  }}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                      <Upload className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        点击或拖拽文件到此处上传
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        最大支持 10MB
                      </p>
                    </div>
                  </div>
                </label>
              </div>

              {/* 已选择文件 */}
              {uploadedFile && (
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    {uploadedFile.type.includes('pdf') ? (
                      <FileText className="w-5 h-5 text-blue-500" />
                    ) : uploadedFile.type.includes('image') ? (
                      <Image className="w-5 h-5 text-blue-500" />
                    ) : uploadedFile.type.includes('word') ||
                      uploadedFile.type.includes('document') ? (
                      <FileIcon className="w-5 h-5 text-blue-500" />
                    ) : uploadedFile.type.includes('sheet') ||
                      uploadedFile.type.includes('excel') ? (
                      <FileSpreadsheet className="w-5 h-5 text-blue-500" />
                    ) : (
                      <File className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1"
                    onClick={() => setUploadedFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {/* 操作按钮 */}
              {!uploadSuccess ? (
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={closeModal}>
                    取消
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={!uploadedFile || isUploading}
                    onClick={() => {
                      if (uploadedFile) {
                        setIsUploading(true);
                        setTimeout(() => {
                          setIsUploading(false);
                          setUploadSuccess(true);
                          setTimeout(() => {
                            closeModal();
                          }, 1500);
                        }, 1500);
                      }
                    }}
                  >
                    {isUploading ? '上传中...' : '开始上传'}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center animate-[modalIn_0.3s_ease-out]">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                  </div>
                  <p className="text-sm text-center text-slate-600 dark:text-slate-300">
                    文件上传成功！
                    <br />
                    AI 正在解读您的体检报告...
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 查看原报告弹窗 */}
      {viewingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setViewingReport(null)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-4xl h-[80vh] mx-4 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">查看原报告</h2>
              <Button
                variant="ghost"
                size="sm"
                className="p-1"
                onClick={() => setViewingReport(null)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {viewingReport.report_url.endsWith('.pdf') ? (
                <iframe
                  src={viewingReport.report_url}
                  className="w-full h-full rounded"
                  title="PDF Viewer"
                />
              ) : viewingReport.report_url.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                <div className="flex items-center justify-center h-full">
                  <img
                    src={viewingReport.report_url}
                    alt="体检报告"
                    className="max-w-full max-h-full object-contain rounded"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400">
                  <FileText className="w-16 h-16 mb-4" />
                  <p>该文件格式暂不支持在线预览</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    disabled={downloadingReportId === viewingReport.id}
                    onClick={() => handleDownloadReport(viewingReport)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {downloadingReportId === viewingReport.id ? '生成中…' : '下载报告'}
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
