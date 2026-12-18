import { describe, expect, it } from 'vitest';
import {
  LEGACY_SAVE_KEY,
  PREVIOUS_SAVE_KEY,
  SAVE_KEY,
  V2_SAVE_KEY,
  V3_SAVE_KEY,
  Store,
} from '../src/storage';

class MemoryStorage {
  readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

describe('Store', () => {
  it('starts with sensible defaults', () => {
    const store = new Store(new MemoryStorage());
    expect(store.lastCareerId).toBeNull();
    expect(store.highScores).toEqual({});
    expect(store.getHighScore('backend')).toBe(0);
    expect(store.totalInterviewsCompleted).toBe(0);
    expect(store.totalJobOffers).toBe(0);
  });

  it('persists role context, difficulty and high scores across instances', () => {
    const storage = new MemoryStorage();
    const store = new Store(storage);
    store.setLastCareer('ai');
    store.setLastDifficulty('casual');
    const result = store.submitScore('ai', 123);
    expect(result).toEqual({ best: 123, isNewHigh: true });

    expect(storage.map.has(SAVE_KEY)).toBe(true);

    const reloaded = new Store(storage);
    expect(reloaded.lastCareerId).toBe('ai');
    expect(reloaded.lastDifficultyId).toBe('casual');
    expect(reloaded.getHighScore('ai')).toBe(123);
  });

  it('migrates v1 scores and role into the v4 save without restoring removed build preferences', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      LEGACY_SAVE_KEY,
      JSON.stringify({
        version: 1,
        lastCareerId: 'backend',
        preferredByCareer: { backend: ['python', 'postgresql'] },
        highScores: { backend: 240 },
      }),
    );

    const migrated = new Store(storage);
    expect(migrated.lastCareerId).toBe('backend');
    expect(migrated.getHighScore('backend')).toBe(240);
    expect(storage.map.has(SAVE_KEY)).toBe(true);

    const reloaded = new Store(storage);
    expect(reloaded.lastCareerId).toBe('backend');
    expect(reloaded.getHighScore('backend')).toBe(240);
  });

