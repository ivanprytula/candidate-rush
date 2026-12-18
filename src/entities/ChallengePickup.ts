import type { RecruitmentChallengeDef } from '../content/challenges';
import type { Rect } from '../game/Collision';

export class ChallengePickup {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly def: RecruitmentChallengeDef;
  collected = false;

  constructor(def: RecruitmentChallengeDef, centerX: number, centerY: number, size: number) {
    this.def = def;
    this.size = size;
    this.x = centerX - size / 2;
    this.y = centerY - size / 2;
  }

  get aabb(): Rect {
    return { x: this.x, y: this.y, w: this.size, h: this.size };
  }
}
