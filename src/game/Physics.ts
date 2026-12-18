/** Lightweight custom physics: gravity + ground contact for the vertical axis. */

export interface VerticalState {
  /** Top of the entity in world y (px). */
  y: number;
  /** Vertical velocity, px/s (negative = up). */
  vy: number;
  grounded: boolean;
}

/**
 * Apply a jump impulse to a grounded entity.
 * Returns true if the jump was started.
 */
export function startJump(state: VerticalState, jumpVelocity: number): boolean {
  if (!state.grounded) return false;
  state.vy = jumpVelocity;
  state.grounded = false;
  return true;
}

/**
 * Variable jump height: while rising, releasing jump clamps upward velocity
 * so a short tap produces a shorter hop.
 */
export function applyJumpCut(vy: number, jumpHeld: boolean, cutVelocity: number): number {
  if (!jumpHeld && vy < cutVelocity) return cutVelocity;
  return vy;
}

/**
 * Integrate vertical motion for one step and resolve the ground plane.
 * The entity's feet are at y + height; groundY is the ground surface.
 */
export function integrateVertical(
  state: VerticalState,
  height: number,
  dt: number,
  gravity: number,
  groundY: number,
): void {
  const floor = groundY - height;
  if (state.grounded) {
    state.vy = 0;
    state.y = floor;
    return;
  }
  state.vy += gravity * dt;
  state.y += state.vy * dt;
  if (state.y >= floor) {
    state.y = floor;
    state.vy = 0;
    state.grounded = true;
  }
}

/** Peak height gained by a jump with the given initial speed. */
export function jumpHeight(jumpVelocity: number, gravity: number): number {
  return (jumpVelocity * jumpVelocity) / (2 * gravity);
}

/** Total airtime of a jump with the given initial speed. */
export function jumpAirtime(jumpVelocity: number, gravity: number): number {
  return (2 * Math.abs(jumpVelocity)) / gravity;
}
