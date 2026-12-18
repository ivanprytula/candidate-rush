import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, getDifficulty } from '../src/content/difficulties';

describe('difficulty modes', () => {
  it('provides four distinct, fully configured modes', () => {
    expect(DIFFICULTIES.map((difficulty) => difficulty.id)).toEqual([
      'casual',
      'realistic',
      'capitalism',
      'ai-apocalypse',
    ]);
    for (const difficulty of DIFFICULTIES) {
      expect(difficulty.speedMultiplier).toBeGreaterThan(0);
      expect(difficulty.obstacleGapMultiplier).toBeGreaterThan(0);
      expect(difficulty.challengeCount).toBeGreaterThan(0);
    }
    expect(getDifficulty('casual').speedMultiplier).toBeLessThan(1);
    expect(getDifficulty('capitalism').obstacleGapMultiplier).toBeLessThan(1);
    expect(getDifficulty('capitalism').requirementsObstacleBias).toBeGreaterThan(0);
    expect(getDifficulty('ai-apocalypse').challengeCount).toBeGreaterThan(
      getDifficulty('realistic').challengeCount,
    );
    expect(getDifficulty('unrecognized')).toEqual(getDifficulty('realistic'));
  });
});
