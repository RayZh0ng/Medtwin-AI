import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { CheckCircle2, CircleAlert, Save, ShieldPlus, UserRoundCog } from 'lucide-react';
import { Layout } from '@/components/layout';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Select, Textarea } from '@/components/ui';
import { authApi } from '@/lib/api';
import type { MedicalProfilePayload, User } from '@/types';

type GenderOption = NonNullable<MedicalProfilePayload['gender']>;
type BloodTypeOption = NonNullable<MedicalProfilePayload['blood_type']>;

type MedicalProfileForm = {
  username: string;
  age: string;
  gender: string;
  height: string;
  weight: string;
  family_history: string;
  pregnancy: string;
  medications: string;
  allergies: string;
  health_status: string;
  blood_type: string;
};

const genderOptions: Array<{ value: '' | GenderOption; label: string }> = [
  { value: '', label: '请选择性别' },
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' },
];

const pregnancyOptions = [
  { value: '', label: '未知/不适用' },
  { value: 'true', label: '是' },
  { value: 'false', label: '否' },
];

const bloodTypeOptions: Array<{ value: '' | BloodTypeOption; label: string }> = [
  { value: '', label: '请选择血型' },
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
];

const toCommaText = (value?: string[]) => (Array.isArray(value) ? value.join('，') : '');

const parseCommaItems = (raw: string) =>
  raw
    .split(/[，,]/)
    .map((item) => item.trim())
    .filter(Boolean);

const buildForm = (profile?: Partial<User>): MedicalProfileForm => ({
  username: profile?.username ?? '',
  age: profile?.age != null ? String(profile.age) : '',
  gender: profile?.gender ?? '',
  height: profile?.height != null ? String(profile.height) : '',
  weight: profile?.weight != null ? String(profile.weight) : '',
  family_history: profile?.family_history ?? '',
  pregnancy: typeof profile?.pregnancy === 'boolean' ? String(profile.pregnancy) : '',
  medications: toCommaText(profile?.medications),
  allergies: toCommaText(profile?.allergies),
  health_status: profile?.health_status ?? '',
  blood_type: profile?.blood_type ?? '',
});

