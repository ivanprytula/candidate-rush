import { CONFIG } from '../config';
import { clamp } from '../game/Collision';

export interface OfferResult {
  offered: boolean;
  /** Probability the outcome was rolled against, in [0, 1]. */
  chance: number;
  /** Satirical rejection reason, or null when offered. */
  reason: string | null;
  /** True when a market event overrode an otherwise successful offer roll. */
  marketOverride?: boolean;
}

export interface CareerEvaluation {
  skillMatch: number;
  knowledge: number;
  careerProgression: number;
}

/**
 * Offer probability rises with the score but is capped below 100%, so even a
 * near-perfect run can be rejected for an absurd reason. A zero score still
 * has a small base chance — the market is irrational.
 */
export function computeOfferChance(score: number, maxScore: number): number {
  const ratio = maxScore > 0 ? clamp(score / maxScore, 0, 1) : 0;
  const raw = CONFIG.offer.baseChance + CONFIG.offer.scoreWeight * ratio;
  return clamp(raw, CONFIG.offer.baseChance, CONFIG.offer.maxChance);
}

export function evaluateOffer(
  score: number,
  maxScore: number,
  rng: () => number = Math.random,
  reasons: readonly string[] = CONFIG.rejectionReasons,
): OfferResult {
  const chance = computeOfferChance(score, maxScore);
  if (rng() < chance) {
    return { offered: true, chance, reason: null };
  }
  const list = reasons.length > 0 ? reasons : ['Position cancelled.'];
  const index = Math.min(list.length - 1, Math.floor(rng() * list.length));
  return { offered: false, chance, reason: list[index] };
}

export function evaluateCareerOffer(
  evaluation: CareerEvaluation,
  rng: () => number = Math.random,
): OfferResult {
  const overall =
    evaluation.skillMatch * 0.45 +
    evaluation.knowledge * 0.3 +
    evaluation.careerProgression * 0.25;
  const result = evaluateOffer(overall, 100, rng);
  if (!result.offered || rng() >= CONFIG.offer.marketOverrideChance) return result;
  return {
    offered: false,
    chance: result.chance,
    reason: 'Position eliminated during organizational restructuring.',
    marketOverride: true,
  };
}
