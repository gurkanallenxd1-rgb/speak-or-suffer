import { describe, expect, it } from 'vitest';
import { DemoTeacherEngine } from '../teacher';
import { StubBillingProvider } from '../billing';
import { TeacherConfig } from '@/types';

describe('DemoTeacherEngine', () => {
  const engine = new DemoTeacherEngine();

  const baseConfig: TeacherConfig = {
    cefrLevel: 'B1',
    profanityLevel: 4,
    adultMode: false,
    voiceEnabled: false,
  };

  it('clamps profanity level to 2 when adultMode is disabled', () => {
    expect(engine.getEffectiveProfanity(5, false)).toBe(2);
    expect(engine.getEffectiveProfanity(3, false)).toBe(2);
    expect(engine.getEffectiveProfanity(1, false)).toBe(1);
    expect(engine.getEffectiveProfanity(5, true)).toBe(5);
  });

  it('returns speaking mood for clean, complete English sentences', async () => {
    const result = await engine.evaluateTurn({
      userText: 'Hi, could I get a large iced Americano with oat milk, please?',
      config: { ...baseConfig, cefrLevel: 'A1', profanityLevel: 0 },
    });

    expect(result.mood).toBe('speaking');
    expect(result.englishReply).toContain('Acceptable');
    expect(result.turkishExplanation).toBeTruthy();
  });

  it('returns angry mood for sloppy grammar', async () => {
    const result = await engine.evaluateTurn({
      userText: 'I want coffee big cold milk please give me.',
      config: { ...baseConfig, profanityLevel: 2 },
    });

    expect(result.mood).toBe('angry');
    expect(result.effectiveProfanityLevel).toBe(2);
  });

  it('returns furious mood when Turkish words or too-short input are submitted', async () => {
    const result = await engine.evaluateTurn({
      userText: 'Bir tane kahve istiyorum',
      config: { ...baseConfig, adultMode: true, profanityLevel: 5 },
    });

    expect(result.mood).toBe('furious');
    expect(result.effectiveProfanityLevel).toBe(5);
  });
});

describe('StubBillingProvider', () => {
  it('exposes future subscription tiers without enabling live checkout', () => {
    const billing = new StubBillingProvider();
    expect(billing.isCheckoutEnabled()).toBe(false);
    expect(billing.getCurrentTier()).toBe('free');
    expect(billing.getPlans().length).toBeGreaterThanOrEqual(3);
  });
});
