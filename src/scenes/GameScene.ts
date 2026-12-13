import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';

/** Gameplay (placeholder). */
export class GameScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Game);
  }

  create(): void {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x87ceeb).setOrigin(0);
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Game scene', {
        fontFamily: 'sans-serif',
        fontSize: '48px',
        color: '#2a0f2e',
      })
      .setOrigin(0.5);
  }
}
