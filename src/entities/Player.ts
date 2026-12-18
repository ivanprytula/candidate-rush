import { CONFIG } from '../config';
import { insetRect, type Rect } from '../game/Collision';
import { applyJumpCut, integrateVertical } from '../game/Physics';

export interface PlayerInput {
  jumpPressed: boolean;
  jumpHeld: boolean;
  duckHeld: boolean;
  leftHeld: boolean;
  rightHeld: boolean;
}

/**
 * The runner. Auto-runs to the right (world x increases with the level speed),
 * can steer left/right on the ground or in the air, jumps with gravity and can
 * duck to shrink its hitbox.
 */
export class Player {
  readonly width = CONFIG.player.width;
  /** Current height — shrinks while ducking. */
  height: number = CONFIG.player.height;
  x: number;
  y: number;
  vy = 0;
  jumpCount = 0;
  grounded = true;
  ducking = false;
  /** Remaining invulnerability after a stumble, in seconds. */
  iframes = 0;
  /** Remaining post-stumble slowdown window, in seconds. */
  slowdown = 0;

  constructor(startX: number) {
    this.x = startX;
    this.y = CONFIG.groundY - this.height;
  }

  reset(startX: number): void {
    this.x = startX;
    this.height = CONFIG.player.height;
    this.y = CONFIG.groundY - this.height;
    this.vy = 0;
    this.jumpCount = 0;
    this.grounded = true;
    this.ducking = false;
    this.iframes = 0;
    this.slowdown = 0;
  }

  update(dt: number, input: PlayerInput, scrollSpeed: number): void {
    const p = CONFIG.player;

    // Auto-run. Right after clipping an obstacle the player advances slower for
    // a recovery window, then resumes full running speed.
    const speedFactor = this.speedFactor;
    if (this.slowdown > 0) {
      this.slowdown -= dt;
      if (this.slowdown < 1e-9) this.slowdown = 0;
    }
    this.x += scrollSpeed * p.speedMultiplier * speedFactor * dt;

    // Manual horizontal steering works identically on the ground and in the air.
    const direction = (input.rightHeld ? 1 : 0) - (input.leftHeld ? 1 : 0);
    if (direction !== 0) {
      this.x += direction * p.horizontalSpeed * dt;
    }
    this.x = Math.max(0, this.x);

    if (this.iframes > 0) this.iframes = Math.max(0, this.iframes - dt);

    // Double jump; a fresh press in the air resets vertical velocity.
    if (input.jumpPressed && (this.grounded || this.jumpCount < p.maxJumps)) {
      this.setDuck(false);
      this.vy = this.grounded ? p.jumpVelocity : p.doubleJumpVelocity;
      this.jumpCount += 1;
      this.grounded = false;
    }

    if (!this.grounded) {
      this.vy = applyJumpCut(this.vy, input.jumpHeld, p.jumpCutVelocity);
      const state = { y: this.y, vy: this.vy, grounded: false };
      integrateVertical(state, this.height, dt, p.gravity, CONFIG.groundY);
      this.y = state.y;
      this.vy = state.vy;
      this.grounded = state.grounded;
      if (this.grounded) {
        this.jumpCount = 0;
        this.setDuck(false);
      }
    } else {
      this.setDuck(input.duckHeld);
      this.y = CONFIG.groundY - this.height;
      this.vy = 0;
    }
  }

  private setDuck(want: boolean): void {
    if (want === this.ducking) return;
    const bottom = this.y + this.height;
    this.ducking = want;
    this.height = want ? CONFIG.player.duckHeight : CONFIG.player.height;
    this.y = bottom - this.height; // keep the feet planted
  }

  get bottom(): number {
    return this.y + this.height;
  }

  /** Forgiving hitbox used for all collisions. */
  get hitbox(): Rect {
    const p = CONFIG.player;
    const bottomInset = Math.min(p.hitboxInsetBottom, this.height * 0.1);
    return insetRect(
      { x: this.x, y: this.y, w: this.width, h: this.height },
      p.hitboxInsetX,
      p.hitboxInsetTop,
      p.hitboxInsetX,
      bottomInset,
    );
  }

  startIFrames(seconds: number): void {
    this.iframes = Math.max(this.iframes, seconds);
  }

  /** Current forward-speed multiplier (1 normally, reduced while recovering). */
  get speedFactor(): number {
    return this.slowdown > 0 ? CONFIG.stumble.slowFactor : 1;
  }

  /** Slow the player for a recovery window after a hit (extends if already active). */
  startSlowdown(seconds: number): void {
    this.slowdown = Math.max(this.slowdown, seconds);
  }
}
