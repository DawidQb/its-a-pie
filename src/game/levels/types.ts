import type { StringKey } from '../../i18n/i18n';
import type { CostumeDef } from '../entities/Enemy';
import type { WaveDef } from '../waves/types';

export interface ParallaxLayerDef {
  key: string;
  /** Scroll speed in px/s (0 = static). */
  speed: number;
}

export type BossId = 'apple' | 'currywurst' | 'diva';

export interface LevelDef {
  number: number;
  /** i18n key of the level name (title card: "Level N — name"). */
  name: StringKey;
  music: string;
  bossMusic: string;
  background: ParallaxLayerDef[];
  waves: WaveDef[];
  boss: BossId;
  /** Costume every pie wears in this level (PRD §9). */
  costume?: CostumeDef;
  /** Song-contest extras (L3): background scoreboard, stage lights, "12 points!" wave clears. */
  songContest?: boolean;
}
