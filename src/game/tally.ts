/** Level-cleared tally (PRD §4.3, §10.1). Pure logic. */
import type { LevelStats } from './RunState';

export const NO_HIT_BONUS = 3000;

export interface Tally {
  /** Points from pies and wave bonuses (excluding the boss). */
  pies: number;
  boss: number;
  hits: number;
  noHitBonus: number;
  /** Bonuses still to add to the score (boss points were added at the defeat). */
  bonusToAdd: number;
  /** Everything earned in the level. */
  levelTotal: number;
}

/**
 * @param stats the level's stats, before `endLevel()`
 * @param score the current run score (already includes the boss points)
 */
export function computeTally(stats: LevelStats, score: number, bossPoints: number): Tally {
  const earned = score - stats.startScore;
  const noHitBonus = stats.hits === 0 ? NO_HIT_BONUS : 0;
  const bonusToAdd = noHitBonus;
  return {
    pies: earned - bossPoints,
    boss: bossPoints,
    hits: stats.hits,
    noHitBonus,
    bonusToAdd,
    levelTotal: earned + bonusToAdd,
  };
}
