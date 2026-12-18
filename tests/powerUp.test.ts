import { describe, expect, it } from 'vitest';
import { PowerUp } from '../src/entities/PowerUp';
import { PowerUpSystem } from '../src/systems/PowerUpSystem';

const PLAYER_BOX = { x: 100, y: 100, w: 40, h: 50 };

describe('PowerUpSystem', () => {
  it('activates and expires the coffee speed boost', () => {
    const system = new PowerUpSystem();
    const coffee = new PowerUp('coffee', 120, 120, 30);
    expect(system.collect([coffee], PLAYER_BOX)).toEqual(['coffee']);
    expect(system.speedMultiplier).toBe(1.15);
    expect(system.collect([coffee], PLAYER_BOX)).toEqual([]);
    system.update(7.5);
    expect(system.speedMultiplier).toBe(1.15);
    system.update(0.5);
    expect(system.speedMultiplier).toBe(1);
  });

  it('grants one-use Seniority and Referral charges', () => {
    const system = new PowerUpSystem();
    const pickups = [
      new PowerUp('seniority', 110, 110, 20),
      new PowerUp('referral', 130, 130, 20),
    ];
    expect(system.collect(pickups, PLAYER_BOX)).toEqual(['seniority', 'referral']);
    expect(system.consumeSeniority()).toBe(true);
    expect(system.consumeSeniority()).toBe(false);
    expect(system.consumeReferral()).toBe(true);
    expect(system.consumeReferral()).toBe(false);
  });

  it('clears all active effects when a new run begins', () => {
    const system = new PowerUpSystem();
    system.collect([new PowerUp('coffee', 120, 120, 20)], PLAYER_BOX);
    system.reset();
    expect(system.speedMultiplier).toBe(1);
    expect(system.status).toEqual([]);
  });
});
