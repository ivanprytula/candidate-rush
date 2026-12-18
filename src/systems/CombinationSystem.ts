import { SKILL_COMBINATIONS, type SkillCombination } from '../content/knowledgeGraph';
import type { ScoringSystem } from './ScoringSystem';

export interface CombinationPickup {
  combination: SkillCombination;
  points: number;
}

/** Tracks cross-technology fragment relationships and one-time run bonuses. */
export class CombinationSystem {
  private readonly discovered = new Set<string>();
  private readonly awarded = new Set<string>();

  reset(): void {
    this.discovered.clear();
    this.awarded.clear();
  }

  addFragment(fragmentId: string, scoring: ScoringSystem): CombinationPickup[] {
    this.discovered.add(fragmentId);
    const pickups: CombinationPickup[] = [];
    for (const combination of SKILL_COMBINATIONS) {
      if (this.awarded.has(combination.id)) continue;
      if (!combination.requiredFragments.every((id) => this.discovered.has(id))) continue;
      this.awarded.add(combination.id);
      const points = scoring.add('combinationBonus', combination.bonusPoints);
      pickups.push({ combination, points });
    }
    return pickups;
  }

  get discoveredFragmentIds(): ReadonlySet<string> {
    return this.discovered;
  }

  get unlockedCombinationIds(): ReadonlySet<string> {
    return this.awarded;
  }
}
