import { describe, expect, it } from 'vitest';
import { RunState } from '../src/game/RunState';
import { BOMB_BONUS, NO_HIT_BONUS, computeTally } from '../src/game/tally';

describe('computeTally', () => {
  it('no-hit run with bombs left', () => {
    const r = new RunState();
    r.startLevel(1);
    r.addScore(8000); // pies
    r.addScore(5000); // boss
    const t = computeTally(r.current!, r.score, 5000, 2);
    expect(t).toMatchObject({
      pies: 8000,
      boss: 5000,
      hits: 0,
      noHitBonus: NO_HIT_BONUS,
      bombBonus: 2 * BOMB_BONUS,
      bonusToAdd: NO_HIT_BONUS + 2 * BOMB_BONUS,
      levelTotal: 13000 + NO_HIT_BONUS + 2 * BOMB_BONUS,
    });
  });

  it('no no-hit bonus after any hit, counts only this level', () => {
    const r = new RunState();
    r.startLevel(1);
    r.addScore(10000);
    r.endLevel();
    r.startLevel(2);
    r.addScore(3000);
    r.hit();
    const t = computeTally(r.current!, r.score, 0, 0);
    expect(t).toMatchObject({
      pies: 3000,
      hits: 1,
      noHitBonus: 0,
      bonusToAdd: 0,
      levelTotal: 3000,
    });
  });
});
