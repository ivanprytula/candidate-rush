/**
 * localStorage persistence: last career, preferred collectibles per career
 * and high scores per career. All storage failures are swallowed so the game
 * still works in private mode or when storage is unavailable.
 */
export interface SaveData {
  version: number;
  lastCareerId: string | null;
  preferredByCareer: Record<string, string[]>;
  highScores: Record<string, number>;
}

export const SAVE_KEY = 'career-survival.save.v1';
const SAVE_VERSION = 1;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultSave(): SaveData {
  return { version: SAVE_VERSION, lastCareerId: null, preferredByCareer: {}, highScores: {} };
}

function sanitize(raw: unknown): SaveData {
  const out = defaultSave();
  if (!raw || typeof raw !== 'object') return out;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.lastCareerId === 'string') out.lastCareerId = obj.lastCareerId;

  if (obj.preferredByCareer && typeof obj.preferredByCareer === 'object') {
    for (const [career, value] of Object.entries(obj.preferredByCareer as Record<string, unknown>)) {
      if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
        out.preferredByCareer[career] = [...value];
      }
    }
  }

  if (obj.highScores && typeof obj.highScores === 'object') {
    for (const [career, value] of Object.entries(obj.highScores as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        out.highScores[career] = Math.max(0, Math.round(value));
      }
    }
  }
  return out;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Access to localStorage can throw in some privacy modes.
  }
  return null;
}

export class Store {
  private data: SaveData;

  constructor(private readonly storage: StorageLike | null = getDefaultStorage()) {
    this.data = this.read();
  }

  private read(): SaveData {
    if (!this.storage) return defaultSave();
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      return sanitize(JSON.parse(raw));
    } catch {
      return defaultSave();
    }
  }

  private persist(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Quota exceeded / private mode: keep the in-memory copy.
    }
  }

  get lastCareerId(): string | null {
    return this.data.lastCareerId;
  }

  get preferredByCareer(): Record<string, string[]> {
    return this.data.preferredByCareer;
  }

  get highScores(): Record<string, number> {
    return this.data.highScores;
  }

  setLastCareer(careerId: string): void {
    this.data.lastCareerId = careerId;
    this.persist();
  }

  setPreferences(careerId: string, ids: string[]): void {
    this.data.preferredByCareer[careerId] = [...ids];
    this.persist();
  }

  getHighScore(careerId: string): number {
    return this.data.highScores[careerId] ?? 0;
  }

  /** Record a finished run. Returns the best score and whether it improved. */
  submitScore(careerId: string, score: number): { best: number; isNewHigh: boolean } {
    const previous = this.getHighScore(careerId);
    if (score > previous) {
      this.data.highScores[careerId] = score;
      this.persist();
      return { best: score, isNewHigh: true };
    }
    return { best: previous, isNewHigh: false };
  }
}
