import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import type { EnemyType } from '../enemies/enemyTypes';
import type { PowerUpId } from '../powerups';
import { isHovering, pathPosition } from '../waves/paths';
import type { PathDef } from '../waves/types';

export interface EnemySpawn {
  type: EnemyType;
  path: PathDef;
  x: number;
  y: number;
  /** Tracker groups this enemy belongs to (its wave, maybe a swarm). */
  groups: string[];
  drop?: PowerUpId | 'random';
  /** Level costume drawn over the pie (PRD §9: costume overlays per level). */
  costume?: CostumeDef;
}

export interface CostumeDef {
  texture: string;
  /** Anchor relative to the pie, as fractions of its size (0,0 = centre, y −0.5 = top). */
  anchorX: number;
  anchorY: number;
  /** Overlay width as a fraction of the pie's width. */
  width: number;
}

interface Attachment {
  img: Phaser.GameObjects.Image;
  dx: number;
  dy: number;
}

export interface EnemyContext {
  /** Called when an attack is due; the scene telegraphs and fires. */
  attack(enemy: Enemy): void;
}

const ESCAPE_MARGIN = 160;

export type DamageSource = 'shot' | 'bomb';

/** A pooled pie. Movement comes from its path; behaviour data from its type. */
export class Enemy extends Phaser.GameObjects.Image {
  kind!: EnemyType;
  hp = 1;
  groups: string[] = [];
  drop: PowerUpId | 'random' | undefined;
  /** Bumped on every spawn so delayed callbacks can tell a reused enemy apart. */
  generation = 0;
  private path!: PathDef;
  private x0 = 0;
  private y0 = 0;
  private age = 0;
  private attackTimer = 0;
  private flashUntil = 0;
  private wobbleSeed = 0;
  private readonly attachments: Attachment[] = [];
  private costumeImg: Phaser.GameObjects.Image | null = null;
  private shieldImg: Phaser.GameObjects.Image | null = null;

  spawn(s: EnemySpawn): this {
    this.kind = s.type;
    this.path = s.path;
    this.x0 = s.x;
    this.y0 = s.y;
    this.hp = s.type.hp;
    this.groups = s.groups;
    this.drop = s.drop;
    this.age = 0;
    this.generation += 1;
    this.attackTimer = s.type.attack?.firstDelay ?? 0;
    this.wobbleSeed = Math.random() * 10;
    this.setTexture(s.type.texture)
      .setPosition(s.x, s.y)
      .setActive(true)
      .setVisible(true)
      .setAlpha(1)
      .setScale(1)
      .clearTint();
    this.attachments.length = 0;
    this.costumeImg?.setVisible(false);
    this.shieldImg?.setVisible(false);
    if (s.costume) this.wearCostume(s.costume);
    if (s.type.shield) {
      this.shieldImg ??= this.scene.add.image(0, 0, 'enemy-shield');
      this.attach(this.shieldImg.setVisible(true), -this.width / 2 - 2, 4);
    }
    this.syncAttachments();
    return this;
  }

  private wearCostume(c: CostumeDef): void {
    this.costumeImg ??= this.scene.add.image(0, 0, c.texture);
    const img = this.costumeImg.setTexture(c.texture).setVisible(true).setAlpha(1);
    img.setScale((this.width * c.width) / img.width);
    this.attach(img, c.anchorX * this.width, c.anchorY * this.height);
  }

  /** Keeps an image glued to the pie (offset rotates with its wobble). */
  attach(img: Phaser.GameObjects.Image, dx: number, dy: number): void {
    this.attachments.push({ img, dx, dy });
  }

  private syncAttachments(): void {
    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);
    for (const a of this.attachments) {
      a.img
        .setPosition(this.x + a.dx * cos - a.dy * sin, this.y + a.dx * sin + a.dy * cos)
        .setRotation(this.rotation)
        .setDepth(this.depth + 1);
    }
  }

  setDepth(value: number): this {
    super.setDepth(value);
    for (const a of this.attachments ?? []) a.img.setDepth(value + 1);
    return this;
  }

  get radius(): number {
    return this.kind.radius;
  }

  get onScreen(): boolean {
    return this.x < GAME_WIDTH - 40 && this.x > 40;
  }

  /** Steps movement; returns false when the enemy has left the playfield. */
  step(dt: number, now: number, ctx: EnemyContext): boolean {
    this.age += dt;
    const p = pathPosition(this.path, this.age, this.x0, this.y0);
    this.setPosition(p.x, p.y);
    this.rotation = Math.sin(this.age * 5 + this.wobbleSeed) * 0.08;
    this.syncAttachments();
    if (this.flashUntil && now >= this.flashUntil) {
      this.flashUntil = 0;
      this.clearTint();
    }

    const attack = this.kind.attack;
    if (attack && this.onScreen) {
      const allowed = !attack.onlyWhileHovering || isHovering(this.path, this.age, this.x0);
      if (allowed) {
        this.attackTimer -= dt;
        if (this.attackTimer <= 0) {
          this.attackTimer = attack.interval;
          ctx.attack(this);
        }
      }
    }

    return !(
      this.x < -ESCAPE_MARGIN ||
      this.y < -ESCAPE_MARGIN ||
      this.y > GAME_HEIGHT + ESCAPE_MARGIN
    );
  }

  /**
   * True when the tin shield stops a shot: it covers the front (left) of the pie, except near
   * its top and bottom edges. Shots from above, from below or at an angle get through.
   */
  blocks(x: number, y: number): boolean {
    return !!this.kind.shield && x < this.x && Math.abs(y - this.y) < this.radius * 0.55;
  }

  /** Applies damage; returns true when this hit destroyed the enemy. */
  damage(amount: number, now: number, _source: DamageSource = 'shot'): boolean {
    this.hp -= amount;
    if (this.hp <= 0) return true;
    this.setTintFill(0xffffff);
    this.flashUntil = now + 60;
    return false;
  }

  kill(): void {
    this.setActive(false).setVisible(false);
    for (const a of this.attachments) a.img.setVisible(false);
  }
}
