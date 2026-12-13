import Phaser from 'phaser';
import type { PowerUpId } from '../powerups';

export const POWERUP_TEXTURE: Record<PowerUpId, string> = {
  triple: 'pu-triple',
  rush: 'pu-rush',
  shield: 'pu-shield',
  heart: 'pu-heart',
  bomb: 'pu-bomb',
};

const DRIFT = 90;

/** A pooled power-up pickup: drifts left and bobs gently. */
export class Pickup extends Phaser.GameObjects.Image {
  kind: PowerUpId = 'triple';
  readonly radius = 34;
  private age = 0;
  private y0 = 0;

  drop(kind: PowerUpId, x: number, y: number): this {
    this.kind = kind;
    this.age = 0;
    this.y0 = Phaser.Math.Clamp(y, 120, 650);
    this.setTexture(POWERUP_TEXTURE[kind])
      .setPosition(x, this.y0)
      .setActive(true)
      .setVisible(true)
      .setScale(0.2)
      .setAlpha(1);
    this.scene.tweens.add({ targets: this, scale: 1, duration: 300, ease: 'Back.Out' });
    return this;
  }

  step(dt: number): void {
    this.age += dt;
    this.x -= DRIFT * dt;
    this.y = this.y0 + Math.sin(this.age * 3) * 12;
    this.rotation = Math.sin(this.age * 2) * 0.12;
    if (this.x < -60) this.kill();
  }

  kill(): void {
    this.setActive(false).setVisible(false);
  }
}
