import type { ObstacleDef } from '../content/obstacles';
import { CONFIG } from '../config';
import { insetRect, type Rect } from '../game/Collision';

/** A placed obstacle: physical ones are jumped over, event ones fire dialogs. */
export class Obstacle {
  readonly def: ObstacleDef;
  readonly x: number;
  readonly y: number;
  /** Physical obstacle has been collided with (or safely passed during iframes). */
  consumed = false;
  /** Event obstacle's dialog has fired. */
  triggered = false;

  constructor(def: ObstacleDef, x: number, groundY: number) {
    this.def = def;
    this.x = x;
    this.y =
      def.position === 'overhead'
        ? groundY - CONFIG.player.height - 8
        : groundY - def.height;
  }

  get rect(): Rect {
    return { x: this.x, y: this.y, w: this.def.width, h: this.def.height };
  }

  /** Slightly forgiving collision box for physical obstacles. */
  get hitbox(): Rect {
    return insetRect(this.rect, 4, 2, 4, 0);
  }
}
