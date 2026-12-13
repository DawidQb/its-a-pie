/** Power-up rules (PRD §7.3). Pure logic, no Phaser. */
import type { RunState } from './RunState';

export type PowerUpId = 'triple' | 'rush' | 'shield' | 'heart' | 'bomb';
export const POWERUP_IDS: readonly PowerUpId[] = ['triple', 'rush', 'shield', 'heart', 'bomb'];

export const POWERUP_DURATION_MS = 12_000;
export const MAX_BOMBS = 3;
export const HEART_FULL_BONUS = 500;
export const DROP_CHANCE = 0.08;
/** Spread of Triple Swirl, radians either side of straight ahead. */
export const TRIPLE_SPREAD = 0.2;

/** Relative weights of a random drop. */
const DROP_WEIGHTS: Record<PowerUpId, number> = {
  triple: 25,
  rush: 25,
  shield: 20,
  heart: 15,
  bomb: 15,
};

export function pickPowerUp(rng: () => number = Math.random): PowerUpId {
  const total = POWERUP_IDS.reduce((n, id) => n + DROP_WEIGHTS[id], 0);
  let r = rng() * total;
  for (const id of POWERUP_IDS) {
    r -= DROP_WEIGHTS[id];
    if (r < 0) return id;
  }
  return 'triple';
}

/** What a defeated enemy drops: a scripted drop always, otherwise ~8% random. */
export function rollDrop(
  scripted: PowerUpId | 'random' | undefined,
  rng: () => number = Math.random,
): PowerUpId | null {
  if (scripted === 'random') return pickPowerUp(rng);
  if (scripted) return scripted;
  return rng() < DROP_CHANCE ? pickPowerUp(rng) : null;
}

export interface ActivePowerUp {
  id: PowerUpId;
  /** Remaining time for timed power-ups, null for the shield. */
  remainingMs: number | null;
}

export class PowerUps {
  triple = 0;
  rush = 0;
  shield = false;
  bombs = 0;

  /** Applies a pickup. Returns bonus points earned (heart at full health). */
  apply(id: PowerUpId, run: RunState): number {
    switch (id) {
      case 'triple':
        this.triple = POWERUP_DURATION_MS;
        return 0;
      case 'rush':
        this.rush = POWERUP_DURATION_MS;
        return 0;
      case 'shield':
        this.shield = true;
        return 0;
      case 'heart':
        return run.heal() ? 0 : HEART_FULL_BONUS;
      case 'bomb':
        this.bombs = Math.min(MAX_BOMBS, this.bombs + 1);
        return 0;
    }
  }

  tick(ms: number): void {
    this.triple = Math.max(0, this.triple - ms);
    this.rush = Math.max(0, this.rush - ms);
  }

  /** Seconds between shots: Sugar Rush doubles the rate. */
  fireInterval(base: number): number {
    return this.rush > 0 ? base / 2 : base;
  }

  /** Shot angles in radians (0 = straight right). */
  shotAngles(): number[] {
    return this.triple > 0 ? [-TRIPLE_SPREAD, 0, TRIPLE_SPREAD] : [0];
  }

  useBomb(): boolean {
    if (this.bombs <= 0) return false;
    this.bombs -= 1;
    return true;
  }

  /** The shield absorbs a hit. Returns true when it did. */
  absorbHit(): boolean {
    if (!this.shield) return false;
    this.shield = false;
    return true;
  }

  /** Lost on a continue (PRD §7.1). */
  clear(): void {
    this.triple = 0;
    this.rush = 0;
    this.shield = false;
    this.bombs = 0;
  }

  active(): ActivePowerUp[] {
    const list: ActivePowerUp[] = [];
    if (this.triple > 0) list.push({ id: 'triple', remainingMs: this.triple });
    if (this.rush > 0) list.push({ id: 'rush', remainingMs: this.rush });
    if (this.shield) list.push({ id: 'shield', remainingMs: null });
    return list;
  }
}
