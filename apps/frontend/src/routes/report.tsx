import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardContent, CardTitle, Button, Badge } from '@/components/ui';
import {
  Upload,
  FileText,
  Download,
  Eye,
  Calendar,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import type { MedicalReport } from '@/types';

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
          <Button>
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
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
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
                  className={getScoreBg(selectedReport.parsed_data.health_score)}
                  className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
                >
                  <span
                    className={`text-4xl font-bold ${getScoreColor(selectedReport.parsed_data.health_score)}`}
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
    </Layout>
  );
};

export const Route = createFileRoute('/report')({
  component: ReportPage,
});

export default ReportPage;
