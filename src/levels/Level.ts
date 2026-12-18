import type { MilestoneDef } from '../content/milestones';

/** Copied onto the attract-mode billboard while this era is on screen. */
export interface AttractAd {
  kicker: string;
  line: string;
  fine: string;
}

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
  /** Advertisement shown on the attract-mode billboard. */
  attractAd: AttractAd;
  /** Probability an obstacle slot spawns an event obstacle instead of a physical one. */
  eventChance: number;
  /** Maximum number of event obstacles in this level. */
  maxEvents: number;
  /** Obstacle ids eligible to spawn here. */
  obstaclePool: string[];
  milestones: MilestoneDef[];
  /**
   * Collectible ids this era features. A bias, not a gate: everything in the
   * global catalog can still spawn, just less often.
   */
  featuredCollectibles: string[];
  /** Chance of drawing from featuredCollectibles before the global pools (0–1). */
  featuredBias?: number;
  /** Multiplier on obstacle gap seconds for this era (default 1). */
  obstacleGapMultiplier?: number;
  /** Cyclic spawn-slot pattern; default ['collectible', 'obstacle']. */
  slotPattern?: readonly ('collectible' | 'obstacle')[];
}
