import { describe, expect, it } from 'vitest';
import { OBSTACLE_BY_ID } from '../src/content/obstacles';
import { EventSystem, hasReachedEvent } from '../src/systems/EventSystem';
import { ScoringSystem } from '../src/systems/ScoringSystem';

describe('EventSystem', () => {
  it('applies the event penalty and returns the dialog copy', () => {
    const scoring = new ScoringSystem();
    scoring.add('requiredTech'); // 10 points
    const events = new EventSystem(scoring);
    const layoffs = OBSTACLE_BY_ID.layoffs;
    const outcome = events.trigger(layoffs);
    expect(outcome.title).toBe('LAYOFFS');
    expect(outcome.text).toBe(layoffs.event!.text);
    expect(outcome.appliedPenalty).toBe(8);
    expect(scoring.total).toBe(2);
  });

  it('reports only the penalty actually applied when the score is already zero', () => {
    const scoring = new ScoringSystem();
    const events = new EventSystem(scoring);
    const outcome = events.trigger(OBSTACLE_BY_ID.ghosting);
    expect(outcome.appliedPenalty).toBe(0);
    expect(scoring.total).toBe(0);
  });

  it('fires on horizontal crossing only, so jumping cannot avoid an event obstacle', () => {
    // hasReachedEvent only considers x — vertical position and jumping play no part.
    expect(hasReachedEvent(109, 100)).toBe(false);
    expect(hasReachedEvent(110, 100)).toBe(true);
    expect(hasReachedEvent(500, 100)).toBe(true);
  });
});
