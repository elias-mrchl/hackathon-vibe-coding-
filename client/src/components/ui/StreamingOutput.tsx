import React, { useState } from 'react';

export interface StreamingOutputProps {
  content: string;
  isStreaming?: boolean;
  title?: string;
}

export function StreamingOutput({ content, isStreaming = false, title = "Résultat de Génération IA" }: StreamingOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-surface border border-hairline rounded-lg overflow-hidden font-mono text-xs">
      <div className="px-4 py-2.5 bg-panel border-b border-hairline flex items-center justify-between text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-zinc-600" />
          <span className="font-sans font-medium text-zinc-300 text-xs">{title}</span>
          {isStreaming && (
            <span className="text-[10px] text-accent font-sans px-1.5 py-0.2 bg-blue-950 border border-blue-800 rounded">
              Génération en cours...
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1 font-sans text-xs px-2 py-0.5 rounded hover:bg-surfaceElevated"
        >
          {copied ? "Copié !" : "Copier"}
        </button>
      </div>
      <div className="p-4 text-zinc-200 leading-relaxed overflow-x-auto whitespace-pre-wrap selection:bg-accent selection:text-white min-h-[120px]">
        {content}
        {isStreaming && (
          <span className="inline-block w-2 h-4 bg-accent ml-1 animate-pulse align-middle" />
        )}
      </div>
    </div>
  );
}
