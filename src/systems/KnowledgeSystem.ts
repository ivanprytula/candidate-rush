import { CONFIG } from '../config';
import type { CollectibleDef } from '../content/collectibles';
import { FRAGMENTS, type FragmentDef } from '../content/knowledge';
import { KnowledgeFragment } from '../entities/KnowledgeFragment';
import { aabbOverlap, type Rect } from '../game/Collision';
import type { ScoringSystem } from './ScoringSystem';

export interface KnowledgePickup {
  fragment: FragmentDef;
  /** Set when this pickup completed a collectible's fragment group (bonus awarded). */
  completedCollectible: string | null;
}

interface FragmentGroup {
  collectibleName: string;
  total: number;
  collected: number;
  bonusAwarded: boolean;
}

/**
 * Owns knowledge fragments: spawning them in an arc ahead of a collected
 * technology, pickup detection, tooltip events and the "all fragments of one
 * technology" special bonus.
 */
export class KnowledgeSystem {
  readonly fragments: KnowledgeFragment[] = [];
  private readonly groups = new Map<number, FragmentGroup>();
  private nextGroupId = 1;

  reset(): void {
    this.fragments.length = 0;
    this.groups.clear();
    this.nextGroupId = 1;
  }

  /**
   * Spawn the fragments belonging to a collected technology, floating ahead
   * of it at jump-reachable heights.
   * @param fromX left edge of the collected technology in world coordinates
   */
  spawnFromCollectible(def: CollectibleDef, fromX: number): number {
    const groupId = this.nextGroupId++;
    if (def.fragments.length === 0) return groupId;

    this.groups.set(groupId, {
      collectibleName: def.name,
      total: def.fragments.length,
      collected: 0,
      bonusAwarded: false,
    });

    const sp = CONFIG.spawn;
    const gy = CONFIG.groundY;
    def.fragments.forEach((fragmentId, i) => {
      const fragmentDef = FRAGMENTS[fragmentId];
      if (!fragmentDef) {
        throw new Error(`Unknown fragment id "${fragmentId}" (from collectible "${def.id}")`);
      }
      const size = sp.fragmentSize;
      const centerX = fromX + sp.fragmentFirstOffset + i * sp.fragmentSpacing + size / 2;
      // Heights cycle through a jump-reachable arc.
      const lift = 92 + ((i * 37 + 17) % 46);
      const centerY = gy - lift;
      this.fragments.push(
        new KnowledgeFragment(fragmentDef, groupId, def.id, centerX - size / 2, centerY - size / 2, size),
      );
    });
    return groupId;
  }

  /**
   * Detect fragment pickups. Awards +2 per fragment and +10 when every
   * fragment from one technology has been collected.
   * @param viewLeft camera x, used to prune fragments that fell behind
   */
  update(playerBox: Rect, scoring: ScoringSystem, viewLeft: number): KnowledgePickup[] {
    const pickups: KnowledgePickup[] = [];

    for (const fragment of this.fragments) {
      if (fragment.collected) continue;
      if (!aabbOverlap(fragment.aabb, playerBox)) continue;

      fragment.collected = true;
      scoring.add('fragment');

      let completedCollectible: string | null = null;
      const group = this.groups.get(fragment.groupId);
      if (group) {
        group.collected += 1;
        if (group.collected >= group.total && !group.bonusAwarded) {
          group.bonusAwarded = true;
          scoring.add('specialBonus');
          completedCollectible = group.collectibleName;
        }
      }
      pickups.push({ fragment: fragment.def, completedCollectible });
    }

    // Prune fragments that are collected or well behind the camera.
    for (let i = this.fragments.length - 1; i >= 0; i--) {
      const f = this.fragments[i];
      if (f.collected || f.x + f.size < viewLeft - 80) {
        this.fragments.splice(i, 1);
      }
    }

    return pickups;
  }
}
