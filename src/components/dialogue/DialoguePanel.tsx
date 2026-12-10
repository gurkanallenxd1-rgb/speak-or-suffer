'use client';

import React, { useState } from 'react';
import { AlertTriangle, History, MessageSquare, Send, Sparkles, Volume2 } from 'lucide-react';
import { DEMO_SCENARIOS } from '@/data/scenarios';
import { DemoScenario, DialogueTurn } from '@/types';

interface DialoguePanelProps {
  activeScenario: DemoScenario;
  onSelectScenario: (scenario: DemoScenario) => void;
  turns: DialogueTurn[];
  liveTranscript: string;
  onSubmitUserText: (text: string) => void;
  onSpeakText?: (text: string) => void;
  isBusy: boolean;
}

export function DialoguePanel({
  activeScenario,
  onSelectScenario,
  turns,
  liveTranscript,
  onSubmitUserText,
  onSpeakText,
  isBusy,
}: DialoguePanelProps) {
  const [draftText, setDraftText] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const latestRobotTurn = [...turns].reverse().find((t) => t.speaker === 'robot');
  const highlightedErrors = latestRobotTurn?.highlightedErrors ?? [];
  const correctSentenceEn = latestRobotTurn?.correctSentenceEn;
  const shouldShowCorrectBox =
    Boolean(correctSentenceEn) &&
    latestRobotTurn?.evaluationStatus &&
    latestRobotTurn.evaluationStatus !== 'correct';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftText.trim() || isBusy) return;
    onSubmitUserText(draftText.trim());
    setDraftText('');
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Scenario Selector + History Toggle */}
      <div className="flex items-center justify-between gap-2">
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

        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          aria-expanded={showHistory}
          className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-obsidian px-2.5 py-2 text-[11px] font-mono text-zinc-300 hover:border-zinc-600"
        >
          <History className="h-3.5 w-3.5 text-crimson-hot" />
          <span>Geçmiş ({turns.length})</span>
        </button>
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

          {shouldShowCorrectBox && correctSentenceEn && (
            <div
              data-testid="correct-sentence-box"
              className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/25 px-3 py-2"
            >
              <div className="min-w-0">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                  Doğru Cümle (Örnek)
                </span>
                <span className="text-xs font-medium text-emerald-100">
                  &ldquo;{correctSentenceEn}&rdquo;
                </span>
              </div>
              {onSpeakText && (
                <button
                  type="button"
                  onClick={() => onSpeakText(correctSentenceEn)}
                  aria-label="Doğru cümleyi seslendir"
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-900/40 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/70"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Dinle</span>
                </button>
              )}
            </div>
          )}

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

          {/* Highlighted Faulty Words / Tokens */}
          {highlightedErrors.length > 0 && (
            <div
              data-testid="highlighted-errors-box"
              className="mt-3 space-y-1.5 rounded-xl border border-crimson/50 bg-crimson/10 p-3"
            >
              <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5 text-crimson-hot" />
                <span>Hatalı Kelime / Yapılar</span>
              </span>
              {highlightedErrors.map((err, idx) => (
                <div key={`${err.token}-${idx}`} className="text-xs text-zinc-200">
                  <span className="inline-block rounded bg-crimson/30 px-1.5 py-0.5 font-mono font-bold text-rose-200 line-through decoration-rose-400 mr-1.5">
                    {err.token}
                  </span>
                  <span className="text-zinc-300">{err.reasonTr}</span>
                  {err.suggestion && (
                    <span className="ml-1.5 font-mono text-emerald-300">
                      → {err.suggestion}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {latestRobotTurn?.correctionTip && (
            <p className="mt-2.5 rounded-lg border border-zinc-800 bg-graphite/80 px-3 py-2 text-xs text-rose-200">
              {latestRobotTurn.correctionTip}
            </p>
          )}
        </div>
      </div>

      {/* Collapsible Conversation History */}
      {showHistory && (
        <div
          data-testid="conversation-history"
          className="max-h-48 overflow-y-auto rounded-2xl border border-zinc-800 bg-void/90 p-3 space-y-2"
        >
          {turns.map((t) => (
            <div
              key={t.id}
              className={`rounded-xl px-3 py-2 text-xs ${
                t.speaker === 'user'
                  ? 'border border-zinc-800 bg-graphite text-zinc-200 ml-6'
                  : 'border border-crimson/30 bg-obsidian text-zinc-300 mr-6'
              }`}
            >
              <span className="font-mono text-[10px] uppercase text-zinc-500 mr-2">
                {t.speaker === 'user' ? 'SEN' : 'ROBOT'} • {t.timestamp}
              </span>
              <span>{t.englishText}</span>
            </div>
          ))}
        </div>
      )}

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