  it('migrates v2 discoveries into v4 while defaulting new replay statistics', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      V2_SAVE_KEY,
      JSON.stringify({
        version: 2,
        lastCareerId: 'frontend',
        preferredByCareer: { frontend: ['react'] },
        highScores: { frontend: 310 },
        discoveredTechnologies: ['react'],
        discoveredFragments: ['hooks'],
        unlockedCombinations: ['async-systems'],
      }),
    );
    const migrated = new Store(storage);
    expect(migrated.lastCareerId).toBe('frontend');
    expect(migrated.lastDifficultyId).toBe('realistic');
    expect(migrated.discoveredTechnologies).toEqual(['react']);
    expect(migrated.unlockedCombinations).toEqual(['async-systems']);
    expect(migrated.totalInterviewsCompleted).toBe(0);
    expect(storage.map.has(SAVE_KEY)).toBe(true);
  });

  it('migrates v3 lifetime data into v4', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      V3_SAVE_KEY,
      JSON.stringify({
        version: 3,
        lastCareerId: 'frontend',
        lastDifficultyId: 'casual',
        highScores: { frontend: 310 },
        discoveredTechnologies: ['react'],
        discoveredFragments: ['hooks'],
        rejectionCount: 2,
      }),
    );
    const migrated = new Store(storage);
    expect(migrated.lastCareerId).toBe('frontend');
    expect(migrated.lastDifficultyId).toBe('casual');
    expect(migrated.rejectionCount).toBe(2);
    expect(migrated.totalInterviewsCompleted).toBe(0);
    expect(migrated.totalTechnologiesCollected).toBe(1);
    expect(migrated.totalFragmentsCollected).toBe(1);
    expect(storage.map.has(SAVE_KEY)).toBe(true);
  });

  it('migrates the previous product-name v4 save into the Candidate Rush key', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      PREVIOUS_SAVE_KEY,
      JSON.stringify({ version: 4, lastCareerId: 'qa', highScores: { qa: 99 } }),
    );

    const migrated = new Store(storage);
    expect(migrated.lastCareerId).toBe('qa');
    expect(migrated.getHighScore('qa')).toBe(99);
    expect(storage.map.has(SAVE_KEY)).toBe(true);
  });

  it('persists unique technology, fragment and combination discoveries', () => {
    const storage = new MemoryStorage();
    const store = new Store(storage);
    store.recordDiscovery('technology', 'python');
    store.recordDiscovery('technology', 'python');
    store.recordDiscovery('fragment', 'asyncio');
    store.recordDiscovery('combination', 'async-systems');
    store.recordChallengeCompletion('why-us');
    store.unlockAchievement('overqualified');
    store.setLastDifficulty('ai-apocalypse');

    const reloaded = new Store(storage);
    expect(reloaded.discoveredTechnologies).toEqual(['python']);
    expect(reloaded.discoveredFragments).toEqual(['asyncio']);
    expect(reloaded.unlockedCombinations).toEqual(['async-systems']);
    expect(reloaded.completedChallenges).toEqual(['why-us']);
    expect(reloaded.unlockedAchievements).toEqual(['overqualified']);
    expect(reloaded.lastDifficultyId).toBe('ai-apocalypse');
  });

  it('keeps recent run history and rejection counts across reloads', () => {
    const storage = new MemoryStorage();
    const store = new Store(storage);
    for (let i = 0; i < 24; i++) {
      store.recordRun({
        id: `run-${i}`,
        playedAt: '2026-01-01T00:00:00.000Z',
        careerId: 'backend',
        careerName: 'Backend Engineer',
        difficultyId: 'realistic',
        score: i,
        offered: i === 0,
        rejectionReason: i === 0 ? null : 'Position cancelled.',
        endingId: i === 0 ? 'job-offer' : 'position-cancelled',
        technologyCount: 2,
        fragmentCount: 3,
        combinationCount: 1,
        collectedTechnologyIds: ['python', 'postgresql'],
        skillMatch: 50,
        knowledge: 25,
        careerProgression: 60,
      });
    }
    const reloaded = new Store(storage);
    expect(reloaded.runHistory).toHaveLength(20);
    expect(reloaded.runHistory[0].id).toBe('run-23');
    expect(reloaded.rejectionCount).toBe(23);
    expect(reloaded.totalInterviewsCompleted).toBe(24);
    expect(reloaded.totalTechnologiesCollected).toBe(48);
    expect(reloaded.totalFragmentsCollected).toBe(72);
    expect(reloaded.totalJobOffers).toBe(1);
    expect(reloaded.consecutiveRejections).toBe(23);
    expect(reloaded.mostFrequentlyCollectedTechnology).toBe('python');
    expect(reloaded.mostAbsurdRejectionReason).toBe('Position cancelled.');
  });

  it('only records a new high score when it improves', () => {
    const store = new Store(new MemoryStorage());
    expect(store.submitScore('backend', 100)).toEqual({ best: 100, isNewHigh: true });
    expect(store.submitScore('backend', 80)).toEqual({ best: 100, isNewHigh: false });
    expect(store.submitScore('backend', 100)).toEqual({ best: 100, isNewHigh: false });
    expect(store.submitScore('backend', 150)).toEqual({ best: 150, isNewHigh: true });
    expect(store.getHighScore('backend')).toBe(150);
    // Other careers are unaffected.
    expect(store.getHighScore('frontend')).toBe(0);
  });

  it('falls back to defaults on corrupted data', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, '{not valid json!!');
    const store = new Store(storage);
    expect(store.lastCareerId).toBeNull();
    expect(store.highScores).toEqual({});
  });

  it('sanitizes malformed entries', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      SAVE_KEY,
      JSON.stringify({
        lastCareerId: 42,
        preferredByCareer: { backend: ['python', 7], frontend: 'nope' },
        highScores: { backend: 'lots', frontend: 77, ai: -5, platform: 12.6 },
      }),
    );
    const store = new Store(storage);
    expect(store.lastCareerId).toBeNull();
    expect(store.highScores).toEqual({ frontend: 77, ai: 0, platform: 13 });
  });

  it('does not crash when storage is unavailable or throws', () => {
    expect(() => new Store(null).submitScore('backend', 10)).not.toThrow();

    const throwing = {
      getItem(): string | null {
        throw new Error('denied');
      },
      setItem(): void {
        throw new Error('quota');
      },
    };
    const store = new Store(throwing);
    expect(store.lastCareerId).toBeNull();
    expect(() => store.setLastCareer('backend')).not.toThrow();
    expect(() => store.submitScore('backend', 50)).not.toThrow();
    // In-memory state still works for the session.
    expect(store.lastCareerId).toBe('backend');
    expect(store.getHighScore('backend')).toBe(50);
  });
});
