import { LEVEL_1 } from './level1';
import { LEVEL_2 } from './level2';
import type { LevelDef } from './types';

/** All levels in play order. */
export const LEVELS: LevelDef[] = [LEVEL_1, LEVEL_2];

export function levelByNumber(n: number): LevelDef {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, n - 1))];
}
