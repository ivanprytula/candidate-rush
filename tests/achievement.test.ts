import { describe, expect, it } from 'vitest';
import { AchievementSystem, type AchievementRunContext } from '../src/systems/AchievementSystem';
import { Store, type RunRecord } from '../src/storage';

class MemoryStorage {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

const BASE_RUN: RunRecord = {
  id: 'run-1',
  playedAt: '2026-01-01T00:00:00.000Z',
  careerId: 'backend',
  careerName: 'Backend Developer',
  difficultyId: 'realistic',
  score: 100,
  offered: true,
  rejectionReason: null,
  endingId: 'job-offer',
  technologyCount: 50,
  fragmentCount: 3,
  combinationCount: 1,
  milestonesReached: 10,
  challengeCount: 3,
  technicalScore: 120,
  collectedTechnologyIds: ['python'],
};

function context(run: RunRecord, overrides: Partial<AchievementRunContext> = {}): AchievementRunContext {
  return {
    ...run,
    categoryCount: 8,
    completedFinalEra: true,
    technicalScore: run.technicalScore ?? 0,
    ...overrides,
  };
}

describe('AchievementSystem', () => {
  it('unlocks humorous collection and run achievements once', () => {
    const store = new Store(new MemoryStorage());
    for (let index = 0; index < 30; index++) store.recordDiscovery('technology', `tech-${index}`);
    for (let index = 0; index < 100; index++) store.recordDiscovery('fragment', `fragment-${index}`);

    const system = new AchievementSystem();
    const newlyUnlocked = system.evaluate(context(BASE_RUN), store);
    expect(newlyUnlocked).toEqual([
      'overqualified',
      'ai-survivor',
      'professional-collector',
      'unicorn',
    ]);
    expect(system.evaluate(context(BASE_RUN), store)).toEqual([]);
  });

  it('unlocks rejection streak and perfect-candidate achievements', () => {
    const store = new Store(new MemoryStorage());
    const rejected: RunRecord = {
      ...BASE_RUN,
      offered: false,
      rejectionReason: 'The hiring manager felt intimidated.',
      endingId: 'rejected',
    };
    for (let index = 0; index < 5; index++) store.recordOutcome(false);

    const run = context({ ...rejected, id: 'perfect-rejection' });
    const unlocked = new AchievementSystem().evaluate(run, store);
    expect(unlocked).toContain('rejected-again');
    expect(unlocked).toContain('perfect-candidate');
  });
});
