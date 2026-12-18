import { describe, expect, it } from 'vitest';
import { RECRUITMENT_CHALLENGES } from '../src/content/challenges';
import { ChallengeSystem } from '../src/systems/ChallengeSystem';

describe('ChallengeSystem', () => {
  it('resolves a chosen response without marking it right or wrong', () => {
    const challenge = RECRUITMENT_CHALLENGES[0];
    const system = new ChallengeSystem();
    const choice = challenge.options[2];
    expect(system.answer(challenge, 2)).toEqual({
      response: choice.response,
      points: choice.points,
      absurdity: choice.absurdity,
    });
  });

  it('returns a satirical fallback for an invalid choice', () => {
    const challenge = RECRUITMENT_CHALLENGES[0];
    const result = new ChallengeSystem().answer(challenge, 4);
    expect(result.points).toBe(0);
    expect(result.absurdity).toBeGreaterThan(0);
    expect(result.response).toContain('culture fit');
  });
});
