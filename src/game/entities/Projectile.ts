import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';

const MARGIN = 80;

export interface ProjectileOptions {
  /** Downward acceleration in px/s² (arcs). */
  ay?: number;
  /** Max turn rate towards the target in rad/s (homing). */
  homing?: number;
  /** Seconds the projectile keeps homing before flying straight. */
  homingTime?: number;
  /** Rotation speed in rad/s. */
  spin?: number;
  /** Seconds before it disappears on its own. */
  life?: number;
  /** Face the direction of travel. */
  faceVelocity?: boolean;
}

/**
 * A pooled projectile: Żelka's puffs and enemy bullets alike. Straight by default; can arc
 * (gravity), home in (limited turn rate) and expire.
 */
export class Projectile extends Phaser.GameObjects.Image {
  vx = 0;
  vy = 0;
  radius = 10;
  spin = 0;
  private ay = 0;
  private homing = 0;
  private homingLeft = 0;
  private life = Infinity;
  private faceVelocity = false;

  fire(
    texture: string,
    x: number,
    y: number,
    vx: number,
    vy: number,
    radius: number,
    opts: ProjectileOptions = {},
  ): this {
    this.setTexture(texture).setPosition(x, y).setActive(true).setVisible(true);
    this.setScale(1).setAlpha(1).setRotation(0);
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.ay = opts.ay ?? 0;
    this.homing = opts.homing ?? 0;
    this.homingLeft = opts.homingTime ?? Infinity;
    this.spin = opts.spin ?? 0;
    this.life = opts.life ?? Infinity;
    this.faceVelocity = opts.faceVelocity ?? false;
    return this;
  }

  step(dt: number, target?: { x: number; y: number }): void {
    if (this.homing > 0 && this.homingLeft > 0 && target) {
      this.homingLeft -= dt;
      const speed = Math.hypot(this.vx, this.vy);
      const current = Math.atan2(this.vy, this.vx);
      const wanted = Math.atan2(target.y - this.y, target.x - this.x);
      const diff = Phaser.Math.Angle.Wrap(wanted - current);
      const turn = Phaser.Math.Clamp(diff, -this.homing * dt, this.homing * dt);
      this.vx = Math.cos(current + turn) * speed;
      this.vy = Math.sin(current + turn) * speed;
    }
    this.vy += this.ay * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.faceVelocity) this.rotation = Math.atan2(this.vy, this.vx);
    else if (this.spin) this.rotation += this.spin * dt;
    this.life -= dt;
    if (
      this.life <= 0 ||
      this.x < -MARGIN ||
      this.x > GAME_WIDTH + MARGIN ||
      this.y < -MARGIN * 3 ||
      this.y > GAME_HEIGHT + MARGIN
    ) {
      this.kill();
    }
  }

  kill(): void {
    this.setActive(false).setVisible(false);
  }
}
