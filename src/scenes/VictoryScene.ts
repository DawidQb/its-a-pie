import Phaser from 'phaser';
import { Img, Music } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio } from '../core/services';
import type { RunSummary } from '../game/runSummary';
import { TextStyles, i18nText } from '../ui/text';
import { Button, keyboardMenu } from '../ui/widgets';

const CONFETTI_COLORS = [0xff5fb4, 0xffe14f, 0x4fe3ff, 0x9dff4f, 0xffffff, 0xc58bff];

/** Victory (PRD §5.2): "The sugar is back!", confetti and Żelka celebrating, then results. */
export class VictoryScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Victory);
  }

  create(summary: RunSummary): void {
    const cx = GAME_WIDTH / 2;
    this.cameras.main.setBackgroundColor('#ffd1ea');
    this.cameras.main.fadeIn(500, 255, 255, 255);
    audio().playMusic(Music.Victory, { loop: false });

    // Soft sunburst behind Żelka (slow rotation, no flashing).
    const rays = this.add.graphics({ x: cx, y: 400 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      rays.fillStyle(i % 2 ? 0xffe6f3 : 0xffb8dd, 1);
      rays.slice(0, 0, 900, a, a + Math.PI / 16 + 0.001, false).fillPath();
    }
    this.tweens.add({ targets: rays, angle: 360, duration: 40000, repeat: -1 });

    const zelka = this.add.image(cx, 760, Img.ZelkaVictory).setScale(1.5);
    this.tweens.add({
      targets: zelka,
      y: 420,
      duration: 900,
      ease: 'Back.Out',
      onComplete: () =>
        this.tweens.add({
          targets: zelka,
          y: 395,
          angle: { from: -4, to: 4 },
          duration: 700,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.InOut',
        }),
    });

    const title = i18nText(this, cx, 110, 'victory.title', {
      ...TextStyles.title,
      fontSize: '84px',
    })
      .setOrigin(0.5)
      .setScale(0);
    this.tweens.add({ targets: title, scale: 1, duration: 700, delay: 300, ease: 'Back.Out' });
    i18nText(this, cx, 190, 'victory.subtitle', {
      ...TextStyles.body,
      fontSize: '30px',
    }).setOrigin(0.5);

    // Confetti from two cannons at the bottom corners, then a gentle rain from the top.
    const confetti = (x: number, angle: { min: number; max: number }) =>
      this.add.particles(x, GAME_HEIGHT + 10, Img.Confetti, {
        angle,
        speed: { min: 650, max: 1050 },
        gravityY: 600,
        lifespan: 4000,
        rotate: { start: 0, end: 720 },
        scale: { min: 0.6, max: 1.1 },
        tint: CONFETTI_COLORS,
        quantity: 70,
        emitting: false,
      });
    const left = confetti(0, { min: -75, max: -50 });
    const right = confetti(GAME_WIDTH, { min: -130, max: -105 });
    this.time.delayedCall(250, () => (left.explode(), right.explode()));
    this.add.particles(0, -20, Img.Confetti, {
      x: { min: 0, max: GAME_WIDTH },
      speedY: { min: 80, max: 160 },
      speedX: { min: -40, max: 40 },
      rotate: { start: 0, end: 360 },
      lifespan: 7000,
      frequency: 90,
      scale: { min: 0.5, max: 0.9 },
      tint: CONFETTI_COLORS,
    });

    let leaving = false;
    const next = () => {
      if (leaving) return;
      leaving = true;
      this.scene.start(SceneKeys.Results, summary);
    };
    // The button appears after a moment so a held key from the boss fight can't skip this.
    this.time.delayedCall(1500, () => {
      const b = new Button(this, cx, 640, 'victory.continue', next, { width: 320 });
      b.setAlpha(0);
      this.tweens.add({ targets: b, alpha: 1, duration: 300 });
      keyboardMenu(this, [b]);
    });
  }
}
