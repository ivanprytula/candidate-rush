import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { COLLECTIBLE_BY_ID } from '../src/content/collectibles';
import { collectibleMaxPoints, ScoringSystem } from '../src/systems/ScoringSystem';

describe('ScoringSystem', () => {
  it('awards simple points for categories and rarity-based technology', () => {
    const scoring = new ScoringSystem();
    expect(scoring.addTechnology(COLLECTIBLE_BY_ID.python)).toBe(5);
    expect(scoring.addTechnology(COLLECTIBLE_BY_ID.django)).toBe(8);
    expect(scoring.addTechnology(COLLECTIBLE_BY_ID.mcp)).toBe(12);
    expect(scoring.add('fragment')).toBe(CONFIG.scoring.fragment);
    expect(scoring.add('milestone')).toBe(CONFIG.scoring.milestone);
    expect(scoring.add('specialBonus')).toBe(CONFIG.scoring.specialBonus);
    expect(scoring.total).toBe(5 + 8 + 12 + CONFIG.scoring.fragment + CONFIG.scoring.milestone + CONFIG.scoring.specialBonus);
  });

  it('builds a consistent category breakdown', () => {
    const scoring = new ScoringSystem();
    scoring.addTechnology(COLLECTIBLE_BY_ID.python);
    scoring.addTechnology(COLLECTIBLE_BY_ID.django);
    scoring.add('fragment');
    scoring.add('fragment');
    scoring.add('fragment');
    scoring.addPenalty(4);
    const snapshot = scoring.snapshot();
    expect(snapshot.counts).toMatchObject({ technology: 2, fragment: 3, milestone: 0, specialBonus: 0 });
    expect(snapshot.points).toMatchObject({ technology: 13, fragment: 6, milestone: 0, specialBonus: 0 });
    expect(snapshot.penalties).toBe(4);
    expect(scoring.total).toBe(15);
    const positive = Object.values(snapshot.points).reduce((a, b) => a + b, 0);
    expect(scoring.total).toBe(positive - snapshot.penalties);
  });

  it('penalties never take the score below zero', () => {
    const scoring = new ScoringSystem();
    scoring.addTechnology(COLLECTIBLE_BY_ID.python);
    const applied = scoring.addPenalty(8);
    expect(applied).toBe(5);
    expect(scoring.total).toBe(0);
    expect(scoring.addPenalty(10)).toBe(0);
    expect(scoring.snapshot().penalties).toBe(5);
  });

  it('reset clears everything', () => {
    const scoring = new ScoringSystem();
    scoring.add('technology');
    scoring.addPenalty(3);
    scoring.reset();
    expect(scoring.total).toBe(0);
    expect(scoring.count('technology')).toBe(0);
    expect(scoring.snapshot().penalties).toBe(0);
  });

  it('records data-driven combination bonus values in the score breakdown', () => {
    const scoring = new ScoringSystem();
    scoring.add('combinationBonus', 23);
    expect(scoring.total).toBe(23);
    expect(scoring.snapshot().points.combinationBonus).toBe(23);
    scoring.reset();
    expect(scoring.snapshot().points.combinationBonus).toBe(0);
  });
});

describe('collectibleMaxPoints', () => {
  it('uses rarity, category and fragment completion without role requirements', () => {
    expect(collectibleMaxPoints(COLLECTIBLE_BY_ID.python)).toBe(21);
    expect(collectibleMaxPoints(COLLECTIBLE_BY_ID.synergy)).toBe(29);
  });

  it('matches what a player earns by fully mastering a technology', () => {
    const def = COLLECTIBLE_BY_ID.react;
    const scoring = new ScoringSystem();
    scoring.addTechnology(def);
    for (let i = 0; i < def.fragments.length; i++) scoring.add('fragment');
    scoring.add('specialBonus');
    expect(scoring.total).toBe(collectibleMaxPoints(def));
  });
});
