import Phaser from 'phaser';
import { SceneKeys } from '../config';

/** Loads all assets and shows progress. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Preload);
  }

  create(): void {
    this.scene.start(SceneKeys.Menu);
  }
}
