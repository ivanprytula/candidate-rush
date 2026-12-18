import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { computeOfferChance, evaluateOffer } from '../src/systems/OfferSystem';

describe('computeOfferChance', () => {
  it('gives the base chance for a zero score', () => {
    expect(computeOfferChance(0, 500)).toBeCloseTo(CONFIG.offer.baseChance);
  });

  it('rises linearly with the score ratio', () => {
    expect(computeOfferChance(250, 500)).toBeCloseTo(CONFIG.offer.baseChance + CONFIG.offer.scoreWeight * 0.5);
  });

  it('never exceeds the cap, even with a perfect score', () => {
    expect(computeOfferChance(500, 500)).toBe(CONFIG.offer.maxChance);
    expect(computeOfferChance(1000, 500)).toBe(CONFIG.offer.maxChance);
    expect(computeOfferChance(500, 500)).toBeLessThan(1);
  });

  it('is robust to a zero max score and negative scores', () => {
    expect(computeOfferChance(0, 0)).toBe(CONFIG.offer.baseChance);
    expect(computeOfferChance(-50, 500)).toBe(CONFIG.offer.baseChance);
  });
});

describe('evaluateOffer', () => {
  it('offers when the roll is below the chance', () => {
    const result = evaluateOffer(500, 500, () => 0);
    expect(result.offered).toBe(true);
    expect(result.reason).toBeNull();
    expect(result.chance).toBe(CONFIG.offer.maxChance);
  });

  it('rejects with a configured reason when the roll is at or above the chance', () => {
    // 0.95 is above the 0.90 cap; 0.5 then selects a reason deterministically.
    const rolls = [0.95, 0.5];
    let i = 0;
    const result = evaluateOffer(500, 500, () => rolls[i++]);
    expect(result.offered).toBe(false);
    expect(result.reason).not.toBeNull();
    expect(CONFIG.rejectionReasons).toContain(result.reason);
  });

  it('a perfect score can still be rejected (satirical randomness)', () => {
    const result = evaluateOffer(1000, 1000, () => 0.99);
    expect(result.offered).toBe(false);
    expect(result.reason).toBeTruthy();
  });

  it('a zero score can still get an offer (the dice are kind)', () => {
    const result = evaluateOffer(0, 1000, () => 0.01);
    expect(result.offered).toBe(true);
  });

  it('uses the rejection reason list safely', () => {
    const result = evaluateOffer(100, 500, () => 0.99, []);
    expect(result.offered).toBe(false);
    expect(result.reason).toBeTruthy();
  });

  it('simulated odds approximate the computed chance', () => {
    const score = 300;
    const maxScore = 600;
    const expected = computeOfferChance(score, maxScore);
    // Deterministic LCG for a stable statistical check.
    let state = 123456789;
    const rng = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    let offered = 0;
    const trials = 20000;
    for (let i = 0; i < trials; i++) {
      if (evaluateOffer(score, maxScore, rng).offered) offered++;
    }
    expect(offered / trials).toBeCloseTo(expected, 1);
  });
});
