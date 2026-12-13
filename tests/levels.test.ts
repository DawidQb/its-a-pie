import { describe, expect, it } from 'vitest';
import { ENEMY_TYPES } from '../src/game/enemies/enemyTypes';
import { LEVELS } from '../src/game/levels';
import { buildSchedule } from '../src/game/waves/schedule';
import { WaveTracker } from '../src/game/waves/WaveTracker';

describe.each(LEVELS.map((l) => [l.number, l] as const))('level %i', (_n, level) => {
  it('reaches the boss after about 70-90 seconds of waves', () => {
    const last = Math.max(...level.waves.map((w) => w.at));
    expect(last).toBeGreaterThanOrEqual(60);
    expect(last).toBeLessThanOrEqual(75);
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
  it('each level is tougher than the one before (PRD §7.4)', () => {
    // Total hit points to chew through, including pies that split.
    const hp = (id: keyof typeof ENEMY_TYPES): number => {
      const t = ENEMY_TYPES[id];
      return t.hp + (t.splitInto ? t.splitInto.count * hp(t.splitInto.type) : 0);
    };
    const totals = LEVELS.map((l) =>
      buildSchedule(l.waves, new WaveTracker()).reduce((n, s) => n + hp(s.type.id), 0),
    );
    for (let i = 1; i < totals.length; i++) {
      expect(totals[i], String(totals)).toBeGreaterThan(totals[i - 1]);
    }
  });

  it('Berlin pies wear a costume', () => {
    expect(LEVELS[1].costume?.texture).toBe('costume-berlin');
  });
});

describe('roster across levels (PRD §9)', () => {
  const typesIn = (i: number) =>
    new Set(LEVELS[i].waves.flatMap((w) => w.spawns.map((s) => s.type)));

  it('meringue and shielded pies appear only in level 3', () => {
    for (const i of [0, 1]) {
      expect(typesIn(i).has('meringue')).toBe(false);
      expect(typesIn(i).has('shielded')).toBe(false);
    }
    expect(typesIn(2).has('meringue')).toBe(true);
    expect(typesIn(2).has('shielded')).toBe(true);
  });

  it('all 7 enemy types appear in the game', () => {
    const all = new Set([0, 1, 2].flatMap((i) => [...typesIn(i)]));
    for (const t of ['apple', 'blueberry', 'pumpkin', 'cream', 'tart', 'meringue', 'shielded']) {
      expect(all.has(t as never), t).toBe(true);
    }
  });

  it('level 3 is the song contest with sequins and the Diva', () => {
    expect(LEVELS[2]).toMatchObject({ songContest: true, boss: 'diva' });
    expect(LEVELS[2].costume?.texture).toBe('costume-sequins');
  });
});
