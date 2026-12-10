'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crown, RotateCcw, Sparkles, X } from 'lucide-react';
import { ControlDeck } from '@/components/controls/ControlDeck';
import { MicButton } from '@/components/controls/MicButton';
import { DialoguePanel } from '@/components/dialogue/DialoguePanel';
import { PixelRobot } from '@/components/robot/PixelRobot';
import { DEMO_SCENARIOS } from '@/data/scenarios';
import { defaultBillingProvider } from '@/lib/providers/billing';
import { defaultSpeechProvider } from '@/lib/providers/speech';
import { defaultApiTeacherEngine, defaultTeacherEngine, TeacherProviderMode } from '@/lib/providers/teacher';
import {
  DemoScenario,
  DialogueTurn,
  RobotMood,
  SpeechLanguageMode,
  TeacherConfig,
} from '@/types';

const SPEECH_LANG_STORAGE_KEY = 'speak-or-suffer:speech-language';

function isValidSpeechLang(val: string | null): val is SpeechLanguageMode {
  return val === 'tr' || val === 'mixed' || val === 'en';
}

export function SpeakOrSufferApp() {
  const [activeScenario, setActiveScenario] = useState<DemoScenario>(DEMO_SCENARIOS[0]);
  const [stepIndex, setStepIndex] = useState(0);
  const [lastPromptEn, setLastPromptEn] = useState<string>(DEMO_SCENARIOS[0].openerEn);
  const [config, setConfig] = useState<TeacherConfig>({
    cefrLevel: DEMO_SCENARIOS[0].cefrLevel,
    profanityLevel: 2,
    adultMode: false,
    voiceEnabled: true,
    speechLanguage: 'mixed',
  });
  const [mood, setMood] = useState<RobotMood>('normal');
  const [isListening, setIsListening] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [engineMode, setEngineMode] = useState<TeacherProviderMode>('demo');
  const [turns, setTurns] = useState<DialogueTurn[]>([
    {
      id: 'init-1',
      speaker: 'robot',
      englishText: DEMO_SCENARIOS[0].openerEn,
      turkishExplanation: DEMO_SCENARIOS[0].openerTr,
      mood: 'normal',
      timestamp: '00:00',
    },
  ]);

  const transcriptRef = useRef('');
  const plans = defaultBillingProvider.getPlans();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SPEECH_LANG_STORAGE_KEY);
      if (isValidSpeechLang(saved)) {
        setConfig((prev) => ({ ...prev, speechLanguage: saved }));
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      defaultSpeechProvider.stopListening();
      defaultSpeechProvider.cancelSpeech();
    };
  }, []);

  const handleConfigChange = useCallback((next: TeacherConfig) => {
    setConfig(next);
    try {
      window.localStorage.setItem(SPEECH_LANG_STORAGE_KEY, next.speechLanguage);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const processUserUtterance = useCallback(
    async (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;

      setStatusError(null);
      setIsBusy(true);
      setMood('thinking');
      setLiveTranscript('');

      const userTurn: DialogueTurn = {
        id: `user-${Date.now()}`,
        speaker: 'user',
        englishText: cleaned,
        turkishExplanation: '',
        mood: 'listening',
        timestamp: new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      const nextHistory = [...turns, userTurn];
      setTurns(nextHistory);

      await new Promise((resolve) => setTimeout(resolve, 420));

      const { mode: activeMode, output: result } =
        await defaultApiTeacherEngine.evaluateTurnWithMode({
          userText: cleaned,
          config,
          scenarioId: activeScenario.id,
          stepIndex,
          lastPromptEn,
          history: nextHistory,
        });
      setEngineMode(activeMode);

      const robotTurn: DialogueTurn = {
        id: `robot-${Date.now()}`,
        speaker: 'robot',
        englishText: result.englishReply,
        turkishExplanation: result.turkishExplanation,
        correctionTip: result.correctionTip,
        correctSentenceEn: result.correctSentenceEn,
        evaluationStatus: result.evaluationStatus,
        highlightedErrors: result.highlightedErrors,
        mood: result.mood,
        timestamp: new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setTurns((prev) => [...prev, robotTurn]);
      setMood(result.mood);
      setLastPromptEn(result.englishReply);
      if (result.shouldAdvanceStep) {
        setStepIndex(result.nextStepIndex);
      }
      setIsBusy(false);

      if (config.voiceEnabled) {
        defaultSpeechProvider.speakSegments(result.speechSegments, {
          rate: result.mood === 'furious' ? 1.12 : 1.0,
          pitch: result.mood === 'furious' ? 0.78 : 0.9,
          onEnd: () => {
            setMood((current) => (current === 'speaking' ? 'normal' : current));
          },
        });
      }
    },
    [activeScenario.id, config, lastPromptEn, stepIndex, turns]
  );

  const handleToggleMic = () => {
    defaultSpeechProvider.unlockAudio();
    setStatusError(null);

    if (isListening) {
      defaultSpeechProvider.stopListening();
      setIsListening(false);
      if (transcriptRef.current.trim()) {
        const final = transcriptRef.current.trim();
        transcriptRef.current = '';
        void processUserUtterance(final);
      } else {
        setMood('normal');
      }
      return;
    }

    defaultSpeechProvider.cancelSpeech();
    transcriptRef.current = '';
    setLiveTranscript('');
    setIsListening(true);
    setMood('listening');

    const recognitionLang = config.speechLanguage === 'tr' ? 'tr-TR' : 'en-US';

    defaultSpeechProvider.startListening(
      {
        onTranscript: (text, isFinal) => {
          transcriptRef.current = text;
          setLiveTranscript(text);
          if (isFinal && text.trim()) {
            setIsListening(false);
            defaultSpeechProvider.stopListening();
            transcriptRef.current = '';
            void processUserUtterance(text);
          }
        },
        onError: (msgTr) => {
          setStatusError(msgTr);
          setIsListening(false);
          setMood('angry');
        },
        onEnd: () => {
          setIsListening(false);
        },
      },
      recognitionLang
    );
  };

  const handleSelectScenario = (scenario: DemoScenario) => {
    defaultSpeechProvider.cancelSpeech();
    setActiveScenario(scenario);
    setStepIndex(0);
    setLastPromptEn(scenario.openerEn);
    setConfig((prev) => ({ ...prev, cefrLevel: scenario.cefrLevel }));
    setMood('normal');
    setStatusError(null);
    setLiveTranscript('');
    setTurns([
      {
        id: `init-${scenario.id}-${Date.now()}`,
        speaker: 'robot',
        englishText: scenario.openerEn,
        turkishExplanation: scenario.openerTr,
        mood: 'normal',
        timestamp: '00:00',
      },
    ]);
  };

  const handleReset = () => {
    handleSelectScenario(activeScenario);
  };

  const stageShakeClass =
    mood === 'furious'
      ? 'animate-shake-furious'
      : mood === 'angry'
      ? 'animate-shake-mild'
      : '';

  const langBadgeLabel =
    config.speechLanguage === 'tr'
      ? 'TR'
      : config.speechLanguage === 'en'
      ? 'EN'
      : 'KARMA';

  return (
    <div className="min-h-[100dvh] bg-void crt-grid flex flex-col safe-top safe-bottom">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-void/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-crimson/60 bg-crimson/15 text-crimson-hot font-mono font-black text-sm">
              S
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-sm sm:text-base font-extrabold tracking-tight text-white">
                SPEAK <span className="text-crimson-hot">OR SUFFER</span>
              </h1>
              <p className="truncate text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                v0.3 • {engineMode === 'gemini' ? 'Gemini AI' : engineMode === 'groq' ? 'Groq AI' : 'Demo Mod'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Diyaloğu sıfırla"
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-obsidian px-2.5 py-1.5 text-xs text-zinc-300 hover:border-zinc-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sıfırla</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/50 bg-crimson/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-crimson/25 transition-colors"
            >
              <Crown className="h-3.5 w-3.5 text-crimson-hot" />
              <span>Planlar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-4">
        {/* Robot Stage + Mic */}
        <section
          aria-label="Robot Sahnesi"
          className={`relative flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 rounded-3xl border border-zinc-800/90 bg-gradient-to-b from-obsidian via-obsidian to-void px-4 py-5 shadow-2xl overflow-hidden ${stageShakeClass}`}
        >
          <div className="absolute top-3 left-4 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            <Sparkles className="h-3 w-3 text-crimson-hot" />
            <span>
              {config.cefrLevel} • {langBadgeLabel} • Adım {stepIndex + 1} • Küfür{' '}
              {defaultTeacherEngine.getEffectiveProfanity(
                config.profanityLevel,
                config.adultMode
              )}
              /5
            </span>
          </div>

          <PixelRobot mood={mood} />

          <div className="flex flex-col items-center">
            <MicButton
              isListening={isListening}
              isBusy={isBusy}
              onToggle={handleToggleMic}
            />

            {statusError && (
              <p
                role="alert"
                className="mt-3 max-w-xs rounded-xl border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-center text-xs text-amber-200"
              >
                {statusError}
              </p>
            )}
          </div>
        </section>

        {/* Dialogue & Turkish Explanation */}
        <DialoguePanel
          activeScenario={activeScenario}
          onSelectScenario={handleSelectScenario}
          turns={turns}
          liveTranscript={liveTranscript}
          onSubmitUserText={(txt) => {
            defaultSpeechProvider.unlockAudio();
            void processUserUtterance(txt);
          }}
          onSpeakText={(txt) => {
            defaultSpeechProvider.unlockAudio();
            defaultSpeechProvider.speak(txt, { lang: 'en-US' });
          }}
          isBusy={isBusy}
        />

        {/* Controls */}
        <ControlDeck
          config={config}
          onChange={handleConfigChange}
          currentMood={mood}
          onPreviewMood={(nextMood) => {
            setMood(nextMood);
          }}
        />
      </main>

      {/* Future Subscription Architecture Modal (Stub - No Active Payments) */}
      {showPlansModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plans-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-obsidian p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h2 id="plans-modal-title" className="text-base font-bold text-white">
                  Abonelik Planları (Yakında)
                </h2>
                <p className="text-xs text-zinc-400">
                  v0.3 aşamasında ödeme veya ücretli API aktif değildir.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPlansModal(false)}
                aria-label="Kapat"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-graphite hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-xl border p-3.5 ${
                    plan.comingSoon
                      ? 'border-zinc-800 bg-graphite/60'
                      : 'border-crimson/60 bg-crimson/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{plan.name}</span>
                    {plan.comingSoon && (
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-mono text-zinc-400">
                        YAKINDA
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-lg font-mono font-extrabold text-crimson-hot">
                    ${plan.priceMonthlyUsd}
                    <span className="text-[11px] font-normal text-zinc-400">/ay</span>
                  </p>
                  <ul className="mt-2.5 space-y-1 text-[11px] text-zinc-300">
                    {plan.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
