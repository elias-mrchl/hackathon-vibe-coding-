import React, { useCallback, useEffect, useState } from 'react';
import { Coins, RefreshCw, RotateCcw } from 'lucide-react';
import type { GlobalTokenStats } from '@contracts/index';
import { apiClient } from '../../services/apiClient';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';

function formatNumber(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n));
}

const STATUS_DOT: Record<string, string> = {
  IN_PROGRESS: 'bg-amber-400',
  DONE: 'bg-emerald-400',
  BLOCKED: 'bg-red-400',
  IDLE: 'bg-zinc-500',
};

export interface GlobalTokenCounterProps {
  pollIntervalMs?: number;
  className?: string;
}

export function GlobalTokenCounter({
  pollIntervalMs = 15000,
  className = '',
}: GlobalTokenCounterProps) {
  const [stats, setStats] = useState<GlobalTokenStats | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTokens = useCallback(async () => {
    try {
      setError(null);
      const res = await apiClient.get<GlobalTokenStats>('/api/tokens');
      setStats(res.data);
      setIsMock(res.isMock);
    } catch (err: any) {
      setError(err?.message || 'Impossible de charger les tokens');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReset = async () => {
    try {
      setLoading(true);
      const res = await apiClient.post<GlobalTokenStats>('/api/tokens/reset', {});
      setStats(res.data);
      setIsMock(res.isMock);
    } catch (err: any) {
      setError(err?.message || 'Erreur lors de la réinitialisation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTokens();
    if (pollIntervalMs <= 0) return;
    const timer = setInterval(fetchTokens, pollIntervalMs);
    return () => clearInterval(timer);
  }, [fetchTokens, pollIntervalMs]);

  const totalTokens = stats?.totalTokens ?? 0;

  return (
    <Card className={`w-full text-left ${className}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-accent" />
            <CardTitle>Compteur Global de Tokens (6 IAs)</CardTitle>
            {isMock && (
              <Badge variant="warning" dot>
                Mock
              </Badge>
            )}
          </div>
          <CardDescription>
            Agrégation temps réel des 6 agents IA (input, output, appels &amp; coût estimé)
          </CardDescription>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchTokens}
            disabled={loading}
            title="Actualiser"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={loading}
            title="Réinitialiser les compteurs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {error ? (
          <div className="text-xs text-red-400 font-mono py-2">{error}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-canvas border border-hairline">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Total Tokens</div>
                <div className="text-lg font-bold font-mono text-zinc-100">
                  {formatNumber(totalTokens)}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Input / Output</div>
                <div className="text-xs font-mono text-zinc-300 mt-1">
                  {formatNumber(stats?.totalInputTokens ?? 0)} / {formatNumber(stats?.totalOutputTokens ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Appels IA</div>
                <div className="text-lg font-bold font-mono text-zinc-100">
                  {formatNumber(stats?.totalCalls ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Coût Estimé</div>
                <div className="text-lg font-bold font-mono text-emerald-400">
                  ${(stats?.estimatedCostUsd ?? 0).toFixed(4)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {(stats?.agents ?? []).map((agent) => {
                const pct = totalTokens > 0 ? Math.round((agent.totalTokens / totalTokens) * 100) : 0;
                const dotColor = STATUS_DOT[agent.status] || 'bg-zinc-500';
                return (
                  <div
                    key={agent.agent}
                    className="py-1.5 border-b border-hairline last:border-b-0 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                        <span className="font-medium text-zinc-200 truncate">
                          IA {agent.agent} • {agent.role.replace(/^Rôle \d+ :\s*/, '')}
                        </span>
                      </div>
                      <div className="font-mono text-zinc-300 shrink-0">
                        {formatNumber(agent.totalTokens)} tok
                        <span className="text-zinc-500 ml-1.5">({agent.calls}x)</span>
                      </div>
                    </div>
                    <div className="w-full h-1 rounded-full bg-canvas overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
