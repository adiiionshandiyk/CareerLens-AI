import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-surface border border-border text-foreground',
    primary: 'bg-primary/20 border border-primary/40 text-primary-ink',
    secondary: 'bg-secondary/20 border border-secondary/40 text-secondary-ink',
    success: 'bg-success-container text-success-foreground',
    warning: 'bg-warning-container text-warning-foreground',
    danger: 'bg-danger-container text-danger-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
