import { CONFIG } from '../config';
import type { CareerDef, CareerProfile } from '../career/CareerProfile';
import { getCareer } from '../career/careerData';
import {
  COLLECTIBLES,
  COLLECTIBLE_BY_ID,
  type CollectibleDef,
  type Rarity,
} from '../content/collectibles';
import { getObstacle, type ObstacleDef } from '../content/obstacles';
import { getDifficulty, type DifficultyId } from '../content/difficulties';
import { RECRUITMENT_CHALLENGES } from '../content/challenges';
import { pickOne, pickWeighted } from '../content/rng';
import { Collectible } from '../entities/Collectible';
import { ChallengePickup } from '../entities/ChallengePickup';
import { Milestone } from '../entities/Milestone';
import { Obstacle } from '../entities/Obstacle';
import { PowerUp } from '../entities/PowerUp';
import { POWER_UP_TYPES } from '../content/powerUps';
import type { LevelConfig } from '../levels/Level';
import { collectibleMaxPoints } from './ScoringSystem';

const RARITY_WEIGHT: Record<Rarity, number> = {
  common: 1,
  rare: 0.85,
  special: 0.6,
};

export interface SpawnResult {
  obstacles: Obstacle[];
  collectibles: Collectible[];
  milestones: Milestone[];
  powerUps: PowerUp[];
  challenges: ChallengePickup[];
  /** Maximum points achievable from everything spawned in this level. */
  maxScore: number;
}

interface Pools {
  featured: CollectibleDef[];
  roleContext: CollectibleDef[];
  rest: CollectibleDef[];
}

const DEFAULT_SLOT_PATTERN: readonly ('collectible' | 'obstacle')[] = [
  'collectible',
  'obstacle',
];

export interface SpawnOptions {
  difficultyId?: DifficultyId;
  completedChallengeIds?: readonly string[];
}

function buildPools(career: CareerDef, level: LevelConfig): Pools {
  const contextualIds = new Set(career.contextCollectibles.filter((id) => COLLECTIBLE_BY_ID[id]));
  const featuredIds = new Set(
    level.featuredCollectibles.filter((id) => Boolean(COLLECTIBLE_BY_ID[id])),
  );

  return {
    featured: COLLECTIBLES.filter((collectible) => featuredIds.has(collectible.id)),
    roleContext: COLLECTIBLES.filter((collectible) => contextualIds.has(collectible.id)),
    rest: COLLECTIBLES.filter((collectible) => !contextualIds.has(collectible.id)),
  };
}

/**
 * Turns a level definition plus the player's career profile into placed
 * entities, using a seeded RNG so runs vary but are reproducible in tests.
 *
 * Placement model:
 *  - Collectible and obstacle slots alternate (with a small chance to repeat).
 *  - Obstacles are separated by ~1.15–1.5s of running time (just over one
 *    jump's airtime) so there is always a landing window.
 *  - A collectible reserves room ahead for the fragments it will spawn.
 *  - No slot is placed inside a milestone's clearance zone.
 */
export class SpawnSystem {
  private lastObstacleId: string | null = null;
  private lastCollectibleId: string | null = null;

  constructor(private readonly rng: () => number) {}

