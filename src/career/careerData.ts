import { ALL_COLLECTIBLE_IDS } from '../content/collectibles';
import type { CareerDef } from './CareerProfile';

/** The seven playable career directions. The last one is mostly for humour. */
export const CAREERS: CareerDef[] = [
  {
    id: 'backend',
    name: 'Backend Engineer',
    tagline: 'You keep the lights on and the queries indexed.',
    required: ['python', 'django', 'postgresql', 'redis'],
    optional: ['fastapi', 'docker', 'sql', 'system-design', 'communication', 'mongodb', 'microservices', 'event-driven', 'git'],
  },
  {
    id: 'frontend',
    name: 'Frontend Engineer',
    tagline: 'Pixel-perfect. Framework-agnostic. Slightly tired.',
    required: ['javascript', 'typescript', 'react', 'css'],
    optional: ['apis', 'system-design', 'communication', 'oauth2', 'git'],
  },
  {
    id: 'ai',
    name: 'AI Engineer',
    tagline: 'Half researcher, half prompt plumber, fully powered by GPUs.',
    required: ['python', 'pytorch', 'llm', 'rag'],
    optional: ['mcp', 'docker', 'apis', 'communication', 'agents', 'git'],
  },
  {
    id: 'ai-product',
    name: 'AI Product Engineer',
    tagline: 'Half engineer, half PM, fully in meetings.',
    required: ['python', 'react', 'mcp', 'llm'],
    optional: ['rag', 'apis', 'system-design', 'communication', 'agents', 'oauth2'],
  },
  {
    id: 'platform',
    name: 'Platform Engineer',
    tagline: 'You automate the thing that automates the thing.',
    required: ['aws', 'kubernetes', 'terraform'],
    optional: ['docker', 'system-design', 'communication', 'linux', 'microservices', 'event-driven', 'git'],
  },
  {
    id: 'fullstack',
    name: 'Full-Stack Engineer',
    tagline: 'Frontend, backend and everything in between — mostly emails.',
    required: ['typescript', 'react', 'nodejs', 'postgresql'],
    optional: ['docker', 'sql', 'system-design', 'apis', 'communication', 'mongodb', 'oauth2', 'git'],
  },
  {
    id: 'unicorn',
    name: 'Unicorn Engineer',
    tagline: "They want everything. Joke's on them — you're collecting it all.",
    required: ALL_COLLECTIBLE_IDS,
    optional: [],
  },
];

export const CAREER_BY_ID: Record<string, CareerDef> = Object.fromEntries(
  CAREERS.map((c) => [c.id, c]),
);

export function getCareer(id: string): CareerDef {
  const def = CAREER_BY_ID[id];
  if (!def) throw new Error(`Unknown career: ${id}`);
  return def;
}

/** Preferred ids for a career when the player hasn't customised anything. */
export function defaultPreferredIds(career: CareerDef): string[] {
  return [...career.required, ...career.optional];
}
