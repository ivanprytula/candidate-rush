import { POWER_UPS, type PowerUpType } from '../content/powerUps';
import type { PowerUp } from '../entities/PowerUp';
import { aabbOverlap, type Rect } from '../game/Collision';

export interface PowerUpStatus {
  type: PowerUpType;
  remainingSeconds?: number;
  charges?: number;
}

export class PowerUpSystem {
  private coffeeSeconds = 0;
  private seniorityCharges = 0;
  private referralCharges = 0;

  reset(): void {
    this.coffeeSeconds = 0;
    this.seniorityCharges = 0;
    this.referralCharges = 0;
  }

  update(dt: number): void {
    this.coffeeSeconds = Math.max(0, this.coffeeSeconds - dt);
  }

  collect(powerUps: PowerUp[], playerBox: Rect): PowerUpType[] {
    const collected: PowerUpType[] = [];
    for (const powerUp of powerUps) {
      if (powerUp.collected || !aabbOverlap(powerUp.aabb, playerBox)) continue;
      powerUp.collected = true;
      collected.push(powerUp.type);
      switch (powerUp.type) {
        case 'coffee':
          this.coffeeSeconds = Math.max(this.coffeeSeconds, 8);
          break;
        case 'seniority':
          this.seniorityCharges = Math.min(1, this.seniorityCharges + 1);
          break;
        case 'referral':
          this.referralCharges = Math.min(1, this.referralCharges + 1);
          break;
      }
    }
    return collected;
  }

  get speedMultiplier(): number {
    return this.coffeeSeconds > 0 ? 1.15 : 1;
  }

  get hasReferral(): boolean {
    return this.referralCharges > 0;
  }

  consumeSeniority(): boolean {
    if (this.seniorityCharges <= 0) return false;
    this.seniorityCharges -= 1;
    return true;
  }

  consumeReferral(): boolean {
    if (this.referralCharges <= 0) return false;
    this.referralCharges -= 1;
    return true;
  }

  get status(): PowerUpStatus[] {
    const active: PowerUpStatus[] = [];
    if (this.coffeeSeconds > 0) {
      active.push({ type: 'coffee', remainingSeconds: this.coffeeSeconds });
    }
    if (this.seniorityCharges > 0) {
      active.push({ type: 'seniority', charges: this.seniorityCharges });
    }
    if (this.referralCharges > 0) {
      active.push({ type: 'referral', charges: this.referralCharges });
    }
    return active;
  }

  getDescription(type: PowerUpType): string {
    return POWER_UPS[type].description;
  }
}
