import { POWER_UPS, type PowerUpType } from '../content/powerUps';
import type { Rect } from '../game/Collision';

export class PowerUp {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly type: PowerUpType;
  collected = false;

  constructor(type: PowerUpType, centerX: number, centerY: number, size: number) {
    this.type = type;
    this.size = size;
    this.x = centerX - size / 2;
    this.y = centerY - size / 2;
  }

  get def() {
    return POWER_UPS[this.type];
  }

  get aabb(): Rect {
    return { x: this.x, y: this.y, w: this.size, h: this.size };
  }
}
