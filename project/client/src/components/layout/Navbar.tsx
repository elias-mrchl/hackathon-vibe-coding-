import React from 'react';
import { Badge, Button } from '../ui';

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 w-full bg-canvas border-b border-hairline">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface border border-hairline flex items-center justify-center font-bold text-accent text-sm">
            VC
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm tracking-tight text-zinc-100">VibeArena</span>
            <span className="text-zinc-600">/</span>
            <span className="text-xs text-zinc-400">Studio</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="accent" dot>
            VCA II • Lille
          </Badge>
          <a
            href="https://github.com/elias-mrchl/hackathon-vibe-coding-"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}
