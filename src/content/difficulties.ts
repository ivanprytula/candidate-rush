export type DifficultyId = 'casual' | 'realistic' | 'capitalism' | 'ai-apocalypse';

export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  description: string;
  speedMultiplier: number;
  obstacleGapMultiplier: number;
  eventChanceMultiplier: number;
  powerUpCountMultiplier: number;
  challengeCount: number;
  offerChanceAdjustment: number;
  aiObstacleBias: number;
  requirementsObstacleBias: number;
}

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: 'casual',
    name: 'Casual',
    description: 'Slower pace, more breathing room and extra power-ups.',
    speedMultiplier: 0.88,
    obstacleGapMultiplier: 1.2,
    eventChanceMultiplier: 0.75,
    powerUpCountMultiplier: 1.25,
    challengeCount: 1,
    offerChanceAdjustment: 0.04,
    aiObstacleBias: 0,
    requirementsObstacleBias: 0,
  },
  {
    id: 'realistic',
    name: 'Realistic',
    description: 'The current market, allegedly.',
    speedMultiplier: 1,
    obstacleGapMultiplier: 1,
    eventChanceMultiplier: 1,
    powerUpCountMultiplier: 1,
    challengeCount: 1,
    offerChanceAdjustment: 0,
    aiObstacleBias: 0,
    requirementsObstacleBias: 0,
  },
  {
    id: 'capitalism',
    name: 'Capitalism',
    description: 'Faster pace, tighter obstacle spacing and more absurd industry events.',
    speedMultiplier: 1.12,
    obstacleGapMultiplier: 0.84,
    eventChanceMultiplier: 1.35,
    powerUpCountMultiplier: 0.8,
    challengeCount: 1,
    offerChanceAdjustment: -0.05,
    aiObstacleBias: 0.05,
    requirementsObstacleBias: 0.35,
  },
  {
    id: 'ai-apocalypse',
    name: 'AI Apocalypse',
    description: 'More automation hazards and more irrational interview challenges.',
    speedMultiplier: 1.08,
    obstacleGapMultiplier: 0.92,
    eventChanceMultiplier: 1.5,
    powerUpCountMultiplier: 1,
    challengeCount: 2,
    offerChanceAdjustment: -0.02,
    aiObstacleBias: 0.35,
    requirementsObstacleBias: 0.05,
  },
];

export const DIFFICULTY_BY_ID: Record<DifficultyId, DifficultyDef> = Object.fromEntries(
  DIFFICULTIES.map((difficulty) => [difficulty.id, difficulty]),
) as Record<DifficultyId, DifficultyDef>;

export function getDifficulty(id: string | undefined): DifficultyDef {
  return DIFFICULTY_BY_ID[(id as DifficultyId) ?? 'realistic'] ?? DIFFICULTY_BY_ID.realistic;
}
