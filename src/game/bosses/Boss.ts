import Phaser from 'phaser';
import { Sfx } from '../../assets/keys';
import type { StringKey } from '../../i18n/i18n';
import type { EnemyTypeId } from '../enemies/enemyTypes';
import type { ProjectileOptions } from '../entities/Projectile';
import type { Effects } from '../fx/Effects';
import type { TelegraphTarget } from '../fx/telegraph';
import type { PathDef } from '../waves/types';

export interface BossDef {
  id: string;
  name: StringKey;
  hp: number;
  /** Points for defeating it (PRD §10.1). */
  points: number;
  /** HP fractions where the next phase starts, e.g. [0.66, 0.33] for 3 phases. */
  phases: number[];
  /** Body colours for splats. */
  crust: number;
  filling: number;
}

export interface BulletSpec extends ProjectileOptions {
  texture: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius?: number;
}

/** What a boss may do to the world. GameScene implements it. */
export interface BossContext {
  readonly scene: Phaser.Scene;
  readonly fx: Effects;
  /** Żelka's hitbox centre. */
  player(): { x: number; y: number };
  fire(spec: BulletSpec): void;
  spawnEnemy(type: EnemyTypeId, x: number, y: number, path: PathDef): void;
  telegraph(
    target: TelegraphTarget,
    ms: number,
    onFire: () => void,
    opts?: { scale?: number; offsetX?: number; offsetY?: number },
  ): void;
  clearBullets(): void;
  sfx(key: string, volume?: number): void;
  /** Switches music, keeping the playback position (e.g. a key-change stem). */
  playMusic(key: string): void;
  /** Phase banner, e.g. "Key change!". */
  announce(text: StringKey): void;
  /** Wind and similar effects on Żelka (px/s added to her movement). */
  setPlayerPush(vx: number, vy: number): void;
  onDefeated(boss: Boss): void;
}

export type BossState = 'entering' | 'fighting' | 'transition' | 'dying' | 'dead';

const ENTRY_SECONDS = 2.5;
const TRANSITION_SECONDS = 1.6;
export const BOSS_HOME = { x: 1010, y: 360 };

/**
 * Base for all bosses: flies in, fights in phases chosen by HP thresholds, plays a telegraphed
 * transition between phases (invulnerable, shaking, bullets cleared), and a defeat sequence.
 * Subclasses implement `behave()` and optionally `onPhase()`.
 */
export abstract class Boss extends Phaser.GameObjects.Container {
  hp: number;
  phase = 0;
  state: BossState = 'entering';
  /** Hitbox circles relative to the boss position. */
  protected hitCircles: { x: number; y: number; r: number }[] = [{ x: 0, y: 0, r: 100 }];
  protected stateTime = 0;
  /** Time in the current phase. */
  protected phaseTime = 0;
  protected readonly sprite: Phaser.GameObjects.Image;
  private flashUntil = 0;
  /** Generation for telegraph callbacks; bumped on phase change and death. */
  epoch = 0;

  constructor(
    protected readonly ctx: BossContext,
    readonly def: BossDef,
    texture: string,
  ) {
    super(ctx.scene, BOSS_HOME.x + 600, BOSS_HOME.y);
    this.hp = def.hp;
    this.sprite = ctx.scene.add.image(0, 0, texture);
    this.add(this.sprite);
    ctx.scene.add.existing(this);
    this.setDepth(12);
  }

  get fraction(): number {
    return Math.max(0, this.hp / this.def.hp);
  }

  get invulnerable(): boolean {
    return this.state !== 'fighting';
  }

  /** True when a circle (x, y, r) touches the boss. */
  hits(x: number, y: number, r: number): boolean {
    if (this.state === 'dead' || this.state === 'dying') return false;
    return this.hitCircles.some(
      (c) => (this.x + c.x - x) ** 2 + (this.y + c.y - y) ** 2 < (c.r + r) ** 2,
    );
  }

  /** Applies damage. Returns true when it registered. */
  damage(amount: number, now: number): boolean {
    if (this.invulnerable) return false;
    this.hp -= amount;
    // A soft tint at most ~5 times a second: no rapid white flashing (PRD §15).
    if (now > this.flashUntil) {
      this.sprite.setTint(0xffc4dc);
      this.flashUntil = now + 200;
      this.ctx.scene.time.delayedCall(70, () => this.sprite.clearTint());
      this.ctx.sfx(Sfx.BossHit, 0.5);
    }
    if (this.hp <= 0) {
      this.die();
      return true;
    }
    const next = this.def.phases.filter((t) => this.fraction <= t).length;
    if (next > this.phase) this.startTransition(next);
    return true;
  }

