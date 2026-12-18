import type { LevelConfig } from './Level';
import { MILESTONES_2030 } from '../content/milestones';

/** 2030 — verified humans only, interviewed by the system they trained. */
export const level2030: LevelConfig = {
  id: '2030',
  title: 'Verified humans only',
  eraLabel: '2030 — verified humans only',
  speed: 288,
  length: 14200,
  palette: '2030',
  attractAd: {
    kicker: 'NOW HIRING',
    line: 'AI TRAINER · HUMAN BACKUP',
    fine: 'Must pass a test administered by the position you are replacing.',
  },
  eventChance: 0.3,
  maxEvents: 3,
  obstaclePool: [
    'paperwork',
    'ats-wall',
    'ai-replacement',
    'unpaid-assignment',
    'unrealistic-requirements',
    'portfolio-stack',
    'calendar-wall',
    'hiring-freeze',
    'layoffs',
    'ghosting',
    'recruiter-screen',
  ],
  milestones: MILESTONES_2030,
};
