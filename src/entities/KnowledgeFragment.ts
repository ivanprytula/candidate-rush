import type { FragmentDef } from '../content/knowledge';
import type { Rect } from '../game/Collision';

/**
 * A knowledge fragment spawned when a technology is collected.
 * All fragments of one collectible share a groupId; collecting the whole
 * group grants the special bonus.
 */
export class KnowledgeFragment {
  readonly def: FragmentDef;
  readonly groupId: number;
  readonly collectibleId: string;
  readonly size: number;
  readonly x: number;
  readonly y: number;
  collected = false;

  constructor(
    def: FragmentDef,
    groupId: number,
    collectibleId: string,
    x: number,
    y: number,
    size: number,
  ) {
    this.def = def;
    this.groupId = groupId;
    this.collectibleId = collectibleId;
    this.x = x;
    this.y = y;
    this.size = size;
  }

  get aabb(): Rect {
    return { x: this.x, y: this.y, w: this.size, h: this.size };
  }
}
