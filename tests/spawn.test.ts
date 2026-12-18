import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import type { CareerProfile } from '../src/career/CareerProfile';
import { CAREERS, getCareer } from '../src/career/careerData';
import { mulberry32 } from '../src/content/rng';
import { LEVELS } from '../src/levels';
import { SpawnSystem } from '../src/systems/SpawnSystem';
import { collectibleMaxPoints } from '../src/systems/ScoringSystem';

function fullProfile(careerId: string): CareerProfile {
  return { careerId };
}

function generate(levelIndex: number, profile: CareerProfile, seed: number) {
  return new SpawnSystem(mulberry32(seed)).generate(LEVELS[levelIndex], profile);
}

/** Role-context bias is a separate layer from the era's featured pool. */
function withoutFeatured(levelIndex: number) {
  return { ...LEVELS[levelIndex], featuredCollectibles: [] };
}

describe('SpawnSystem', () => {
  it('is deterministic for a given seed', () => {
    const profile = fullProfile('software-developer');
    const a = generate(2, profile, 42);
    const b = generate(2, profile, 42);
    expect(a.collectibles.map((c) => [c.def.id, c.x])).toEqual(b.collectibles.map((c) => [c.def.id, c.x]));
    expect(a.obstacles.map((o) => [o.def.id, o.x])).toEqual(b.obstacles.map((o) => [o.def.id, o.x]));
    expect(a.maxScore).toBe(b.maxScore);
    expect(a.challenges.map((challenge) => [challenge.def.id, challenge.x])).toEqual(
      b.challenges.map((challenge) => [challenge.def.id, challenge.x]),
    );
  });

  it('produces different layouts for different seeds', () => {
    const profile = fullProfile('software-developer');
    const a = generate(2, profile, 1);
    const b = generate(2, profile, 2);
    const sig = (r: ReturnType<typeof generate>) => JSON.stringify(r.collectibles.map((c) => [c.def.id, Math.round(c.x)]));
    expect(sig(a)).not.toBe(sig(b));
  });

  it('biases toward role context without guaranteeing any item', () => {
    const profile = fullProfile('software-developer');
    const contextual = new Set(getCareer('software-developer').contextCollectibles);
    let contextualCount = 0;
    let totalCount = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const result = new SpawnSystem(mulberry32(seed)).generate(withoutFeatured(0), profile);
      for (const collectible of result.collectibles) {
        totalCount++;
        if (contextual.has(collectible.def.id)) contextualCount++;
      }
    }
    expect(contextualCount / totalCount).toBeGreaterThan(0.5);
    expect(contextualCount / totalCount).toBeLessThan(0.9);
  });

  it('places power-ups in safe, in-bounds locations', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      const result = generate(levelIndex, fullProfile('software-developer'), 42);
      expect(result.powerUps.length, level.id).toBeGreaterThan(0);
      for (const powerUp of result.powerUps) {
        expect(powerUp.x).toBeGreaterThanOrEqual(CONFIG.spawn.firstX);
        expect(powerUp.x + powerUp.size).toBeLessThanOrEqual(level.length - CONFIG.spawn.endMargin + 1);
        for (const milestone of level.milestones) {
          expect(Math.abs(powerUp.x + powerUp.size / 2 - milestone.x)).toBeGreaterThan(
            CONFIG.spawn.milestoneClearance + CONFIG.spawn.zoneNudge,
          );
        }
        for (const challenge of result.challenges) {
          expect(challenge.x).toBeGreaterThanOrEqual(CONFIG.spawn.firstX);
          expect(challenge.x + challenge.size).toBeLessThanOrEqual(
            level.length - CONFIG.spawn.endMargin + 1,
          );
        }
      }
    }
  });

  it('scales optional challenge pickups by difficulty and avoids completed questions', () => {
    const profile = fullProfile('software-developer');
    for (const [index, level] of LEVELS.entries()) {
      const casual = new SpawnSystem(mulberry32(44 + index)).generate(level, profile, {
        difficultyId: 'casual',
      });
      const apocalypse = new SpawnSystem(mulberry32(44 + index)).generate(level, profile, {
        difficultyId: 'ai-apocalypse',
      });
      expect(casual.challenges, `${level.id} casual`).toHaveLength(1);
      expect(apocalypse.challenges, `${level.id} apocalypse`).toHaveLength(2);
    }

    const level = LEVELS[2];
    const apocalypse = new SpawnSystem(mulberry32(44)).generate(level, profile, {
      difficultyId: 'ai-apocalypse',
    });
    expect(new Set(apocalypse.challenges.map((challenge) => challenge.def.id)).size).toBe(2);

    const completed = apocalypse.challenges.map((challenge) => challenge.def.id);
    const next = new SpawnSystem(mulberry32(45)).generate(level, profile, {
      difficultyId: 'realistic',
      completedChallengeIds: completed,
    });
    for (const challenge of next.challenges) expect(completed).not.toContain(challenge.def.id);
  });

  it('makes AI hazards and absurd requirements more common in their themed modes', () => {
    const level = LEVELS[2];
    const profile = fullProfile('software-developer');
    let aiHazards = 0;
    let capitalismRequirements = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const apocalypse = new SpawnSystem(mulberry32(seed)).generate(level, profile, {
        difficultyId: 'ai-apocalypse',
      });
      const capitalism = new SpawnSystem(mulberry32(seed)).generate(level, profile, {
        difficultyId: 'capitalism',
      });
      aiHazards += apocalypse.obstacles.filter((obstacle) => obstacle.def.id === 'ai-replacement').length;
      capitalismRequirements += capitalism.obstacles.filter(
        (obstacle) => obstacle.def.id === 'unrealistic-requirements',
      ).length;
    }
    expect(aiHazards).toBeGreaterThan(0);
    expect(capitalismRequirements).toBeGreaterThan(0);
  });

  it('places every entity inside the level bounds', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const seed of [1, 2, 3, 99, 12345]) {
        const result = generate(levelIndex, fullProfile('software-developer'), seed);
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
        const result = generate(levelIndex, fullProfile('software-developer'), seed);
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
        const result = generate(levelIndex, fullProfile('software-developer'), seed);
        const minGap =
          level.speed *
            CONFIG.spawn.obstacleGapMinSeconds *
            (level.obstacleGapMultiplier ?? 1) -
          1;
        for (let i = 1; i < result.obstacles.length; i++) {
          expect(result.obstacles[i].x - result.obstacles[i - 1].x).toBeGreaterThanOrEqual(minGap);
        }
      }
    }
  });

  it('creates a milestone entity per configured milestone', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      const result = generate(levelIndex, fullProfile('software-developer'), 5);
      expect(result.milestones.map((m) => m.x)).toEqual(level.milestones.map((m) => m.x));
      expect(result.milestones.map((m) => m.label)).toEqual(level.milestones.map((m) => m.label));
    }
  });

  it('caps event obstacles and only spawns ids from the level pool', () => {
    for (const [levelIndex, level] of LEVELS.entries()) {
      for (const seed of [1, 3, 5, 7, 11, 13, 17, 19]) {
        const result = generate(levelIndex, fullProfile('software-developer'), seed);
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
        let expected = result.milestones.length * CONFIG.scoring.milestone;
        for (const c of result.collectibles) {
          expected += collectibleMaxPoints(c.def);
        }
        expected += result.challenges.length * CONFIG.scoring.challengeBonus;
        expect(result.maxScore).toBe(expected);
        expect(result.maxScore).toBeGreaterThan(0);
      }
    }
  });

  it('sums maximum achievable points across the whole run', () => {
    const profile = fullProfile('software-developer');
    let total = 0;
    for (let i = 0; i < LEVELS.length; i++) total += generate(i, profile, 100 + i).maxScore;
    // A run should be worth a few hundred points, with milestones a modest share.
    expect(total).toBeGreaterThan(250);
    expect(total).toBeLessThan(2000);
  });

  it('biases collectibles toward the selected role context', () => {
    const career = getCareer('software-developer');
    const profile: CareerProfile = { careerId: 'software-developer' };
    const contextual = new Set(career.contextCollectibles);
    let contextualCount = 0;
    let totalCount = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const result = new SpawnSystem(mulberry32(seed)).generate(withoutFeatured(0), profile);
      for (const c of result.collectibles) {
        totalCount++;
        if (contextual.has(c.def.id)) contextualCount++;
      }
    }
    expect(totalCount).toBeGreaterThan(30);
    expect(contextualCount / totalCount).toBeGreaterThan(0.5);
    expect(contextualCount / totalCount).toBeLessThan(0.9);
  });

  it('can spawn items outside the selected role context', () => {
    const career = getCareer('software-developer');
    const profile: CareerProfile = { careerId: 'software-developer' };
    const contextual = new Set(career.contextCollectibles);
    let sawWildcard = false;
    for (let seed = 1; seed <= 15 && !sawWildcard; seed++) {
      for (const c of generate(2, profile, seed).collectibles) {
        if (!contextual.has(c.def.id)) sawWildcard = true;
      }
    }
    expect(sawWildcard).toBe(true);
  });

  it('biases each era toward its featured collectibles without gating the rest', () => {
    const profile = fullProfile('software-developer');
    for (const [index, level] of LEVELS.entries()) {
      const featured = new Set(level.featuredCollectibles);
      let featuredCount = 0;
      let totalCount = 0;
      let wildcard = false;
      for (let seed = 1; seed <= 12; seed++) {
        for (const c of generate(index, profile, seed).collectibles) {
          totalCount++;
          if (featured.has(c.def.id)) featuredCount++;
          else wildcard = true;
        }
      }
      expect(featuredCount / totalCount, level.id).toBeGreaterThan(0.25);
      expect(wildcard, `${level.id} still spawns non-featured loot`).toBe(true);
    }
  });

  it('makes the optional 2030 era a dense gauntlet', () => {
    const profile = fullProfile('software-developer');
    const countObstacles = (index: number) =>
      new SpawnSystem(mulberry32(42)).generate(LEVELS[index], profile).obstacles.length;
    const base = countObstacles(2);
    const bonus = countObstacles(3);
    expect(bonus).toBeGreaterThanOrEqual(base * 2.5);
    expect(LEVELS[3].speed).toBeGreaterThan(LEVELS[2].speed);
  });
});
