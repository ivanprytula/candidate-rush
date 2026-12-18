import { describe, expect, it } from 'vitest';
import { LEGACY_SAVE_KEY, SAVE_KEY, Store } from '../src/storage';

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
    expect(store.preferredByCareer).toEqual({});
    expect(store.highScores).toEqual({});
    expect(store.getHighScore('backend')).toBe(0);
  });

  it('persists preferences and high scores across instances', () => {
    const storage = new MemoryStorage();
    const store = new Store(storage);
    store.setLastCareer('ai');
    store.setPreferences('ai', ['python', 'pytorch']);
    const result = store.submitScore('ai', 123);
    expect(result).toEqual({ best: 123, isNewHigh: true });

    expect(storage.map.has(SAVE_KEY)).toBe(true);

    const reloaded = new Store(storage);
    expect(reloaded.lastCareerId).toBe('ai');
    expect(reloaded.preferredByCareer.ai).toEqual(['python', 'pytorch']);
    expect(reloaded.getHighScore('ai')).toBe(123);
  });

  it('migrates v1 preferences and scores into the v2 save without losing data', () => {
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
    expect(migrated.preferredByCareer.backend).toEqual(['python', 'postgresql']);
    expect(migrated.getHighScore('backend')).toBe(240);
    expect(storage.map.has(SAVE_KEY)).toBe(true);

    const reloaded = new Store(storage);
    expect(reloaded.lastCareerId).toBe('backend');
    expect(reloaded.getHighScore('backend')).toBe(240);
  });

  it('persists unique technology, fragment and combination discoveries', () => {
    const storage = new MemoryStorage();
    const store = new Store(storage);
    store.recordDiscovery('technology', 'python');
    store.recordDiscovery('technology', 'python');
    store.recordDiscovery('fragment', 'asyncio');
    store.recordDiscovery('combination', 'async-systems');

    const reloaded = new Store(storage);
    expect(reloaded.discoveredTechnologies).toEqual(['python']);
    expect(reloaded.discoveredFragments).toEqual(['asyncio']);
    expect(reloaded.unlockedCombinations).toEqual(['async-systems']);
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

  it('keeps per-career preferences separate', () => {
    const store = new Store(new MemoryStorage());
    store.setPreferences('backend', ['python', 'sql']);
    store.setPreferences('frontend', ['css']);
    expect(store.preferredByCareer.backend).toEqual(['python', 'sql']);
    expect(store.preferredByCareer.frontend).toEqual(['css']);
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
    expect(store.preferredByCareer).toEqual({});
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
