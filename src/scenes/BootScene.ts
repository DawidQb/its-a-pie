import Phaser from 'phaser';
import { SceneKeys } from '../config';

/** First scene: minimal setup before anything is loaded. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Boot);
  }

  create(): void {
    this.scene.start(SceneKeys.Preload);
  }
}
