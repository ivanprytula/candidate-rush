import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { CAREERS, CAREER_BY_ID } from '../src/career/careerData';
import { ALL_COLLECTIBLE_IDS, COLLECTIBLES, COLLECTIBLE_BY_ID } from '../src/content/collectibles';
import { FRAGMENTS } from '../src/content/knowledge';
import { RECRUITMENT_CHALLENGES } from '../src/content/challenges';
import { ACHIEVEMENTS } from '../src/content/achievements';
import { DIFFICULTIES } from '../src/content/difficulties';
import { OBSTACLES, OBSTACLE_BY_ID } from '../src/content/obstacles';
import { jumpAirtime, jumpHeight } from '../src/game/Physics';
import { LEVELS } from '../src/levels';
import { PALETTES } from '../src/render/Palette';
import { TECH_LOGO_IDS, collectibleIconUrl, techLogoUrl } from '../src/render/logos';
import { CONCEPT_ICONS, CONCEPT_ICON_IDS } from '../src/render/conceptIcons';

describe('content integrity', () => {
  it('collectible ids are unique and map to defs', () => {
    const ids = COLLECTIBLES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ALL_COLLECTIBLE_IDS).toEqual(ids);
    for (const c of COLLECTIBLES) {
      expect(COLLECTIBLE_BY_ID[c.id]).toBe(c);
      expect(c.name.length).toBeGreaterThan(0);
      expect(c.mnemonic.split(/\s+/).length).toBeGreaterThanOrEqual(2);
      expect(c.mnemonic.split(/\s+/).length).toBeLessThanOrEqual(4);
      expect(c.description.length).toBeGreaterThan(10);
      expect(c.fragments.length).toBeGreaterThanOrEqual(1);
      expect(c.relatedIds.length).toBeGreaterThan(0);
      for (const relatedId of c.relatedIds) expect(COLLECTIBLE_BY_ID[relatedId], relatedId).toBeDefined();
    }
  });

  it('every collectible fragment exists in the knowledge catalog', () => {
    for (const c of COLLECTIBLES) {
      for (const fragmentId of c.fragments) {
        const fragment = FRAGMENTS[fragmentId];
        expect(fragment, `${c.id} -> ${fragmentId}`).toBeDefined();
        expect(fragment.id).toBe(fragmentId);
        expect(fragment.name.length).toBeGreaterThan(0);
        expect(fragment.explanation.length).toBeGreaterThan(20);
        expect(fragment.mnemonic?.split(/\s+/).length).toBeGreaterThanOrEqual(2);
        expect(fragment.mnemonic?.split(/\s+/).length).toBeLessThanOrEqual(4);
        expect(fragment.difficulty).toBeGreaterThanOrEqual(1);
        expect(fragment.difficulty).toBeLessThanOrEqual(3);
      }
      expect(new Set(c.fragments).size).toBe(c.fragments.length);
    }
  });

  it('has a healthy number of knowledge fragments, all well-formed', () => {
    const fragments = Object.values(FRAGMENTS);
    expect(fragments.length).toBeGreaterThanOrEqual(60);
    const names = new Set(fragments.map((f) => f.name));
    expect(names.size).toBe(fragments.length);
    for (const f of fragments) {
      expect(FRAGMENTS[f.id]).toBe(f);
      expect(f.explanation.split(/\s+/).length).toBeGreaterThanOrEqual(8);
      expect(f.mnemonic).toBeTruthy();
      expect(f.difficulty).toBeDefined();
    }
  });

  it('includes the Iteration 2 collectible categories and expanded catalog', () => {
    expect(COLLECTIBLES.length).toBeGreaterThanOrEqual(29);
    expect(new Set(COLLECTIBLES.map((item) => item.category))).toEqual(
      new Set(['language', 'framework', 'database', 'cloud', 'tool', 'concept', 'skill', 'architecture', 'infrastructure', 'ai', 'buzzword']),
    );
    for (const id of ['mongodb', 'git', 'linux', 'microservices', 'oauth2', 'agents', 'event-driven']) {
      expect(COLLECTIBLE_BY_ID[id]).toBeDefined();
    }
  });

  it('keeps challenge, achievement and difficulty content valid', () => {
    expect(new Set(RECRUITMENT_CHALLENGES.map((challenge) => challenge.id)).size).toBe(
      RECRUITMENT_CHALLENGES.length,
    );
    for (const challenge of RECRUITMENT_CHALLENGES) {
      expect(challenge.options).toHaveLength(4);
      expect(challenge.prompt.length).toBeGreaterThan(20);
      for (const option of challenge.options) {
        expect(option.label.length).toBeGreaterThan(0);
        expect(option.response.length).toBeGreaterThan(20);
        expect(option.points).toBeGreaterThanOrEqual(0);
        expect(option.points).toBeLessThanOrEqual(5);
        expect(option.absurdity).toBeGreaterThanOrEqual(0);
      }
    }
    expect(new Set(ACHIEVEMENTS.map((achievement) => achievement.id)).size).toBe(
      ACHIEVEMENTS.length,
    );
    expect(new Set(DIFFICULTIES.map((difficulty) => difficulty.id)).size).toBe(
      DIFFICULTIES.length,
    );
  });

  it('keeps the high collectible lane within double-jump reach', () => {
    const p = CONFIG.player;
    const firstJumpHeight = jumpHeight(p.jumpVelocity, p.gravity);
    const secondJumpHeight = jumpHeight(p.doubleJumpVelocity, p.gravity);
    expect(CONFIG.spawn.highCollectibleMinLift).toBeLessThan(firstJumpHeight + secondJumpHeight);
    expect(CONFIG.spawn.highCollectibleMinLift + CONFIG.spawn.highCollectibleLiftRange).toBeLessThan(
      firstJumpHeight + secondJumpHeight,
    );
    expect(CONFIG.spawn.highCollectibleChance).toBeGreaterThan(0);
    expect(CONFIG.spawn.highCollectibleChance).toBeLessThan(0.5);
  });

  it('every collectible belongs to the single developer and references a real career', () => {
    const referenced = new Set<string>();
    for (const c of COLLECTIBLES) {
      expect(c.careers).toEqual(['software-developer']);
      for (const careerId of c.careers) expect(CAREER_BY_ID[careerId]).toBeDefined();
    }
    for (const career of CAREERS) {
      expect(career.contextCollectibles.length).toBeGreaterThanOrEqual(4);
      expect(new Set(career.contextCollectibles).size).toBe(career.contextCollectibles.length);
      for (const id of career.contextCollectibles) {
        expect(COLLECTIBLE_BY_ID[id], `${career.id} -> ${id}`).toBeDefined();
        referenced.add(id);
      }
    }
    // A curated starter kit; everything else still spawns as a wildcard.
    expect(referenced.size).toBeLessThan(COLLECTIBLES.length);
  });

  it('ships one selectable software developer', () => {
    expect(CAREERS).toHaveLength(1);
    expect(CAREERS[0].id).toBe('software-developer');
    expect(CAREERS[0].name).toBe('Software Developer');
    expect(CAREERS[0].tagline.length).toBeGreaterThan(10);
    expect(CAREERS[0].contextCollectibles).toContain('feedback');
    expect(CAREERS[0].contextCollectibles).toContain('boundaries');
    expect(CAREERS[0].contextCollectibles).toContain('negotiation');
  });

  it('obstacle definitions are valid', () => {
    expect(OBSTACLES.filter((o) => o.kind === 'physical').length).toBeGreaterThanOrEqual(5);
    expect(OBSTACLES.filter((o) => o.kind === 'event').length).toBeGreaterThanOrEqual(2);
    expect(new Set(OBSTACLES.map((o) => o.id)).size).toBe(OBSTACLES.length);
    for (const o of OBSTACLES) {
      expect(OBSTACLE_BY_ID[o.id]).toBe(o);
      expect(o.width).toBeGreaterThan(0);
      expect(o.height).toBeGreaterThan(0);
      if (o.kind === 'event') {
        expect(o.event).toBeDefined();
        expect(o.event!.text.length).toBeGreaterThan(20);
        expect(o.event!.scorePenalty).toBeGreaterThan(0);
      } else {
        expect(o.event).toBeUndefined();
        expect(o.height).toBeLessThanOrEqual(jumpHeight(CONFIG.player.jumpVelocity, CONFIG.player.gravity));
      }
    }
    // At least one named obstacle per spec example category.
    for (const id of ['layoffs', 'ats-wall', 'hiring-freeze', 'ghosting', 'unrealistic-requirements', 'unpaid-assignment', 'ai-replacement', 'calendar-wall', 'portfolio-stack', 'recruiter-screen']) {
      expect(OBSTACLE_BY_ID[id], id).toBeDefined();
    }
    expect(OBSTACLE_BY_ID['calendar-wall'].position).toBe('overhead');
  });

  it('hiring freeze is a narrow physical barrier the player can jump over', () => {
    const hiringFreeze = OBSTACLE_BY_ID['hiring-freeze'];
    // Physical obstacles only cost points on collision, so a clean jump clears it.
    expect(hiringFreeze.kind).toBe('physical');
    expect(hiringFreeze.event).toBeUndefined();
    expect(hiringFreeze.width).toBeLessThanOrEqual(44);
    expect(hiringFreeze.height).toBeLessThan(jumpHeight(CONFIG.player.jumpVelocity, CONFIG.player.gravity));
    // It appears in every era's obstacle pool (clearability at each level's
    // speed is covered by the "cleared with one jump" test below).
    for (const level of LEVELS) expect(level.obstaclePool).toContain('hiring-freeze');
  });

  it('gives each collectible a brand mark or a concept glyph', () => {
    for (const id of TECH_LOGO_IDS) {
      expect(COLLECTIBLE_BY_ID[id], `logo ${id}`).toBeDefined();
      expect(techLogoUrl(id)).toBe(`/logos/${id}.svg`);
      expect(collectibleIconUrl(id)).toBe(`/logos/${id}.svg`);
    }
    for (const id of CONCEPT_ICON_IDS) {
      expect(COLLECTIBLE_BY_ID[id], `glyph ${id}`).toBeDefined();
      expect(CONCEPT_ICONS[id]).toContain('<svg');
      expect(techLogoUrl(id)).toBeNull();
      expect(collectibleIconUrl(id)).toContain('data:image/svg+xml');
    }
  });
});

