/**
 * Collectibles that have an official brand mark in /public/logos.
 * Marks come from Devicon; they identify the technology and remain the
 * trademark of their respective owners.
 */
export const TECH_LOGO_IDS = [
  'python',
  'javascript',
  'typescript',
  'css',
  'react',
  'django',
  'fastapi',
  'nodejs',
  'postgresql',
  'redis',
  'docker',
  'kubernetes',
  'aws',
  'terraform',
  'pytorch',
  'mongodb',
  'git',
  'linux',
  'angular',
  'figma',
  'photoshop',
  'kafka',
  'go',
  'rust',
] as const;

const LOGO_SET = new Set<string>(TECH_LOGO_IDS);

/** Brand mark URL for a collectible, or null when it has no official logo. */
export function techLogoUrl(id: string): string | null {
  return LOGO_SET.has(id) ? `/logos/${id}.svg` : null;
}
