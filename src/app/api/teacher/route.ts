import { NextRequest, NextResponse } from 'next/server';
import { defaultTeacherEngine, TeacherEvaluationInput } from '@/lib/providers/teacher';
import { callGeminiTeacher, callGroqTeacher } from '@/lib/server/aiTeacher';
import { checkRateLimit } from '@/lib/server/rateLimit';
import { CefrLevel, ProfanityLevel, SpeechLanguageMode } from '@/types';

const VALID_CEFR: ReadonlySet<CefrLevel> = new Set<CefrLevel>(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const VALID_LANGS: ReadonlySet<SpeechLanguageMode> = new Set<SpeechLanguageMode>(['tr', 'mixed', 'en']);

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? 'local';
}

function sanitizeInput(raw: unknown): TeacherEvaluationInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const body = raw as Record<string, unknown>;
  if (typeof body.userText !== 'string') return null;
  const userText = body.userText.trim();
  if (!userText || userText.length > 600) return null;

  if (!body.config || typeof body.config !== 'object') return null;
  const cfg = body.config as Record<string, unknown>;

  const cefrLevel: CefrLevel =
    typeof cfg.cefrLevel === 'string' && VALID_CEFR.has(cfg.cefrLevel as CefrLevel)
      ? (cfg.cefrLevel as CefrLevel)
      : 'A1';

  const rawProf = Number(cfg.profanityLevel);
  const clampedProf = (
    Number.isInteger(rawProf) && rawProf >= 0 && rawProf <= 5 ? rawProf : 2
  ) as ProfanityLevel;

  const adultMode = Boolean(cfg.adultMode);
  const voiceEnabled = cfg.voiceEnabled !== false;
  const speechLanguage: SpeechLanguageMode =
    typeof cfg.speechLanguage === 'string' && VALID_LANGS.has(cfg.speechLanguage as SpeechLanguageMode)
      ? (cfg.speechLanguage as SpeechLanguageMode)
      : 'mixed';

  const stepIndex =
    typeof body.stepIndex === 'number' && Number.isInteger(body.stepIndex) && body.stepIndex >= 0
      ? body.stepIndex
      : 0;

  const history = Array.isArray(body.history)
    ? body.history
        .filter(
          (t): t is { speaker: 'robot' | 'user'; englishText: string } =>
            Boolean(t) &&
            typeof t === 'object' &&
            ((t as { speaker?: unknown }).speaker === 'robot' ||
              (t as { speaker?: unknown }).speaker === 'user') &&
            typeof (t as { englishText?: unknown }).englishText === 'string'
        )
        .slice(-8)
    : [];

  return {
    userText,
    scenarioId: typeof body.scenarioId === 'string' ? body.scenarioId : undefined,
    stepIndex,
    lastPromptEn: typeof body.lastPromptEn === 'string' ? body.lastPromptEn.slice(0, 300) : undefined,
    history: history.map((h, i) => ({
      id: `h-${i}`,
      speaker: h.speaker,
      englishText: h.englishText.slice(0, 300),
      turkishExplanation: '',
      mood: 'normal',
      timestamp: '',
    })),
    config: {
      cefrLevel,
      profanityLevel: clampedProf,
      adultMode,
      voiceEnabled,
      speechLanguage,
    },
  };
}

export async function POST(req: NextRequest) {
  const clientKey = `teacher:${getClientIp(req)}`;
  const rate = checkRateLimit(clientKey, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Çok fazla istek gönderildi. Lütfen biraz bekleyin.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds) },
      }
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Geçersiz JSON gövdesi.' }, { status: 400 });
  }

  const input = sanitizeInput(parsedBody);
  if (!input) {
    return NextResponse.json(
      { error: 'Geçersiz veya sınır dışı değerlendirme isteği (en fazla 600 karakter).' },
      { status: 400 }
    );
  }

  const effectiveProfanity = defaultTeacherEngine.getEffectiveProfanity(
    input.config.profanityLevel,
    input.config.adultMode
  );

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (geminiKey) {
    try {
      const result = await callGeminiTeacher(geminiKey, input, effectiveProfanity);
      return NextResponse.json({ mode: 'gemini', result });
    } catch {
      if (groqKey) {
        try {
          const result = await callGroqTeacher(groqKey, input, effectiveProfanity);
          return NextResponse.json({ mode: 'groq', result });
        } catch {
          // Fall back to deterministic demo engine
        }
      }
    }
  } else if (groqKey) {
    try {
      const result = await callGroqTeacher(groqKey, input, effectiveProfanity);
      return NextResponse.json({ mode: 'groq', result });
    } catch {
      // Fall back to deterministic demo engine
    }
  }

  const result = await defaultTeacherEngine.evaluateTurn(input);
  return NextResponse.json({ mode: 'demo', result });
}
