import { CONFIG } from '../config';
import { FINAL_ENDINGS } from '../content/endings';
import { clamp } from '../game/Collision';

export interface OfferResult {
  offered: boolean;
  /** Required score, sampled once per run from the loot the market placed. */
  threshold: number;
  /** Display-only estimate of how close the run came to the bar (0–1). */
  clearance: number;
  endingId: string;
  endingLabel: string;
  /** Index into the ending's reason list, for localized copy lookup. */
  reasonIndex: number;
  reason: string;
  /** Retained as optional metadata for older run-history records. */
  marketOverride?: boolean;
}

/**
 * The job market sets a moving bar: the sum of every collectible available in
 * this run, plus a random percentage. Difficulty shifts it; absurdity raises
 * it. A high score is still no promise — the bar is drawn after you run.
 */
export function computeOfferThreshold(
  availableLootScore: number,
  rng: () => number = Math.random,
  hiddenAbsurdity = 0,
  difficultyAdjustment = 0,
): number {
  const { thresholdRandomMin, thresholdRandomMax, absurdityPerPoint, minThreshold } = CONFIG.offer;
  const percent = thresholdRandomMin + rng() * (thresholdRandomMax - thresholdRandomMin);
  const modifier = hiddenAbsurdity * absurdityPerPoint - difficultyAdjustment;
  return Math.max(minThreshold, Math.round(availableLootScore * (1 + percent + modifier)));
}

export function evaluateEnding(
  score: number,
  availableLootScore: number,
  rng: () => number = Math.random,
  hiddenAbsurdity = 0,
  difficultyAdjustment = 0,
): OfferResult {
  const threshold = computeOfferThreshold(
    availableLootScore,
    rng,
    hiddenAbsurdity,
    difficultyAdjustment,
  );
  const offered = score >= threshold;
  const clearance = threshold > 0 ? clamp(score / threshold, 0, 1) : 1;
  const endings = FINAL_ENDINGS.filter((ending) => ending.kind === (offered ? 'offer' : 'rejection'));
  const ending = endings[Math.min(endings.length - 1, Math.floor(rng() * endings.length))];
  const reasonIndex = Math.min(
    ending.reasons.length - 1,
    Math.floor(rng() * ending.reasons.length),
  );
  const reason = ending.reasons[reasonIndex];

  return {
    offered: ending.kind === 'offer',
    threshold,
    clearance,
    endingId: ending.id,
    endingLabel: ending.label,
    reasonIndex,
    reason,
  };
}
