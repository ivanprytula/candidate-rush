import type { CollectibleDef } from '../content/collectibles';
import type { Rect } from '../game/Collision';

/** A technology floating in the level. Collected by touching it. */
export class Collectible {
  readonly def: CollectibleDef;
  readonly uid: number;
  readonly size: number;
  readonly x: number;
  readonly y: number;
  collected = false;

  constructor(def: CollectibleDef, uid: number, centerX: number, centerY: number, size: number) {
    this.def = def;
    this.uid = uid;
    this.size = size;
    this.x = centerX - size / 2;
    this.y = centerY - size / 2;
  }

  get centerX(): number {
    return this.x + this.size / 2;
  }

  get centerY(): number {
    return this.y + this.size / 2;
  }

  get aabb(): Rect {
    return { x: this.x, y: this.y, w: this.size, h: this.size };
  }
}
