import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { FINAL_ENDINGS } from '../src/content/endings';
import { computeOfferChance, evaluateEnding } from '../src/systems/OfferSystem';

describe('computeOfferChance', () => {
  it('uses the game score as a light nudge, not a qualification match', () => {
    expect(computeOfferChance(0, 500)).toBeCloseTo(CONFIG.offer.baseChance);
    expect(computeOfferChance(250, 500)).toBeCloseTo(
      CONFIG.offer.baseChance + CONFIG.offer.scoreWeight * 0.5,
    );
    expect(computeOfferChance(-50, 500)).toBe(CONFIG.offer.baseChance);
  });

  it('caps the odds below certainty and supports hidden modifiers', () => {
    expect(computeOfferChance(500, 500)).toBe(CONFIG.offer.maxChance);
    expect(computeOfferChance(1000, 500)).toBe(CONFIG.offer.maxChance);
    expect(computeOfferChance(250, 500, -0.1)).toBeLessThan(computeOfferChance(250, 500));
    expect(computeOfferChance(0, 0)).toBe(CONFIG.offer.baseChance);
  });
});

describe('evaluateEnding', () => {
  it('can produce an offer or any of the market outcomes', () => {
    const offer = evaluateEnding(500, 500, () => 0);
    expect(offer.offered).toBe(true);
    expect(offer.endingId).toBe('job-offer');

    const rolls = [0.99, 0.99, 0.99, 0];
    let index = 0;
    const rejection = evaluateEnding(0, 500, () => rolls[index++] ?? 0);
    expect(rejection.offered).toBe(false);
    expect(rejection.reason).toBeTruthy();
    expect(FINAL_ENDINGS.some((ending) => ending.id === rejection.endingId)).toBe(true);
  });

  it('includes the full set of intentionally irrational endings', () => {
    expect(FINAL_ENDINGS.map((ending) => ending.id)).toEqual([
      'job-offer',
      'rejected',
      'position-cancelled',
      'hiring-freeze',
      'internal-candidate',
      'ai-replacement',
      'overqualified',
      'underqualified',
      'recruiter-disappeared',
      'unpaid-internship',
    ]);
  });

  it('applies difficulty and hidden absurdity without checking role skills', () => {
    const neutral = evaluateEnding(50, 100, () => 0.5);
    const capitalism = evaluateEnding(50, 100, () => 0.5, 0, -0.05);
    const absurd = evaluateEnding(50, 100, () => 0.5, 5);
    expect(capitalism.chance).toBeLessThan(neutral.chance);
    expect(absurd.chance).toBeLessThan(neutral.chance);
  });

  it('keeps offer frequency near the score-based estimate over many runs', () => {
    const score = 300;
    const maxScore = 600;
    const expected = computeOfferChance(score, maxScore);
    let state = 123456789;
    const rng = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    let offered = 0;
    const trials = 20000;
    for (let i = 0; i < trials; i++) {
      if (evaluateEnding(score, maxScore, rng).offered) offered++;
    }
    expect(offered / trials).toBeCloseTo(expected, 1);
  });
});