  update(dt: number): void {
    this.stateTime += dt;
    switch (this.state) {
      case 'entering': {
        const p = Math.min(1, this.stateTime / ENTRY_SECONDS);
        const eased = 1 - Math.pow(1 - p, 3);
        this.x = BOSS_HOME.x + 600 * (1 - eased);
        this.y = BOSS_HOME.y + Math.sin(this.stateTime * 2) * 20;
        if (p >= 1) this.enterState('fighting');
        break;
      }
      case 'fighting':
        this.phaseTime += dt;
        this.behave(dt);
        break;
      case 'transition':
        this.sprite.setPosition(Math.sin(this.stateTime * 60) * 6, 0);
        if (this.stateTime >= TRANSITION_SECONDS) {
          this.sprite.setPosition(0, 0);
          this.phaseTime = 0;
          this.enterState('fighting');
        }
        break;
      case 'dying':
        this.sprite.setPosition(
          Math.sin(this.stateTime * 50) * 8,
          Math.cos(this.stateTime * 37) * 5,
        );
        this.y += 20 * dt;
        if (Math.floor(this.stateTime * 6) !== Math.floor((this.stateTime - dt) * 6)) {
          const b = this.getBounds();
          this.ctx.fx.splat(
            Phaser.Math.Between(b.left + 40, b.right - 40),
            Phaser.Math.Between(b.top + 30, b.bottom - 30),
            this.def.crust,
            this.def.filling,
            1.4,
          );
          this.ctx.sfx(Sfx.Splat, 0.8);
        }
        if (this.stateTime >= 2.2) {
          this.ctx.fx.splat(this.x, this.y, this.def.crust, this.def.filling, 4);
          this.ctx.sfx(Sfx.BossDefeat);
          this.enterState('dead');
          this.setVisible(false);
          this.ctx.onDefeated(this);
        }
        break;
      case 'dead':
        break;
    }
  }

  protected enterState(s: BossState): void {
    this.state = s;
    this.stateTime = 0;
  }

  private startTransition(next: number): void {
    this.phase = next;
    this.epoch += 1;
    this.enterState('transition');
    this.ctx.clearBullets();
    this.ctx.sfx(Sfx.BossPhase);
    this.ctx.scene.cameras.main.shake(400, 0.008);
    this.ctx.fx.sparkle(this.x, this.y, 20);
    this.onPhase(next);
  }

  private die(): void {
    this.epoch += 1;
    this.hp = 0;
    this.enterState('dying');
    this.ctx.clearBullets();
    this.ctx.setPlayerPush(0, 0);
    this.ctx.scene.cameras.main.shake(2200, 0.006);
  }

  /** Runs every frame while fighting. */
  protected abstract behave(dt: number): void;

  /** Called when a new phase starts (during the transition). */
  protected onPhase(_phase: number): void {}

  /** Fires `n` bullets in a fan centred on `angle`. */
  protected fan(
    texture: string,
    x: number,
    y: number,
    angle: number,
    n: number,
    spread: number,
    speed: number,
    opts: ProjectileOptions & { radius?: number } = {},
  ): void {
    for (let i = 0; i < n; i++) {
      const a = n === 1 ? angle : angle - spread / 2 + (spread * i) / (n - 1);
      this.ctx.fire({ texture, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, ...opts });
    }
  }

  protected angleToPlayer(fromX = this.x, fromY = this.y): number {
    const p = this.ctx.player();
    return Math.atan2(p.y - fromY, p.x - fromX);
  }

  /** Telegraph helper that also checks the boss is still in the same phase. */
  protected windUp(ms: number, onFire: () => void, offsetX = -110, offsetY = 0, scale = 1.6): void {
    const epoch = this.epoch;
    this.ctx.telegraph(
      this,
      ms,
      () => {
        if (this.epoch === epoch && this.state === 'fighting') onFire();
      },
      { offsetX, offsetY, scale },
    );
  }
}
