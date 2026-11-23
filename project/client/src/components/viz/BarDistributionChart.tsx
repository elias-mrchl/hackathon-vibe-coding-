import React from 'react';

export interface BarCategory {
  label: string;
  count: number;
  color?: string;
  badge?: string;
}

export interface BarDistributionChartProps {
  title?: string;
  categories: BarCategory[];
  totalLabel?: string;
  className?: string;
}

export const BarDistributionChart: React.FC<BarDistributionChartProps> = ({
  title,
  categories,
  totalLabel,
  className = '',
}) => {
  const total = categories.reduce((sum, c) => sum + c.count, 0) || 1;

  const defaultColors = [
    'bg-blue-500',
    'bg-emerald-500',
    'bg-purple-500',
    'bg-amber-500',
    'bg-rose-500',
  ];

  return (
    <div className={`p-5 rounded-xl bg-zinc-900/90 border border-zinc-800 shadow-sm space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        {title && <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{title}</h3>}
        {totalLabel && (
          <span className="text-xs font-mono text-zinc-400">
            Total : <strong className="text-white font-bold">{total.toLocaleString('fr-FR')}</strong>
          </span>
        )}
      </div>

      <div className="space-y-3">
        {categories.map((cat, idx) => {
          const percent = Math.round((cat.count / total) * 100);
          const barColor = cat.color || defaultColors[idx % defaultColors.length];

          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-200">{cat.label}</span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-zinc-400">{cat.count.toLocaleString('fr-FR')}</span>
                  <span className="text-zinc-500 text-[10px]">({percent}%)</span>
                </div>
              </div>

              {/* Barre de progression */}
              <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
