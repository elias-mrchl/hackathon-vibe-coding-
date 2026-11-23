import React from 'react';
import { cn } from './utils';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center text-center p-8 border border-dashed border-hairline rounded-lg bg-surface/50 max-w-lg mx-auto",
      className
    )}>
      {icon && (
        <div className="w-12 h-12 rounded-full bg-surface border border-hairline flex items-center justify-center text-zinc-400 mb-4 shrink-0">
          {icon}
        </div>
      )}
      <h4 className="text-sm font-semibold text-zinc-100 tracking-tight mb-1">
        {title}
      </h4>
      <p className="text-xs text-zinc-400 max-w-sm mb-5 leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}
