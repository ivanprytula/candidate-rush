import type { ObstacleDef } from '../content/obstacles';
import type { ScoringSystem } from './ScoringSystem';

export interface EventOutcome {
  title: string;
  text: string;
  /** Points actually deducted (0 if the score was already zero). */
  appliedPenalty: number;
}

/** How far past an event marker's left edge the player's center must be to trigger it. */
const EVENT_TRIGGER_OFFSET = 10;

/**
 * Event obstacles fire purely on horizontal crossing — vertical position and
 * jumping are irrelevant, so they cannot be jumped over.
 */
export function hasReachedEvent(playerCenterX: number, obstacleX: number): boolean {
  return playerCenterX >= obstacleX + EVENT_TRIGGER_OFFSET;
}

/** Applies simple, deterministic consequences for event obstacles. */
export class EventSystem {
  constructor(private readonly scoring: ScoringSystem) {}

  trigger(def: ObstacleDef): EventOutcome {
    const event = def.event;
    if (!event) {
      return { title: def.label, text: def.description, appliedPenalty: 0 };
    }
    const appliedPenalty = this.scoring.addPenalty(event.scorePenalty);
    return { title: def.label, text: event.text, appliedPenalty };
  }
}
