import { describe, expect, it } from 'vitest';
import {
  DROP_CHANCE,
  HEART_FULL_BONUS,
  MAX_BOMBS,
  POWERUP_DURATION_MS,
  PowerUps,
  pickPowerUp,
  rollDrop,
} from '../src/game/powerups';
import { MAX_HEARTS, RunState } from '../src/game/RunState';

const run = () => {
  const r = new RunState();
  r.startLevel(1);
  return r;
};

describe('PowerUps', () => {
  it('Triple Swirl and Sugar Rush last 12 s and stack', () => {
    const p = new PowerUps();
    const r = run();
    p.apply('triple', r);
    p.apply('rush', r);
    expect(p.shotAngles()).toHaveLength(3);
    expect(p.fireInterval(1 / 6)).toBeCloseTo(1 / 12);
    p.tick(POWERUP_DURATION_MS - 1);
    expect(p.active().map((a) => a.id)).toEqual(['triple', 'rush']);
    p.tick(1);
    expect(p.shotAngles()).toEqual([0]);
    expect(p.fireInterval(1 / 6)).toBeCloseTo(1 / 6);
  });

  it('picking the same one again resets its timer', () => {
    const p = new PowerUps();
    p.apply('triple', run());
    p.tick(10_000);
    p.apply('triple', run());
    expect(p.triple).toBe(POWERUP_DURATION_MS);
  });

  it('Candy Shield absorbs exactly one hit', () => {
    const p = new PowerUps();
    p.apply('shield', run());
    expect(p.active()).toEqual([{ id: 'shield', remainingMs: null }]);
    expect(p.absorbHit()).toBe(true);
    expect(p.absorbHit()).toBe(false);
  });

  it('Heart heals, or gives +500 at full health', () => {
    const p = new PowerUps();
    const r = run();
    expect(p.apply('heart', r)).toBe(HEART_FULL_BONUS);
    r.hit();
    expect(p.apply('heart', r)).toBe(0);
    expect(r.hearts).toBe(MAX_HEARTS);
  });

  it('stores up to 3 bombs and spends them', () => {
    const p = new PowerUps();
    for (let i = 0; i < 5; i++) p.apply('bomb', run());
    expect(p.bombs).toBe(MAX_BOMBS);
    expect(p.useBomb()).toBe(true);
    expect(p.bombs).toBe(2);
    p.bombs = 0;
    expect(p.useBomb()).toBe(false);
  });

  it('clear() drops everything (continue)', () => {
    const p = new PowerUps();
    const r = run();
    (['triple', 'rush', 'shield', 'bomb'] as const).forEach((id) => p.apply(id, r));
    p.clear();
    expect(p.active()).toEqual([]);
    expect(p.bombs).toBe(0);
  });
});

describe('drops', () => {
  it('scripted drops always drop', () => {
    expect(rollDrop('heart', () => 0.99)).toBe('heart');
    expect(rollDrop('random', () => 0.99)).not.toBeNull();
  });

  it('random drop chance is about 8%', () => {
    expect(rollDrop(undefined, () => DROP_CHANCE - 0.001)).not.toBeNull();
    expect(rollDrop(undefined, () => DROP_CHANCE + 0.001)).toBeNull();
    let seed = 1;
    const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = 20000;
    let drops = 0;
    for (let i = 0; i < n; i++) if (rollDrop(undefined, rng)) drops++;
    expect(drops / n).toBeGreaterThan(0.07);
    expect(drops / n).toBeLessThan(0.09);
  });

  it('every power-up can be picked', () => {
    const seen = new Set([0, 0.2, 0.45, 0.65, 0.8, 0.99].map((v) => pickPowerUp(() => v)));
    expect(seen).toEqual(new Set(['triple', 'rush', 'shield', 'heart', 'bomb']));
  });
});
