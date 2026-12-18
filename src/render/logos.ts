import { CONCEPT_ICONS } from './conceptIcons';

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

/** Inline SVG data URL for a purpose-made glyph on an abstract collectible. */
export function conceptIconUrl(id: string): string | null {
  const markup = CONCEPT_ICONS[id];
  return markup ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}` : null;
}

/** Brand mark first, then the concept glyph that stands in for a logo. */
export function collectibleIconUrl(id: string): string | null {
  return techLogoUrl(id) ?? conceptIconUrl(id);
}
