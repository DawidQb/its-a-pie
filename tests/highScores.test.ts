import { describe, expect, it } from 'vitest';
import { SafeStorage, type KeyValueStore } from '../src/core/storage';
import { HighScores, sanitizeName, type HighScoreEntry } from '../src/game/highScores';
import { RunState } from '../src/game/RunState';
import { formatPlayTime, summarizeRun } from '../src/game/runSummary';

class MemStore implements KeyValueStore {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

const entry = (score: number, name = 'A'): HighScoreEntry => ({
  name,
  score,
  date: '2026-12-13T10:00:00.000Z',
  progress: 'finished',
  continues: 0,
});

describe('sanitizeName', () => {
  it('keeps Polish letters and caps at 12 characters', () => {
    expect(sanitizeName('Zażółć gęślą jaźń')).toBe('Zażółć gęślą');
    expect(sanitizeName('ĄĆĘŁŃÓŚŹŻ')).toBe('ĄĆĘŁŃÓŚŹŻ');
  });
  it('strips markup, emoji and extra spaces', () => {
    expect(sanitizeName('  <b>Ola</b>  ')).toBe('bOlab');
    expect(sanitizeName('Ala   ma 🐱 kota')).toBe('Ala ma kota');
  });
  it('composes decomposed letters (NFC) before counting', () => {
    expect(sanitizeName('Żółw')).toBe('Żółw');
  });
});

describe('HighScores', () => {
  it('keeps the top 10, sorted, and persists across instances', () => {
    const backend = new MemStore();
    const hs = new HighScores(new SafeStorage(backend));
    for (const s of [500, 100, 900, 300, 700, 200, 800, 400, 600, 1000, 50]) hs.add(entry(s));
    expect(hs.list().map((e) => e.score)).toEqual([
      1000, 900, 800, 700, 600, 500, 400, 300, 200, 100,
    ]);
    const again = new HighScores(new SafeStorage(backend));
    expect(again.list()).toEqual(hs.list());
  });

  it('qualifies only scores above the 10th, and never 0', () => {
    const hs = new HighScores(new SafeStorage(new MemStore()));
    expect(hs.qualifies(0)).toBe(false);
    expect(hs.qualifies(1)).toBe(true);
    for (let i = 1; i <= 10; i++) hs.add(entry(i * 100));
    expect(hs.qualifies(100)).toBe(false);
    expect(hs.qualifies(101)).toBe(true);
    expect(hs.add(entry(50))).toBe(-1);
  });

  it('returns the rank and puts ties below older entries', () => {
    const hs = new HighScores(new SafeStorage(new MemStore()));
    hs.add(entry(500, 'Old'));
    expect(hs.add(entry(500, 'New'))).toBe(1);
    expect(hs.add(entry(900, 'Top'))).toBe(0);
    expect(hs.list().map((e) => e.name)).toEqual(['Top', 'Old', 'New']);
  });

  it('remembers the last name, cleaned; empty names become ???', () => {
    const hs = new HighScores(new SafeStorage(new MemStore()));
    expect(hs.lastName).toBe('');
    hs.add(entry(10, '  Gżegżółka123456 '));
    expect(hs.lastName).toBe('Gżegżółka123');
    hs.add(entry(20, '   '));
    expect(hs.list()[0].name).toBe('???');
  });

  it('ignores corrupt stored data', () => {
    const backend = new MemStore();
    backend.setItem('itsapie.highscores.v1', '{not json');
    expect(new HighScores(new SafeStorage(backend)).list()).toEqual([]);
    backend.setItem(
      'itsapie.highscores.v1',
      JSON.stringify([entry(5), { name: 1 }, null, { ...entry(9), progress: 0 }]),
    );
    expect(new HighScores(new SafeStorage(backend)).list().map((e) => e.score)).toEqual([5]);
  });

  it('works without localStorage (memory only)', () => {
    const hs = new HighScores(new SafeStorage(null));
    expect(hs.add(entry(10))).toBe(0);
    expect(hs.list()).toHaveLength(1);
  });
});

describe('summarizeRun', () => {
  it('records a finished run with per-level scores', () => {
    const run = new RunState();
    run.startLevel(1);
    run.addScore(1000);
    run.hit();
    run.tick(60_000);
    run.endLevel();
    run.startLevel(2);
    run.addScore(500);
    run.continueLevel();
    run.addScore(700);
    run.tick(30_500);
    const s = summarizeRun(run, true, new Date('2026-12-13T12:00:00Z'));
    expect(s).toEqual({
      score: 1700,
      levels: [
        { level: 1, score: 1000 },
        { level: 2, score: 700 },
      ],
      hits: 1,
      continues: 1,
      playTimeMs: 90_500,
      date: '2026-12-13T12:00:00.000Z',
      progress: 'finished',
    });
  });

  it('records the level reached when giving up', () => {
    const run = new RunState();
    run.startLevel(1);
    run.endLevel();
    run.startLevel(2);
    run.addScore(300);
    expect(summarizeRun(run, false)).toMatchObject({ progress: 2, score: 300 });
  });

  it('formats play time', () => {
    expect(formatPlayTime(0)).toBe('0:00');
    expect(formatPlayTime(754_900)).toBe('12:34');
    expect(formatPlayTime(3_725_000)).toBe('1:02:05');
  });
});
