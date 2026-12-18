import { describe, expect, it } from 'vitest';
import { aabbOverlap, clamp, insetRect, withinX } from '../src/game/Collision';
import { applyJumpCut, integrateVertical, jumpAirtime, jumpHeight } from '../src/game/Physics';
import { CONFIG } from '../src/config';

describe('aabbOverlap', () => {
  it('detects overlapping rectangles', () => {
    expect(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
  });

  it('rejects disjoint rectangles', () => {
    expect(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 0, w: 10, h: 10 })).toBe(false);
    expect(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 0, y: 20, w: 10, h: 10 })).toBe(false);
  });

  it('does not count touching edges as overlap', () => {
    expect(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false);
    expect(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 0, y: 10, w: 10, h: 10 })).toBe(false);
  });

  it('treats containment as overlap', () => {
    expect(aabbOverlap({ x: 0, y: 0, w: 100, h: 100 }, { x: 20, y: 20, w: 5, h: 5 })).toBe(true);
  });
});

describe('rect helpers', () => {
  it('insetRect shrinks each side', () => {
    expect(insetRect({ x: 0, y: 0, w: 20, h: 20 }, 2, 3, 4, 5)).toEqual({ x: 2, y: 3, w: 14, h: 12 });
  });

  it('insetRect never produces negative sizes', () => {
    expect(insetRect({ x: 0, y: 0, w: 4, h: 4 }, 10, 10).w).toBe(0);
  });

  it('clamp and withinX behave', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(withinX(1, 1, 2)).toBe(true);
    expect(withinX(2, 1, 2)).toBe(false);
  });
});

describe('physics', () => {
  it('jump reaches the expected peak height', () => {
    const peak = jumpHeight(CONFIG.player.jumpVelocity, CONFIG.player.gravity);
    // Full jump clears obstacles at apex: ~127px per config.
    expect(peak).toBeGreaterThan(120);
    expect(peak).toBeLessThan(CONFIG.groundY - CONFIG.player.height);
  });

  it('jump airtime matches the vertical integration', () => {
    const state = { y: CONFIG.groundY - CONFIG.player.height, vy: CONFIG.player.jumpVelocity, grounded: false };
    let elapsed = 0;
    const dt = 1 / 120;
    const expectedAirtime = jumpAirtime(CONFIG.player.jumpVelocity, CONFIG.player.gravity);
    while (!state.grounded && elapsed < 3) {
      integrateVertical(state, CONFIG.player.height, dt, CONFIG.player.gravity, CONFIG.groundY);
      elapsed += dt;
    }
    expect(state.grounded).toBe(true);
    expect(state.y).toBe(CONFIG.groundY - CONFIG.player.height);
    expect(elapsed).toBeCloseTo(expectedAirtime, 1);
  });

  it('a grounded entity stays on the floor', () => {
    const state = { y: 0, vy: -100, grounded: true };
    integrateVertical(state, 52, 1 / 60, 2400, 420);
    expect(state.y).toBe(368);
    expect(state.vy).toBe(0);
    expect(state.grounded).toBe(true);
  });

  it('releasing jump early cuts upward velocity', () => {
    expect(applyJumpCut(-700, false, -300)).toBe(-300);
    expect(applyJumpCut(-200, false, -300)).toBe(-200);
    expect(applyJumpCut(-700, true, -300)).toBe(-700);
    expect(applyJumpCut(200, false, -300)).toBe(200);
  });
});
