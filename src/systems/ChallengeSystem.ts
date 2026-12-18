import type { RecruitmentChallengeDef } from '../content/challenges';

export interface ChallengeChoiceOutcome {
  response: string;
  points: number;
  absurdity: number;
}

/** Resolves a recruitment conversation without judging professional competence. */
export class ChallengeSystem {
  answer(challenge: RecruitmentChallengeDef, selectedIndex: number): ChallengeChoiceOutcome {
    const option = challenge.options[selectedIndex];
    if (!option) {
      return {
        response: 'The interviewer marks the silence as “not a culture fit.”',
        points: 0,
        absurdity: 2,
      };
    }

    return {
      response: option.response,
      points: option.points,
      absurdity: option.absurdity,
    };
  }
}
