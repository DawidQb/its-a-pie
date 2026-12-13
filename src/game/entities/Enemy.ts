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
  }
}
