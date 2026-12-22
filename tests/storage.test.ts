import { describe, expect, it } from 'vitest';
import {
  LEGACY_SAVE_KEY,
  PREVIOUS_SAVE_KEY,
  SAVE_KEY,
  V2_SAVE_KEY,
  V3_SAVE_KEY,
  V4_SAVE_KEY,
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
  it('starts with sensible defaults and keeps no score history', () => {
    const store = new Store(new MemoryStorage());
    expect(store.lastDifficultyId).toBe('realistic');
    expect(store.discoveredTechnologies).toEqual([]);
    expect(store.discoveredFragments).toEqual([]);
    expect(store.unlockedAchievements).toEqual([]);
    expect(store.completedChallenges).toEqual([]);
    expect(store.consecutiveRejections).toBe(0);
  });

  it('persists difficulty, collection, achievements and streak across instances', () => {
    const storage = new MemoryStorage();
    const store = new Store(storage);
    store.setLastDifficulty('casual');
    store.recordDiscovery('technology', 'python');
    store.recordDiscovery('fragment', 'gil');
    store.recordDiscovery('combination', 'async-systems');
    store.recordChallengeCompletion('challenge-1');
    store.unlockAchievement('unicorn');
    store.recordOutcome(false);

    expect(storage.map.has(SAVE_KEY)).toBe(true);
    const reloaded = new Store(storage);
    expect(reloaded.lastDifficultyId).toBe('casual');
    expect(reloaded.discoveredTechnologies).toEqual(['python']);
    expect(reloaded.discoveredFragments).toEqual(['gil']);
    expect(reloaded.unlockedCombinations).toEqual(['async-systems']);
    expect(reloaded.completedChallenges).toEqual(['challenge-1']);
    expect(reloaded.unlockedAchievements).toEqual(['unicorn']);
    expect(reloaded.consecutiveRejections).toBe(1);
  });

  it('deduplicates discoveries and challenges', () => {
    const store = new Store(new MemoryStorage());
    store.recordDiscovery('technology', 'python');
    store.recordDiscovery('technology', 'python');
    store.recordChallengeCompletion('c1');
    store.recordChallengeCompletion('c1');
    expect(store.discoveredTechnologies).toEqual(['python']);
    expect(store.completedChallenges).toEqual(['c1']);
  });

  it('resets the rejection streak after an offer', () => {
    const store = new Store(new MemoryStorage());
    store.recordOutcome(false);
    store.recordOutcome(false);
    expect(store.consecutiveRejections).toBe(2);
    store.recordOutcome(true);
    expect(store.consecutiveRejections).toBe(0);
  });

  it('migrates collection and achievements from the previous v4 save', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      V4_SAVE_KEY,
      JSON.stringify({
        version: 4,
        lastCareerId: 'backend',
        highScores: { backend: 240 },
        discoveredTechnologies: ['python', 'sql'],
        discoveredFragments: ['gil'],
        unlockedAchievements: ['unicorn'],
        runHistory: [{ offered: false }, { offered: false }],
      }),
    );

    const migrated = new Store(storage);
    expect(migrated.discoveredTechnologies).toEqual(['python', 'sql']);
    expect(migrated.discoveredFragments).toEqual(['gil']);
    expect(migrated.unlockedAchievements).toEqual(['unicorn']);
    expect(migrated.consecutiveRejections).toBe(2);
    expect(storage.map.has(SAVE_KEY)).toBe(true);
    expect((migrated as unknown as Record<string, unknown>).highScores).toBeUndefined();
  });

  it('reads older product-name and v3/v2/v1 saves for collection only', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      PREVIOUS_SAVE_KEY,
      JSON.stringify({ version: 4, discoveredTechnologies: ['react'], highScores: { qa: 99 } }),
    );
    expect(new Store(storage).discoveredTechnologies).toEqual(['react']);

    const v3 = new MemoryStorage();
    v3.setItem(V3_SAVE_KEY, JSON.stringify({ version: 3, discoveredFragments: ['hooks'] }));
    expect(new Store(v3).discoveredFragments).toEqual(['hooks']);

    const v2 = new MemoryStorage();
    v2.setItem(V2_SAVE_KEY, JSON.stringify({ version: 2, discoveredTechnologies: ['css'] }));
    expect(new Store(v2).discoveredTechnologies).toEqual(['css']);

    const v1 = new MemoryStorage();
    v1.setItem(LEGACY_SAVE_KEY, JSON.stringify({ version: 1, highScores: { backend: 240 } }));
    expect(new Store(v1).discoveredTechnologies).toEqual([]);
  });

  it('falls back to defaults on corrupted data', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, '{not valid json!!');
    const store = new Store(storage);
    expect(store.lastDifficultyId).toBe('realistic');
    expect(store.discoveredTechnologies).toEqual([]);
  });

  it('sanitizes malformed entries', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      SAVE_KEY,
      JSON.stringify({
        lastDifficultyId: 42,
        discoveredTechnologies: ['python', 7, 'python'],
        unlockedAchievements: ['unicorn', false],
        consecutiveRejections: -3,
      }),
    );
    const store = new Store(storage);
    expect(store.lastDifficultyId).toBe('realistic');
    expect(store.discoveredTechnologies).toEqual(['python']);
    expect(store.unlockedAchievements).toEqual(['unicorn']);
    expect(store.consecutiveRejections).toBe(0);
  });

  it('bounds untrusted stored data and rejects unknown difficulty ids', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      SAVE_KEY,
      JSON.stringify({
        lastDifficultyId: 'constructor',
        discoveredTechnologies: [
          'x'.repeat(500),
          'python',
          ...Array.from({ length: 600 }, (_, index) => `tech-${index}`),
        ],
        consecutiveRejections: 1e12,
      }),
    );
    const store = new Store(storage);
    expect(store.lastDifficultyId).toBe('realistic');
    expect(store.discoveredTechnologies).toHaveLength(500);
    expect(store.discoveredTechnologies[0]).toBe('x'.repeat(120));
    expect(store.discoveredTechnologies).toContain('python');
    expect(store.consecutiveRejections).toBe(1_000_000);

    const known = new MemoryStorage();
    known.setItem(SAVE_KEY, JSON.stringify({ lastDifficultyId: 'capitalism' }));
    expect(new Store(known).lastDifficultyId).toBe('capitalism');
  });

  it('does not crash when storage is unavailable or throws', () => {
    expect(() => new Store(null).recordDiscovery('technology', 'python')).not.toThrow();

    const throwing = {
      getItem(): string | null {
        throw new Error('denied');
      },
      setItem(): void {
        throw new Error('quota');
      },
    };
    const store = new Store(throwing);
    expect(store.lastDifficultyId).toBe('realistic');
    expect(() => store.recordDiscovery('technology', 'python')).not.toThrow();
    expect(store.discoveredTechnologies).toEqual(['python']);
  });
});
