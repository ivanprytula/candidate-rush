import { CONFIG } from '../config';
import type { CollectibleDef } from '../content/collectibles';

export type ScoreCategory =
  | 'technology'
  | 'fragment'
  | 'milestone'
  | 'specialBonus'
  | 'combinationBonus'
  | 'challengeBonus';

export const SCORE_CATEGORIES: ScoreCategory[] = [
  'technology',
  'fragment',
  'milestone',
  'specialBonus',
  'combinationBonus',
  'challengeBonus',
];

export const SCORE_LABELS: Record<ScoreCategory | 'penalty', string> = {
  technology: 'Technologies collected',
  fragment: 'Knowledge fragments',
  milestone: 'Milestones reached',
  specialBonus: 'Special bonuses (all fragments of a tech)',
  combinationBonus: 'Knowledge combinations',
  challengeBonus: 'Recruitment challenges',
  penalty: 'Setbacks (layoffs, freezes, ghosting, stumbles)',
};

export interface ScoreBreakdown {
  /** Number of items counted per positive category. */
  counts: Record<ScoreCategory, number>;
  /** Points contributed per positive category. */
  points: Record<ScoreCategory, number>;
  /** Points actually deducted by penalties (never below zero total). */
  penalties: number;
}

function emptyCounts(): Record<ScoreCategory, number> {
  return {
    technology: 0,
    fragment: 0,
    milestone: 0,
    specialBonus: 0,
    combinationBonus: 0,
    challengeBonus: 0,
  };
}

function emptyPoints(): Record<ScoreCategory, number> {
  return {
    technology: 0,
    fragment: 0,
    milestone: 0,
    specialBonus: 0,
    combinationBonus: 0,
    challengeBonus: 0,
  };
}

/** Tracks the run score and a category breakdown for the final screen. */
export class ScoringSystem {
  private counts: Record<ScoreCategory, number> = emptyCounts();
  private points: Record<ScoreCategory, number> = emptyPoints();
  private penalties = 0;
  total = 0;

  reset(): void {
    this.counts = emptyCounts();
    this.points = emptyPoints();
    this.penalties = 0;
    this.total = 0;
  }

  /** Award points for a positive category. Returns the points added. */
  add(category: ScoreCategory, pointsOverride?: number): number {
    const points = pointsOverride ?? CONFIG.scoring[category];
    this.counts[category] += 1;
    this.points[category] += points;
    this.total += points;
    return points;
  }

  addTechnology(def: CollectibleDef): number {
    const rarityBonus = CONFIG.scoring.rarityBonus[def.rarity];
    const categoryBonus = def.category === 'buzzword' ? 1 : 0;
    return this.add('technology', CONFIG.scoring.technology + rarityBonus + categoryBonus);
  }

  /**
   * Remove points (floored at zero). Returns the amount actually deducted.
   */
  addPenalty(points: number): number {
    const requested = Math.max(0, Math.round(points));
    const applied = Math.min(this.total, requested);
    this.penalties += applied;
    this.total -= applied;
    return applied;
  }

  count(category: ScoreCategory): number {
    return this.counts[category];
  }

  snapshot(): ScoreBreakdown {
    return {
      counts: { ...this.counts },
      points: { ...this.points },
      penalties: this.penalties,
    };
  }
}

/**
 * Maximum points one spawned collectible can contribute:
 * its base value + every fragment + the special bonus if it has fragments.
 */
export function collectibleMaxPoints(def: CollectibleDef): number {
  const s = CONFIG.scoring;
  const rarityBonus = s.rarityBonus[def.rarity];
  const categoryBonus = def.category === 'buzzword' ? 1 : 0;
  const base = s.technology + rarityBonus + categoryBonus;
  const fragments = def.fragments.length * s.fragment;
  const bonus = def.fragments.length > 0 ? s.specialBonus : 0;
  return base + fragments + bonus;
}
