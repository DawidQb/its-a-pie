import Phaser from 'phaser';
import { Img } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { TextStyles } from '../ui/text';
import { POWERUP_TEXTURE } from './entities/Pickup';
import { MAX_BOMBS, POWERUP_DURATION_MS, type ActivePowerUp } from './powerups';
import { MAX_HEARTS } from './RunState';

const DEPTH = 100;

export interface HudState {
  score: number;
  hearts: number;
  bombs: number;
  powerUps: ActivePowerUp[];
}

/**
 * HUD (PRD §11): hearts and bombs top-left, score top-centre, active power-ups with timers
 * top-right (left of the touch pause button), boss bar with name at the bottom.
 */
export class Hud {
  private readonly hearts: Phaser.GameObjects.Image[];
  private readonly bombs: Phaser.GameObjects.Image[];
  private readonly score: Phaser.GameObjects.Text;
  private readonly powerSlots: {
    icon: Phaser.GameObjects.Image;
    ring: Phaser.GameObjects.Graphics;
  }[];
  private readonly boss: {
    container: Phaser.GameObjects.Container;
    bar: Phaser.GameObjects.Graphics;
    name: Phaser.GameObjects.Text;
    shown: number;
    target: number;
  };
  private shownScore = 0;
  private last = { hearts: MAX_HEARTS, bombs: 0, powerKey: '' };

  constructor(private readonly scene: Phaser.Scene) {
    this.hearts = Array.from({ length: MAX_HEARTS }, (_, i) =>
      scene.add.image(40 + i * 46, 40, Img.HudHeart).setDepth(DEPTH),
    );
    this.bombs = Array.from({ length: MAX_BOMBS }, (_, i) =>
      scene.add
        .image(38 + i * 40, 86, Img.HudBomb)
        .setDepth(DEPTH)
        .setVisible(false),
    );
    this.score = scene.add
      .text(GAME_WIDTH / 2, 36, '0', TextStyles.hud)
      .setOrigin(0.5)
      .setDepth(DEPTH);
    this.powerSlots = Array.from({ length: 3 }, (_, i) => {
      const x = GAME_WIDTH - 140 - i * 70;
      return {
        ring: scene.add.graphics({ x, y: 44 }).setDepth(DEPTH),
        icon: scene.add
          .image(x, 44, POWERUP_TEXTURE.triple)
          .setScale(0.75)
          .setDepth(DEPTH + 1)
          .setVisible(false),
      };
    });

    const barW = 560;
    const bar = scene.add.graphics();
    const name = scene.add
      .text(0, -30, '', { ...TextStyles.body, fontSize: '26px' })
      .setOrigin(0.5);
    const frame = scene.add.graphics();
    frame
      .fillStyle(0x3b1033, 0.85)
      .fillRoundedRect(-barW / 2 - 6, -12, barW + 12, 30, 15)
      .lineStyle(4, 0xffffff)
      .strokeRoundedRect(-barW / 2 - 6, -12, barW + 12, 30, 15);
    const container = scene.add
      .container(GAME_WIDTH / 2, GAME_HEIGHT - 34, [frame, bar, name])
      .setDepth(DEPTH)
      .setVisible(false);
    this.boss = { container, bar, name, shown: 1, target: 1 };
  }

  update(s: HudState, dt: number): void {
    if (s.hearts !== this.last.hearts) {
      this.hearts.forEach((h, i) => h.setTexture(i < s.hearts ? Img.HudHeart : Img.HudHeartEmpty));
      const changed = this.hearts[Math.min(s.hearts, this.last.hearts)];
      if (changed) this.pop(changed);
      this.last.hearts = s.hearts;
    }
    if (s.bombs !== this.last.bombs) {
      this.bombs.forEach((b, i) => b.setVisible(i < s.bombs));
      if (s.bombs > this.last.bombs) this.pop(this.bombs[s.bombs - 1]);
      this.last.bombs = s.bombs;
    }
    this.updatePowerUps(s.powerUps);
    this.updateScore(s.score, dt);
    this.updateBoss(dt);
  }

  showBoss(name: string): void {
    this.boss.name.setText(name);
    this.boss.shown = 0;
    this.boss.target = 1;
    this.boss.container.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this.boss.container, alpha: 1, duration: 400 });
  }

  setBossHealth(fraction: number): void {
    this.boss.target = Phaser.Math.Clamp(fraction, 0, 1);
  }

  hideBoss(): void {
    this.scene.tweens.add({
      targets: this.boss.container,
      alpha: 0,
      duration: 400,
      onComplete: () => this.boss.container.setVisible(false),
    });
  }

  private pop(target: Phaser.GameObjects.Image): void {
    this.scene.tweens.add({ targets: target, scale: { from: 1.6, to: 1 }, duration: 300 });
  }

  private updatePowerUps(list: ActivePowerUp[]): void {
    const key = list.map((p) => p.id).join(',');
    this.powerSlots.forEach((slot, i) => {
      const p = list[i];
      slot.ring.clear();
      if (!p) {
        slot.icon.setVisible(false);
        return;
      }
      if (key !== this.last.powerKey) slot.icon.setTexture(POWERUP_TEXTURE[p.id]).setVisible(true);
      if (p.remainingMs !== null) {
        const f = p.remainingMs / POWERUP_DURATION_MS;
        // Blink during the last 2 seconds.
        slot.icon.setAlpha(p.remainingMs < 2000 && Math.floor(p.remainingMs / 150) % 2 ? 0.4 : 1);
        slot.ring
          .lineStyle(7, 0x3b1033, 0.6)
          .strokeCircle(0, 0, 30)
          .lineStyle(5, 0xffe14f)
          .beginPath()
          .arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f)
          .strokePath();
      } else {
        slot.icon.setAlpha(1);
      }
    });
    this.last.powerKey = key;
  }

  private updateScore(score: number, dt: number): void {
    if (this.shownScore === score) return;
    const diff = score - this.shownScore;
    const step = Math.sign(diff) * Math.max(1, Math.abs(diff) * Math.min(1, dt * 12));
    this.shownScore = Math.abs(step) >= Math.abs(diff) ? score : Math.round(this.shownScore + step);
    this.score.setText(this.shownScore.toLocaleString('pl-PL'));
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b.container.visible) return;
    b.shown += (b.target - b.shown) * Math.min(1, dt * 6);
    const w = 560;
    b.bar.clear();
    if (b.shown > 0.002) {
      b.bar.fillStyle(0xff3d6e).fillRoundedRect(-w / 2, -8, w * b.shown, 22, 11);
      b.bar
        .fillStyle(0xffffff, 0.35)
        .fillRoundedRect(-w / 2 + 6, -5, Math.max(0, w * b.shown - 12), 6, 3);
    }
  }
}
