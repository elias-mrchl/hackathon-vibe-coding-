import React from 'react';
import { cn } from './utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  dot?: boolean;
}

export const Badge = ({
  className,
  variant = 'neutral',
  dot = false,
  children,
  ...props
}: BadgeProps) => {
  const variantStyles = {
    // 100% Solid Opaque (Anti-Slop standard)
    neutral: "bg-surfaceElevated text-zinc-300 border-hairline",
    accent: "bg-blue-950 text-blue-200 border-blue-800",
    success: "bg-emerald-950 text-emerald-200 border-emerald-800",
    warning: "bg-amber-950 text-amber-200 border-amber-800",
    danger: "bg-red-950 text-red-200 border-red-800",
  };

  const dotColors = {
    neutral: "bg-zinc-400",
    accent: "bg-blue-400",
    success: "bg-emerald-400",
    warning: "bg-amber-400",
    danger: "bg-red-400",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border select-none leading-none tracking-tight",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", dotColors[variant])} />}
      {children}
    </span>
  );
};
