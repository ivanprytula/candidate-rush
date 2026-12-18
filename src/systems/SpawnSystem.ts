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
import { pickOne, pickWeighted } from '../content/rng';
import { Collectible } from '../entities/Collectible';
import { Milestone } from '../entities/Milestone';
import { Obstacle } from '../entities/Obstacle';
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
  /** Maximum points achievable from everything spawned in this level. */
  maxScore: number;
}

interface Pools {
  preferred: CollectibleDef[];
  rest: CollectibleDef[];
  required: Set<string>;
}

function buildPools(career: CareerDef, profile: CareerProfile): Pools {
  const required = new Set(career.required);
  const preferredIds = new Set(profile.preferredIds.filter((id) => COLLECTIBLE_BY_ID[id]));
  // Required items are always preferred, even if the profile omitted them.
  for (const id of career.required) preferredIds.add(id);

  return {
    preferred: COLLECTIBLES.filter((c) => preferredIds.has(c.id)),
    rest: COLLECTIBLES.filter((c) => !preferredIds.has(c.id)),
    required,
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

  generate(level: LevelConfig, profile: CareerProfile): SpawnResult {
    const career = getCareer(profile.careerId);
    const pools = buildPools(career, profile);
    const sp = CONFIG.spawn;
    const gy = CONFIG.groundY;

    const milestones = level.milestones.map((m) => new Milestone(m.x, m.label));
    const obstacles: Obstacle[] = [];
    const collectibles: Collectible[] = [];

    let maxScore = milestones.length * CONFIG.scoring.milestone;
    let eventsUsed = 0;
    let nextUid = 1;
    let lastKind: 'obstacle' | 'collectible' | null = null;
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

      let kind: 'obstacle' | 'collectible';
      if (lastKind === null) {
        kind = 'collectible';
      } else if (this.rng() < sp.repeatKindChance) {
        kind = lastKind;
      } else {
        kind = lastKind === 'obstacle' ? 'collectible' : 'obstacle';
      }

      if (kind === 'obstacle') {
        const def = this.pickObstacle(level, eventsUsed);
        if (def.kind === 'event') eventsUsed += 1;
        obstacles.push(new Obstacle(def, Math.round(cursor), gy));
        cursor +=
          level.speed * (sp.obstacleGapMinSeconds + this.rng() * sp.obstacleGapJitterSeconds);
      } else {
        const def = this.pickCollectible(pools);
        const lift = sp.collectibleMinLift + this.rng() * sp.collectibleLiftRange;
        const size = sp.collectibleSize;
        collectibles.push(new Collectible(def, nextUid++, Math.round(cursor), gy - lift, size));
        maxScore += collectibleMaxPoints(def, pools.required.has(def.id));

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

    return { obstacles, collectibles, milestones, maxScore };
  }

  private pickObstacle(level: LevelConfig, eventsUsed: number): ObstacleDef {
    const pool = level.obstaclePool.map(getObstacle);
    const physical = pool.filter((o) => o.kind === 'physical');
    const events = pool.filter((o) => o.kind === 'event');

    const canEvent = events.length > 0 && eventsUsed < level.maxEvents;
    const wantEvent = canEvent && this.rng() < level.eventChance;

    let candidates: ObstacleDef[];
    if (wantEvent) candidates = events;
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

  private pickCollectible(pools: Pools): CollectibleDef {
    const preferPool =
      pools.rest.length === 0 ||
      pools.preferred.length === 0 ||
      this.rng() < CONFIG.spawn.preferredBias;

    let candidates =
      preferPool && pools.preferred.length > 0 ? pools.preferred : pools.rest;

    if (candidates.length > 1) {
      const withoutLast = candidates.filter((c) => c.id !== this.lastCollectibleId);
      if (withoutLast.length > 0) candidates = withoutLast;
    }

    const def = pickWeighted(this.rng, candidates, (c) => RARITY_WEIGHT[c.rarity]);
    this.lastCollectibleId = def.id;
    return def;
  }
}
