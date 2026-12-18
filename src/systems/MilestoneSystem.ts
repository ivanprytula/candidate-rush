import type { Milestone } from '../entities/Milestone';

/** Fires milestones as the player's world x reaches them. */
export class MilestoneSystem {
  /** Marks and returns milestones crossed since the last call. */
  update(milestones: Milestone[], playerX: number): Milestone[] {
    const fired: Milestone[] = [];
    for (const milestone of milestones) {
      if (!milestone.triggered && playerX >= milestone.x) {
        milestone.triggered = true;
        fired.push(milestone);
      }
    }
    return fired;
  }
}
