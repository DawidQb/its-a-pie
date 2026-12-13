import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio } from '../core/services';
import { TextStyles, i18nText } from '../ui/text';
import { Button, LanguageSwitch, VolumeRow, keyboardMenu } from '../ui/widgets';

export interface PauseData {
  onResume: () => void;
  onGiveUp: () => void;
}

/**
 * Pause menu (PRD §3, §10.2): resume, music and SFX volume, language, and "Give up" (with a
 * confirming second press). Opened by P/Esc, the touch pause button, or losing focus.
 */
export class PauseScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Pause);
  }

  create(data: PauseData): void {
    const cx = GAME_WIDTH / 2;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a0f2e, 0.7).setOrigin(0);
    this.add.rectangle(cx, GAME_HEIGHT / 2, 760, 600, 0x4a1d4f, 0.95).setStrokeStyle(6, 0xff5fb4);
    i18nText(this, cx, 110, 'pause.title', TextStyles.title).setOrigin(0.5);
    audio().pauseMusic();

    let done = false;
    const resume = () => {
      if (done) return;
      done = true;
      audio().resumeMusic();
      this.scene.stop();
      data.onResume();
    };
    let confirming = false;
    const giveUp = new Button(
      this,
      cx,
      590,
      'pause.giveUp',
      () => {
        if (!confirming) {
          confirming = true;
          giveUp.setLabel('pause.giveUpConfirm');
          this.time.delayedCall(3000, () => {
            confirming = false;
            if (giveUp.active) giveUp.setLabel('pause.giveUp');
          });
          return;
        }
        done = true;
        audio().resumeMusic();
        this.scene.stop();
        data.onGiveUp();
      },
      { width: 380, fontSize: 30 },
    );

    const items = [
      new Button(this, cx, 210, 'pause.resumeButton', resume, { width: 380 }),
      new VolumeRow(this, cx, 310, 'music'),
      new VolumeRow(this, cx, 380, 'sfx'),
      new LanguageSwitch(this, cx, 460),
      giveUp,
    ];
    keyboardMenu(this, items);
    i18nText(this, cx, 665, 'pause.resume', { ...TextStyles.body, fontSize: '22px' }).setOrigin(
      0.5,
    );

    // P/Esc resume. Ignore the very press that opened the menu.
    this.time.delayedCall(100, () => {
      this.input.keyboard?.on('keydown-P', resume);
      this.input.keyboard?.on('keydown-ESC', resume);
    });
  }
}
