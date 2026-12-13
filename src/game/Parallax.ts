import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import type { ParallaxLayerDef } from './levels/types';

/** Data-driven parallax: each layer is a horizontally tiling image with its own speed. */
export class Parallax {
  private readonly layers: { sprite: Phaser.GameObjects.TileSprite; speed: number }[];

  constructor(scene: Phaser.Scene, defs: ParallaxLayerDef[], depth = -100) {
    this.layers = defs.map((def, i) => ({
      sprite: scene.add
        .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, def.key)
        .setOrigin(0)
        .setDepth(depth + i),
      speed: def.speed,
    }));
  }

  update(dt: number, speedFactor = 1): void {
    for (const l of this.layers) l.sprite.tilePositionX += l.speed * dt * speedFactor;
  }
}
