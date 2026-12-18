import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { COLLECTIBLE_BY_ID } from '../src/content/collectibles';
import { collectibleMaxPoints, ScoringSystem } from '../src/systems/ScoringSystem';

describe('ScoringSystem', () => {
  it('awards configured points per category', () => {
    const scoring = new ScoringSystem();
    expect(scoring.add('requiredTech')).toBe(10);
    expect(scoring.add('optionalTech')).toBe(5);
    expect(scoring.add('fragment')).toBe(2);
    expect(scoring.add('milestone')).toBe(5);
    expect(scoring.add('specialBonus')).toBe(10);
    expect(scoring.total).toBe(CONFIG.scoring.requiredTech + CONFIG.scoring.optionalTech + CONFIG.scoring.fragment + CONFIG.scoring.milestone + CONFIG.scoring.specialBonus);
  });

  it('builds a consistent breakdown', () => {
    const scoring = new ScoringSystem();
    scoring.add('requiredTech');
    scoring.add('requiredTech');
    scoring.add('fragment');
    scoring.add('fragment');
    scoring.add('fragment');
    scoring.addPenalty(4);
    const snapshot = scoring.snapshot();
    expect(snapshot.counts).toMatchObject({ requiredTech: 2, optionalTech: 0, fragment: 3, milestone: 0, specialBonus: 0 });
    expect(snapshot.points).toMatchObject({ requiredTech: 20, optionalTech: 0, fragment: 6, milestone: 0, specialBonus: 0 });
    expect(snapshot.penalties).toBe(4);
    expect(scoring.total).toBe(22);
    const positive = Object.values(snapshot.points).reduce((a, b) => a + b, 0);
    expect(scoring.total).toBe(positive - snapshot.penalties);
  });

  it('penalties never take the score below zero', () => {
    const scoring = new ScoringSystem();
    scoring.add('optionalTech'); // 5
    const applied = scoring.addPenalty(8);
    expect(applied).toBe(5);
    expect(scoring.total).toBe(0);
    expect(scoring.addPenalty(10)).toBe(0);
    expect(scoring.total).toBe(0);
    expect(scoring.snapshot().penalties).toBe(5);
  });

  it('reset clears everything', () => {
    const scoring = new ScoringSystem();
    scoring.add('requiredTech');
    scoring.addPenalty(3);
    scoring.reset();
    expect(scoring.total).toBe(0);
    expect(scoring.count('requiredTech')).toBe(0);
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
  it('equals base + fragments + special bonus', () => {
    const python = COLLECTIBLE_BY_ID.python;
    expect(python.fragments.length).toBe(3);
    // Required: 10 + 3*2 + 10 bonus = 26; optional: 5 + 6 + 10 = 21.
    expect(collectibleMaxPoints(python, true)).toBe(26);
    expect(collectibleMaxPoints(python, false)).toBe(21);
  });

  it('matches what a player earns by fully mastering a technology', () => {
    const def = COLLECTIBLE_BY_ID.react;
    const scoring = new ScoringSystem();
    scoring.add('requiredTech');
    for (let i = 0; i < def.fragments.length; i++) scoring.add('fragment');
    scoring.add('specialBonus');
    expect(scoring.total).toBe(collectibleMaxPoints(def, true));
  });
});
