import { Img } from '../../assets/keys';
import type { FormationDef, PathDef } from '../waves/types';

export type EnemyTypeId =
  | 'apple'
  | 'blueberry'
  | 'pumpkin'
  | 'cream'
  | 'tart'
  | 'appleChunk'
  | 'meringue'
  | 'meringueSmall'
  | 'shielded';

export interface AttackDef {
  /** Seconds between attacks. */
  interval: number;
  /** Delay before the first attack once on screen. */
  firstDelay: number;
  /** Wind-up shown before firing, seconds. */
  telegraph: number;
  bullet: string;
  /** Bullet speed, px/s. Kept slow: the game is easy (PRD §7.4). */
  speed: number;
  /** Only attack while hovering on a 'stop' path. */
  onlyWhileHovering?: boolean;
}

export interface EnemyType {
  id: EnemyTypeId;
  texture: string;
  hp: number;
  points: number;
  /** Hitbox radius in px. */
  radius: number;
  /** Particle colours for the splat. */
  crust: number;
  filling: number;
  path: PathDef;
  formation?: FormationDef;
  /** Bonus for destroying a whole spawn group (Mini Tarts). */
  swarmBonus?: number;
  attack?: AttackDef;
  /** When destroyed, splits into smaller pies (Meringue Pie). */
  splitInto?: { type: EnemyTypeId; count: number };
  /** A pie-tin shield blocks shots from the front (Shielded Pie). */
  shield?: boolean;
}

/** The basic roster (PRD §9). */
export const ENEMY_TYPES: Record<EnemyTypeId, EnemyType> = {
  apple: {
    id: 'apple',
    texture: Img.EnemyApple,
    hp: 1,
    points: 100,
    radius: 34,
    crust: 0xe8a54b,
    filling: 0xf6d365,
    path: { kind: 'straight', speed: 230 },
  },
  blueberry: {
    id: 'blueberry',
    texture: Img.EnemyBlueberry,
    hp: 1,
    points: 150,
    radius: 34,
    crust: 0xe3a857,
    filling: 0x4b3fb5,
    path: { kind: 'sine', speed: 200, amp: 80, period: 2.4 },
  },
  pumpkin: {
    id: 'pumpkin',
    texture: Img.EnemyPumpkin,
    hp: 5,
    points: 300,
    radius: 44,
    crust: 0xc97a2b,
    filling: 0xf08a24,
    path: { kind: 'straight', speed: 110 },
  },
  cream: {
    id: 'cream',
    texture: Img.EnemyCream,
    hp: 2,
    points: 250,
    radius: 38,
    crust: 0xe3b072,
    filling: 0xfff6e0,
    path: { kind: 'stop', speed: 240, stopX: 1000, hold: 4.5, exitSpeed: 260 },
    attack: {
      interval: 2,
      firstDelay: 0.4,
      telegraph: 0.7,
      bullet: Img.BulletCream,
      speed: 230,
      onlyWhileHovering: true,
    },
  },
  tart: {
    id: 'tart',
    texture: Img.EnemyTart,
    hp: 1,
    points: 50,
    radius: 20,
    crust: 0xe8a54b,
    filling: 0xe4304f,
    path: { kind: 'straight', speed: 260 },
    formation: { kind: 'cluster', count: 6, spread: 34 },
    swarmBonus: 500,
  },
  /** Minion released by the Giant Apple Pie. */
  appleChunk: {
    id: 'appleChunk',
    texture: 'enemy-apple-chunk',
    hp: 1,
    points: 50,
    radius: 18,
    crust: 0xf6d365,
    filling: 0xd94f2b,
    path: { kind: 'straight', speed: 280 },
  },
  /** Level 3 only: splits into 2 small meringues when destroyed. */
  meringue: {
    id: 'meringue',
    texture: 'enemy-meringue',
    hp: 3,
    points: 200,
    radius: 38,
    crust: 0xe3a857,
    filling: 0xfff8f0,
    path: { kind: 'sine', speed: 170, amp: 60, period: 2.8 },
    splitInto: { type: 'meringueSmall', count: 2 },
  },
  meringueSmall: {
    id: 'meringueSmall',
    texture: 'enemy-meringue-small',
    hp: 1,
    points: 100,
    radius: 22,
    crust: 0xe3a857,
    filling: 0xfff8f0,
    path: { kind: 'straight', speed: 240 },
  },
  /** Level 3 only: blocks shots from the front; hit it from above, below, or with a bomb. */
  shielded: {
    id: 'shielded',
    texture: 'enemy-shielded',
    hp: 3,
    points: 350,
    radius: 38,
    crust: 0xd99a50,
    filling: 0x9b2d5a,
    path: { kind: 'sine', speed: 140, amp: 120, period: 3.4 },
    shield: true,
  },
};
