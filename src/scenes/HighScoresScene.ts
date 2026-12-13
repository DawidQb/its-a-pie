import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { TextStyles, i18nText } from '../ui/text';
import { Button, keyboardMenu } from '../ui/widgets';

/** High-score table. Scores are recorded from ticket #11 on; until then the list is empty. */
export class HighScoresScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.HighScores);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    this.add.rectangle(cx, GAME_HEIGHT / 2, 820, 600, 0x4a1d4f, 0.95).setStrokeStyle(6, 0xff5fb4);
    i18nText(this, cx, 110, 'highScores.title', TextStyles.title).setOrigin(0.5);
    i18nText(this, cx, 330, 'highScores.empty', {
      ...TextStyles.body,
      fontSize: '28px',
      wordWrap: { width: 640 },
      align: 'center',
    }).setOrigin(0.5);
    let leaving = false;
    const back = () => {
      if (leaving) return;
      leaving = true;
      this.scene.start(SceneKeys.Menu);
    };
    keyboardMenu(this, [new Button(this, cx, 590, 'menu.back', back, { width: 300 })]);
    this.input.keyboard?.on('keydown-ESC', back);
  }
}
