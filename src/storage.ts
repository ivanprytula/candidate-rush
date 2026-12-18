/**
 * localStorage persistence: career preferences, scores and discovered
 * knowledge. All storage failures are swallowed so the game remains playable.
 */
export interface SaveData {
  version: number;
  lastCareerId: string | null;
  preferredByCareer: Record<string, string[]>;
  highScores: Record<string, number>;
  discoveredTechnologies: string[];
  discoveredFragments: string[];
  unlockedCombinations: string[];
}

export const SAVE_KEY = 'career-survival.save.v2';
export const LEGACY_SAVE_KEY = 'career-survival.save.v1';
const SAVE_VERSION = 2;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    lastCareerId: null,
    preferredByCareer: {},
    highScores: {},
    discoveredTechnologies: [],
    discoveredFragments: [],
    unlockedCombinations: [],
  };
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
  for (const key of ['discoveredTechnologies', 'discoveredFragments', 'unlockedCombinations'] as const) {
    const value = obj[key];
    if (Array.isArray(value)) {
      out[key] = [...new Set(value.filter((item): item is string => typeof item === 'string'))];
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
    const { data, migrated } = this.read();
    this.data = data;
    if (migrated) this.persist();
  }

  private read(): { data: SaveData; migrated: boolean } {
    if (!this.storage) return { data: defaultSave(), migrated: false };
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (raw) return { data: sanitize(JSON.parse(raw)), migrated: false };
      const legacy = this.storage.getItem(LEGACY_SAVE_KEY);
      if (!legacy) return { data: defaultSave(), migrated: false };
      return { data: sanitize(JSON.parse(legacy)), migrated: true };
    } catch {
      return { data: defaultSave(), migrated: false };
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

  get discoveredTechnologies(): string[] {
    return [...this.data.discoveredTechnologies];
  }

  get discoveredFragments(): string[] {
    return [...this.data.discoveredFragments];
  }

  get unlockedCombinations(): string[] {
    return [...this.data.unlockedCombinations];
  }

  setLastCareer(careerId: string): void {
    this.data.lastCareerId = careerId;
    this.persist();
  }

  setPreferences(careerId: string, ids: string[]): void {
    this.data.preferredByCareer[careerId] = [...ids];
    this.persist();
  }

  recordDiscovery(
    kind: 'technology' | 'fragment' | 'combination',
    id: string,
  ): void {
    const key =
      kind === 'technology'
        ? 'discoveredTechnologies'
        : kind === 'fragment'
          ? 'discoveredFragments'
          : 'unlockedCombinations';
    if (this.data[key].includes(id)) return;
    this.data[key].push(id);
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
