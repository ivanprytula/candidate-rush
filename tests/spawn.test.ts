import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import type { CareerProfile } from '../src/career/CareerProfile';
import { CAREERS, defaultPreferredIds, getCareer } from '../src/career/careerData';
import { COLLECTIBLE_BY_ID } from '../src/content/collectibles';
import { mulberry32 } from '../src/content/rng';
import { LEVELS } from '../src/levels';
import { SpawnSystem } from '../src/systems/SpawnSystem';
import { collectibleMaxPoints } from '../src/systems/ScoringSystem';

function fullProfile(careerId: string): CareerProfile {
  return { careerId, preferredIds: defaultPreferredIds(getCareer(careerId)) };
}

function generate(levelIndex: number, profile: CareerProfile, seed: number) {
  return new SpawnSystem(mulberry32(seed)).generate(LEVELS[levelIndex], profile);
}

describe('SpawnSystem', () => {
  it('is deterministic for a given seed', () => {
    const profile = fullProfile('backend');
    const a = generate(2, profile, 42);
    const b = generate(2, profile, 42);
    expect(a.collectibles.map((c) => [c.def.id, c.x])).toEqual(b.collectibles.map((c) => [c.def.id, c.x]));
    expect(a.obstacles.map((o) => [o.def.id, o.x])).toEqual(b.obstacles.map((o) => [o.def.id, o.x]));
    expect(a.maxScore).toBe(b.maxScore);
  });

  it('produces different layouts for different seeds', () => {
    const profile = fullProfile('backend');
    const a = generate(2, profile, 1);
    const b = generate(2, profile, 2);
    const sig = (r: ReturnType<typeof generate>) => JSON.stringify(r.collectibles.map((c) => [c.def.id, Math.round(c.x)]));
    expect(sig(a)).not.toBe(sig(b));
  });

  it('guarantees vacancy-required skills in the opening level', () => {
    const profile = fullProfile('backend');
    const required = ['python', 'postgresql', 'redis'];
    for (let seed = 1; seed <= 30; seed++) {
      const result = new SpawnSystem(mulberry32(seed)).generate(LEVELS[0], profile, {
        guaranteedCollectibleIds: required,
      });
      const spawned = new Set(result.collectibles.map((collectible) => collectible.def.id));
      for (const id of required) expect(spawned.has(id), `${id}, seed ${seed}`).toBe(true);
    }
  });

  it('places power-ups in safe, in-bounds locations', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      const result = generate(levelIndex, fullProfile('backend'), 42);
      expect(result.powerUps.length, level.id).toBeGreaterThan(0);
      for (const powerUp of result.powerUps) {
        expect(powerUp.x).toBeGreaterThanOrEqual(CONFIG.spawn.firstX);
        expect(powerUp.x + powerUp.size).toBeLessThanOrEqual(level.length - CONFIG.spawn.endMargin + 1);
        for (const milestone of level.milestones) {
          expect(Math.abs(powerUp.x + powerUp.size / 2 - milestone.x)).toBeGreaterThan(
            CONFIG.spawn.milestoneClearance + CONFIG.spawn.zoneNudge,
          );
        }
      }
    }
  });

  it('places every entity inside the level bounds', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const seed of [1, 2, 3, 99, 12345]) {
        const result = generate(levelIndex, fullProfile('backend'), seed);
        const endX = level.length - CONFIG.spawn.endMargin;
        for (const c of result.collectibles) {
          expect(c.centerX).toBeGreaterThanOrEqual(CONFIG.spawn.firstX - 1);
          expect(c.centerX).toBeLessThanOrEqual(endX + 1);
        }
        for (const o of result.obstacles) {
          expect(o.x).toBeGreaterThanOrEqual(CONFIG.spawn.firstX - 1);
          expect(o.x).toBeLessThanOrEqual(endX + 1);
          if (o.def.position === 'overhead') {
            expect(o.y + o.def.height).toBeLessThan(CONFIG.groundY - CONFIG.player.duckHeight);
          } else {
            expect(o.y + o.def.height).toBe(CONFIG.groundY);
          }
        }
      }
    }
  });

  it('never places a spawn slot inside a milestone clearance zone', () => {
    const clearance = CONFIG.spawn.milestoneClearance;
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const seed of [7, 8, 9]) {
        const result = generate(levelIndex, fullProfile('fullstack'), seed);
        for (const x of [...result.obstacles.map((o) => o.x), ...result.collectibles.map((c) => c.centerX)]) {
          for (const m of level.milestones) {
            const inside = x > m.x - clearance && x < m.x + clearance;
            expect(inside, `x=${x} near milestone ${m.label} @ ${m.x} in ${level.id}`).toBe(false);
          }
        }
      }
    }
  });

  it('leaves enough room to land between consecutive obstacles', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const seed of [1, 2, 3, 4, 5]) {
        const result = generate(levelIndex, fullProfile('platform'), seed);
        const minGap = level.speed * CONFIG.spawn.obstacleGapMinSeconds - 1;
        for (let i = 1; i < result.obstacles.length; i++) {
          expect(result.obstacles[i].x - result.obstacles[i - 1].x).toBeGreaterThanOrEqual(minGap);
        }
      }
    }
  });

  it('creates a milestone entity per configured milestone', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      const result = generate(levelIndex, fullProfile('ai'), 5);
      expect(result.milestones.map((m) => m.x)).toEqual(level.milestones.map((m) => m.x));
      expect(result.milestones.map((m) => m.label)).toEqual(level.milestones.map((m) => m.label));
    }
  });

  it('caps event obstacles and only spawns ids from the level pool', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const seed of [1, 3, 5, 7, 11, 13, 17, 19]) {
        const result = generate(levelIndex, fullProfile('ai-product'), seed);
        const events = result.obstacles.filter((o) => o.def.kind === 'event');
        expect(events.length).toBeLessThanOrEqual(level.maxEvents);
        for (const o of result.obstacles) expect(level.obstaclePool).toContain(o.def.id);
      }
    }
  });

  it('computes maxScore as the sum of all achievable points', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const career of CAREERS) {
        const result = generate(levelIndex, fullProfile(career.id), 21);
        const required = new Set(career.required);
        let expected = result.milestones.length * CONFIG.scoring.milestone;
        for (const c of result.collectibles) {
          expected += collectibleMaxPoints(c.def, required.has(c.def.id));
        }
        expect(result.maxScore).toBe(expected);
        expect(result.maxScore).toBeGreaterThan(0);
      }
    }
  });

  it('sums maximum achievable points across the whole run', () => {
    const profile = fullProfile('backend');
    let total = 0;
    for (let i = 0; i < LEVELS.length; i++) total += generate(i, profile, 100 + i).maxScore;
    // A run should be worth a few hundred points, with milestones a modest share.
    expect(total).toBeGreaterThan(250);
    expect(total).toBeLessThan(1200);
  });

  it('biases collectibles toward preferred items', () => {
    const career = getCareer('backend');
    const profile: CareerProfile = { careerId: 'backend', preferredIds: [...career.required] };
    const preferred = new Set(career.required);
    let preferredCount = 0;
    let totalCount = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const result = generate(0, profile, seed);
      for (const c of result.collectibles) {
        totalCount++;
        if (preferred.has(c.def.id)) preferredCount++;
      }
    }
    expect(totalCount).toBeGreaterThan(30);
    expect(preferredCount / totalCount).toBeGreaterThan(0.5);
    expect(preferredCount / totalCount).toBeLessThan(0.9);
  });

  it('can spawn non-preferred collectibles occasionally', () => {
    const career = getCareer('frontend');
    const profile: CareerProfile = { careerId: 'frontend', preferredIds: [...career.required] };
    const preferred = new Set(career.required);
    let sawNonPreferred = false;
    for (let seed = 1; seed <= 15 && !sawNonPreferred; seed++) {
      for (const c of generate(2, profile, seed).collectibles) {
        if (!preferred.has(c.def.id)) sawNonPreferred = true;
      }
    }
    expect(sawNonPreferred).toBe(true);
  });

  it('unicorn runs spawn from the full catalog', () => {
    const profile = fullProfile('unicorn');
    const seen = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      for (const c of generate(2, profile, seed).collectibles) seen.add(c.def.id);
    }
    expect(seen.size).toBeGreaterThan(8);
    for (const id of seen) expect(COLLECTIBLE_BY_ID[id]).toBeDefined();
  });
});
