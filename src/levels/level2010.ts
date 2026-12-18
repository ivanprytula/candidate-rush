import type { LevelConfig } from './Level';
import { MILESTONES_2010 } from '../content/milestones';

/** 2010 — digital recruitment. Computers, email, corporate offices. */
export const level2010: LevelConfig = {
  id: '2010',
  title: 'Digital recruitment',
  eraLabel: '2010 — digital recruitment',
  speed: 212,
  length: 6200,
  palette: '2010',
  attractAd: {
    kicker: 'SYNERGY',
    line: 'SOCIAL MOBILE CLOUD',
    fine: 'Leverage paradigms. Ping-pong table included.',
  },
  eventChance: 0.2,
  maxEvents: 2,
  obstaclePool: [
    'ats-wall',
    'unpaid-assignment',
    'unrealistic-requirements',
    'layoffs',
    'hiring-freeze',
    'ghosting',
    'calendar-wall',
    'recruiter-screen',
  ],
  featuredCollectibles: [
    'hexagonal',
    'cqrs',
    'gitops',
    'secret-management',
    'tenant-isolation',
  ],
  featuredBias: 0.6,
  milestones: MILESTONES_2010,
};
