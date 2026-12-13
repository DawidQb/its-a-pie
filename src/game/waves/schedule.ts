import { ENEMY_TYPES, type EnemyType } from '../enemies/enemyTypes';
import { formationMembers } from './formations';
import type { PowerUpId } from '../powerups';
import type { PathDef, WaveDef } from './types';
import { WAVE_CLEAR_BONUS } from './types';
import type { WaveTracker } from './WaveTracker';

/** Playfield vertical range that spawn `y` (0..1) maps to. */
export const PLAYFIELD = { top: 110, bottom: 660 };
export const SPAWN_X = 1280 + 70;

export interface ScheduledSpawn {
  /** Level time in seconds. */
  time: number;
  type: EnemyType;
  path: PathDef;
  x: number;
  y: number;
  groups: string[];
  drop?: PowerUpId | 'random';
}

/**
 * Expands a wave script into individual spawns sorted by time, and registers each wave (and
 * each swarm) with the tracker so clear bonuses can be paid.
 */
export function buildSchedule(
  waves: WaveDef[],
  tracker: WaveTracker,
  prefix = '',
): ScheduledSpawn[] {
  const out: ScheduledSpawn[] = [];
  waves.forEach((wave, wi) => {
    const waveId = `${prefix}w${wi}`;
    let waveTotal = 0;
    wave.spawns.forEach((spawn, si) => {
      const type = ENEMY_TYPES[spawn.type];
      const members = formationMembers(spawn.formation ?? type.formation);
      const swarmBonus = spawn.swarmBonus ?? type.swarmBonus;
      const groups = [waveId];
      if (swarmBonus && members.length > 1) {
        const swarmId = `${waveId}s${si}`;
        tracker.add(swarmId, 'swarm', members.length, swarmBonus);
        groups.push(swarmId);
      }
      const baseY = PLAYFIELD.top + (PLAYFIELD.bottom - PLAYFIELD.top) * spawn.y;
      for (const m of members) {
        out.push({
          time: wave.at + (spawn.delay ?? 0) + m.delay,
          type,
          path: spawn.path ?? type.path,
          x: SPAWN_X + m.dx,
          y: baseY + m.dy,
          groups,
          drop: spawn.drop,
        });
      }
      waveTotal += members.length;
    });
    tracker.add(waveId, 'wave', waveTotal, wave.bonus ?? WAVE_CLEAR_BONUS);
  });
  return out.sort((a, b) => a.time - b.time);
}
