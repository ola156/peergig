import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all rounded-full select-none focus:outline-none focus:ring-2 focus:ring-[#6425E8] focus:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
          // Variants
          variant === 'primary' &&
            'bg-[#6425E8] text-white hover:bg-[#4B1BC7] shadow-sm hover:shadow-brand',
          variant === 'secondary' &&
            'bg-[#F0EAFF] text-[#6425E8] hover:bg-[#E2D5FF]',
          variant === 'outline' &&
            'border border-[#E8E5F3] bg-white text-[#11112B] hover:bg-[#F8F7FC] hover:border-[#6425E8]',
          variant === 'ghost' &&
            'bg-transparent text-[#11112B] hover:bg-[#F0EAFF] hover:text-[#6425E8]',
          variant === 'danger' &&
            'bg-rose-600 text-white hover:bg-rose-700',
          // Sizes
          size === 'sm' && 'text-xs px-3.5 py-1.5 gap-1.5',
          size === 'md' && 'text-sm px-5 py-2.5 gap-2',
          size === 'lg' && 'text-base px-6 py-3.5 gap-2.5',
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="animate-spin -ml-1 mr-2" size={16} />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
