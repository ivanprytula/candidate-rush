import { CONFIG } from '../config';
import { FINAL_ENDINGS } from '../content/endings';
import { clamp } from '../game/Collision';

export interface OfferResult {
  offered: boolean;
  /** Chance of a conventional job offer, shown as a deliberately unreliable estimate. */
  chance: number;
  endingId: string;
  endingLabel: string;
  reason: string;
  /** Retained as optional metadata for older run-history records. */
  marketOverride?: boolean;
}

/**
 * Technical score nudges the offer roll, but never guarantees an outcome.
 * Hidden absurdity and a small random modifier keep the market unpredictable.
 */
export function computeOfferChance(
  score: number,
  maxScore: number,
  hiddenModifier = 0,
): number {
  const ratio = maxScore > 0 ? clamp(score / maxScore, 0, 1) : 0;
  const raw = CONFIG.offer.baseChance + CONFIG.offer.scoreWeight * ratio + hiddenModifier;
  return clamp(raw, CONFIG.offer.baseChance, CONFIG.offer.maxChance);
}

export function evaluateEnding(
  score: number,
  maxScore: number,
  rng: () => number = Math.random,
  hiddenAbsurdity = 0,
  difficultyAdjustment = 0,
): OfferResult {
  const randomBias = (rng() - 0.5) * 0.12;
  const absurdityBias = -Math.min(0.18, Math.max(0, hiddenAbsurdity) * 0.012);
  const chance = computeOfferChance(score, maxScore, randomBias + absurdityBias + difficultyAdjustment);
  const offered = rng() < chance;
  const endings = FINAL_ENDINGS.filter((ending) => ending.kind === (offered ? 'offer' : 'rejection'));
  const ending = endings[Math.min(endings.length - 1, Math.floor(rng() * endings.length))];
  const reason = ending.reasons[Math.min(ending.reasons.length - 1, Math.floor(rng() * ending.reasons.length))];

  return {
    offered: ending.kind === 'offer',
    chance,
    endingId: ending.id,
    endingLabel: ending.label,
    reason,
  };
}
