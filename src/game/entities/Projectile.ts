import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';

const MARGIN = 80;

/** A pooled straight-moving projectile: Żelka's puffs and enemy bullets alike. */
export class Projectile extends Phaser.GameObjects.Image {
  vx = 0;
  vy = 0;
  radius = 10;
  spin = 0;

  fire(texture: string, x: number, y: number, vx: number, vy: number, radius: number): this {
    this.setTexture(texture).setPosition(x, y).setActive(true).setVisible(true);
    this.setScale(1).setAlpha(1).setRotation(0);
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    return this;
  }

  step(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.spin) this.rotation += this.spin * dt;
    if (
      this.x < -MARGIN ||
      this.x > GAME_WIDTH + MARGIN ||
      this.y < -MARGIN ||
      this.y > GAME_HEIGHT + MARGIN
    ) {
      this.kill();
    }
  }

  kill(): void {
    this.setActive(false).setVisible(false);
  }
}
