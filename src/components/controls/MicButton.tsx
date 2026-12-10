'use client';

import React from 'react';
import { Mic, MicOff, Square } from 'lucide-react';

interface MicButtonProps {
  isListening: boolean;
  isBusy: boolean;
  onToggle: () => void;
}

export function MicButton({ isListening, isBusy, onToggle }: MicButtonProps) {
  return (
    <div className="relative flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        {isListening && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-crimson/40 animate-pulse-ring"
          />
        )}
        <button
          type="button"
          onClick={onToggle}
          disabled={isBusy}
          aria-pressed={isListening}
          aria-label={isListening ? 'Dinlemeyi durdur' : 'Konuşmaya başla'}
          className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 transition-all duration-200 active:scale-95 touch-manipulation focus:outline-none focus:ring-2 focus:ring-crimson focus:ring-offset-2 focus:ring-offset-void ${
            isListening
              ? 'border-rose-400 bg-crimson text-white shadow-[0_0_28px_rgba(255,42,75,0.65)]'
              : isBusy
              ? 'border-zinc-700 bg-graphite text-zinc-500 cursor-not-allowed'
              : 'border-crimson/70 bg-gradient-to-b from-graphite to-obsidian text-rose-100 hover:border-crimson hover:shadow-[0_0_24px_rgba(225,29,72,0.4)]'
          }`}
        >
          {isListening ? (
            <Square className="h-7 w-7 fill-current" />
          ) : isBusy ? (
            <MicOff className="h-7 w-7" />
          ) : (
            <Mic className="h-8 w-8 text-crimson-hot" />
          )}
        </button>
      </div>
      <span className="text-xs font-mono tracking-wider uppercase text-zinc-400">
        {isListening
          ? 'Dinleniyor... Durdurmak için dokun'
          : isBusy
          ? 'Robot yanıtlıyor...'
          : 'Konuşmak için dokun'}
      </span>
    </div>
  );
}
