import type { Category } from '../content/collectibles';

/** Color palette for an era's sky, skyline and ground. */
export interface Palette {
  skyTop: string;
  skyBottom: string;
  sun: string;
  sunRadius: number;
  sunGlow: string | null;
  /** Far skyline buildings. */
  far: string;
  /** Optional lit-window color for far buildings. */
  farWindow: string | null;
  /** Nearer skyline layer. */
  mid: string;
  farMinHeight: number;
  farMaxHeight: number;
  midMinHeight: number;
  midMaxHeight: number;
  ground: string;
  groundTop: string;
  groundMark: string;
  groundGlow: string | null;
  /** HUD accent for current/completed progress in this era. */
  accent: string;
  accentSecondary: string;
}

export const PALETTES: Record<string, Palette> = {
  /** 1998: amber light, paper stacks, beige hardware and quiet city blocks. */
  '1998': {
    skyTop: '#9b5b3e',
    skyBottom: '#e9bd73',
    sun: '#f4dda7',
    sunRadius: 52,
    sunGlow: '#f4dda7',
    far: '#79543f',
    farWindow: '#e8c99a',
    mid: '#4d3b31',
    farMinHeight: 70,
    farMaxHeight: 170,
    midMinHeight: 28,
    midMaxHeight: 70,
    ground: '#28312d',
    groundTop: '#c58e50',
    groundMark: '#4a5043',
    groundGlow: null,
    accent: '#e2b765',
    accentSecondary: '#d2c19a',
  },
  /** 2010: washed-out glass, portal blue and grey office infrastructure. */
  '2010': {
    skyTop: '#557887',
    skyBottom: '#c6d6c9',
    sun: '#f0e4c3',
    sunRadius: 42,
    sunGlow: '#f0e4c3',
    far: '#657574',
    farWindow: '#d8dfc7',
    mid: '#3e4c4a',
    farMinHeight: 90,
    farMaxHeight: 220,
    midMinHeight: 30,
    midMaxHeight: 80,
    ground: '#283234',
    groundTop: '#91a99a',
    groundMark: '#54625a',
    groundGlow: null,
    accent: '#a6c1b4',
    accentSecondary: '#d0d5bd',
  },
  /** 2026: synthetic dusk, hard coral decisions and artificial lime status. */
  '2026': {
    skyTop: '#181d31',
    skyBottom: '#4c2b45',
    sun: '#e66b52',
    sunRadius: 55,
    sunGlow: null,
    far: '#292b3d',
    farWindow: '#bed36e',
    mid: '#1b202d',
    farMinHeight: 110,
    farMaxHeight: 280,
    midMinHeight: 30,
    midMaxHeight: 90,
    ground: '#171c1d',
    groundTop: '#bd5b49',
    groundMark: '#585a43',
    groundGlow: null,
    accent: '#cf7058',
    accentSecondary: '#b9cf6c',
  },
  /** 2030: machine-mint daylight, acid verification lights, no warmth. */
  '2030': {
    skyTop: '#c9d9d0',
    skyBottom: '#eff0d8',
    sun: '#f3ef9c',
    sunRadius: 46,
    sunGlow: null,
    far: '#a8bcae',
    farWindow: '#dbe2c8',
    mid: '#7d9587',
    farMinHeight: 120,
    farMaxHeight: 300,
    midMinHeight: 34,
    midMaxHeight: 96,
    ground: '#1a2420',
    groundTop: '#c8d66a',
    groundMark: '#54604c',
    groundGlow: null,
    accent: '#c8d66a',
    accentSecondary: '#dbe2c8',
  },
};

export function getPalette(id: string): Palette {
  const palette = PALETTES[id];
  if (!palette) throw new Error(`Unknown palette: ${id}`);
  return palette;
}

/** Accent color per collectible category (diamond fill, label color). */
export const TECH_COLORS: Record<Category, string> = {
  language: '#e5b55e',
  framework: '#78ae88',
  database: '#83a9a8',
  cloud: '#b68d9f',
  tool: '#a6b96d',
  concept: '#d77b63',
  skill: '#d49b6a',
  architecture: '#bf6d5b',
  infrastructure: '#7d9e91',
  ai: '#b6c66b',
  buzzword: '#cc796c',
};
