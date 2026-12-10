import {
  buildSpeechSegments,
  getActivePromptContext,
  getNextPrompt,
  TeacherEvaluationInput,
  TeacherEvaluationOutput,
} from '@/lib/providers/teacher';
import { EvaluationStatus, ProfanityLevel, RobotMood, WordErrorHighlight } from '@/types';

const VALID_STATUSES: ReadonlySet<EvaluationStatus> = new Set<EvaluationStatus>([
  'correct',
  'incorrect',
  'off_topic',
  'turkish_assist',
  'unverified',
]);

const VALID_MOODS: ReadonlySet<RobotMood> = new Set<RobotMood>([
  'normal',
  'listening',
  'thinking',
  'speaking',
  'angry',
  'furious',
]);

export interface RawAiTeacherJson {
  evaluationStatus?: unknown;
  englishReply?: unknown;
  turkishExplanation?: unknown;
  correctionTip?: unknown;
  correctSentenceEn?: unknown;
  highlightedErrors?: unknown;
  mood?: unknown;
}

export function validateAiTeacherPayload(
  raw: unknown,
  input: TeacherEvaluationInput,
  effectiveProfanity: ProfanityLevel
): TeacherEvaluationOutput | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as RawAiTeacherJson;

  if (
    typeof obj.evaluationStatus !== 'string' ||
    !VALID_STATUSES.has(obj.evaluationStatus as EvaluationStatus)
  ) {
    return null;
  }

  if (typeof obj.englishReply !== 'string' || !obj.englishReply.trim()) {
    return null;
  }

  if (typeof obj.turkishExplanation !== 'string' || !obj.turkishExplanation.trim()) {
    return null;
  }

  if (typeof obj.correctSentenceEn !== 'string' || !obj.correctSentenceEn.trim()) {
    return null;
  }

  const evaluationStatus = obj.evaluationStatus as EvaluationStatus;
  const mood: RobotMood =
    typeof obj.mood === 'string' && VALID_MOODS.has(obj.mood as RobotMood)
      ? (obj.mood as RobotMood)
      : evaluationStatus === 'correct' || evaluationStatus === 'turkish_assist'
      ? 'speaking'
      : 'angry';

  const highlightedErrors: WordErrorHighlight[] = Array.isArray(obj.highlightedErrors)
    ? obj.highlightedErrors
        .filter(
          (item): item is { token: string; reasonTr: string; suggestion?: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as { token?: unknown }).token === 'string' &&
            typeof (item as { reasonTr?: unknown }).reasonTr === 'string'
        )
        .slice(0, 6)
        .map((item) => ({
          token: item.token.slice(0, 80),
          reasonTr: item.reasonTr.slice(0, 240),
          ...(typeof item.suggestion === 'string'
            ? { suggestion: item.suggestion.slice(0, 140) }
            : {}),
        }))
    : [];

  const currentStep = input.stepIndex ?? 0;
  const shouldAdvanceStep = evaluationStatus === 'correct';
  const nextStepIndex = shouldAdvanceStep ? currentStep + 1 : currentStep;
  const nextPrompt = shouldAdvanceStep
    ? getNextPrompt(input.scenarioId, nextStepIndex)
    : null;

  const correctionTip =
    typeof obj.correctionTip === 'string' && obj.correctionTip.trim()
      ? obj.correctionTip.trim()
      : shouldAdvanceStep && nextPrompt
      ? `Yeni Soru (${input.config.cefrLevel}): ${nextPrompt.questionEn}`
      : `Doğru Cümle: "${obj.correctSentenceEn.trim()}"`;

  return {
    englishReply: obj.englishReply.trim(),
    turkishExplanation: obj.turkishExplanation.trim(),
    correctionTip,
    correctSentenceEn: obj.correctSentenceEn.trim(),
    evaluationStatus,
    highlightedErrors,
    mood,
    effectiveProfanityLevel: effectiveProfanity,
    speechSegments: buildSpeechSegments(input.config, {
      enMain: obj.englishReply.trim(),
      trMain: obj.turkishExplanation.trim(),
      correctEn: shouldAdvanceStep ? undefined : obj.correctSentenceEn.trim(),
      nextEn: nextPrompt?.questionEn,
      nextTr: nextPrompt?.questionTr,
    }),
    nextStepIndex,
    shouldAdvanceStep,
  };
}

