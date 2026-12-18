import type { LevelConfig } from './Level';
import { MILESTONES_2030 } from '../content/milestones';

/** 2030 — verified humans only, interviewed by the system they trained. */
export const level2030: LevelConfig = {
  id: '2030',
  title: 'Verified humans only',
  eraLabel: '2030 — verified humans only',
  speed: 350,
  length: 29000,
  palette: '2030',
  attractAd: {
    kicker: 'NOW HIRING',
    line: 'AI TRAINER · HUMAN BACKUP',
    fine: 'Must pass a test administered by the position you are replacing.',
  },
  eventChance: 0.35,
  maxEvents: 4,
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
    'agent-gate',
    'verification-turnstile',
    'prompt-injection-wall',
    'ai-interviewer',
    'eval-wall',
    'model-fallback',
    'automated-rejection',
    'ai-use-waiver',
    'human-escalation-queue',
  ],
  /** Two obstacles for every collectible, over a much longer lane: ~3x the count. */
  slotPattern: ['collectible', 'obstacle', 'obstacle'],
  /** 0.92s at speed 350 — still above the 0.65s jump airtime. */
  obstacleGapMultiplier: 0.8,
  featuredCollectibles: [
    'a2a',
    'graphrag',
    'agent-orchestration',
    'inference',
    'observability',
    'prompt-security',
    'kill-switch',
    'agentic-rag',
    'trust-layer',
    'async-backbone',
  ],
  featuredBias: 0.7,
  milestones: MILESTONES_2030,
};
