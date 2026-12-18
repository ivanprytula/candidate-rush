import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { FINAL_ENDINGS } from '../src/content/endings';
import { computeOfferThreshold, evaluateEnding } from '../src/systems/OfferSystem';

const loot = 1000;

describe('computeOfferThreshold', () => {
  it('samples the bar from the loot the market placed', () => {
    const low = computeOfferThreshold(loot, () => 0);
    const high = computeOfferThreshold(loot, () => 1);
    expect(low).toBe(Math.round(loot * (1 + CONFIG.offer.thresholdRandomMin)));
    expect(high).toBe(Math.round(loot * (1 + CONFIG.offer.thresholdRandomMax)));
    expect(high).toBeGreaterThan(low);
  });

  it('never drops below one point', () => {
    expect(computeOfferThreshold(0, () => 0)).toBe(CONFIG.offer.minThreshold);
  });

  it('lets easier difficulty lower the bar and absurdity raise it', () => {
    const neutral = computeOfferThreshold(loot, () => 0.5);
    const casual = computeOfferThreshold(loot, () => 0.5, 0, 0.04);
    const capitalism = computeOfferThreshold(loot, () => 0.5, 0, -0.05);
    const absurd = computeOfferThreshold(loot, () => 0.5, 5);
    expect(casual).toBeLessThan(neutral);
    expect(capitalism).toBeGreaterThan(neutral);
    expect(absurd).toBeGreaterThan(neutral);
  });
});

describe('evaluateEnding', () => {
  it('offers only when the score clears the sampled bar', () => {
    const threshold = computeOfferThreshold(loot, () => 0.5);
    const passed = evaluateEnding(threshold, loot, () => 0.5);
    const failed = evaluateEnding(threshold - 1, loot, () => 0.5);
    expect(passed.offered).toBe(true);
    expect(passed.threshold).toBe(threshold);
    expect(failed.offered).toBe(false);
    expect(failed.clearance).toBeLessThan(1);
  });

  it('can produce an offer or any of the market outcomes', () => {
    const offer = evaluateEnding(5000, loot, () => 0);
    expect(offer.offered).toBe(true);
    expect(offer.endingId).toBe('job-offer');

    const rolls = [0.99, 0.99, 0.99, 0];
    let index = 0;
    const rejection = evaluateEnding(0, loot, () => rolls[index++] ?? 0);
    expect(rejection.offered).toBe(false);
    expect(rejection.reason).toBeTruthy();
    expect(FINAL_ENDINGS.some((ending) => ending.id === rejection.endingId)).toBe(true);
  });

  it('includes the full set of intentionally irrational endings', () => {
    expect(FINAL_ENDINGS.map((ending) => ending.id)).toEqual([
      'job-offer',
      'human-hired',
      'rejected',
      'position-cancelled',
      'hiring-freeze',
      'internal-candidate',
      'ai-replacement',
      'overqualified',
      'underqualified',
      'recruiter-disappeared',
      'unpaid-internship',
      'model-you-trained',
      'position-agent',
      'verified-human',
      'agentic-edge-case',
      'kill-switched',
    ]);
  });

  it('moves the bar with hidden absurdity and difficulty, not with role skills', () => {
    const neutral = evaluateEnding(500, loot, () => 0.5);
    const capitalism = evaluateEnding(500, loot, () => 0.5, 0, -0.05);
    const absurd = evaluateEnding(500, loot, () => 0.5, 5);
    expect(capitalism.threshold).toBeGreaterThan(neutral.threshold);
    expect(absurd.threshold).toBeGreaterThan(neutral.threshold);
  });
});
