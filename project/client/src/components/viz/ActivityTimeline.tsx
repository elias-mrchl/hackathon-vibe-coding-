import React from 'react';

export interface ActivityItem {
  id: string;
  userName: string;
  userAvatar: string;
  action: string;
  category?: string;
  relativeTime: string;
}

export interface ActivityTimelineProps {
  title?: string;
  activities: ActivityItem[];
  maxItems?: number;
  className?: string;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  title = 'Activité Récente',
  activities,
  maxItems = 6,
  className = '',
}) => {
  const displayed = activities.slice(0, maxItems);

  if (displayed.length === 0) {
    return (
      <div className={`p-5 rounded-xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500 ${className}`}>
        Aucune activité récente.
      </div>
    );
  }

  return (
    <div className={`p-5 rounded-xl bg-zinc-900/90 border border-zinc-800 shadow-sm space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{title}</h3>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="En direct" />
      </div>

      <div className="space-y-4">
        {displayed.map((act) => (
          <div key={act.id} className="flex items-start gap-3 text-xs group">
            <img
              src={act.userAvatar}
              alt={act.userName}
              className="w-8 h-8 rounded-full object-cover border border-zinc-700 mt-0.5 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-zinc-200 truncate">{act.userName}</span>
                <span className="text-[10px] text-zinc-500 flex-shrink-0 font-mono">{act.relativeTime}</span>
              </div>
              <p className="text-zinc-400 text-xs mt-0.5 break-words">{act.action}</p>
              {act.category && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                  {act.category}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
