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
}

export const PALETTES: Record<string, Palette> = {
  /** Warm sepia dusk: traditional offices, paper CVs. */
  '1998': {
    skyTop: '#e39a5c',
    skyBottom: '#f8e7c0',
    sun: '#fff1c9',
    sunRadius: 58,
    sunGlow: '#ffe6a8',
    far: '#b97a4e',
    farWindow: '#ffe6b0',
    mid: '#8a5a3c',
    farMinHeight: 70,
    farMaxHeight: 170,
    midMinHeight: 28,
    midMaxHeight: 70,
    ground: '#5b3f2b',
    groundTop: '#c9a36b',
    groundMark: '#7a5a3f',
    groundGlow: null,
  },
  /** Cool corporate dawn: computers, email, glass offices. */
  '2010': {
    skyTop: '#5c82ad',
    skyBottom: '#d7e6f2',
    sun: '#f4f9ff',
    sunRadius: 44,
    sunGlow: '#ffffff',
    far: '#6d86a1',
    farWindow: '#e9f4ff',
    mid: '#455b74',
    farMinHeight: 90,
    farMaxHeight: 220,
    midMinHeight: 30,
    midMaxHeight: 80,
    ground: '#2f3d4f',
    groundTop: '#9db6cf',
    groundMark: '#5f7a95',
    groundGlow: null,
  },
  /** Neon night: AI interfaces, server rooms, endless interviews. */
  '2026': {
    skyTop: '#090d24',
    skyBottom: '#261650',
    sun: '#ff4fd8',
    sunRadius: 70,
    sunGlow: '#ff4fd8',
    far: '#151c44',
    farWindow: '#5ff3ff',
    mid: '#0f1433',
    farMinHeight: 110,
    farMaxHeight: 280,
    midMinHeight: 30,
    midMaxHeight: 90,
    ground: '#090c1c',
    groundTop: '#5ff3ff',
    groundMark: '#8a6bff',
    groundGlow: '#5ff3ff',
  },
};

export function getPalette(id: string): Palette {
  const palette = PALETTES[id];
  if (!palette) throw new Error(`Unknown palette: ${id}`);
  return palette;
}

/** Accent color per collectible category (diamond fill, label color). */
export const TECH_COLORS: Record<Category, string> = {
  language: '#f6c445',
  framework: '#45d6c4',
  database: '#7aa2f7',
  cloud: '#b48cff',
  tool: '#8fdc6a',
  concept: '#ff7c7c',
  skill: '#ff9f5a',
  architecture: '#fb7185',
  infrastructure: '#60a5fa',
  ai: '#c084fc',
};
