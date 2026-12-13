import Phaser from 'phaser';
import { Img } from '../assets/keys';
import { GAME_WIDTH } from '../config';
import { TextStyles } from '../ui/text';
import { MAX_HEARTS } from './RunState';

/** Minimal HUD for the core loop: hearts and score. The full HUD comes with ticket #5. */
export class Hud {
  private readonly hearts: Phaser.GameObjects.Image[];
  private readonly score: Phaser.GameObjects.Text;
  private shownScore = 0;
  private lastHearts = MAX_HEARTS;

  constructor(private readonly scene: Phaser.Scene) {
    this.hearts = Array.from({ length: MAX_HEARTS }, (_, i) =>
      scene.add
        .image(40 + i * 46, 40, Img.HudHeart)
        .setDepth(100)
        .setScrollFactor(0),
    );
    this.score = scene.add
      .text(GAME_WIDTH / 2, 36, '0', TextStyles.hud)
      .setOrigin(0.5)
      .setDepth(100);
  }

  update(score: number, hearts: number, dt: number): void {
    if (hearts !== this.lastHearts) {
      this.hearts.forEach((h, i) => h.setTexture(i < hearts ? Img.HudHeart : Img.HudHeartEmpty));
      if (hearts < this.lastHearts) {
        const lost = this.hearts[hearts];
        if (lost)
          this.scene.tweens.add({ targets: lost, scale: { from: 1.6, to: 1 }, duration: 300 });
      }
      this.lastHearts = hearts;
    }
    // Count up smoothly towards the real score.
    if (this.shownScore !== score) {
      const diff = score - this.shownScore;
      const step = Math.sign(diff) * Math.max(1, Math.abs(diff) * Math.min(1, dt * 12));
      this.shownScore =
        Math.abs(step) >= Math.abs(diff) ? score : Math.round(this.shownScore + step);
      this.score.setText(this.shownScore.toLocaleString('pl-PL'));
    }
  }
}
