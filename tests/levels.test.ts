import { describe, expect, it } from 'vitest';
import { ENEMY_TYPES } from '../src/game/enemies/enemyTypes';
import { LEVELS } from '../src/game/levels';
import { buildSchedule } from '../src/game/waves/schedule';
import { WaveTracker } from '../src/game/waves/WaveTracker';

describe.each(LEVELS.map((l) => [l.number, l] as const))('level %i', (_n, level) => {
  it('has about 3 minutes of waves', () => {
    const last = Math.max(...level.waves.map((w) => w.at));
    expect(last).toBeGreaterThan(150);
    expect(last).toBeLessThan(200);
  });

  it('waves are in time order and only use known enemy types', () => {
    for (let i = 1; i < level.waves.length; i++) {
      expect(level.waves[i].at).toBeGreaterThan(level.waves[i - 1].at);
    }
    for (const s of level.waves.flatMap((w) => w.spawns)) expect(ENEMY_TYPES[s.type]).toBeDefined();
  });

  it('never has more than ~25 enemies alive at once (pool is 60)', () => {
    const s = buildSchedule(level.waves, new WaveTracker());
    // Rough upper bound: enemies spawned in any 8-second window.
    let worst = 0;
    for (const a of s)
      worst = Math.max(worst, s.filter((b) => b.time >= a.time && b.time < a.time + 8).length);
    expect(worst).toBeLessThanOrEqual(25);
  });
});

describe('level 1', () => {
  it('introduces the basic roster one type at a time', () => {
    const first = new Map<string, number>();
    for (const w of LEVELS[0].waves) {
      for (const s of w.spawns) if (!first.has(s.type)) first.set(s.type, w.at);
    }
    expect([...first.keys()]).toEqual(['apple', 'blueberry', 'pumpkin', 'cream', 'tart']);
  });
});

describe('difficulty curve', () => {
  it('each level has more enemies than the one before (PRD §7.4)', () => {
    const counts = LEVELS.map((l) => buildSchedule(l.waves, new WaveTracker()).length);
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThan(counts[i - 1]);
  });

  it('Berlin pies wear a costume', () => {
    expect(LEVELS[1].costume?.texture).toBe('costume-berlin');
  });
});
