import type { EnemyTypeId } from '../enemies/enemyTypes';
import type { PowerUpId } from '../powerups';

/** Movement over time from the spawn point. Speeds are px/s, times are seconds. */
export type PathDef =
  | { kind: 'straight'; speed?: number }
  | { kind: 'sine'; speed?: number; amp?: number; period?: number }
  /** Curves vertically by `rise` px (positive = down) while crossing the screen. */
  | { kind: 'swoop'; speed?: number; rise: number; duration?: number }
  /** Flies in to `stopX`, hovers for `hold`, then leaves left. */
  | { kind: 'stop'; speed?: number; stopX: number; hold: number; exitSpeed?: number };

export type FormationDef =
  | { kind: 'single' }
  /** Vertical line, all at once. */
  | { kind: 'column'; count: number; spacing?: number }
  /** One after another along the same path (great with sine). */
  | { kind: 'train'; count: number; gap?: number }
  /** Arrow pointing left. */
  | { kind: 'v'; count: number; spacing?: number }
  /** Loose cluster, for swarms. */
  | { kind: 'cluster'; count: number; spread?: number };

export interface SpawnDef {
  type: EnemyTypeId;
  /** Seconds after the wave starts. */
  delay?: number;
  /** Vertical position, 0 = top of the playfield, 1 = bottom. */
  y: number;
  path?: PathDef;
  formation?: FormationDef;
  /** Bonus for destroying every member of this spawn (defaults to the type's swarm bonus). */
  swarmBonus?: number;
  /** Guaranteed drop from every member ('random' = any power-up). */
  drop?: PowerUpId | 'random';
}

export interface WaveDef {
  /** Seconds after the level starts (active play time). */
  at: number;
  spawns: SpawnDef[];
  /** Bonus for destroying every enemy in the wave. Defaults to WAVE_CLEAR_BONUS. */
  bonus?: number;
}

export const WAVE_CLEAR_BONUS = 250;
