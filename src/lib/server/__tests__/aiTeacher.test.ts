import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/teacher/route';
import { validateAiTeacherPayload } from '@/lib/server/aiTeacher';
import { checkRateLimit, resetRateLimitStore } from '@/lib/server/rateLimit';
import { TeacherEvaluationInput } from '@/lib/providers/teacher';

const SAMPLE_INPUT: TeacherEvaluationInput = {
  userText: 'Could I get a large iced Americano, please?',
  scenarioId: 'coffee-order',
  stepIndex: 0,
  config: {
    cefrLevel: 'A1',
    profanityLevel: 2,
    adultMode: false,
    voiceEnabled: false,
    speechLanguage: 'mixed',
  },
};

describe('Rate Limiter', () => {
  beforeEach(() => resetRateLimitStore());

  it('allows up to maxRequests and blocks excess requests with retryAfterSeconds', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(checkRateLimit('ip-1', 3, 60_000, 1000).allowed).toBe(true);
    }
    const blocked = checkRateLimit('ip-1', 3, 60_000, 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});

describe('validateAiTeacherPayload', () => {
  it('rejects malformed or missing required fields', () => {
    expect(validateAiTeacherPayload(null, SAMPLE_INPUT, 2)).toBeNull();
    expect(validateAiTeacherPayload({ evaluationStatus: 'invalid' }, SAMPLE_INPUT, 2)).toBeNull();
    expect(
      validateAiTeacherPayload(
        { evaluationStatus: 'correct', englishReply: 'Nice' },
        SAMPLE_INPUT,
        2
      )
    ).toBeNull();
  });

  it('enforces shouldAdvanceStep=false for non-correct statuses even if AI omits it', () => {
    const out = validateAiTeacherPayload(
      {
        evaluationStatus: 'incorrect',
        englishReply: 'Fix your tense.',
        turkishExplanation: 'Zaman kipi hatalı.',
        correctSentenceEn: 'I worked hard yesterday.',
        highlightedErrors: [{ token: 'work', reasonTr: 'worked olmalı', suggestion: 'worked' }],
        mood: 'angry',
      },
      SAMPLE_INPUT,
      2
    );

    expect(out).not.toBeNull();
    expect(out?.shouldAdvanceStep).toBe(false);
    expect(out?.nextStepIndex).toBe(0);
    expect(out?.highlightedErrors[0]?.token).toBe('work');
  });
});

describe('/api/teacher POST route', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    resetRateLimitStore();
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('uses DemoTeacherEngine when no API keys are configured', async () => {
    const req = new NextRequest('http://localhost:3000/api/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.1' },
      body: JSON.stringify(SAMPLE_INPUT),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.mode).toBe('demo');
    expect(json.result.evaluationStatus).toBe('correct');
  });

  it('calls Gemini API when GEMINI_API_KEY is set and validates structured JSON output', async () => {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      evaluationStatus: 'correct',
                      englishReply: 'Clean order! Moving to the next question.',
                      turkishExplanation: 'Siparişin doğal ve doğru.',
                      correctionTip: 'Harika devam et.',
                      correctSentenceEn: 'Could I get a large iced Americano, please?',
                      highlightedErrors: [],
                      mood: 'speaking',
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const req = new NextRequest('http://localhost:3000/api/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.2' },
      body: JSON.stringify(SAMPLE_INPUT),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.mode).toBe('gemini');
    expect(json.result.shouldAdvanceStep).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('calls Groq API when GROQ_API_KEY is set and falls back cleanly on invalid input', async () => {
    process.env.GROQ_API_KEY = 'test-groq-key';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  evaluationStatus: 'off_topic',
                  englishReply: 'Stay on topic!',
                  turkishExplanation: 'Konu dışı cevap verdin.',
                  correctionTip: 'Kahve siparişi ver.',
                  correctSentenceEn: 'Could I get a large iced coffee, please?',
                  highlightedErrors: [{ token: 'weather', reasonTr: 'Konu dışı' }],
                  mood: 'angry',
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const req = new NextRequest('http://localhost:3000/api/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.3' },
      body: JSON.stringify({ ...SAMPLE_INPUT, userText: 'The weather is sunny.' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.mode).toBe('groq');
    expect(json.result.evaluationStatus).toBe('off_topic');
    expect(json.result.shouldAdvanceStep).toBe(false);
  });

  it('rejects invalid requests with HTTP 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.4' },
      body: JSON.stringify({ userText: '' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
