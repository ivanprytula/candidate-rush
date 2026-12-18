export type PowerUpType = 'coffee' | 'seniority' | 'referral';

export interface PowerUpDef {
  id: PowerUpType;
  name: string;
  description: string;
  color: string;
}

export const POWER_UPS: Record<PowerUpType, PowerUpDef> = {
  coffee: {
    id: 'coffee',
    name: 'Coffee',
    description: 'Move 15% faster for 8 seconds. Hydration remains a stretch goal.',
    color: '#b77945',
  },
  seniority: {
    id: 'seniority',
    name: 'Seniority',
    description: 'Ignore one physical collision. The title came with benefits.',
    color: '#38bdf8',
  },
  referral: {
    id: 'referral',
    name: 'Referral',
    description: 'Skip the next obstacle. Someone knows someone.',
    color: '#a78bfa',
  },
};

export const POWER_UP_TYPES = Object.keys(POWER_UPS) as PowerUpType[];
