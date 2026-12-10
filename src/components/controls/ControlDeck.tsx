'use client';

import React, { useState } from 'react';
import { Flame, Languages, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { CEFR_LEVELS, PROFANITY_LABELS, SPEECH_LANGUAGE_MODES } from '@/data/scenarios';
import {
  CefrLevel,
  ProfanityLevel,
  RobotMood,
  SpeechLanguageMode,
  TeacherConfig,
} from '@/types';

interface ControlDeckProps {
  config: TeacherConfig;
  onChange: (next: TeacherConfig) => void;
  currentMood: RobotMood;
  onPreviewMood: (mood: RobotMood) => void;
}

const MOOD_BUTTONS: { mood: RobotMood; label: string }[] = [
  { mood: 'normal', label: 'Normal' },
  { mood: 'listening', label: 'Dinliyor' },
  { mood: 'thinking', label: 'Düşünüyor' },
  { mood: 'speaking', label: 'Konuşuyor' },
  { mood: 'angry', label: 'Sinirli' },
  { mood: 'furious', label: 'Aşırı Öfkeli' },
];

export function ControlDeck({
  config,
  onChange,
  currentMood,
  onPreviewMood,
}: ControlDeckProps) {
  const [showAdultModal, setShowAdultModal] = useState(false);

  const handleCefrSelect = (cefrLevel: CefrLevel) => {
    onChange({ ...config, cefrLevel });
  };

  const handleSpeechLanguageSelect = (speechLanguage: SpeechLanguageMode) => {
    onChange({ ...config, speechLanguage });
  };

  const handleProfanitySelect = (level: ProfanityLevel) => {
    if (level >= 3 && !config.adultMode) {
      setShowAdultModal(true);
      return;
    }
    onChange({ ...config, profanityLevel: level });
  };

  const handleToggleAdultMode = () => {
    if (!config.adultMode) {
      setShowAdultModal(true);
    } else {
      onChange({
        ...config,
        adultMode: false,
        profanityLevel: config.profanityLevel > 2 ? 2 : config.profanityLevel,
      });
    }
  };

  const confirmAdultMode = () => {
    onChange({
      ...config,
      adultMode: true,
      profanityLevel: config.profanityLevel < 3 ? 3 : config.profanityLevel,
    });
    setShowAdultModal(false);
  };

  const profInfo = PROFANITY_LABELS[config.profanityLevel];
  const langInfo = SPEECH_LANGUAGE_MODES.find((m) => m.value === config.speechLanguage);

  return (
    <section
      aria-label="Öğretmen Ayarları"
      className="rounded-2xl border border-zinc-800/90 bg-obsidian/90 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-zinc-400">
            Eğitim &amp; Öfke Kontrol Paneli
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...config, voiceEnabled: !config.voiceEnabled })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-graphite px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 transition-colors"
            aria-pressed={config.voiceEnabled}
          >
            {config.voiceEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-crimson-hot" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
            )}
            <span>{config.voiceEnabled ? 'Ses Açık' : 'Ses Kapalı'}</span>
          </button>

          <button
            type="button"
            data-testid="adult-mode-toggle"
            onClick={handleToggleAdultMode}
            aria-pressed={config.adultMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              config.adultMode
                ? 'border-crimson bg-crimson/20 text-rose-200'
                : 'border-zinc-700 bg-graphite text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>18+ Küfürlü Mod: {config.adultMode ? 'AÇIK' : 'KAPALI'}</span>
          </button>
        </div>
      </div>

      {/* Speech Language Mode Selector */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Languages className="h-3.5 w-3.5 text-crimson-hot" />
            <span>Konuşma Dili</span>
          </span>
          <span className="text-[11px] font-mono text-zinc-400">
            {langInfo?.descTr}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Konuşma Dili">
          {SPEECH_LANGUAGE_MODES.map((mode) => {
            const active = config.speechLanguage === mode.value;
            return (
              <button
                key={mode.value}
                type="button"
                onClick={() => handleSpeechLanguageSelect(mode.value)}
                aria-pressed={active}
                className={`rounded-lg border py-2 text-xs font-semibold transition-all touch-manipulation ${
                  active
                    ? 'border-crimson bg-crimson text-white shadow-[0_0_12px_rgba(225,29,72,0.45)]'
                    : 'border-zinc-800 bg-graphite text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* CEFR Level Selector */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-zinc-300">İngilizce Seviyesi (CEFR)</span>
          <span className="text-[11px] font-mono text-zinc-400">
            {CEFR_LEVELS.find((l) => l.value === config.cefrLevel)?.descTr}
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="CEFR Seviyesi">
          {CEFR_LEVELS.map((lvl) => {
            const active = config.cefrLevel === lvl.value;
            return (
              <button
                key={lvl.value}
                type="button"
                onClick={() => handleCefrSelect(lvl.value)}
                aria-pressed={active}
                className={`rounded-lg border py-2 text-xs font-mono font-bold transition-all touch-manipulation ${
                  active
                    ? 'border-crimson bg-crimson text-white shadow-[0_0_12px_rgba(225,29,72,0.45)]'
                    : 'border-zinc-800 bg-graphite text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                }`}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Profanity Level 0-5 */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Flame className="h-3.5 w-3.5 text-crimson-hot" />
            <span>Küfür &amp; Sertlik Seviyesi (0–5)</span>
          </span>
          <span className="text-[11px] font-mono text-rose-300">
            {profInfo.titleTr} — {profInfo.descTr}
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Küfür Seviyesi">
          {([0, 1, 2, 3, 4, 5] as ProfanityLevel[]).map((lvl) => {
            const active = config.profanityLevel === lvl;
            const locked = lvl >= 3 && !config.adultMode;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => handleProfanitySelect(lvl)}
                aria-pressed={active}
                className={`relative rounded-lg border py-2 text-xs font-mono font-bold transition-all touch-manipulation ${
                  active
                    ? 'border-crimson-hot bg-crimson-deep text-white shadow-[0_0_12px_rgba(255,42,75,0.45)]'
                    : locked
                    ? 'border-zinc-800/70 bg-void text-zinc-600 hover:border-rose-900/60 hover:text-zinc-400'
                    : 'border-zinc-800 bg-graphite text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                }`}
              >
                {lvl}
                {lvl >= 3 && (
                  <span className="ml-0.5 text-[9px] text-rose-400">18+</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Animation State Tester */}
      <div className="mt-4 pt-3 border-t border-zinc-800/80">
        <span className="block text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
          Robot Animasyon Testi (6 Durum)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {MOOD_BUTTONS.map((btn) => {
            const active = currentMood === btn.mood;
            return (
              <button
                key={btn.mood}
                type="button"
                onClick={() => onPreviewMood(btn.mood)}
                aria-pressed={active}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-mono transition-colors touch-manipulation ${
                  active
                    ? 'border-crimson bg-crimson/25 text-rose-200'
                    : 'border-zinc-800 bg-graphite/80 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Adult 18+ Confirmation Modal */}
      {showAdultModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="adult-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl border border-crimson/60 bg-obsidian p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-crimson-hot mb-2">
              <ShieldAlert className="h-5 w-5" />
              <h3 id="adult-modal-title" className="text-base font-bold text-white">
                18+ Yetişkin Modu Onayı
              </h3>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              3–5 arası küfür seviyeleri yetişkinlere yönelik sert argo ve küfürlü İngilizce/Türkçe tepkiler içerir. Devam etmek için 18 yaşından büyük olduğunu onayla.
            </p>
            <div className="mt-5 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAdultModal(false)}
                className="rounded-lg border border-zinc-700 bg-graphite px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
              >
                Vazgeç
              </button>
              <button
                type="button"
                data-testid="confirm-adult-mode"
                onClick={confirmAdultMode}
                className="rounded-lg bg-crimson px-4 py-2 text-xs font-bold text-white hover:bg-crimson-hot"
              >
                18+ Yaşındayım, Aç
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
