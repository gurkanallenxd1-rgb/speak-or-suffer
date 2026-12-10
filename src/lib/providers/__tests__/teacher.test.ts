import { describe, expect, it } from 'vitest';
import { DemoTeacherEngine } from '../teacher';
import { StubBillingProvider } from '../billing';
import { TeacherConfig } from '@/types';

describe('DemoTeacherEngine v0.3', () => {
  const engine = new DemoTeacherEngine();

  const baseConfig: TeacherConfig = {
    cefrLevel: 'A1',
    profanityLevel: 2,
    adultMode: false,
    voiceEnabled: false,
    speechLanguage: 'mixed',
  };

  it('clamps profanity level to 2 when adultMode is disabled', () => {
    expect(engine.getEffectiveProfanity(5, false)).toBe(2);
    expect(engine.getEffectiveProfanity(3, false)).toBe(2);
    expect(engine.getEffectiveProfanity(5, true)).toBe(5);
  });

  it('accepts alternative valid English answers and advances to next step', async () => {
    const res1 = await engine.evaluateTurn({
      userText: 'Can I have a small iced latte, please?',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(res1.evaluationStatus).toBe('correct');
    expect(res1.shouldAdvanceStep).toBe(true);
    expect(res1.nextStepIndex).toBe(1);
    expect(res1.highlightedErrors).toHaveLength(0);

    const res2 = await engine.evaluateTurn({
      userText: 'I would like a large iced coffee, please.',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: res1.nextStepIndex,
    });

    expect(res2.evaluationStatus).toBe('correct');
    expect(res2.shouldAdvanceStep).toBe(true);
    expect(res2.nextStepIndex).toBe(2);
  });

  it('rejects 3+ word gibberish or unverified sentences (fixes v0.2 bug)', async () => {
    const gibberish = await engine.evaluateTurn({
      userText: 'asdfqwer zxcvbn mnbvcx',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(gibberish.evaluationStatus).toBe('incorrect');
    expect(gibberish.shouldAdvanceStep).toBe(false);
    expect(gibberish.nextStepIndex).toBe(0);
    expect(gibberish.highlightedErrors.length).toBeGreaterThan(0);

    const unverifiedStructure = await engine.evaluateTurn({
      userText: 'Coffee table moon sky',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(unverifiedStructure.evaluationStatus).toBe('unverified');
    expect(unverifiedStructure.shouldAdvanceStep).toBe(false);
  });

  it('detects grammar errors, highlights faulty tokens, speaks correct sentence, and blocks step advance', async () => {
    const result = await engine.evaluateTurn({
      userText: 'I want coffee big cold milk please give me.',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(result.evaluationStatus).toBe('incorrect');
    expect(result.shouldAdvanceStep).toBe(false);
    expect(result.nextStepIndex).toBe(0);
    expect(result.highlightedErrors.some((e) => /big cold/i.test(e.token))).toBe(true);
    expect(result.speechSegments.some((s) => s.text === result.correctSentenceEn && s.lang === 'en-US')).toBe(
      true
    );
  });

  it('rejects off-topic English sentences and stays on the current step', async () => {
    const result = await engine.evaluateTurn({
      userText: 'The weather is very sunny outside today.',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: 1,
    });

    expect(result.evaluationStatus).toBe('off_topic');
    expect(result.shouldAdvanceStep).toBe(false);
    expect(result.nextStepIndex).toBe(1);
    expect(result.mood).toBe('angry');
    expect(result.speechSegments.some((s) => s.lang === 'en-US')).toBe(true);
  });

  it('enforces CEFR expectations on C1-C2 levels', async () => {
    const result = await engine.evaluateTurn({
      userText: 'I want more salary bro.',
      config: { ...baseConfig, cefrLevel: 'C1' },
      scenarioId: 'salary-negotiation',
      stepIndex: 0,
    });

    expect(result.evaluationStatus).toBe('incorrect');
    expect(result.shouldAdvanceStep).toBe(false);
  });

  it('handles Turkish help-seeking constructively without advancing until answered in English', async () => {
    const result = await engine.evaluateTurn({
      userText: 'Büyük boy soğuk yulaf sütlü kahve nasıl söylenir?',
      config: baseConfig,
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(result.evaluationStatus).toBe('turkish_assist');
    expect(result.shouldAdvanceStep).toBe(false);
    expect(result.correctSentenceEn).toContain('Could I get a large iced coffee');
  });
});

describe('StubBillingProvider v0.3', () => {
  it('exposes future subscription tiers without enabling live checkout', () => {
    const billing = new StubBillingProvider();
    expect(billing.isCheckoutEnabled()).toBe(false);
    expect(billing.getCurrentTier()).toBe('free');
  });
});
