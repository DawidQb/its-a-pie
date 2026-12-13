import Phaser from 'phaser';
import { Img } from '../../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import type { Vec } from '../input/InputController';

const SPEED = 430;
const TOUCH_SPEED = 1400;
const BOUNDS = { left: 70, right: GAME_WIDTH - 90, top: 90, bottom: GAME_HEIGHT - 80 };
export const INVINCIBLE_MS = 1500;

/**
 * Żelka: a rig of SVG parts (cape and hair behind the body) animated in code. The hitbox is
 * a small circle around her torso, much smaller than the sprite (PRD §6).
 */
export class Player extends Phaser.GameObjects.Container {
  readonly hitRadius = 18;
  /** Hitbox centre relative to the container. */
  private readonly hitOffset = { x: -14, y: 4 };
  /** Where shots come out: the cotton candy, relative to the container. */
  private readonly muzzle = { x: 64, y: -6 };

  private readonly torso: Phaser.GameObjects.Image;
  private readonly hair: Phaser.GameObjects.Image;
  private readonly cape: Phaser.GameObjects.Image;
  private age = 0;
  private invincibleUntil = 0;
  private recoil = 0;
  private velocityY = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.cape = scene.add.image(-36, 4, Img.ZelkaCape).setOrigin(0.92, 0.15);
    this.hair = scene.add.image(10, -30, Img.ZelkaHair).setOrigin(0.9, 0.35);
    this.torso = scene.add.image(0, 0, Img.ZelkaBody);
    this.add([this.cape, this.hair, this.torso]);
    scene.add.existing(this);
  }

  get hitX(): number {
    return this.x + this.hitOffset.x;
  }

  get hitY(): number {
    return this.y + this.hitOffset.y;
  }

  get muzzleX(): number {
    return this.x + this.muzzle.x;
  }

  get muzzleY(): number {
    return this.y + this.muzzle.y;
  }

  isInvincible(now: number): boolean {
    return now < this.invincibleUntil;
  }

  move(dir: Vec, dt: number): void {
    this.x = Phaser.Math.Clamp(this.x + dir.x * SPEED * dt, BOUNDS.left, BOUNDS.right);
    this.y = Phaser.Math.Clamp(this.y + dir.y * SPEED * dt, BOUNDS.top, BOUNDS.bottom);
    this.velocityY = dir.y;
  }

  /** Moves towards a point (touch drag), at a capped speed so she never teleports. */
  moveToward(target: Vec, dt: number): void {
    const tx = Phaser.Math.Clamp(target.x, BOUNDS.left, BOUNDS.right);
    const ty = Phaser.Math.Clamp(target.y, BOUNDS.top, BOUNDS.bottom);
    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    const step = Math.min(dist, TOUCH_SPEED * dt);
    if (dist > 0.5) {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
    this.velocityY = dist > 2 ? Phaser.Math.Clamp(dy / 40, -1, 1) : 0;
  }

  /** Pushes her by an offset (e.g. wind), staying in bounds. */
  nudge(dx: number, dy: number): void {
    this.x = Phaser.Math.Clamp(this.x + dx, BOUNDS.left, BOUNDS.right);
    this.y = Phaser.Math.Clamp(this.y + dy, BOUNDS.top, BOUNDS.bottom);
  }

  /** Kicks the body back a little when shooting. */
  kick(): void {
    this.recoil = 1;
  }

  hurt(now: number): void {
    this.invincibleUntil = now + INVINCIBLE_MS;
    this.torso.setTintFill(0xff3d6e);
    this.scene.time.delayedCall(90, () => this.torso.clearTint());
  }

  /** Brief invincibility without the hurt flash (shield pop). */
  protect(now: number, ms: number): void {
    this.invincibleUntil = now + ms;
  }

  reset(x: number, y: number): void {
    this.setPosition(x, y).setVisible(true).setAlpha(1);
    this.invincibleUntil = 0;
  }

  /** Animation: hover bob, hair and cape flutter, tilt with movement, recoil, blink. */
  animate(now: number, dt: number): void {
    this.age += dt;
    const bob = Math.sin(this.age * 4) * 4;
    this.recoil = Math.max(0, this.recoil - dt * 12);
    this.torso.setPosition(-this.recoil * 6, bob);
    this.hair
      .setPosition(10 - this.recoil * 6, -30 + bob)
      .setRotation(Math.sin(this.age * 13) * 0.07);
    this.cape
      .setPosition(-36 - this.recoil * 4, 4 + bob)
      .setScale(1 + Math.sin(this.age * 11) * 0.06, 1 + Math.sin(this.age * 9 + 1) * 0.08);
    const targetTilt = this.velocityY * 0.12;
    this.rotation += (targetTilt - this.rotation) * Math.min(1, dt * 10);
    // Blink while invincible.
    this.setAlpha(this.isInvincible(now) ? (Math.floor(now / 80) % 2 ? 0.25 : 1) : 1);
  }
}
