import type { StringKey } from '../../i18n/i18n';
import type { WaveDef } from '../waves/types';

export interface ParallaxLayerDef {
  key: string;
  /** Scroll speed in px/s (0 = static). */
  speed: number;
}

export interface LevelDef {
  number: number;
  /** i18n key of the title card. */
  title: StringKey;
  music: string;
  background: ParallaxLayerDef[];
  waves: WaveDef[];
}
