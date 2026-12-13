import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio } from '../core/services';
import { TextStyles, i18nText } from '../ui/text';

/** Minimal pause overlay. The full pause menu (with Give up) comes in ticket #6. */
export class PauseScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Pause);
  }

  create(): void {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a0f2e, 0.6).setOrigin(0);
    i18nText(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 'pause.title', TextStyles.title).setOrigin(
      0.5,
    );
    i18nText(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50, 'pause.resume', TextStyles.body).setOrigin(
      0.5,
    );
    audio().pauseMusic();
    const resume = () => {
      audio().resumeMusic();
      this.scene.resume(SceneKeys.Game);
      this.scene.stop();
    };
    this.input.keyboard?.once('keydown-P', resume);
    this.input.keyboard?.once('keydown-ESC', resume);
  }
}
