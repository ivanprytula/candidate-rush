import type { LevelConfig } from './Level';
import { level1998 } from './level1998';
import { level2010 } from './level2010';
import { level2026 } from './level2026';
import { level2030 } from './level2030';

/** Playable levels in chronological order. */
export const LEVELS: LevelConfig[] = [level1998, level2010, level2026, level2030];

/**
 * The standard run ends at 2026. 2030 is an opt-in gauntlet the player can
 * continue into after seeing their provisional verdict.
 */
export const BASE_LEVELS: LevelConfig[] = [level1998, level2010, level2026];

export type { LevelConfig };