  generate(level: LevelConfig, profile: CareerProfile, options: SpawnOptions = {}): SpawnResult {
    const career = getCareer(profile.careerId);
    const pools = buildPools(career, level);
    const sp = CONFIG.spawn;
    const gy = CONFIG.groundY;
    const difficulty = getDifficulty(options.difficultyId);

    const milestones = level.milestones.map((m) => new Milestone(m.x, m.label));
    const obstacles: Obstacle[] = [];
    const collectibles: Collectible[] = [];
    const powerUps: PowerUp[] = [];
    const challenges: ChallengePickup[] = [];

    let maxScore = milestones.length * CONFIG.scoring.milestone;
    let eventsUsed = 0;
    let nextUid = 1;
    let lastKind: 'obstacle' | 'collectible' | null = null;
    let slotIndex = 0;
    let cursor = sp.firstX;
    const endX = level.length - sp.endMargin;

    const zones = level.milestones.map(
      (m) => [m.x - sp.milestoneClearance, m.x + sp.milestoneClearance] as const,
    );

    const skipMilestoneZones = (): void => {
      let moved = true;
      while (moved) {
        moved = false;
        for (const [a, b] of zones) {
          if (cursor >= a - sp.zoneNudge && cursor < b) {
            cursor = b + sp.zoneNudge;
            moved = true;
          }
        }
      }
    };

    while (true) {
      skipMilestoneZones();
      if (cursor > endX) break;

      const pattern = level.slotPattern ?? DEFAULT_SLOT_PATTERN;
      const plannedKind = pattern[slotIndex % pattern.length];
      slotIndex += 1;
      const kind: 'collectible' | 'obstacle' =
        lastKind !== null && this.rng() < sp.repeatKindChance ? lastKind : plannedKind;

      if (kind === 'obstacle') {
        const def = this.pickObstacle(level, eventsUsed, difficulty);
        if (def.kind === 'event') eventsUsed += 1;
        obstacles.push(new Obstacle(def, Math.round(cursor), gy));
        cursor +=
          level.speed *
          (sp.obstacleGapMinSeconds + this.rng() * sp.obstacleGapJitterSeconds) *
          difficulty.obstacleGapMultiplier *
          (level.obstacleGapMultiplier ?? 1);
      } else {
        const def = this.pickCollectible(pools, level);
        const highLane = this.rng() < sp.highCollectibleChance;
        const lift = highLane
          ? sp.highCollectibleMinLift + this.rng() * sp.highCollectibleLiftRange
          : sp.collectibleMinLift + this.rng() * sp.collectibleLiftRange;
        const size = sp.collectibleSize;
        collectibles.push(new Collectible(def, nextUid++, Math.round(cursor), gy - lift, size));
        maxScore += collectibleMaxPoints(def);

        // Reserve room for the fragment arc plus a landing gap.
        const fragmentSpan =
          def.fragments.length > 0
            ? sp.fragmentFirstOffset +
              (def.fragments.length - 1) * sp.fragmentSpacing +
              sp.fragmentTail
            : 0;
        cursor += fragmentSpan + level.speed * sp.collectibleTailSeconds;
      }
      lastKind = kind;
    }

    // Power-ups use their own spaced lane so they don't disrupt collectible /
    // obstacle rhythm. Candidates near milestones or other entities are skipped.
    const occupied = [
      ...obstacles.map((obstacle) => obstacle.x),
      ...collectibles.map((collectible) => collectible.centerX),
    ];
    const safeCandidates: number[] = [];
    for (let x = sp.firstX + 200; x <= endX - sp.powerUpSize / 2; x += 40) {
      if (zones.some(([a, b]) => x > a - sp.zoneNudge && x < b + sp.zoneNudge)) continue;
      if (occupied.some((otherX) => Math.abs(otherX - x) < 150)) continue;
      safeCandidates.push(x);
    }
    const availableDistance = endX - sp.firstX;
    const basePowerUpCount = Math.min(3, Math.max(1, Math.floor(availableDistance / sp.powerUpGap)));
    const powerUpCount = Math.min(
      4,
      Math.max(1, Math.round(basePowerUpCount * difficulty.powerUpCountMultiplier)),
    );
    for (let i = 0; i < powerUpCount && safeCandidates.length > 0; i++) {
      const targetX = sp.firstX + sp.powerUpGap * (0.55 + i);
      let candidateIndex = 0;
      for (let index = 1; index < safeCandidates.length; index++) {
        if (Math.abs(safeCandidates[index] - targetX) < Math.abs(safeCandidates[candidateIndex] - targetX)) {
          candidateIndex = index;
        }
      }
      const [candidateX] = safeCandidates.splice(candidateIndex, 1);
      const type = POWER_UP_TYPES[Math.floor(this.rng() * POWER_UP_TYPES.length)];
      powerUps.push(new PowerUp(type, Math.round(candidateX), gy - 108, sp.powerUpSize));
      for (let index = safeCandidates.length - 1; index >= 0; index--) {
        if (Math.abs(safeCandidates[index] - candidateX) < 280) safeCandidates.splice(index, 1);
      }
    }

    const completedChallenges = new Set(options.completedChallengeIds ?? []);
    const unseenChallenges = RECRUITMENT_CHALLENGES.filter(
      (challenge) => !completedChallenges.has(challenge.id),
    );
    const challengePool = unseenChallenges.length > 0 ? unseenChallenges : RECRUITMENT_CHALLENGES;
    const usedChallengeIds = new Set<string>();
    for (let i = 0; i < difficulty.challengeCount && safeCandidates.length > 0; i++) {
      const targetX = sp.firstX + sp.powerUpGap * (0.95 + i * 1.15);
      let candidateIndex = 0;
      for (let index = 1; index < safeCandidates.length; index++) {
        if (Math.abs(safeCandidates[index] - targetX) < Math.abs(safeCandidates[candidateIndex] - targetX)) {
          candidateIndex = index;
        }
      }
      const [candidateX] = safeCandidates.splice(candidateIndex, 1);
      const unused = challengePool.filter((challenge) => !usedChallengeIds.has(challenge.id));
      const def = pickOne(this.rng, unused.length > 0 ? unused : challengePool);
      usedChallengeIds.add(def.id);
      challenges.push(new ChallengePickup(def, Math.round(candidateX), gy - 108, sp.challengeSize));
      maxScore += CONFIG.scoring.challengeBonus;
      for (let index = safeCandidates.length - 1; index >= 0; index--) {
        if (Math.abs(safeCandidates[index] - candidateX) < 280) safeCandidates.splice(index, 1);
      }
    }

    return { obstacles, collectibles, milestones, powerUps, challenges, maxScore };
  }

