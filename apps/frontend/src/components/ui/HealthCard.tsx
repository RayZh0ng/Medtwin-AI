import * as React from 'react';
import { cn } from '@/lib/utils';
import { Card } from './Card';

interface HealthCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  status?: 'normal' | 'warning' | 'danger';
  className?: string;
}

export function HealthCard({ title, value, unit, icon, trend, status = 'normal', className }: HealthCardProps) {
  const statusColors = {
    normal: 'text-emerald-600 dark:text-emerald-400',
    warning: 'text-amber-600 dark:text-amber-400',
    danger: 'text-red-600 dark:text-red-400',
  };

  const trendColors = {
    positive: 'text-emerald-500',
    negative: 'text-red-500',
  };

  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className={cn('text-2xl font-bold', statusColors[status])}>
              {value}
            </span>
            {unit && <span className="text-sm text-slate-500 dark:text-slate-400">{unit}</span>}
          </div>
          {trend && (
            <div className={cn('text-xs mt-1', trend.isPositive ? trendColors.positive : trendColors.negative)}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </div>
          )}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
