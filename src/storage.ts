/**
 * localStorage persistence: career preferences, scores and discovered
 * knowledge. All storage failures are swallowed so the game remains playable.
 */
export interface SaveData {
  version: number;
  lastCareerId: string | null;
  lastDifficultyId: string;
  highScores: Record<string, number>;
  discoveredTechnologies: string[];
  discoveredFragments: string[];
  unlockedCombinations: string[];
  completedChallenges: string[];
  unlockedAchievements: string[];
  rejectionCount: number;
  runHistory: RunRecord[];
  totalTechnologiesCollected: number;
  totalFragmentsCollected: number;
  totalInterviewsCompleted: number;
  totalJobOffers: number;
  consecutiveRejections: number;
  technologyPickupCounts: Record<string, number>;
  rejectionReasonCounts: Record<string, number>;
}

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
  /** Legacy fields retained only so older save data can be read safely. */
  skillMatch?: number;
  knowledge?: number;
  careerProgression?: number;
}

export const SAVE_KEY = 'candidate-rush.save.v4';
/** Previous product-name key; read once, then rewritten under SAVE_KEY. */
export const PREVIOUS_SAVE_KEY = 'career-survival.save.v4';
export const V3_SAVE_KEY = 'career-survival.save.v3';
export const V2_SAVE_KEY = 'career-survival.save.v2';
export const LEGACY_SAVE_KEY = 'career-survival.save.v1';
const SAVE_VERSION = 4;
const MAX_RUN_HISTORY = 20;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    lastCareerId: null,
    lastDifficultyId: 'realistic',
    highScores: {},
    discoveredTechnologies: [],
    discoveredFragments: [],
    unlockedCombinations: [],
    completedChallenges: [],
    unlockedAchievements: [],
    rejectionCount: 0,
    runHistory: [],
    totalTechnologiesCollected: 0,
    totalFragmentsCollected: 0,
    totalInterviewsCompleted: 0,
    totalJobOffers: 0,
    consecutiveRejections: 0,
    technologyPickupCounts: {},
    rejectionReasonCounts: {},
  };
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function sanitizeRunHistory(value: unknown): RunRecord[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
    .map((entry, index) => {
      const score = finiteNumber(entry.score) ?? 0;
      const skillMatch = finiteNumber(entry.skillMatch) ?? 0;
      const knowledge = finiteNumber(entry.knowledge) ?? 0;
      const careerProgression = finiteNumber(entry.careerProgression) ?? 0;
      return {
        id: typeof entry.id === 'string' ? entry.id : `legacy-run-${index}`,
        playedAt: typeof entry.playedAt === 'string' ? entry.playedAt : '',
        careerId: typeof entry.careerId === 'string' ? entry.careerId : 'unknown',
        careerName: typeof entry.careerName === 'string' ? entry.careerName : 'Unknown career',
        difficultyId: typeof entry.difficultyId === 'string' ? entry.difficultyId : 'realistic',
        score: Math.max(0, Math.round(score)),
        offered: entry.offered === true,
        rejectionReason: typeof entry.rejectionReason === 'string' ? entry.rejectionReason : null,
        ...(typeof entry.endingId === 'string' ? { endingId: entry.endingId } : {}),
        technologyCount: Math.max(0, Math.round(finiteNumber(entry.technologyCount) ?? 0)),
        fragmentCount: Math.max(0, Math.round(finiteNumber(entry.fragmentCount) ?? 0)),
        combinationCount: Math.max(0, Math.round(finiteNumber(entry.combinationCount) ?? 0)),
        milestonesReached: Math.max(0, Math.round(finiteNumber(entry.milestonesReached) ?? 0)),
        challengeCount: Math.max(0, Math.round(finiteNumber(entry.challengeCount) ?? 0)),
        technicalScore: Math.max(0, Math.round(finiteNumber(entry.technicalScore) ?? 0)),
        collectedTechnologyIds: Array.isArray(entry.collectedTechnologyIds)
          ? [...new Set(entry.collectedTechnologyIds.filter((id): id is string => typeof id === 'string'))]
          : [],
        skillMatch: Math.min(100, Math.max(0, Math.round(skillMatch))),
        knowledge: Math.min(100, Math.max(0, Math.round(knowledge))),
        careerProgression: Math.min(100, Math.max(0, Math.round(careerProgression))),
      };
    })
    .slice(0, MAX_RUN_HISTORY);
}

