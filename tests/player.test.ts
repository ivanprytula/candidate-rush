import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { Player } from '../src/entities/Player';

const IDLE = {
  jumpPressed: false,
  jumpHeld: false,
  duckHeld: false,
  leftHeld: false,
  rightHeld: false,
};
const STEP = CONFIG.fixedDt;
const SPEED = 200;
const RUN_SPEED = SPEED * CONFIG.player.speedMultiplier;

/** Advance the player with no input for the given time; returns elapsed time. */
function run(
  player: Player,
  seconds: number,
  speed: number,
  input: typeof IDLE = IDLE,
): number {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) player.update(STEP, input, speed);
  return steps * STEP;
}

describe('Player', () => {
  it('runs 20% slower than the level speed by default', () => {
    const player = new Player(CONFIG.player.screenX);
    const elapsed = run(player, 1, SPEED);
    expect(CONFIG.player.speedMultiplier).toBeCloseTo(0.8, 5);
    expect(player.x).toBeCloseTo(CONFIG.player.screenX + RUN_SPEED * elapsed, 5);
    expect(player.speedFactor).toBe(1);
  });

  it('moves right and left on the ground on top of auto-run', () => {
    const right = new Player(1000);
    const elapsed = run(right, 1, SPEED, { ...IDLE, rightHeld: true });
    expect(right.x).toBeCloseTo(1000 + (RUN_SPEED + CONFIG.player.horizontalSpeed) * elapsed, 4);

    const left = new Player(1000);
    run(left, 1, SPEED, { ...IDLE, leftHeld: true });
    expect(left.x).toBeCloseTo(1000 + RUN_SPEED - CONFIG.player.horizontalSpeed, 4);
  });

  it('moves right and left in the air too', () => {
    const right = new Player(1000);
    right.update(STEP, { ...IDLE, jumpPressed: true, jumpHeld: true }, SPEED);
    expect(right.grounded).toBe(false);
    const startX = right.x;
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      right.update(STEP, { ...IDLE, jumpHeld: true, rightHeld: true }, SPEED);
    }
    expect(right.grounded).toBe(false);
    expect(right.x - startX).toBeCloseTo(
      (RUN_SPEED + CONFIG.player.horizontalSpeed) * STEP * steps,
      6,
    );

    const left = new Player(1000);
    left.update(STEP, { ...IDLE, jumpPressed: true, jumpHeld: true }, SPEED);
    expect(left.grounded).toBe(false);
    const leftStartX = left.x;
    for (let i = 0; i < steps; i++) {
      left.update(STEP, { ...IDLE, jumpHeld: true, leftHeld: true }, SPEED);
    }
    expect(left.grounded).toBe(false);
    expect(left.x - leftStartX).toBeCloseTo(
      (RUN_SPEED - CONFIG.player.horizontalSpeed) * STEP * steps,
      6,
    );
  });

  it('supports a second jump in the air but no third jump before landing', () => {
    const player = new Player(0);
    player.update(STEP, { ...IDLE, jumpPressed: true, jumpHeld: true }, SPEED);
    expect(player.jumpCount).toBe(1);
    for (let i = 0; i < 20; i++) {
      player.update(STEP, { ...IDLE, jumpHeld: true }, SPEED);
    }

    player.update(STEP, { ...IDLE, jumpPressed: true, jumpHeld: true }, SPEED);
    expect(player.jumpCount).toBe(2);
    expect(player.vy).toBeLessThan(0);

    const velocityBeforeThirdPress = player.vy;
    player.update(STEP, { ...IDLE, jumpPressed: true, jumpHeld: true }, SPEED);
    expect(player.jumpCount).toBe(2);
    expect(player.vy).toBeGreaterThan(velocityBeforeThirdPress);
  });

  it('slides with a lower hitbox while preserving grounded feet position', () => {
    const player = new Player(0);
    player.update(STEP, { ...IDLE, duckHeld: true }, SPEED);
    expect(player.ducking).toBe(true);
    expect(player.height).toBe(CONFIG.player.duckHeight);
    expect(player.bottom).toBe(CONFIG.groundY);
    expect(player.hitbox.h).toBeLessThan(CONFIG.player.height);
  });

  it('cancels horizontal steering when both directions are held and never runs past world x = 0', () => {
    const both = new Player(1000);
    run(both, 1, SPEED, { ...IDLE, leftHeld: true, rightHeld: true });
    expect(both.x).toBeCloseTo(1000 + RUN_SPEED, 4);

    const edge = new Player(150);
    run(edge, 2, SPEED, { ...IDLE, leftHeld: true });
    expect(edge.x).toBe(0);
  });

  it('slows to the configured factor for the recovery window after a hit, then resumes full speed', () => {
    const player = new Player(0);
    player.startSlowdown(CONFIG.stumble.slowDurationSeconds);
    expect(player.speedFactor).toBe(CONFIG.stumble.slowFactor);

    const startX = player.x;
    const slowElapsed = run(player, CONFIG.stumble.slowDurationSeconds, SPEED);
    expect(player.x - startX).toBeCloseTo(RUN_SPEED * CONFIG.stumble.slowFactor * slowElapsed, 4);
    // Recovery window is over: back to full speed.
    expect(player.slowdown).toBe(0);
    expect(player.speedFactor).toBe(1);

    const midX = player.x;
    const normalElapsed = run(player, 0.5, SPEED);
    expect(player.x - midX).toBeCloseTo(RUN_SPEED * normalElapsed, 4);
  });

  it('a second slowdown during recovery extends the window', () => {
    const player = new Player(0);
    player.startSlowdown(1.2);
    run(player, 0.5, SPEED);
    expect(player.slowdown).toBeGreaterThan(0.6);
    player.startSlowdown(1.2);
    expect(player.slowdown).toBeCloseTo(1.2, 5);
    expect(player.speedFactor).toBe(CONFIG.stumble.slowFactor);
  });

  it('jumping is unaffected by the recovery slowdown', () => {
    const baseY = CONFIG.groundY - CONFIG.player.height;
    const normal = new Player(0);
    const slowed = new Player(0);
    slowed.startSlowdown(CONFIG.stumble.slowDurationSeconds);

    const jumpInput = { ...IDLE, jumpPressed: true, jumpHeld: true };
    normal.update(STEP, jumpInput, SPEED);
    slowed.update(STEP, jumpInput, SPEED);

    // y decreases while rising, so the apex is the minimum y.
    let normalMinY = normal.y;
    let slowedMinY = slowed.y;
    const steps = Math.round(1.2 / STEP);
    for (let i = 0; i < steps; i++) {
      normal.update(STEP, { ...IDLE, jumpHeld: true }, SPEED);
      slowed.update(STEP, { ...IDLE, jumpHeld: true }, SPEED);
      normalMinY = Math.min(normalMinY, normal.y);
      slowedMinY = Math.min(slowedMinY, slowed.y);
    }
    const normalRise = baseY - normalMinY;
    const slowedRise = baseY - slowedMinY;
    expect(normalRise).toBeGreaterThan(120);
    expect(slowedRise).toBeCloseTo(normalRise, 6);
    // Horizontal travel during the jump is slower, though.
    expect(slowed.x).toBeLessThan(normal.x);
  });

  it('reset clears the slowdown and invulnerability', () => {
    const player = new Player(0);
    player.startSlowdown(1.2);
    player.startIFrames(0.8);
    player.reset(CONFIG.player.screenX);
    expect(player.slowdown).toBe(0);
    expect(player.iframes).toBe(0);
    expect(player.speedFactor).toBe(1);
    expect(player.x).toBe(CONFIG.player.screenX);
    expect(player.grounded).toBe(true);
  });
});
