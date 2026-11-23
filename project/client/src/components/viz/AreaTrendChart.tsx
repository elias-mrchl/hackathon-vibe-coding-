import React, { useState } from 'react';

export interface DataPoint {
  label: string;
  value: number;
  subValue?: string | number;
}

export interface AreaTrendChartProps {
  title?: string;
  data: DataPoint[];
  height?: number;
  color?: 'emerald' | 'blue' | 'purple' | 'amber';
  valuePrefix?: string;
  valueSuffix?: string;
  className?: string;
}

export const AreaTrendChart: React.FC<AreaTrendChartProps> = ({
  title,
  data,
  height = 200,
  color = 'emerald',
  valuePrefix = '',
  valueSuffix = '',
  className = '',
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<{ point: DataPoint; x: number; y: number } | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className={`p-6 rounded-xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500 ${className}`}>
        Aucune donnée métrique disponible
      </div>
    );
  }

  const colorStyles = {
    emerald: {
      stroke: '#10b981',
      fillStart: 'rgba(16, 185, 129, 0.25)',
      fillEnd: 'rgba(16, 185, 129, 0.0)',
      dot: '#34d399',
    },
    blue: {
      stroke: '#3b82f6',
      fillStart: 'rgba(59, 130, 246, 0.25)',
      fillEnd: 'rgba(59, 130, 246, 0.0)',
      dot: '#60a5fa',
    },
    purple: {
      stroke: '#a855f7',
      fillStart: 'rgba(168, 85, 247, 0.25)',
      fillEnd: 'rgba(168, 85, 247, 0.0)',
      dot: '#c084fc',
    },
    amber: {
      stroke: '#f59e0b',
      fillStart: 'rgba(245, 158, 11, 0.25)',
      fillEnd: 'rgba(245, 158, 11, 0.0)',
      dot: '#fbbf24',
    },
  }[color];

  const padding = { top: 20, right: 20, bottom: 30, left: 20 };
  const width = 600;
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values) * 0.95;
  const maxVal = Math.max(...values) * 1.05 || 1;

  // Calcul des coordonnées
  const points = data.map((d, i) => {
    const x = padding.left + (i / (data.length - 1)) * innerWidth;
    const y = padding.top + innerHeight - ((d.value - minVal) / (maxVal - minVal)) * innerHeight;
    return { x, y, data: d };
  });

  // Construction du chemin SVG (Bézier lisse)
  const linePath = points.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = arr[i - 1];
    const cpX1 = prev.x + (p.x - prev.x) / 2;
    const cpX2 = cpX1;
    return `${acc} C ${cpX1} ${prev.y}, ${cpX2} ${p.y}, ${p.x} ${p.y}`;
  }, '');

  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];
  const areaPath = `${linePath} L ${lastPoint.x} ${height - padding.bottom} L ${firstPoint.x} ${height - padding.bottom} Z`;

  return (
    <div className={`p-5 rounded-xl bg-zinc-900/90 border border-zinc-800 shadow-sm relative ${className}`}>
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{title}</h3>
          <span className="text-xs font-mono text-zinc-500">{data.length} jours d'historique</span>
        </div>
      )}

      <div className="relative w-full" style={{ height: `${height}px` }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colorStyles.fillStart} />
              <stop offset="100%" stopColor={colorStyles.fillEnd} />
            </linearGradient>
          </defs>

          {/* Lignes de repère horizontales */}
          <line
            x1={padding.left}
            y1={padding.top}
            x2={width - padding.right}
            y2={padding.top}
            stroke="#27272a"
            strokeDasharray="4 4"
          />
          <line
            x1={padding.left}
            y1={padding.top + innerHeight / 2}
            x2={width - padding.right}
            y2={padding.top + innerHeight / 2}
            stroke="#27272a"
            strokeDasharray="4 4"
          />
          <line
            x1={padding.left}
            y1={height - padding.bottom}
            x2={width - padding.right}
            y2={height - padding.bottom}
            stroke="#27272a"
          />

          {/* Surface dégradée */}
          <path d={areaPath} fill={`url(#grad-${color})`} />

          {/* Ligne courbe */}
          <path
            d={linePath}
            fill="none"
            stroke={colorStyles.stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Points interactifs au survol */}
          {points.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={hoveredPoint?.point === p.data ? 5 : 0}
              fill={colorStyles.dot}
              stroke="#09090b"
              strokeWidth="2"
              className="transition-all duration-150"
            />
          ))}

          {/* Zones invisibles pour capter le survol de la souris */}
          {points.map((p, idx) => (
            <rect
              key={idx}
              x={p.x - innerWidth / (data.length * 2)}
              y={0}
              width={innerWidth / data.length}
              height={height}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredPoint({ point: p.data, x: p.x, y: p.y })}
              onMouseLeave={() => setHoveredPoint(null)}
            />
          ))}
        </svg>

        {/* Tooltip flottant au survol */}
        {hoveredPoint && (
          <div
            className="absolute z-10 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-xs shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100}%`,
            }}
          >
            <p className="font-semibold text-zinc-200">{hoveredPoint.point.label}</p>
            <p className="font-mono text-white font-black text-sm">
              {valuePrefix}
              {typeof hoveredPoint.point.value === 'number'
                ? hoveredPoint.point.value.toLocaleString('fr-FR')
                : hoveredPoint.point.value}
              {valueSuffix}
            </p>
          </div>
        )}
      </div>

      {/* Axe des dates (première, milieu, dernière) */}
      <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-2 font-mono">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
};
