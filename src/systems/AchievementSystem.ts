import { ACHIEVEMENTS } from '../content/achievements';
import type { RunRecord, Store } from '../storage';

export interface AchievementRunContext extends RunRecord {
  categoryCount: number;
  completedFinalEra: boolean;
  technicalScore: number;
}

export class AchievementSystem {
  evaluate(context: AchievementRunContext, store: Store): string[] {
    const newlyUnlocked: string[] = [];

    for (const achievement of ACHIEVEMENTS) {
      if (store.unlockedAchievements.includes(achievement.id)) continue;
      let unlocked = false;
      switch (achievement.rule) {
        case 'overqualified-50':
          // Derived from the collection we keep, not from aggregate run stats.
          unlocked = store.discoveredTechnologies.length >= 30;
          break;
        case 'ai-survivor':
          unlocked = context.completedFinalEra;
          break;
        case 'professional-collector':
          unlocked = store.discoveredFragments.length >= 100;
          break;
        case 'unicorn':
          unlocked = context.categoryCount >= 8;
          break;
        case 'rejected-again':
          unlocked = store.consecutiveRejections >= 5;
          break;
        case 'perfect-candidate':
          unlocked = !context.offered && context.technicalScore >= 100;
          break;
      }
      if (unlocked && store.unlockAchievement(achievement.id)) {
        newlyUnlocked.push(achievement.id);
      }
    }

    return newlyUnlocked;
  }
}
