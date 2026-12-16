import React from 'react';
import { cn, getStatusBadgeVariant } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: string;
  variant?: 'default' | 'outline' | 'purple' | 'success' | 'warning' | 'danger';
}

export function Badge({ className, status, variant = 'default', children, ...props }: BadgeProps) {
  let styleClasses = 'bg-slate-100 text-slate-700 border-slate-200';

  if (status) {
    const v = getStatusBadgeVariant(status);
    styleClasses = `${v.bg} ${v.text} ${v.border}`;
  } else {
    switch (variant) {
      case 'purple':
        styleClasses = 'bg-[#F0EAFF] text-[#6425E8] border-[#6425E8]/20';
        break;
      case 'success':
        styleClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'warning':
        styleClasses = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'danger':
        styleClasses = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      case 'outline':
        styleClasses = 'bg-transparent text-[#11112B] border-[#E8E5F3]';
        break;
      default:
        styleClasses = 'bg-[#F0EAFF] text-[#11112B] border-transparent';
    }
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider',
        styleClasses,
        className
      )}
      {...props}
    >
      {children || status}
    </span>
  );
}
