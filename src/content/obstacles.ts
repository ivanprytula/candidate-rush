/**
 * Obstacles represent career difficulties and industry absurdities.
 * Physical obstacles are jumped over. Event obstacles trigger a short
 * satirical dialog with a simple score consequence.
 */
export type ObstacleKind = 'physical' | 'event';

export interface ObstacleEventDef {
  /** Dialog body shown when the event triggers. */
  text: string;
  /** Points removed via EventSystem when the event triggers. */
  scorePenalty: number;
}

export interface ObstacleDef {
  id: string;
  /** Short label drawn on the obstacle / used as the event dialog title. */
  label: string;
  kind: ObstacleKind;
  width: number;
  height: number;
  /** Overhead hazards are avoided by sliding; all others sit on the ground. */
  position?: 'ground' | 'overhead';
  description: string;
  /** Present only for event obstacles. */
  event?: ObstacleEventDef;
}

export const OBSTACLES: ObstacleDef[] = [
  // ── Physical obstacles (jump over them) ──────────────────────────────
  {
    id: 'paperwork',
    label: 'CVs',
    kind: 'physical',
    width: 52,
    height: 44,
    description: 'A towering stack of paper CVs.',
  },
  {
    id: 'ats-wall',
    label: 'ATS',
    kind: 'physical',
    width: 44,
    height: 64,
    description: 'Automated CV rejection.',
  },
  {
    id: 'unpaid-assignment',
    label: 'UNPAID',
    kind: 'physical',
    width: 58,
    height: 46,
    description: 'Free work disguised as evaluation.',
  },
  {
    id: 'unrealistic-requirements',
    label: 'x100 REQUIREMENTS',
    kind: 'physical',
    width: 36,
    height: 78,
    description: '100 technologies required for an entry-level role.',
  },
  {
    id: 'ai-replacement',
    label: 'AI',
    kind: 'physical',
    width: 48,
    height: 54,
    description: 'Your position has been automated.',
  },
  {
    id: 'portfolio-stack',
    label: 'PORTFOLIO',
    kind: 'physical',
    width: 48,
    height: 58,
    description: 'A portfolio project that somehow needs enterprise-scale architecture.',
  },
  {
    id: 'calendar-wall',
    label: 'MEETING',
    kind: 'physical',
    width: 70,
    height: 24,
    position: 'overhead',
    description: 'A wall of back-to-back meetings. Slide underneath and protect your focus time.',
  },
  {
    // Narrow barrier — jumped over like any other physical obstacle. Clearing
    // it avoids the freeze entirely.
    id: 'hiring-freeze',
    label: 'HIRING FREEZE',
    kind: 'physical',
    width: 40,
    height: 64,
    description: 'The position was cancelled.',
  },

  // ── Event obstacles (trigger a short event) ──────────────────────────
  {
    id: 'layoffs',
    label: 'LAYOFFS',
    kind: 'event',
    width: 86,
    height: 46,
    description: 'Company restructuring.',
    event: {
      text: 'Company restructuring. Your department has been eliminated. You lose some progress and keep running.',
      scorePenalty: 8,
    },
  },
  {
    id: 'ghosting',
    label: 'GHOSTING',
    kind: 'event',
    width: 86,
    height: 46,
    description: 'The recruiter disappears.',
    event: {
      text: 'The recruiter disappeared mid-sentence. Their inbox is now a void.',
      scorePenalty: 5,
    },
  },
  {
    id: 'recruiter-screen',
    label: 'RECRUITER',
    kind: 'event',
    width: 88,
    height: 46,
    description: 'A recruiter screen with a surprise salary range.',
    event: {
      text: 'The recruiter asks for your salary expectations, then reveals the budget is half that.',
      scorePenalty: 4,
    },
  },
];

export const OBSTACLE_BY_ID: Record<string, ObstacleDef> = Object.fromEntries(
  OBSTACLES.map((o) => [o.id, o]),
);

export function getObstacle(id: string): ObstacleDef {
  const def = OBSTACLE_BY_ID[id];
  if (!def) throw new Error(`Unknown obstacle: ${id}`);
  return def;
}
