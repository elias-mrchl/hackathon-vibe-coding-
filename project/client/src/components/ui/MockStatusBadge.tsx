import React, { useState, useEffect } from 'react';
import {
  getInterceptorMode,
  setInterceptorMode,
  onApiCall,
  InterceptorMode
} from '../../services/apiClient';

export function MockStatusBadge() {
  const [mode, setMode] = useState<InterceptorMode>(getInterceptorMode());
  const [lastEvent, setLastEvent] = useState<{ url: string; isMock: boolean; status: number } | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const unsub = onApiCall((ev) => {
      setLastEvent(ev);
    });
    return unsub;
  }, []);

  const handleModeChange = (newMode: InterceptorMode) => {
    setMode(newMode);
    setInterceptorMode(newMode);
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 select-none font-sans text-xs">
      <div className="flex items-center gap-2">
        {/* Bouton pill principal */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-surface hover:bg-surfaceElevated border border-hairline hover:border-hairlineHover px-3 py-1.5 rounded-full flex items-center gap-2 shadow-md transition-all active:scale-95"
          title="Cliquez pour configurer le Zero-Wait Interceptor"
        >
          {lastEvent ? (
            lastEvent.isMock ? (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-zinc-200 font-medium">Mock Actif</span>
                <span className="text-[10px] text-zinc-500 font-mono">{lastEvent.url}</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-zinc-200 font-medium">API Live</span>
                <span className="text-[10px] text-emerald-400/80 font-mono">200 OK</span>
              </>
            )
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              <span className="text-zinc-300">Zero-Wait : {mode}</span>
            </>
          )}
        </button>
      </div>

      {/* Menu contextuel de contrôle */}
      {isOpen && (
        <div className="absolute bottom-10 left-0 w-64 bg-surface border border-hairline rounded-lg shadow-xl p-3 space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center justify-between border-b border-hairline pb-2">
            <span className="font-semibold text-zinc-100 text-xs">Zero-Wait Interceptor</span>
            <span className="text-[10px] text-accent font-mono">v1.0</span>
          </div>

          <p className="text-[11px] text-zinc-400 leading-normal">
            Permet au frontend de coder sans attendre le backend. Si une route n'existe pas encore (404), le mock prend le relais.
          </p>

          <div className="space-y-1 pt-1">
            <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">Mode d'interception :</span>
            <div className="grid grid-cols-1 gap-1">
              {[
                { id: 'auto', label: 'Auto (Backend réel ➔ Fallback Mock)' },
                { id: 'force-mock', label: 'Forcer Mock (100% Hors-ligne)' },
                { id: 'force-real', label: 'Strictement Vrai Backend' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleModeChange(opt.id as InterceptorMode)}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors ${
                    mode === opt.id
                      ? 'bg-accent text-white font-medium'
                      : 'text-zinc-300 hover:bg-surfaceElevated'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {lastEvent && (
            <div className="bg-canvas border border-hairline rounded p-2 text-[10px] space-y-0.5 font-mono text-zinc-400">
              <div className="text-zinc-200 font-sans font-medium">Dernière requête :</div>
              <div>Route  : {lastEvent.url}</div>
              <div>Source : {lastEvent.isMock ? '⚡ Mock (contracts/)' : '🌐 Vrai Serveur (200)'}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
