/** Top-10 high scores in localStorage (PRD §10.3). Pure logic, no Phaser. */
import type { SafeStorage } from '../core/storage';

export const MAX_ENTRIES = 10;
export const MAX_NAME_LENGTH = 12;
const KEY = 'highscores.v1';
const NAME_KEY = 'lastName.v1';

/** How far the run got: 'finished', or the level the player gave up in. */
export type Progress = 'finished' | number;

export interface HighScoreEntry {
  name: string;
  score: number;
  /** ISO date-time of the run's end. */
  date: string;
  progress: Progress;
  continues: number;
}

/**
 * Cleans a typed name: letters of any alphabet (so Polish ą ć ę ł ń ó ś ź ż work), digits,
 * spaces and a little punctuation; trimmed, single spaces, at most 12 characters.
 */
export function sanitizeName(raw: string): string {
  const cleaned = raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} .'!_-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  return [...cleaned].slice(0, MAX_NAME_LENGTH).join('').trim();
}

function isEntry(v: unknown): v is HighScoreEntry {
  if (!v || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.name === 'string' &&
    typeof e.score === 'number' &&
    Number.isFinite(e.score) &&
    typeof e.date === 'string' &&
    (e.progress === 'finished' || (typeof e.progress === 'number' && e.progress >= 1)) &&
    typeof e.continues === 'number'
  );
}

export class HighScores {
  private entries: HighScoreEntry[];

  constructor(private readonly storage: SafeStorage) {
    const raw = storage.getJSON<unknown>(KEY);
    this.entries = (Array.isArray(raw) ? raw.filter(isEntry) : [])
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_ENTRIES);
  }

  list(): readonly HighScoreEntry[] {
    return this.entries;
  }

  /** True when a run with this score would enter the top 10. A zero score never does. */
  qualifies(score: number): boolean {
    if (score <= 0) return false;
    return this.entries.length < MAX_ENTRIES || score > this.entries[this.entries.length - 1].score;
  }

  /**
   * Adds an entry and saves the table. Ties rank below existing entries with the same score.
   * Returns the new entry's index (0-based), or -1 when it didn't make the top 10.
   */
  add(entry: HighScoreEntry): number {
    if (!this.qualifies(entry.score)) return -1;
    const clean = { ...entry, name: sanitizeName(entry.name) || '???' };
    let i = this.entries.findIndex((e) => e.score < clean.score);
    if (i === -1) i = this.entries.length;
    this.entries.splice(i, 0, clean);
    this.entries = this.entries.slice(0, MAX_ENTRIES);
    this.storage.setJSON(KEY, this.entries);
    this.lastName = clean.name;
    return i;
  }

  /** The name typed last time, pre-filled in the next name entry. */
  get lastName(): string {
    const n = this.storage.getJSON<unknown>(NAME_KEY);
    return typeof n === 'string' ? sanitizeName(n) : '';
  }

  set lastName(name: string) {
    this.storage.setJSON(NAME_KEY, sanitizeName(name));
  }
}