function buildSystemAndUserPrompt(
  input: TeacherEvaluationInput,
  effectiveProfanity: ProfanityLevel
): { systemPrompt: string; userPrompt: string } {
  const currentStep = input.stepIndex ?? 0;
  const promptCtx = getActivePromptContext(input.scenarioId, currentStep);
  const recentHistory = (input.history ?? [])
    .slice(-6)
    .map((t) => `${t.speaker.toUpperCase()}: ${t.englishText.slice(0, 200)}`)
    .join('\n');

  const systemPrompt = [
    'You are "Speak or Suffer", a sharp, funny, strict retro-robot English teacher.',
    'Evaluate the user response strictly on grammar, vocabulary, sentence structure, meaning coherence, CEFR level, and relevance to the current question.',
    'Rules:',
    '1. NEVER mark unverified, gibberish, off-topic, or grammatically broken answers as "correct".',
    '2. If the user writes in Turkish to ask for help, set evaluationStatus to "turkish_assist", teach the English target, and do NOT fail them harshly.',
    '3. If the answer does not address the current question, set evaluationStatus to "off_topic".',
    '4. For any non-correct answer, list faulty words/phrases in highlightedErrors with Turkish reasons (reasonTr) and provide a natural correctSentenceEn.',
    `5. Profanity/attitude scale is 0..5. Current allowed level: ${effectiveProfanity} (adultMode=${input.config.adultMode}). Never exceed level ${effectiveProfanity}.`,
    `6. Target CEFR level: ${input.config.cefrLevel}. A1-A2 uses Turkish-supported coaching, B1-B2 uses English-dominant coaching, C1-C2 expects advanced English.`,
    `7. Speech language mode: ${input.config.speechLanguage} (tr=mostly Turkish, mixed=bilingual, en=mostly English).`,
    'Return ONLY a valid JSON object matching this exact schema:',
    '{',
    '  "evaluationStatus": "correct" | "incorrect" | "off_topic" | "turkish_assist" | "unverified",',
    '  "englishReply": "string (robot English response)",',
    '  "turkishExplanation": "string (clear Turkish explanation)",',
    '  "correctionTip": "string (short Turkish tip)",',
    '  "correctSentenceEn": "string (verified natural English sentence)",',
    '  "highlightedErrors": [{ "token": "string", "reasonTr": "string", "suggestion": "string" }],',
    '  "mood": "normal" | "listening" | "thinking" | "speaking" | "angry" | "furious"',
    '}',
  ].join('\n');

  const userPrompt = [
    `Scenario: ${promptCtx.scenario.title} (${promptCtx.scenario.cefrLevel})`,
    `Current Question (EN): ${promptCtx.questionEn}`,
    `Current Question (TR): ${promptCtx.questionTr}`,
    recentHistory ? `Recent History:\n${recentHistory}` : 'Recent History: (none)',
    `User Input: ${input.userText}`,
  ].join('\n\n');

  return { systemPrompt, userPrompt };
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Invalid JSON from AI provider');
  }
}

export async function callGeminiTeacher(
  apiKey: string,
  input: TeacherEvaluationInput,
  effectiveProfanity: ProfanityLevel
): Promise<TeacherEvaluationOutput> {
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const { systemPrompt, userPrompt } = buildSystemAndUserPrompt(input, effectiveProfanity);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.4,
          maxOutputTokens: 700,
        },
      }),
      signal: AbortSignal.timeout(12_000),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API empty response');
  }

  const parsed = extractJsonObject(rawText);
  const validated = validateAiTeacherPayload(parsed, input, effectiveProfanity);
  if (!validated) {
    throw new Error('Gemini API returned invalid schema');
  }
  return validated;
}

export async function callGroqTeacher(
  apiKey: string,
  input: TeacherEvaluationInput,
  effectiveProfanity: ProfanityLevel
): Promise<TeacherEvaluationOutput> {
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
  const { systemPrompt, userPrompt } = buildSystemAndUserPrompt(input, effectiveProfanity);

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 700,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(12_000),
  });

  if (!response.ok) {
    throw new Error(`Groq API HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('Groq API empty response');
  }

  const parsed = extractJsonObject(rawText);
  const validated = validateAiTeacherPayload(parsed, input, effectiveProfanity);
  if (!validated) {
    throw new Error('Groq API returned invalid schema');
  }
  return validated;
}
