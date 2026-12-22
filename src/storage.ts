import { DIFFICULTY_BY_ID } from './content/difficulties';

/**
 * localStorage persistence for the things worth keeping: unlocked
 * achievements, the knowledge collection, completed interview prompts, a
 * rejection streak and the difficulty preference. Scores, per-role bests and
 * run history are deliberately NOT stored — the market keeps no record of
 * your score, only of what you learned and what you survived.
 */
export interface SaveData {
  version: number;
  lastDifficultyId: string;
  discoveredTechnologies: string[];
  discoveredFragments: string[];
  unlockedCombinations: string[];
  completedChallenges: string[];
  unlockedAchievements: string[];
  consecutiveRejections: number;
}

/**
 * Transient run summary passed to achievement rules. It is never saved.
 */
export interface RunRecord {
  id: string;
  playedAt: string;
  careerId: string;
  careerName: string;
  difficultyId: string;
  score: number;
  offered: boolean;
  rejectionReason: string | null;
  endingId?: string;
  technologyCount?: number;
  fragmentCount?: number;
  combinationCount?: number;
  milestonesReached?: number;
  challengeCount?: number;
  technicalScore?: number;
  collectedTechnologyIds?: string[];
}

export const SAVE_KEY = 'candidate-rush.save.v5';
/** Earlier keys are read once so collection and achievements survive the pivot. */
export const V4_SAVE_KEY = 'candidate-rush.save.v4';
export const PREVIOUS_SAVE_KEY = 'career-survival.save.v4';
export const V3_SAVE_KEY = 'career-survival.save.v3';
export const V2_SAVE_KEY = 'career-survival.save.v2';
export const LEGACY_SAVE_KEY = 'career-survival.save.v1';
const SAVE_VERSION = 5;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    lastDifficultyId: 'realistic',
    discoveredTechnologies: [],
    discoveredFragments: [],
    unlockedCombinations: [],
    completedChallenges: [],
    unlockedAchievements: [],
    consecutiveRejections: 0,
  };
}

/** Bounds on untrusted stored data: a poisoned save cannot balloon memory or layout. */
const MAX_LIST_ITEMS = 500;
const MAX_ID_LENGTH = 120;
const MAX_COUNTER = 1_000_000;

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const id = item.slice(0, MAX_ID_LENGTH);
    if (!out.includes(id)) out.push(id);
    if (out.length >= MAX_LIST_ITEMS) break;
  }
  return out;
}

function sanitize(raw: unknown): SaveData {
  const out = defaultSave();
  if (!raw || typeof raw !== 'object') return out;
  const obj = raw as Record<string, unknown>;

  if (
    typeof obj.lastDifficultyId === 'string' &&
    Object.hasOwn(DIFFICULTY_BY_ID, obj.lastDifficultyId)
  ) {
    out.lastDifficultyId = obj.lastDifficultyId;
  }
  for (const key of [
    'discoveredTechnologies',
    'discoveredFragments',
    'unlockedCombinations',
    'completedChallenges',
    'unlockedAchievements',
  ] as const) {
    out[key] = stringList(obj[key]);
  }

  const streak = finiteNumber(obj.consecutiveRejections);
  if (streak !== null) {
    out.consecutiveRejections = Math.min(MAX_COUNTER, Math.max(0, Math.round(streak)));
  } else if (Array.isArray(obj.runHistory)) {
    // One-time migration: recover the streak from legacy runs, then drop them.
    for (const run of obj.runHistory) {
      if (run && typeof run === 'object' && (run as Record<string, unknown>).offered === true) break;
      out.consecutiveRejections += 1;
      if (out.consecutiveRejections >= MAX_COUNTER) break;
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
    for (const key of [
      SAVE_KEY,
      V4_SAVE_KEY,
      PREVIOUS_SAVE_KEY,
      V3_SAVE_KEY,
      V2_SAVE_KEY,
      LEGACY_SAVE_KEY,
    ]) {
      try {
        const raw = this.storage.getItem(key);
        if (raw) return { data: sanitize(JSON.parse(raw)), migrated: key !== SAVE_KEY };
      } catch {
        // A bad current save shouldn't prevent falling back to an older version.
      }
    }
    return { data: defaultSave(), migrated: false };
  }

  private persist(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Quota exceeded / private mode: keep the in-memory copy.
    }
  }

  get lastDifficultyId(): string {
    return this.data.lastDifficultyId;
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

  get completedChallenges(): string[] {
    return [...this.data.completedChallenges];
  }

  get unlockedAchievements(): string[] {
    return [...this.data.unlockedAchievements];
  }

  get consecutiveRejections(): number {
    return this.data.consecutiveRejections;
  }

  setLastDifficulty(difficultyId: string): void {
    this.data.lastDifficultyId = difficultyId;
    this.persist();
  }

  recordDiscovery(kind: 'technology' | 'fragment' | 'combination', id: string): void {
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

  recordChallengeCompletion(id: string): void {
    if (this.data.completedChallenges.includes(id)) return;
    this.data.completedChallenges.push(id);
    this.persist();
  }

  unlockAchievement(id: string): boolean {
    if (this.data.unlockedAchievements.includes(id)) return false;
    this.data.unlockedAchievements.push(id);
    this.persist();
    return true;
  }

  /** The only run outcome we keep: a streak, for the "Rejected Again" joke. */
  recordOutcome(offered: boolean): void {
    this.data.consecutiveRejections = offered ? 0 : this.data.consecutiveRejections + 1;
    this.persist();
  }
}
