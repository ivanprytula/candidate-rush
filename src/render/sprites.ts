import { OBSTACLES } from '../content/obstacles';
import type { Category } from '../content/collectibles';
import { ShapeSprite, SpriteRegistry, type ShapeSpriteDef } from './Sprite';
import { TECH_COLORS } from './Palette';

/** Obstacle-specific placeholder looks, keyed by obstacle id. */
const OBSTACLE_SPRITES: Record<string, ShapeSpriteDef> = {
  paperwork: {
    shape: 'roundRect',
    radius: 5,
    fill: '#d9c7a0',
    stroke: '#6b5636',
    label: 'CVs',
    labelSize: 13,
  },
  'ats-wall': {
    shape: 'rect',
    fill: '#a53a4a',
    stroke: '#ffb3c1',
    label: 'ATS',
    labelSize: 13,
    detail: 'windows',
    detailColor: '#ffb3c1',
  },
  'unpaid-assignment': {
    shape: 'roundRect',
    radius: 6,
    fill: '#5b3fa8',
    stroke: '#c9b3ff',
    label: 'UNPAID',
    labelSize: 10,
  },
  'unrealistic-requirements': {
    shape: 'rect',
    fill: '#c2711a',
    stroke: '#ffd08a',
    label: '15x',
    labelSize: 13,
    detail: 'stripes',
    detailColor: '#ffd08a',
  },
  'ai-replacement': {
    shape: 'roundRect',
    radius: 8,
    fill: '#0f766e',
    stroke: '#5eead4',
    label: 'AI',
    labelSize: 14,
    detail: 'windows',
    detailColor: '#5eead4',
  },
  'portfolio-stack': {
    shape: 'roundRect',
    radius: 5,
    fill: '#334155',
    stroke: '#cbd5e1',
    label: 'PORTFOLIO',
    labelSize: 8,
    detail: 'stripes',
    detailColor: '#94a3b8',
  },
  'calendar-wall': {
    shape: 'roundRect',
    radius: 7,
    fill: '#7c2d12',
    stroke: '#fdba74',
    label: 'MEETING',
    labelSize: 10,
    detail: 'stripes',
    detailColor: '#fed7aa',
  },
  'recruiter-screen': {
    shape: 'roundRect',
    radius: 6,
    fill: '#164e63',
    stroke: '#67e8f9',
    label: 'SCREEN',
    labelSize: 10,
    detail: 'windows',
    detailColor: '#a5f3fc',
  },
  layoffs: {
    shape: 'roundRect',
    radius: 6,
    fill: '#7f1d1d',
    stroke: '#ff6b6b',
    label: 'LAYOFFS',
    labelSize: 11,
    detail: 'stripes',
    detailColor: '#ff9d9d',
  },
  'hiring-freeze': {
    shape: 'roundRect',
    radius: 6,
    fill: '#1e3a8a',
    stroke: '#93c5fd',
    label: 'HIRING\nFREEZE',
    labelSize: 8,
    labelPadX: 4,
    detail: 'stripes',
    detailColor: '#bfdbfe',
  },
  ghosting: {
    shape: 'roundRect',
    radius: 6,
    fill: '#4c1d95',
    stroke: '#c4b5fd',
    label: 'GHOSTING',
    labelSize: 10,
    detail: 'stripes',
    detailColor: '#ddd6fe',
  },
  'agent-gate': {
    shape: 'rect',
    fill: '#3f6212',
    stroke: '#c8d66a',
    label: 'AGENT?',
    labelSize: 9,
    detail: 'windows',
    detailColor: '#c8d66a',
  },
  'verification-turnstile': {
    shape: 'rect',
    fill: '#365314',
    stroke: '#bef264',
    label: 'HUMAN\nVERIFIED',
    labelSize: 8,
    detail: 'stripes',
    detailColor: '#a3e635',
  },
  'prompt-injection-wall': {
    shape: 'roundRect',
    radius: 4,
    fill: '#831843',
    stroke: '#f9a8d4',
    label: 'IGNORE\nTHIS',
    labelSize: 8,
    detail: 'stripes',
    detailColor: '#fbcfe8',
  },
  'ai-interviewer': {
    shape: 'roundRect',
    radius: 8,
    fill: '#1e293b',
    stroke: '#7dd3fc',
    label: 'PANEL',
    labelSize: 10,
    detail: 'windows',
    detailColor: '#7dd3fc',
  },
  'eval-wall': {
    shape: 'rect',
    fill: '#713f12',
    stroke: '#fde68a',
    label: 'EVALS',
    labelSize: 11,
    detail: 'stripes',
    detailColor: '#fcd34d',
  },
  'model-fallback': {
    shape: 'roundRect',
    radius: 6,
    fill: '#3730a3',
    stroke: '#a5b4fc',
    label: 'PLAN B',
    labelSize: 9,
    detail: 'windows',
    detailColor: '#c7d2fe',
  },
  'automated-rejection': {
    shape: 'roundRect',
    radius: 6,
    fill: '#7f1d1d',
    stroke: '#fca5a5',
    label: 'AUTO-NO',
    labelSize: 10,
    detail: 'stripes',
    detailColor: '#fecaca',
  },
  'ai-use-waiver': {
    shape: 'roundRect',
    radius: 6,
    fill: '#134e4a',
    stroke: '#5eead4',
    label: 'WAIVER',
    labelSize: 10,
    detail: 'stripes',
    detailColor: '#99f6e4',
  },
  'human-escalation-queue': {
    shape: 'roundRect',
    radius: 6,
    fill: '#3b3f1c',
    stroke: '#d9f99d',
    label: 'NO HUMAN',
    labelSize: 9,
    detail: 'stripes',
    detailColor: '#ecfccb',
  },
};

const CATEGORIES: Category[] = [
  'language',
  'framework',
  'database',
  'cloud',
  'tool',
  'concept',
  'skill',
  'architecture',
  'infrastructure',
  'ai',
  'buzzword',
];

/**
 * Build the sprite registry. Data-driven: every obstacle in the content
 * catalog gets a sprite, and every collectible category gets a diamond.
 */
export function createSpriteRegistry(): SpriteRegistry {
  const registry = new SpriteRegistry();

  for (const obstacle of OBSTACLES) {
    const def: ShapeSpriteDef = OBSTACLE_SPRITES[obstacle.id] ?? {
      shape: 'roundRect',
      fill: '#475569',
      stroke: '#cbd5e1',
      label: obstacle.label,
      labelSize: 11,
    };
    registry.register(obstacle.id, new ShapeSprite(def));
  }

  for (const category of CATEGORIES) {
    const color = TECH_COLORS[category];
    registry.register(
      `tech-${category}`,
      new ShapeSprite({
        shape: 'diamond',
        fill: color,
        stroke: '#f0e5c7',
        lineWidth: 1.5,
      }),
    );
  }

  registry.register(
    'fragment',
    new ShapeSprite({
      shape: 'diamond',
      fill: '#ffe066',
      stroke: '#f0e5c7',
      lineWidth: 1.5,
    }),
  );

  return registry;
}
