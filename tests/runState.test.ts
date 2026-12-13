import { describe, expect, it } from 'vitest';
import { MAX_HEARTS, RunState } from '../src/game/RunState';

describe('RunState', () => {
  it('starts each level with full hearts and a score snapshot', () => {
    const r = new RunState();
    r.startLevel(1);
    r.addScore(1200);
    r.hit();
    r.endLevel();
    r.startLevel(2);
    expect(r.hearts).toBe(MAX_HEARTS);
    expect(r.current).toMatchObject({ level: 2, startScore: 1200 });
    expect(r.levels[0]).toMatchObject({ score: 1200, hits: 1 });
  });

  it('dies after 5 hits', () => {
    const r = new RunState();
    r.startLevel(1);
    const results = Array.from({ length: 5 }, () => r.hit());
    expect(results).toEqual([false, false, false, false, true]);
    expect(r.hearts).toBe(0);
  });

  it('continue resets score to level start, refills hearts, counts the continue', () => {
    const r = new RunState();
    r.startLevel(1);
    r.addScore(500);
    r.endLevel();
    r.startLevel(2);
    r.addScore(900);
    for (let i = 0; i < 5; i++) r.hit();
    r.continueLevel();
    expect(r.score).toBe(500);
    expect(r.hearts).toBe(MAX_HEARTS);
    expect(r.current).toMatchObject({ continues: 1, hits: 5, attemptHits: 0 });
    expect(r.totalContinues).toBe(1);
  });

  it('counts only ticked (active) play time', () => {
    const r = new RunState();
    r.startLevel(1);
    r.tick(1000);
    r.tick(16);
    expect(r.totalPlayTimeMs).toBe(1016);
  });
});
