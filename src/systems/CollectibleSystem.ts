import type { Collectible } from '../entities/Collectible';
import { aabbOverlap, type Rect } from '../game/Collision';

/** Detects technologies touched by the player. */
export class CollectibleSystem {
  /** Marks touched collectibles as collected and returns them. */
  update(collectibles: Collectible[], playerBox: Rect): Collectible[] {
    const picked: Collectible[] = [];
    for (const c of collectibles) {
      if (c.collected) continue;
      if (aabbOverlap(c.aabb, playerBox)) {
        c.collected = true;
        picked.push(c);
      }
    }
    return picked;
  }
}
