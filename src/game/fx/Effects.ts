import Phaser from 'phaser';
import { Img } from '../../assets/keys';
import { TextStyles } from '../../ui/text';

/** Splats, crumbs, filling drops and score popups. Everything is pooled. */
export class Effects {
  private readonly splats: Phaser.GameObjects.Group;
  private readonly popups: Phaser.GameObjects.Group;
  private readonly crumbs: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly drops: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly sparkles: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(private readonly scene: Phaser.Scene) {
    this.splats = scene.add.group({ classType: Phaser.GameObjects.Image, maxSize: 24 });
    this.popups = scene.add.group({ classType: Phaser.GameObjects.Text, maxSize: 24 });
    const common = {
      emitting: false,
      lifespan: { min: 450, max: 800 },
      gravityY: 900,
      rotate: { min: 0, max: 360 },
    };
    this.crumbs = scene.add
      .particles(0, 0, Img.Crumb, {
        ...common,
        speed: { min: 150, max: 420 },
        scale: { start: 1.1, end: 0.5 },
      })
      .setDepth(30);
    this.drops = scene.add
      .particles(0, 0, Img.Drop, {
        ...common,
        speed: { min: 100, max: 360 },
        scale: { start: 1.3, end: 0.3 },
      })
      .setDepth(30);
    this.sparkles = scene.add
      .particles(0, 0, Img.Sparkle, {
        emitting: false,
        lifespan: 500,
        speed: { min: 40, max: 160 },
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
      })
      .setDepth(31);
  }

  /** A pie bursting: filling splat, crumbs and drops in the pie's colours. */
  splat(x: number, y: number, crust: number, filling: number, size = 1): void {
    const img = this.splats.get(x, y, Img.Splat) as Phaser.GameObjects.Image | null;
    if (img) {
      img
        .setActive(true)
        .setVisible(true)
        .setDepth(29)
        .setTint(filling)
        .setAlpha(1)
        .setScale(0.3 * size)
        .setRotation(Math.random() * Math.PI * 2);
      this.scene.tweens.add({
        targets: img,
        scale: 1.15 * size,
        duration: 140,
        ease: 'Back.Out',
        onComplete: () =>
          this.scene.tweens.add({
            targets: img,
            alpha: 0,
            scale: 1.3 * size,
            duration: 380,
            onComplete: () => this.splats.killAndHide(img),
          }),
      });
    }
    this.crumbs.setParticleTint(crust).explode(Math.round(10 * size), x, y);
    this.drops.setParticleTint(filling).explode(Math.round(8 * size), x, y);
  }

  /** Sprinkle Bomb: an expanding ring of sprinkles and a soft single flash (no strobing). */
  bombBlast(x: number, y: number): void {
    const ring = this.scene.add.graphics({ x, y }).setDepth(40);
    const state = { r: 20, a: 1 };
    this.scene.tweens.add({
      targets: state,
      r: 1500,
      a: 0,
      duration: 700,
      ease: 'Cubic.Out',
      onUpdate: () => {
        ring.clear();
        ring.lineStyle(40, 0xffd1ea, state.a * 0.7).strokeCircle(0, 0, state.r);
        ring.lineStyle(12, 0xffffff, state.a).strokeCircle(0, 0, state.r);
      },
      onComplete: () => ring.destroy(),
    });
    const veil = this.scene.add
      .rectangle(0, 0, this.scene.scale.width, this.scene.scale.height, 0xffffff, 0.35)
      .setOrigin(0)
      .setDepth(39);
    this.scene.tweens.add({
      targets: veil,
      alpha: 0,
      duration: 450,
      onComplete: () => veil.destroy(),
    });
    for (let i = 0; i < 8; i++) {
      this.sparkle(x + Math.cos(i) * 200 * (1 + (i % 3)), y + Math.sin(i * 2) * 200, 6);
    }
  }

  sparkle(x: number, y: number, count = 8): void {
    this.sparkles.explode(count, x, y);
  }

  /** Floating text, e.g. "+150". */
  popup(x: number, y: number, text: string, opts: { color?: string; size?: number } = {}): void {
    const t = this.popups.get(x, y) as Phaser.GameObjects.Text | null;
    if (!t) return;
    t.setStyle({
      ...TextStyles.hud,
      fontSize: `${opts.size ?? 28}px`,
      color: opts.color ?? '#ffffff',
      strokeThickness: 6,
    });
    t.setText(text)
      .setOrigin(0.5)
      .setActive(true)
      .setVisible(true)
      .setDepth(60)
      .setAlpha(1)
      .setScale(0.6);
    this.scene.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.Out' });
    this.scene.tweens.add({
      targets: t,
      y: y - 60,
      alpha: 0,
      delay: 450,
      duration: 500,
      onComplete: () => this.popups.killAndHide(t),
    });
  }
}