function sanitize(raw: unknown): SaveData {
  const out = defaultSave();
  if (!raw || typeof raw !== 'object') return out;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.lastCareerId === 'string') out.lastCareerId = obj.lastCareerId;
  if (typeof obj.lastDifficultyId === 'string') out.lastDifficultyId = obj.lastDifficultyId;

  if (obj.highScores && typeof obj.highScores === 'object') {
    for (const [career, value] of Object.entries(obj.highScores as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        out.highScores[career] = Math.max(0, Math.round(value));
      }
    }
  }
  for (const key of [
    'discoveredTechnologies',
    'discoveredFragments',
    'unlockedCombinations',
    'completedChallenges',
    'unlockedAchievements',
  ] as const) {
    const value = obj[key];
    if (Array.isArray(value)) {
      out[key] = [...new Set(value.filter((item): item is string => typeof item === 'string'))];
    }
  }
  const rejectionCount = finiteNumber(obj.rejectionCount);
  if (rejectionCount !== null) out.rejectionCount = Math.max(0, Math.round(rejectionCount));
  for (const key of [
    'totalTechnologiesCollected',
    'totalFragmentsCollected',
    'totalInterviewsCompleted',
    'totalJobOffers',
    'consecutiveRejections',
  ] as const) {
    const value = finiteNumber(obj[key]);
    if (value !== null) out[key] = Math.max(0, Math.round(value));
  }
  for (const key of ['technologyPickupCounts', 'rejectionReasonCounts'] as const) {
    const value = obj[key];
    if (!value || typeof value !== 'object') continue;
    for (const [id, count] of Object.entries(value as Record<string, unknown>)) {
      if (typeof count === 'number' && Number.isFinite(count)) {
        out[key][id] = Math.max(0, Math.round(count));
      }
    }
  }
  out.runHistory = sanitizeRunHistory(obj.runHistory);
  if (finiteNumber(obj.totalTechnologiesCollected) === null) {
    out.totalTechnologiesCollected = out.discoveredTechnologies.length;
    for (const id of out.discoveredTechnologies) out.technologyPickupCounts[id] ??= 1;
  }
  if (finiteNumber(obj.totalFragmentsCollected) === null) {
    out.totalFragmentsCollected = out.discoveredFragments.length;
  }
  if (finiteNumber(obj.totalInterviewsCompleted) === null) {
    out.totalInterviewsCompleted = out.runHistory.length;
  }
  if (finiteNumber(obj.totalJobOffers) === null) {
    out.totalJobOffers = out.runHistory.filter((run) => run.offered).length;
  }
  if (finiteNumber(obj.rejectionCount) === null) {
    out.rejectionCount = out.runHistory.filter((run) => !run.offered).length;
  }
  if (finiteNumber(obj.consecutiveRejections) === null) {
    for (const run of out.runHistory) {
      if (run.offered) break;
      out.consecutiveRejections += 1;
    }
  }
  if (!obj.rejectionReasonCounts || typeof obj.rejectionReasonCounts !== 'object') {
    for (const run of [...out.runHistory].reverse()) {
      if (!run.offered && run.rejectionReason) {
        out.rejectionReasonCounts[run.rejectionReason] =
          (out.rejectionReasonCounts[run.rejectionReason] ?? 0) + 1;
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
    const { data, migrated } = this.read();
    this.data = data;
    if (migrated) this.persist();
  }

  private read(): { data: SaveData; migrated: boolean } {
    if (!this.storage) return { data: defaultSave(), migrated: false };
    for (const key of [SAVE_KEY, PREVIOUS_SAVE_KEY, V3_SAVE_KEY, V2_SAVE_KEY, LEGACY_SAVE_KEY]) {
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

  get lastCareerId(): string | null {
    return this.data.lastCareerId;
  }

  get lastDifficultyId(): string {
    return this.data.lastDifficultyId;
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

  get completedChallenges(): string[] {
    return [...this.data.completedChallenges];
  }

  get unlockedAchievements(): string[] {
    return [...this.data.unlockedAchievements];
  }

  get rejectionCount(): number {
    return this.data.rejectionCount;
  }

  get totalTechnologiesCollected(): number {
    return this.data.totalTechnologiesCollected;
  }

  get totalFragmentsCollected(): number {
    return this.data.totalFragmentsCollected;
  }

  get totalInterviewsCompleted(): number {
    return this.data.totalInterviewsCompleted;
  }

  get totalJobOffers(): number {
    return this.data.totalJobOffers;
  }

  get consecutiveRejections(): number {
    return this.data.consecutiveRejections;
  }

  get mostFrequentlyCollectedTechnology(): string | null {
    const entries = Object.entries(this.data.technologyPickupCounts);
    if (entries.length === 0) return null;
    return entries.reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
  }

  get mostAbsurdRejectionReason(): string | null {
    const entries = Object.entries(this.data.rejectionReasonCounts);
    if (entries.length === 0) return null;
    return entries.reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
  }

  get runHistory(): RunRecord[] {
    return this.data.runHistory.map((run) => ({ ...run }));
  }

  setLastCareer(careerId: string): void {
    this.data.lastCareerId = careerId;
    this.persist();
  }

  setLastDifficulty(difficultyId: string): void {
    this.data.lastDifficultyId = difficultyId;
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

  recordRun(run: RunRecord): number {
    this.data.runHistory.unshift({ ...run });
    this.data.runHistory = this.data.runHistory.slice(0, MAX_RUN_HISTORY);
    this.data.totalInterviewsCompleted += 1;
    this.data.totalTechnologiesCollected +=
      run.technologyCount ?? run.collectedTechnologyIds?.length ?? 0;
    this.data.totalFragmentsCollected += run.fragmentCount ?? 0;
    for (const id of new Set(run.collectedTechnologyIds ?? [])) {
      this.data.technologyPickupCounts[id] = (this.data.technologyPickupCounts[id] ?? 0) + 1;
    }
    if (run.offered) {
      this.data.totalJobOffers += 1;
      this.data.consecutiveRejections = 0;
    } else {
      this.data.rejectionCount += 1;
      this.data.consecutiveRejections += 1;
      if (run.rejectionReason) {
        this.data.rejectionReasonCounts[run.rejectionReason] =
          (this.data.rejectionReasonCounts[run.rejectionReason] ?? 0) + 1;
      }
    }
    this.persist();
    return this.data.rejectionCount;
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
