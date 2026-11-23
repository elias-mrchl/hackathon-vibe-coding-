import React from 'react';
import { cn } from './utils';

export function SkeletonLoader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse bg-hairline rounded-md", className)}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-surface border border-hairline rounded-lg p-5 space-y-4">
      <div className="flex items-center gap-3">
        <SkeletonLoader className="h-10 w-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <SkeletonLoader className="h-4 w-1/3" />
          <SkeletonLoader className="h-3 w-1/2" />
        </div>
      </div>
      <SkeletonLoader className="h-20 w-full rounded" />
      <div className="flex justify-between pt-2">
        <SkeletonLoader className="h-8 w-24 rounded" />
        <SkeletonLoader className="h-8 w-20 rounded" />
      </div>
    </div>
  );
}
