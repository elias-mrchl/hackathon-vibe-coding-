import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface KpiCardProps {
  title: string;
  value: string | number;
  delta?: {
    value: string | number;
    isPositive?: boolean;
    period?: string;
  };
  subtitle?: string;
  icon?: LucideIcon;
  badge?: string;
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  delta,
  subtitle,
  icon: Icon,
  badge,
  className = '',
}) => {
  return (
    <div
      className={`p-5 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 transition shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {title}
        </span>
        <div className="flex items-center gap-2">
          {badge && (
            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
              {badge}
            </span>
          )}
          {Icon && (
            <div className="p-2 rounded-lg bg-zinc-800/80 text-zinc-300">
              <Icon className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-black tracking-tight text-white font-mono">
          {value}
        </span>

        {delta && (
          <div
            className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
              delta.isPositive === true
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : delta.isPositive === false
                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {delta.isPositive === true ? (
              <TrendingUp className="w-3 h-3" />
            ) : delta.isPositive === false ? (
              <TrendingDown className="w-3 h-3" />
            ) : (
              <Minus className="w-3 h-3" />
            )}
            <span>{delta.value}</span>
          </div>
        )}
      </div>

      {(subtitle || delta?.period) && (
        <p className="text-xs text-zinc-500 mt-2">
          {subtitle || delta?.period}
        </p>
      )}
    </div>
  );
};
