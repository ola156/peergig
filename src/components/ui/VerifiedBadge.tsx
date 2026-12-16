import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerifiedBadgeProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function VerifiedBadge({ className, showText = true, size = 'sm' }: VerifiedBadgeProps) {
  const iconSize = size === 'sm' ? 14 : size === 'md' ? 16 : 18;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full bg-[#F0EAFF] text-[#6425E8] border border-[#6425E8]/20 transition-all select-none',
        size === 'sm' && 'px-2 py-0.5 text-xs',
        size === 'md' && 'px-2.5 py-1 text-xs',
        size === 'lg' && 'px-3 py-1.5 text-sm',
        className
      )}
      title="Verified University Student"
    >
      <ShieldCheck
        size={iconSize}
        className="text-[#6425E8] fill-[#F0EAFF] flex-shrink-0"
        strokeWidth={2.5}
      />
      {showText && <span>Verified Student</span>}
    </span>
  );
}
