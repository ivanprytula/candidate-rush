import type { DifficultyId } from '../content/difficulties';

/** A role provides flavor and gently biases the collectible pool. */
export interface CareerProfile {
  careerId: string;
  /** Selected pacing/risk settings; defaults to Realistic for older profiles. */
  difficultyId?: DifficultyId;
}

export interface CareerDef {
  id: string;
  name: string;
  /** Satirical one-liner shown in the career picker. */
  tagline: string;
  /** Second, market-facing quip shown only in the applicant file. */
  marketRead: string;
  /** The role nudges these collectibles to appear more often; none are required. */
  contextCollectibles: string[];
}
