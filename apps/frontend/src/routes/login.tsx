import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Heart, Lock, User } from 'lucide-react';
import * as React from 'react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button, Card, Input } from '../components/ui';
import { authApi } from '../lib/api';

export const LoginPage = () => {
  const [isLogin, setIsLogin] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [formData, setFormData] = React.useState({
    username: 'zhangsan',
    password: 'SecurePass123',
    email: '',
    confirmPassword: '',
  });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const res = await authApi.login({
          username: formData.username,
          password: formData.password,
        });
        localStorage.setItem('medtwin_token', res.data.token);
        localStorage.setItem('medtwin_user', JSON.stringify(res.data.user));
        navigate({ to: '/dashboard' });
      } else {
        const res = await authApi.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        });
        localStorage.setItem('medtwin_token', res.data.token);
        localStorage.setItem('medtwin_user', JSON.stringify(res.data.user));
        navigate({ to: '/dashboard' });
      }
    } catch (err: any) {
      setError(err.response?.data?.message ?? '请求失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isLogin ? '欢迎回来' : '创建账号'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            {isLogin ? '登录您的健康管家账户' : '开启您的智能健康管理之旅'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-sm rounded-lg text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="用户名"
              className="pl-10"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
          </div>

          {!isLogin && (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="email"
                placeholder="邮箱"
                className="pl-10"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          )}

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="password"
              placeholder="密码"
              className="pl-10"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          {!isLogin && (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="password"
                placeholder="确认密码"
                className="pl-10"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
            </div>
          )}

          {/* {isLogin && (
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
              >
                忘记密码？
              </Link>
            </div>
          )} */}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? '处理中...' : isLogin ? '登录' : '注册'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-500 dark:text-slate-400">
            {isLogin ? '还没有账号？' : '已有账号？'}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="ml-1 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-medium"
            >
              {isLogin ? '立即注册' : '立即登录'}
            </button>
          </p>
        </div>
      </Card>
    </AuthLayout>
  );
};

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

export default LoginPage;
