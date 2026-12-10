'use client';

import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles } from 'lucide-react';
import { DEMO_SCENARIOS } from '@/data/scenarios';
import { DemoScenario, DialogueTurn } from '@/types';

interface DialoguePanelProps {
  activeScenario: DemoScenario;
  onSelectScenario: (scenario: DemoScenario) => void;
  turns: DialogueTurn[];
  liveTranscript: string;
  onSubmitUserText: (text: string) => void;
  isBusy: boolean;
}

export function DialoguePanel({
  activeScenario,
  onSelectScenario,
  turns,
  liveTranscript,
  onSubmitUserText,
  isBusy,
}: DialoguePanelProps) {
  const [draftText, setDraftText] = useState('');

  const latestRobotTurn = [...turns].reverse().find((t) => t.speaker === 'robot');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftText.trim() || isBusy) return;
    onSubmitUserText(draftText.trim());
    setDraftText('');
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Scenario Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {DEMO_SCENARIOS.map((sc) => {
          const active = sc.id === activeScenario.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onSelectScenario(sc)}
              className={`shrink-0 rounded-xl border px-3 py-2 text-left transition-all touch-manipulation ${
                active
                  ? 'border-crimson bg-crimson/15 text-white'
                  : 'border-zinc-800 bg-obsidian text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono font-bold text-rose-300">
                  {sc.cefrLevel}
                </span>
                <span className="text-xs font-semibold">{sc.titleTr}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dual Display: English Speech & Turkish Explanation */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* English Speech Area */}
        <div
          data-testid="english-speech-area"
          className="rounded-2xl border border-zinc-800 bg-obsidian p-4 shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-crimson-hot">
              İngilizce Konuşma (EN)
            </span>
            <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
          </div>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-zinc-100">
            {latestRobotTurn?.englishText ?? activeScenario.openerEn}
          </p>
          {liveTranscript && (
            <div className="mt-3 rounded-lg border border-sky-500/40 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
              <span className="font-mono uppercase text-[10px] text-sky-400 block mb-0.5">
                Senin Sesin:
              </span>
              {liveTranscript}
            </div>
          )}
        </div>

        {/* Turkish Explanation Area */}
        <div
          data-testid="turkish-explanation-area"
          className="rounded-2xl border border-zinc-800 bg-obsidian p-4 shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-400">
              Türkçe Açıklama (TR)
            </span>
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <p className="text-sm leading-relaxed text-zinc-300">
            {latestRobotTurn?.turkishExplanation ?? activeScenario.openerTr}
          </p>
          {latestRobotTurn?.correctionTip && (
            <p className="mt-2.5 rounded-lg border border-zinc-800 bg-graphite/80 px-3 py-2 text-xs text-rose-200">
              {latestRobotTurn.correctionTip}
            </p>
          )}
        </div>
      </div>

      {/* Interactive Demo Quick Replies */}
      <div className="rounded-2xl border border-zinc-800/90 bg-obsidian/80 p-3.5">
        <span className="block text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
          İnteraktif Demo Yanıtları (Mikrofonsuz Test Et)
        </span>
        <div className="flex flex-wrap gap-2">
          {activeScenario.sampleReplies.map((reply) => (
            <button
              key={reply.id}
              type="button"
              disabled={isBusy}
              onClick={() => onSubmitUserText(reply.englishText)}
              className="rounded-xl border border-zinc-700/80 bg-graphite px-3 py-2 text-left text-xs text-zinc-200 hover:border-crimson/70 hover:bg-zinc-800 transition-colors disabled:opacity-50 touch-manipulation"
            >
              <span className="block font-semibold text-rose-300 text-[11px]">
                {reply.label}
              </span>
              <span className="text-zinc-300">&ldquo;{reply.englishText}&rdquo;</span>
            </button>
          ))}
        </div>

        {/* Manual English Text Fallback */}
        <form onSubmit={handleFormSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder="Veya İngilizce cevabını buraya yaz..."
            aria-label="İngilizce cevap yaz"
            className="flex-1 rounded-xl border border-zinc-800 bg-void px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-crimson focus:outline-none"
          />
          <button
            type="submit"
            disabled={isBusy || !draftText.trim()}
            aria-label="Cevabı gönder"
            className="inline-flex items-center justify-center rounded-xl bg-crimson px-4 py-2.5 text-sm font-semibold text-white hover:bg-crimson-hot disabled:opacity-40 transition-colors touch-manipulation"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
