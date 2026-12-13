import { LEVEL_1 } from './level1';
import type { LevelDef } from './types';

/** All levels in play order. */
export const LEVELS: LevelDef[] = [LEVEL_1];

export function levelByNumber(n: number): LevelDef {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, n - 1))];
}
