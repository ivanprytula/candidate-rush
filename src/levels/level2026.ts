import type { LevelConfig } from './Level';
import { MILESTONES_2026 } from '../content/milestones';

/** 2026 — AI, ATS, endless interviews, layoffs and unrealistic expectations. */
export const level2026: LevelConfig = {
  id: '2026',
  title: 'Endless interviews',
  eraLabel: '2026 — endless interviews',
  speed: 252,
  length: 11400,
  palette: '2026',
  attractAd: {
    kicker: 'NOW HIRING',
    line: 'ENTRY LEVEL · 10 YRS EXP',
    fine: 'Competitive salary. Competition not included.',
  },
  eventChance: 0.25,
  maxEvents: 2,
  obstaclePool: [
    'ats-wall',
    'ai-replacement',
    'unpaid-assignment',
    'unrealistic-requirements',
    'layoffs',
    'hiring-freeze',
    'ghosting',
    'calendar-wall',
    'portfolio-stack',
    'recruiter-screen',
  ],
  featuredCollectibles: [
    'ai-gateway',
    'model-gateway',
    'synthetic-data',
    'policy-as-code',
    'canary',
    'ai-sdlc',
    'forward-deployed',
    'evals',
  ],
  featuredBias: 0.65,
  milestones: MILESTONES_2026,
};
