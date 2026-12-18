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
        stroke: '#ffffff',
        lineWidth: 2,
        glow: color,
      }),
    );
  }

  registry.register(
    'fragment',
    new ShapeSprite({
      shape: 'diamond',
      fill: '#ffe066',
      stroke: '#fff7c2',
      lineWidth: 1.5,
      glow: '#ffd43b',
    }),
  );

  return registry;
}
