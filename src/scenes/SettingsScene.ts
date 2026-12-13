import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { TextStyles, i18nText } from '../ui/text';
import { Button, LanguageSwitch, VolumeRow, keyboardMenu } from '../ui/widgets';

/**
 * Settings (PRD §4.2): music and SFX volume with on/off, and language. Every change is written
 * to localStorage straight away by the settings store, so there is no Save button.
 */
export class SettingsScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Settings);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    this.add.rectangle(cx, GAME_HEIGHT / 2, 820, 560, 0x4a1d4f, 0.95).setStrokeStyle(6, 0xff5fb4);
    i18nText(this, cx, 130, 'settings.title', TextStyles.title).setOrigin(0.5);
    i18nText(this, cx - 300, 430, 'settings.language', {
      ...TextStyles.body,
      fontSize: '28px',
    }).setOrigin(0, 0.5);

    let leaving = false;
    const back = () => {
      if (leaving) return;
      leaving = true;
      this.scene.start(SceneKeys.Menu);
    };
    const items = [
      new VolumeRow(this, cx, 250, 'music'),
      new VolumeRow(this, cx, 330, 'sfx'),
      new LanguageSwitch(this, cx + 90, 430),
      new Button(this, cx, 560, 'menu.back', back, { width: 300 }),
    ];
    keyboardMenu(this, items);
    this.input.keyboard?.on('keydown-ESC', back);
  }
}
