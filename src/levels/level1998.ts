import type { LevelConfig } from './Level';
import { MILESTONES_1998 } from '../content/milestones';

/** 1998 — simpler times. Traditional offices, telephone booths, paper CVs. */
export const level1998: LevelConfig = {
  id: '1998',
  title: 'Simpler times',
  eraLabel: '1998 — simpler times',
  speed: 176,
  length: 4800,
  palette: '1998',
  attractAd: {
    kicker: 'NOW HIRING',
    line: 'WEBMASTER',
    fine: 'HTML 4.0, Perl, and the office printer.',
  },
  eventChance: 0.15,
  maxEvents: 1,
  obstaclePool: ['paperwork', 'portfolio-stack', 'calendar-wall', 'unrealistic-requirements', 'layoffs', 'hiring-freeze'],
  featuredCollectibles: ['reliability', 'scaling'],
  featuredBias: 0.6,
  milestones: MILESTONES_1998,
};
