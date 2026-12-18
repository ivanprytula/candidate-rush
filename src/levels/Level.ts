import type { MilestoneDef } from '../content/milestones';

/** Data-only description of one historical level. */
export interface LevelConfig {
  id: string;
  /** Short era name, e.g. "Simpler times". */
  title: string;
  /** HUD / transition label, e.g. "1998 — simpler times". */
  eraLabel: string;
  /** Scroll speed in px/s. */
  speed: number;
  /** World length in px; reaching it completes the level. */
  length: number;
  /** Key into the palette registry in render/Palette.ts. */
  palette: string;
  /** Probability an obstacle slot spawns an event obstacle instead of a physical one. */
  eventChance: number;
  /** Maximum number of event obstacles in this level. */
  maxEvents: number;
  /** Obstacle ids eligible to spawn here. */
  obstaclePool: string[];
  milestones: MilestoneDef[];
}
