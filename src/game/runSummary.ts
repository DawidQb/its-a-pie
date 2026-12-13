/** What the results screen shows for one run (PRD §10.2). Pure logic, no Phaser. */
import type { RunState } from './RunState';
import type { Progress } from './highScores';

export interface RunSummary {
  score: number;
  levels: { level: number; score: number }[];
  hits: number;
  continues: number;
  playTimeMs: number;
  /** ISO date-time the run ended. */
  date: string;
  progress: Progress;
}

/**
 * Summarises a run that ended, by winning (`finished`) or by giving up. The level in progress is
 * closed first, so its points so far count towards its row.
 */
export function summarizeRun(run: RunState, finished: boolean, now = new Date()): RunSummary {
  run.endLevel();
  return {
    score: run.score,
    levels: run.levels.map((l) => ({ level: l.level, score: l.score })),
    hits: run.totalHits,
    continues: run.totalContinues,
    playTimeMs: run.totalPlayTimeMs,
    date: now.toISOString(),
    progress: finished ? 'finished' : (run.current?.level ?? 1),
  };
}

/** Play time as m:ss (or h:mm:ss past an hour). */
export function formatPlayTime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
