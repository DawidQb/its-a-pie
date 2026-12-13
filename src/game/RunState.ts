/** Score, hearts and per-level stats for one run. Pure logic, no Phaser. */
export const MAX_HEARTS = 5;

export interface LevelStats {
  level: number;
  /** Score when the level (last) started; a continue resets the score to this. */
  startScore: number;
  /** Points gained in the level (set when the level ends). */
  score: number;
  hits: number;
  continues: number;
  /** Active play time only: pauses and game-over screens don't count. */
  playTimeMs: number;
  /** Hits taken in the current attempt (for the no-hit bonus). */
  attemptHits: number;
}

export class RunState {
  score = 0;
  hearts = MAX_HEARTS;
  readonly levels: LevelStats[] = [];

  get current(): LevelStats | undefined {
    return this.levels[this.levels.length - 1];
  }

  get totalHits(): number {
    return this.levels.reduce((n, l) => n + l.hits, 0);
  }

  get totalContinues(): number {
    return this.levels.reduce((n, l) => n + l.continues, 0);
  }

  get totalPlayTimeMs(): number {
    return this.levels.reduce((n, l) => n + l.playTimeMs, 0);
  }

  startLevel(level: number): void {
    this.hearts = MAX_HEARTS;
    this.levels.push({
      level,
      startScore: this.score,
      score: 0,
      hits: 0,
      continues: 0,
      playTimeMs: 0,
      attemptHits: 0,
    });
  }

  addScore(points: number): void {
    this.score += Math.max(0, Math.round(points));
  }

  /** Takes one heart. Returns true when the player is out of hearts. */
  hit(): boolean {
    if (this.hearts <= 0) return true;
    this.hearts -= 1;
    const l = this.current;
    if (l) {
      l.hits += 1;
      l.attemptHits += 1;
    }
    return this.hearts <= 0;
  }

  /** Adds a heart. Returns false when already at full health. */
  heal(): boolean {
    if (this.hearts >= MAX_HEARTS) return false;
    this.hearts += 1;
    return true;
  }

  /** Restarts the current level: score back to the level start, full hearts. */
  continueLevel(): void {
    const l = this.current;
    if (!l) return;
    this.score = l.startScore;
    this.hearts = MAX_HEARTS;
    l.continues += 1;
    l.attemptHits = 0;
  }

  /** Adds active play time. */
  tick(ms: number): void {
    const l = this.current;
    if (l) l.playTimeMs += ms;
  }

  endLevel(): LevelStats | undefined {
    const l = this.current;
    if (l) l.score = this.score - l.startScore;
    return l;
  }
}
