import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { COLLECTIBLE_BY_ID } from '../src/content/collectibles';
import { Collectible } from '../src/entities/Collectible';
import { Player } from '../src/entities/Player';
import { aabbOverlap, type Rect } from '../src/game/Collision';
import { CollectibleSystem } from '../src/systems/CollectibleSystem';
import { KnowledgeSystem } from '../src/systems/KnowledgeSystem';
import { ScoringSystem } from '../src/systems/ScoringSystem';

function boxAround(r: Rect, grow = 2): Rect {
  return { x: r.x - grow, y: r.y - grow, w: r.w + grow * 2, h: r.h + grow * 2 };
}

describe('CollectibleSystem', () => {
  it('collects tech when the player box overlaps it', () => {
    const def = COLLECTIBLE_BY_ID.python;
    const collectible = new Collectible(def, 1, 300, 300, CONFIG.spawn.collectibleSize);
    const system = new CollectibleSystem();
    const player = new Player(0);
    player.x = 100;
    player.y = 300;
    expect(system.update([collectible], player.hitbox)).toHaveLength(0);
    expect(collectible.collected).toBe(false);

    player.x = 290;
    player.y = 280;
    const picked = system.update([collectible], player.hitbox);
    expect(picked).toHaveLength(1);
    expect(collectible.collected).toBe(true);

    // Not collected twice.
    expect(system.update([collectible], player.hitbox)).toHaveLength(0);
  });
});

describe('KnowledgeSystem', () => {
  it('spawns one fragment per fragment id, ahead of the tech', () => {
    const ks = new KnowledgeSystem();
    const def = COLLECTIBLE_BY_ID.python;
    ks.spawnFromCollectible(def, 500);
    expect(ks.fragments).toHaveLength(def.fragments.length);
    expect(ks.fragments.map((f) => f.def.id)).toEqual(def.fragments);
    for (const f of ks.fragments) {
      expect(f.x).toBeGreaterThan(500);
      expect(f.collectibleId).toBe('python');
    }
    // Ascending x so the player meets them in order.
    expect(ks.fragments[1].x).toBeGreaterThan(ks.fragments[0].x);
    expect(ks.fragments[2].x).toBeGreaterThan(ks.fragments[1].x);
  });

  it('spawns fragments at jump-reachable heights', () => {
    const ks = new KnowledgeSystem();
    ks.spawnFromCollectible(COLLECTIBLE_BY_ID.python, 500);
    const p = CONFIG.player;
    const peak = (p.jumpVelocity * p.jumpVelocity) / (2 * p.gravity);
    // At jump-rise h the player's box spans heights [h, h + player height] above ground.
    // Overlap is possible when max(0, fragBottom - height) <= min(peak, fragTop).
    for (const f of ks.fragments) {
      const fragTopAboveGround = CONFIG.groundY - f.y;
      const fragBottomAboveGround = CONFIG.groundY - (f.y + f.size);
      const neededRise = Math.max(0, fragBottomAboveGround - p.height);
      const canOverlap = neededRise <= Math.min(peak, fragTopAboveGround);
      expect(canOverlap, `fragment ${f.def.id} unreachable`).toBe(true);
    }
  });

  it('awards +2 per fragment and +10 when a whole group is collected', () => {
    const ks = new KnowledgeSystem();
    const scoring = new ScoringSystem();
    const def = COLLECTIBLE_BY_ID.python;
    ks.spawnFromCollectible(def, 500);
    const [f0, f1, f2] = ks.fragments;

    let pickups = ks.update(boxAround(f0.aabb), scoring, 0);
    expect(pickups).toHaveLength(1);
    expect(pickups[0].fragment.id).toBe('gil');
    expect(pickups[0].completedCollectible).toBeNull();
    expect(scoring.total).toBe(2);
    expect(scoring.count('fragment')).toBe(1);

    pickups = ks.update(boxAround(f1.aabb), scoring, 0);
    expect(pickups[0].completedCollectible).toBeNull();
    expect(scoring.total).toBe(4);

    pickups = ks.update(boxAround(f2.aabb), scoring, 0);
    expect(pickups).toHaveLength(1);
    expect(pickups[0].fragment.id).toBe(def.fragments[2]);
    expect(pickups[0].completedCollectible).toBe('Python');
    expect(scoring.total).toBe(4 + 2 + 10);
    expect(scoring.count('specialBonus')).toBe(1);
    expect(scoring.count('fragment')).toBe(3);

    // Nothing left to collect.
    pickups = ks.update(boxAround(f0.aabb), scoring, 0);
    expect(pickups).toHaveLength(0);
    expect(scoring.total).toBe(16);
  });

  it('does not grant the bonus twice for the same group', () => {
    const ks = new KnowledgeSystem();
    const scoring = new ScoringSystem();
    ks.spawnFromCollectible(COLLECTIBLE_BY_ID.react, 500);
    // Copy: collecting prunes fragments from ks.fragments.
    const spawned = [...ks.fragments];
    for (const f of spawned) ks.update(boxAround(f.aabb), scoring, 0);
    expect(scoring.count('specialBonus')).toBe(1);
    expect(ks.fragments).toHaveLength(0);
    // Re-visiting the same spots is a no-op.
    for (const f of spawned) ks.update(boxAround(f.aabb), scoring, 0);
    expect(scoring.count('specialBonus')).toBe(1);
    expect(scoring.count('fragment')).toBe(3);
    expect(scoring.total).toBe(3 * 2 + 10);
  });

  it('tracks separate groups independently', () => {
    const ks = new KnowledgeSystem();
    const scoring = new ScoringSystem();
    ks.spawnFromCollectible(COLLECTIBLE_BY_ID.python, 500);
    ks.spawnFromCollectible(COLLECTIBLE_BY_ID.react, 1200);
    const reactFragments = ks.fragments.filter((f) => f.collectibleId === 'react');
    expect(reactFragments).toHaveLength(3);
    for (const f of reactFragments) {
      const pickups = ks.update(boxAround(f.aabb), scoring, 0);
      expect(pickups).toHaveLength(1);
    }
    expect(scoring.count('specialBonus')).toBe(1);
    expect(scoring.total).toBe(3 * 2 + 10);
    expect(ks.fragments.filter((f) => f.collectibleId === 'python')).toHaveLength(3);
  });

  it('prunes fragments that fell behind the camera', () => {
    const ks = new KnowledgeSystem();
    ks.spawnFromCollectible(COLLECTIBLE_BY_ID.css, 500);
    expect(ks.fragments).toHaveLength(3);
    ks.update({ x: 0, y: 0, w: 1, h: 1 }, new ScoringSystem(), 900);
    expect(ks.fragments).toHaveLength(0);
  });

  it('reset clears fragments and groups', () => {
    const ks = new KnowledgeSystem();
    ks.spawnFromCollectible(COLLECTIBLE_BY_ID.css, 500);
    ks.reset();
    expect(ks.fragments).toHaveLength(0);
  });

  it('overlap helper sanity check', () => {
    expect(aabbOverlap(boxAround({ x: 10, y: 10, w: 5, h: 5 }), { x: 12, y: 12, w: 5, h: 5 })).toBe(true);
  });
});
