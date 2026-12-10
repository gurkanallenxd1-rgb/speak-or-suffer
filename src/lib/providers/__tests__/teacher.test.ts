import { describe, expect, it } from 'vitest';
import { DemoTeacherEngine } from '../teacher';
import { StubBillingProvider } from '../billing';
import { TeacherConfig } from '@/types';

describe('DemoTeacherEngine v0.2', () => {
  const engine = new DemoTeacherEngine();

  const baseConfig: TeacherConfig = {
    cefrLevel: 'B1',
    profanityLevel: 4,
    adultMode: false,
    voiceEnabled: false,
    speechLanguage: 'mixed',
  };

  it('clamps profanity level to 2 when adultMode is disabled', () => {
    expect(engine.getEffectiveProfanity(5, false)).toBe(2);
    expect(engine.getEffectiveProfanity(3, false)).toBe(2);
    expect(engine.getEffectiveProfanity(1, false)).toBe(1);
    expect(engine.getEffectiveProfanity(5, true)).toBe(5);
  });

  it('advances to a new question on a correct English answer without repeating', async () => {
    const first = await engine.evaluateTurn({
      userText: 'Hi, could I get a large iced Americano with oat milk, please?',
      config: { ...baseConfig, cefrLevel: 'A1', profanityLevel: 0 },
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(first.mood).toBe('speaking');
    expect(first.shouldAdvanceStep).toBe(true);
    expect(first.nextStepIndex).toBe(1);

    const second = await engine.evaluateTurn({
      userText: 'Large iced, please.',
      config: { ...baseConfig, cefrLevel: 'A1', profanityLevel: 0 },
      scenarioId: 'coffee-order',
      stepIndex: first.nextStepIndex,
      lastPromptEn: first.englishReply,
    });

    expect(second.shouldAdvanceStep).toBe(true);
    expect(second.nextStepIndex).toBe(2);
    expect(second.englishReply).not.toBe(first.englishReply);
  });

  it('explains and corrects grammar errors', async () => {
    const result = await engine.evaluateTurn({
      userText: 'I want coffee big cold milk please give me.',
      config: { ...baseConfig, profanityLevel: 2 },
      scenarioId: 'coffee-order',
    });

    expect(result.mood).toBe('angry');
    expect(result.correctionTip).toContain('Could I get a large iced coffee');
    expect(result.turkishExplanation).toContain('kalıbını');
  });

  it('does not treat Turkish help-seeking as an automatic failure and teaches English', async () => {
    const result = await engine.evaluateTurn({
      userText: 'Büyük boy soğuk yulaf sütlü kahve nasıl söylenir?',
      config: { ...baseConfig, cefrLevel: 'A1', profanityLevel: 2 },
      scenarioId: 'coffee-order',
    });

    expect(result.mood).toBe('speaking');
    expect(result.englishReply).toContain('Could I get a large iced coffee with oat milk, please?');
    expect(result.turkishExplanation).toContain('Türkçe');
  });

  it('produces bilingual tr-TR and en-US speechSegments in mixed mode', async () => {
    const mixed = await engine.evaluateTurn({
      userText: 'Hi, could I get a large iced Americano with oat milk, please?',
      config: { ...baseConfig, speechLanguage: 'mixed' },
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });

    expect(mixed.speechSegments.some((s) => s.lang === 'en-US')).toBe(true);
    expect(mixed.speechSegments.some((s) => s.lang === 'tr-TR')).toBe(true);

    const trOnly = await engine.evaluateTurn({
      userText: 'Hi, could I get a large iced Americano with oat milk, please?',
      config: { ...baseConfig, speechLanguage: 'tr' },
      scenarioId: 'coffee-order',
      stepIndex: 0,
    });
    expect(trOnly.speechSegments[0]?.lang).toBe('tr-TR');
  });
});

describe('StubBillingProvider v0.2', () => {
  it('exposes future subscription tiers without enabling live checkout', () => {
    const billing = new StubBillingProvider();
    expect(billing.isCheckoutEnabled()).toBe(false);
    expect(billing.getCurrentTier()).toBe('free');
    expect(billing.getPlans().length).toBeGreaterThanOrEqual(3);
  });
});
