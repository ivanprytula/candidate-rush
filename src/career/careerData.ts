import type { CareerDef } from './CareerProfile';

/**
 * One runner for the whole arcade: a software developer who collects hard and
 * soft skills across the three standard eras and the optional 2030 era. Roles no longer
 * gate anything — the code keeps the CareerDef shape so flavour and spawn
 * context stay in content data rather than engine code.
 */
export const CAREER: CareerDef = {
  id: 'software-developer',
  name: 'Software Developer',
  tagline: 'One runner, every stack, and a spreadsheet that disagrees.',
  marketRead: 'Demand: depends who you ask. Blame: always available.',
  contextCollectibles: [
    'python', 'typescript', 'react', 'sql', 'docker', 'git', 'apis', 'system-design',
    'communication', 'ownership', 'agile', 'product-management', 'linux',
    'feedback', 'boundaries', 'negotiation',
  ],
};

/** A single selectable profile: the archetype picker is intentionally gone. */
export const CAREERS: CareerDef[] = [CAREER];

export const CAREER_ID: string = CAREER.id;

export const CAREER_BY_ID: Record<string, CareerDef> = Object.fromEntries(
  CAREERS.map((career) => [career.id, career]),
);

export function getCareer(id: string): CareerDef {
  const def = CAREER_BY_ID[id] ?? CAREER;
  return def;
}
