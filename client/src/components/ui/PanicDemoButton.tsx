import React, { useState } from 'react';
import { Button } from './Button';

export interface PanicDemoButtonProps {
  onFillDemo: () => void;
  label?: string;
}

export function PanicDemoButton({ onFillDemo, label = "Remplir Démo Jury (1-Clic)" }: PanicDemoButtonProps) {
  const [pulsing, setPulsing] = useState(false);

  const handleClick = () => {
    setPulsing(true);
    onFillDemo();
    setTimeout(() => setPulsing(false), 1200);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <Button
        variant="secondary"
        size="sm"
        onClick={handleClick}
        className={`border-amber-700 bg-amber-950 text-amber-200 hover:bg-amber-900 transition-all shadow-lg ${
          pulsing ? 'ring-2 ring-amber-500 scale-105' : ''
        }`}
        icon={
          <svg className="w-3.5 h-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        }
      >
        {label}
      </Button>
    </div>
  );
}