  private pickObstacle(
    level: LevelConfig,
    eventsUsed: number,
    difficulty: ReturnType<typeof getDifficulty>,
  ): ObstacleDef {
    const pool = level.obstaclePool.map(getObstacle);
    const physical = pool.filter((o) => o.kind === 'physical');
    const events = pool.filter((o) => o.kind === 'event');

    const canEvent = events.length > 0 && eventsUsed < level.maxEvents;
    const wantEvent =
      canEvent && this.rng() < Math.min(1, level.eventChance * difficulty.eventChanceMultiplier);
    const wantsAiObstacle =
      difficulty.aiObstacleBias > 0 &&
      this.rng() < difficulty.aiObstacleBias &&
      pool.some((obstacle) => obstacle.id === 'ai-replacement');
    const wantsRequirementsObstacle =
      difficulty.requirementsObstacleBias > 0 &&
      this.rng() < difficulty.requirementsObstacleBias &&
      pool.some((obstacle) => obstacle.id === 'unrealistic-requirements');

    let candidates: ObstacleDef[];
    if (!wantEvent && wantsAiObstacle) {
      candidates = pool.filter((obstacle) => obstacle.id === 'ai-replacement');
    } else if (!wantEvent && wantsRequirementsObstacle) {
      candidates = pool.filter((obstacle) => obstacle.id === 'unrealistic-requirements');
    } else if (wantEvent) candidates = events;
    else if (physical.length > 0) candidates = physical;
    else candidates = events;

    if (candidates.length > 1) {
      const withoutLast = candidates.filter((o) => o.id !== this.lastObstacleId);
      if (withoutLast.length > 0) candidates = withoutLast;
    }

    const def = pickOne(this.rng, candidates);
    this.lastObstacleId = def.id;
    return def;
  }

  private pickCollectible(pools: Pools, level: LevelConfig): CollectibleDef {
    const preferFeatured =
      pools.featured.length > 0 && this.rng() < (level.featuredBias ?? 0);
    const preferPool =
      pools.rest.length === 0 ||
      pools.roleContext.length === 0 ||
      this.rng() < CONFIG.spawn.roleContextBias;

    let candidates = preferFeatured
      ? pools.featured
      : preferPool && pools.roleContext.length > 0
        ? pools.roleContext
        : pools.rest;

    if (candidates.length > 1) {
      const withoutLast = candidates.filter((c) => c.id !== this.lastCollectibleId);
      if (withoutLast.length > 0) candidates = withoutLast;
    }

    const def = pickWeighted(this.rng, candidates, (c) => RARITY_WEIGHT[c.rarity]);
    this.lastCollectibleId = def.id;
    return def;
  }
}