const normalizeNumber = (value: string) => {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const MedicalProfilePage = () => {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [fetchError, setFetchError] = React.useState('');
  const [saveMessage, setSaveMessage] = React.useState('');
  const [form, setForm] = React.useState<MedicalProfileForm>(buildForm());
  const [initialForm, setInitialForm] = React.useState<MedicalProfileForm>(buildForm());

  const hasUnsavedChanges = React.useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialForm),
    [form, initialForm]
  );

  const loadProfile = React.useCallback(async () => {
    setFetchError('');
    setIsLoading(true);
    try {
      const res = await authApi.getProfile();
      const nextForm = buildForm(res.data);
      setForm(nextForm);
      setInitialForm(nextForm);
    } catch (error: any) {
      setFetchError(error?.response?.data?.message ?? '个人医疗资料加载失败，请稍后重试。');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFieldChange = (field: keyof MedicalProfileForm, value: string) => {
    setSaveMessage('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const buildPayload = (): MedicalProfilePayload => ({
    username: form.username.trim() || undefined,
    age: normalizeNumber(form.age),
    gender: (form.gender || undefined) as MedicalProfilePayload['gender'],
    height: normalizeNumber(form.height),
    weight: normalizeNumber(form.weight),
    family_history: form.family_history.trim() || undefined,
    pregnancy: form.pregnancy ? form.pregnancy === 'true' : undefined,
    medications: parseCommaItems(form.medications),
    allergies: parseCommaItems(form.allergies),
    health_status: form.health_status.trim() || undefined,
    blood_type: (form.blood_type || undefined) as MedicalProfilePayload['blood_type'],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage('');
    setFetchError('');
    setIsSaving(true);
    try {
      await authApi.updateProfile(buildPayload());
      const snapshot = { ...form };
      setInitialForm(snapshot);
      setSaveMessage('医疗信息已保存，系统将使用最新数据提供更精准建议。');
    } catch (error: any) {
      setFetchError(error?.response?.data?.message ?? '保存失败，请检查填写内容后重试。');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-cyan-50 p-6 shadow-sm dark:border-emerald-900/40 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white">
                <UserRoundCog className="h-6 w-6 text-emerald-500" />
                个人医疗信息
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                管理关键健康资料，帮助 AI 提供更个性化的分析与建议。
              </p>
            </div>
            <Badge variant={hasUnsavedChanges ? 'warning' : 'success'}>
              {hasUnsavedChanges ? '有未保存更改' : '资料已同步'}
            </Badge>
          </div>
        </div>

        {fetchError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{fetchError}</span>
          </div>
        )}

        {saveMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>基础信息</CardTitle>
              <CardDescription>用于生成基础健康画像和风险分层。</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="用户名"
                  value={form.username}
                  onChange={(e) => handleFieldChange('username', e.target.value)}
                  disabled={isLoading}
                />
                <Input
                  label="年龄"
                  type="number"
                  min={0}
                  max={130}
                  value={form.age}
                  onChange={(e) => handleFieldChange('age', e.target.value)}
                  disabled={isLoading}
                />
                <Select
                  label="性别"
                  value={form.gender}
                  onChange={(e) => handleFieldChange('gender', e.target.value)}
                  options={genderOptions}
                  disabled={isLoading}
                />
                <Select
                  label="血型"
                  value={form.blood_type}
                  onChange={(e) => handleFieldChange('blood_type', e.target.value)}
                  options={bloodTypeOptions}
                  disabled={isLoading}
                />
                <Input
                  label="身高 (cm)"
                  type="number"
                  min={0}
                  max={300}
                  value={form.height}
                  onChange={(e) => handleFieldChange('height', e.target.value)}
                  disabled={isLoading}
                />
                <Input
                  label="体重 (kg)"
                  type="number"
                  min={0}
                  max={500}
                  value={form.weight}
                  onChange={(e) => handleFieldChange('weight', e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>病史与风险信息</CardTitle>
              <CardDescription>支持多项输入，多个条目请用中英文逗号分隔。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                label="家族遗传病史"
                placeholder="例如：父亲高血压，母亲2型糖尿病"
                value={form.family_history}
                onChange={(e) => handleFieldChange('family_history', e.target.value)}
                disabled={isLoading}
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="用药信息"
                  placeholder="例如：阿司匹林，维生素D"
                  value={form.medications}
                  onChange={(e) => handleFieldChange('medications', e.target.value)}
                  disabled={isLoading}
                />
                <Input
                  label="过敏信息"
                  placeholder="例如：青霉素，海鲜"
                  value={form.allergies}
                  onChange={(e) => handleFieldChange('allergies', e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldPlus className="h-5 w-5 text-emerald-500" />
                当前健康状态
              </CardTitle>
              <CardDescription>用于补充模型上下文，提升建议针对性。</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Select
                  label="怀孕状态"
                  value={form.pregnancy}
                  onChange={(e) => handleFieldChange('pregnancy', e.target.value)}
                  options={pregnancyOptions}
                  disabled={isLoading}
                />
              </div>
              <div className="mt-4">
                <Textarea
                  label="健康状况"
                  placeholder="请填写近期健康状况（最多300字）"
                  value={form.health_status}
                  onChange={(e) => handleFieldChange('health_status', e.target.value)}
                  maxLength={300}
                  disabled={isLoading}
                />
                <p className="mt-1 text-right text-xs text-slate-500 dark:text-slate-400">
                  已输入 {form.health_status.length}/300
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="sticky bottom-4 z-10 flex justify-end">
            <Button type="submit" size="lg" disabled={isLoading || isSaving || !hasUnsavedChanges}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? '保存中...' : '保存医疗信息'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/medical-profile')({
  component: MedicalProfilePage,
});

export default MedicalProfilePage;
