import * as React from 'react';
import { cn } from '@/lib/utils';

export interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
  subLabel?: string;
  inline?: boolean;
  fullWidth?: boolean;
}

export const Loading = ({
  size = 'md',
  className,
  label,
  subLabel,
  inline = true,
  fullWidth = false,
}: LoadingProps) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  if (inline) {
    return (
      <div className={cn('inline-flex items-center', className)}>
        <div
          className={cn(
            'animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500',
            sizes[size]
          )}
        />
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center', fullWidth && 'w-full', className)}>
      <div className="flex flex-col items-center text-center">
        <div
          className={cn(
            'animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500',
            sizes[size]
          )}
        />
        {label ? (
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
        ) : null}
        {subLabel ? (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subLabel}</p>
        ) : null}
      </div>
    </div>
  );
};
