import { describe, expect, it } from 'vitest';
import { ENEMY_TYPES } from '../src/game/enemies/enemyTypes';
import { LEVEL_1 } from '../src/game/levels/level1';
import { formationMembers } from '../src/game/waves/formations';
import { isHovering, pathPosition } from '../src/game/waves/paths';
import { SPAWN_X, buildSchedule } from '../src/game/waves/schedule';
import { WaveTracker } from '../src/game/waves/WaveTracker';

describe('paths', () => {
  it('straight moves left at its speed', () => {
    expect(pathPosition({ kind: 'straight', speed: 100 }, 2, 1000, 300)).toEqual({
      x: 800,
      y: 300,
    });
  });

  it('sine oscillates around its start line', () => {
    const p = { kind: 'sine', speed: 100, amp: 50, period: 2 } as const;
    expect(pathPosition(p, 0.5, 1000, 300).y).toBeCloseTo(350);
    expect(pathPosition(p, 1, 1000, 300).y).toBeCloseTo(300);
  });

  it('swoop ends exactly `rise` px away', () => {
    expect(pathPosition({ kind: 'swoop', rise: -200, duration: 2 }, 5, 1000, 400).y).toBe(200);
  });

  it('stop arrives, hovers, then exits left', () => {
    const p = { kind: 'stop', speed: 200, stopX: 1000, hold: 2, exitSpeed: 100 } as const;
    expect(pathPosition(p, 1, 1200, 300).x).toBe(1000);
    expect(isHovering(p, 0.5, 1200)).toBe(false);
    expect(isHovering(p, 1.5, 1200)).toBe(true);
    expect(isHovering(p, 3.5, 1200)).toBe(false);
    expect(pathPosition(p, 4, 1200, 300).x).toBeCloseTo(900);
  });
});

describe('formations', () => {
  it('produces the requested member count', () => {
    expect(formationMembers(undefined)).toHaveLength(1);
    expect(formationMembers({ kind: 'column', count: 3 })).toHaveLength(3);
    expect(formationMembers({ kind: 'v', count: 7 })).toHaveLength(7);
    expect(formationMembers({ kind: 'cluster', count: 8 })).toHaveLength(8);
  });

  it('train staggers spawn times, column is centred', () => {
    expect(formationMembers({ kind: 'train', count: 3, gap: 0.5 }).map((m) => m.delay)).toEqual([
      0, 0.5, 1,
    ]);
    const ys = formationMembers({ kind: 'column', count: 3, spacing: 100 }).map((m) => m.dy);
    expect(ys).toEqual([-100, 0, 100]);
  });

  it('formations never spawn members on screen (dx >= 0)', () => {
    for (const f of [
      { kind: 'v', count: 7 },
      { kind: 'cluster', count: 8 },
    ] as const) {
      for (const m of formationMembers(f)) expect(m.dx).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('WaveTracker', () => {
  it('pays when every member is destroyed', () => {
    const t = new WaveTracker();
    t.add('w', 'wave', 2, 250);
    expect(t.kill(['w'])).toEqual([]);
    expect(t.kill(['w'])).toEqual([{ id: 'w', kind: 'wave', bonus: 250, cleared: true }]);
  });

  it('an escaped enemy breaks the bonus', () => {
    const t = new WaveTracker();
    t.add('w', 'wave', 2, 250);
    t.kill(['w']);
    expect(t.escape(['w'])).toEqual([{ id: 'w', kind: 'wave', bonus: 250, cleared: false }]);
  });

  it('tracks a swarm inside a wave', () => {
    const t = new WaveTracker();
    t.add('w', 'wave', 3, 250);
    t.add('s', 'swarm', 2, 500);
    t.kill(['w', 's']);
    const done = t.kill(['w', 's']);
    expect(done).toEqual([{ id: 's', kind: 'swarm', bonus: 500, cleared: true }]);
    expect(t.pending).toBe(1);
  });

  it('supports adding members after the start (splitting enemies)', () => {
    const t = new WaveTracker();
    t.add('w', 'wave', 1, 250);
    t.addMembers('w', 2);
    expect(t.kill(['w'])).toEqual([]);
    t.kill(['w']);
    expect(t.kill(['w'])[0].cleared).toBe(true);
  });
});

describe('schedule', () => {
  it('expands the test level into sorted spawns with registered groups', () => {
    const tracker = new WaveTracker();
    const s = buildSchedule(LEVEL_1.waves, tracker);
    expect(s.length).toBeGreaterThan(20);
    for (let i = 1; i < s.length; i++) expect(s[i].time).toBeGreaterThanOrEqual(s[i - 1].time);
    expect(s.every((x) => x.x >= SPAWN_X)).toBe(true);
    // Every wave plus every tart swarm is pending.
    const swarms = LEVEL_1.waves.flatMap((w) => w.spawns).filter((sp) => sp.type === 'tart').length;
    expect(tracker.pending).toBe(LEVEL_1.waves.length + swarms);
  });

  it('gives Mini Tarts a swarm of 5–8 with a +500 bonus', () => {
    const tracker = new WaveTracker();
    const s = buildSchedule([{ at: 0, spawns: [{ type: 'tart', y: 0.5 }] }], tracker);
    expect(s.length).toBeGreaterThanOrEqual(5);
    expect(s.length).toBeLessThanOrEqual(8);
    expect(s[0].groups).toHaveLength(2);
    let res = s.slice(0, -1).flatMap((x) => tracker.kill(x.groups));
    expect(res).toEqual([]);
    res = tracker.kill(s[s.length - 1].groups);
    expect(res.map((r) => [r.kind, r.bonus])).toEqual(
      expect.arrayContaining([
        ['swarm', 500],
        ['wave', 250],
      ]),
    );
  });

  it('Meringue and Shielded match the PRD table', () => {
    const t = ENEMY_TYPES;
    expect([t.meringue.hp, t.meringue.points, t.meringue.splitInto]).toEqual([
      3,
      200,
      { type: 'meringueSmall', count: 2 },
    ]);
    expect([t.meringueSmall.hp, t.meringueSmall.points]).toEqual([1, 100]);
    expect([t.shielded.hp, t.shielded.points, t.shielded.shield]).toEqual([3, 350, true]);
  });

  it('roster matches the PRD table', () => {
    const t = ENEMY_TYPES;
    expect([t.apple.hp, t.blueberry.hp, t.pumpkin.hp, t.cream.hp, t.tart.hp]).toEqual([
      1, 1, 5, 2, 1,
    ]);
    expect([
      t.apple.points,
      t.blueberry.points,
      t.pumpkin.points,
      t.cream.points,
      t.tart.points,
    ]).toEqual([100, 150, 300, 250, 50]);
  });
});