describe('level definitions', () => {
  it('ships the four eras in order', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(['1998', '2010', '2026', '2030']);
  });

  it('matches the spec milestone counts and orders them by x', () => {
    const counts = LEVELS.map((l) => l.milestones.length);
    expect(counts[0]).toBe(3);
    expect(counts[1]).toBe(4);
    expect(counts[2]).toBeGreaterThanOrEqual(20);
    expect(counts[3]).toBeGreaterThanOrEqual(17);
    for (const level of LEVELS) {
      let prev = -1;
      for (const m of level.milestones) {
        expect(m.x).toBeGreaterThan(prev);
        expect(m.x).toBeLessThan(level.length);
        expect(m.label.length).toBeGreaterThan(0);
        prev = m.x;
      }
      // The finish line comes after the last milestone.
      expect(level.length - level.milestones[level.milestones.length - 1].x).toBeGreaterThan(CONFIG.spawn.endMargin);
    }
  });

  it('difficulty ramps up: faster and longer each era', () => {
    expect(LEVELS[0].speed).toBeLessThan(LEVELS[1].speed);
    expect(LEVELS[1].speed).toBeLessThan(LEVELS[2].speed);
    expect(LEVELS[2].speed).toBeLessThan(LEVELS[3].speed);
    expect(LEVELS[0].length).toBeLessThan(LEVELS[1].length);
    expect(LEVELS[1].length).toBeLessThan(LEVELS[2].length);
    expect(LEVELS[2].length).toBeLessThan(LEVELS[3].length);
  });

  it('keeps outcome milestones to the last two beats of every era', () => {
    const resultLike = /offer|final decision|not hired/i;
    for (const level of LEVELS) {
      const outcomes = level.milestones
        .map((milestone, index) => ({ milestone, index }))
        .filter(({ milestone }) => milestone.outcome);
      expect(outcomes.length, `${level.id} needs a result beat`).toBeGreaterThan(0);
      for (const { milestone, index } of outcomes) {
        expect(index, `${level.id}: ${milestone.label}`).toBeGreaterThanOrEqual(
          level.milestones.length - 2,
        );
        expect(index).toBeLessThan(level.milestones.length);
      }
      for (const [index, milestone] of level.milestones.entries()) {
        if (resultLike.test(milestone.label)) {
          expect(milestone.outcome, `${level.id}: ${milestone.label}`).toBe(true);
          expect(index).toBeGreaterThanOrEqual(level.milestones.length - 2);
        }
      }
    }
  });

  it('features valid collectibles in every era with a measured bias', () => {
    for (const level of LEVELS) {
      expect(level.featuredCollectibles.length, level.id).toBeGreaterThan(0);
      for (const id of level.featuredCollectibles) {
        expect(COLLECTIBLE_BY_ID[id], `${level.id} -> ${id}`).toBeDefined();
      }
      if (level.featuredBias !== undefined) {
        expect(level.featuredBias).toBeGreaterThan(0);
        expect(level.featuredBias).toBeLessThan(1);
      }
    }
  });

  it('references valid palettes and obstacle pools', () => {
    for (const level of LEVELS) {
      expect(PALETTES[level.palette], level.id).toBeDefined();
      expect(level.obstaclePool.length).toBeGreaterThan(0);
      const physical = level.obstaclePool.filter((id) => OBSTACLE_BY_ID[id]?.kind === 'physical');
      const events = level.obstaclePool.filter((id) => OBSTACLE_BY_ID[id]?.kind === 'event');
      expect(physical.length, `${level.id} physical`).toBeGreaterThan(0);
      expect(events.length, `${level.id} events`).toBeGreaterThan(0);
      expect(level.maxEvents).toBeGreaterThanOrEqual(0);
      expect(level.maxEvents).toBeLessThanOrEqual(events.length);
      expect(level.eventChance).toBeGreaterThanOrEqual(0);
      expect(level.eventChance).toBeLessThan(1);
    }
  });

  it('physical obstacles can be cleared with one jump at the level speed', () => {
    const p = CONFIG.player;
    const peak = jumpHeight(p.jumpVelocity, p.gravity);
    const airtime = jumpAirtime(p.jumpVelocity, p.gravity);
    for (const level of LEVELS) {
      const groundObstacles = level.obstaclePool
        .map((id) => OBSTACLE_BY_ID[id])
        .filter((obstacle) => obstacle.kind === 'physical' && obstacle.position !== 'overhead');
      const widest = Math.max(...groundObstacles.map((obstacle) => obstacle.width));
      // Horizontal distance covered during a full jump must exceed the obstacle
      // width plus the player's width (with margin), and peak height must clear it.
      expect(airtime * level.speed).toBeGreaterThan(widest + p.width);
      const tallest = Math.max(
        ...groundObstacles.map((obstacle) => obstacle.height),
      );
      expect(peak).toBeGreaterThan(tallest);
    }
  });

  it('has enough spawn space for collectibles and obstacles', () => {
    for (const level of LEVELS) {
      expect(level.length - CONFIG.spawn.endMargin - CONFIG.spawn.firstX).toBeGreaterThan(2000);
    }
  });
});
