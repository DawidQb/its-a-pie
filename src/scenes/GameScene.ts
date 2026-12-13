import Phaser from 'phaser';
import { Img, Sfx } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio, t } from '../core/services';
import { Enemy } from '../game/entities/Enemy';
import { Player } from '../game/entities/Player';
import { Projectile } from '../game/entities/Projectile';
import { Effects } from '../game/fx/Effects';
import { telegraph } from '../game/fx/telegraph';
import { Hud } from '../game/Hud';
import { InputController } from '../game/input/InputController';
import { TEST_LEVEL } from '../game/levels/testLevel';
import type { LevelDef } from '../game/levels/types';
import { Parallax } from '../game/Parallax';
import { RunState } from '../game/RunState';
import { buildSchedule, type ScheduledSpawn } from '../game/waves/schedule';
import { WaveTracker, type GroupResult } from '../game/waves/WaveTracker';
import { TextStyles, i18nText } from '../ui/text';

const FIRE_INTERVAL = 1 / 6; // ~6 shots per second (PRD §7.2)
const SHOT_SPEED = 950;
const SHOT_RADIUS = 14;
const ENEMY_BULLET_RADIUS = 13;
const PLAYER_START = { x: 220, y: GAME_HEIGHT / 2 };

type Mode = 'playing' | 'dead' | 'done';

const hit = (ax: number, ay: number, ar: number, bx: number, by: number, br: number) =>
  (ax - bx) ** 2 + (ay - by) ** 2 < (ar + br) ** 2;

/** Gameplay: one level's wave script with Żelka, pies, bullets, scoring and hearts. */
export class GameScene extends Phaser.Scene {
  private level!: LevelDef;
  private run!: RunState;
  private input2!: InputController;
  private player!: Player;
  private parallax!: Parallax;
  private fx!: Effects;
  private hud!: Hud;
  private shots!: Phaser.GameObjects.Group;
  private bullets!: Phaser.GameObjects.Group;
  private enemies!: Phaser.GameObjects.Group;
  private tracker = new WaveTracker();
  private schedule: ScheduledSpawn[] = [];
  private nextSpawn = 0;
  private levelTime = 0;
  private fireCooldown = 0;
  private mode: Mode = 'playing';
  private loop = 0;
  private overlay: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super(SceneKeys.Game);
  }

  create(): void {
    this.level = TEST_LEVEL;
    this.run = new RunState();
    this.tracker = new WaveTracker();
    this.mode = 'playing';
    this.loop = 0;
    this.overlay = [];

    this.parallax = new Parallax(this, this.level.background);
    this.shots = this.add.group({ classType: Projectile, maxSize: 80 });
    this.bullets = this.add.group({ classType: Projectile, maxSize: 60 });
    this.enemies = this.add.group({ classType: Enemy, maxSize: 60 });
    this.player = new Player(this, PLAYER_START.x, PLAYER_START.y).setDepth(20);
    this.fx = new Effects(this);
    this.hud = new Hud(this);
    this.input2 = new InputController(this);

    this.events.on(Phaser.Scenes.Events.RESUME, () => this.input2.clear());
    audio().playMusic(this.level.music);
    this.run.startLevel(this.level.number);
    this.startScript();
  }

  /** Exposed for debugging and automated checks. */
  get debugState() {
    return {
      mode: this.mode,
      score: this.run.score,
      hearts: this.run.hearts,
      levelTime: Math.round(this.levelTime * 10) / 10,
      enemies: this.enemies.countActive(),
      shots: this.shots.countActive(),
      bullets: this.bullets.countActive(),
      player: { x: Math.round(this.player.x), y: Math.round(this.player.y) },
      stats: this.run.current,
    };
  }

  update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.parallax.update(dt, this.mode === 'dead' ? 0.3 : 1);
    this.player.animate(time, dt);
    this.hud.update(this.run.score, this.run.hearts, dt);

    if (this.input2.consumePause() && this.mode === 'playing') {
      this.scene.launch(SceneKeys.Pause);
      this.scene.pause();
      return;
    }
    if (this.mode !== 'playing') {
      this.stepProjectiles(dt);
      return;
    }

    this.run.tick(delta);
    this.levelTime += dt;
    if (this.input2.consumeBomb()) {
      // Sprinkle Bomb arrives with power-ups in ticket #5.
    }

    this.player.move(this.input2.move, dt);
    this.fireCooldown -= dt;
    if (this.input2.shoot && this.fireCooldown <= 0) {
      this.fireCooldown = FIRE_INTERVAL;
      this.fireShot();
    }

    this.spawnDue();
    this.stepEnemies(dt, time);
    this.stepProjectiles(dt);
    this.collide(time);
    this.checkScriptEnd();
  }

  // ---- Script

  private startScript(): void {
    this.tracker.reset();
    this.schedule = buildSchedule(this.level.waves, this.tracker, `l${this.loop}`);
    this.nextSpawn = 0;
    this.levelTime = 0;
    this.showTitleCard();
  }

  private spawnDue(): void {
    while (
      this.nextSpawn < this.schedule.length &&
      this.schedule[this.nextSpawn].time <= this.levelTime
    ) {
      const s = this.schedule[this.nextSpawn++];
      const enemy = this.enemies.get() as Enemy | null;
      if (!enemy) {
        // Pool exhausted: count it as escaped so the wave can still finish.
        this.tracker.escape(s.groups);
        continue;
      }
      enemy.spawn(s).setDepth(10);
    }
  }

  private checkScriptEnd(): void {
    if (this.nextSpawn < this.schedule.length || this.enemies.countActive() > 0) return;
    this.mode = 'done';
    const msg = i18nText(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      'game.allWavesDone',
      TextStyles.title,
    ).setOrigin(0.5);
    this.time.delayedCall(2500, () => {
      msg.destroy();
      this.loop += 1;
      this.mode = 'playing';
      this.startScript();
    });
  }

  private showTitleCard(): void {
    const card = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, t(this.level.title), TextStyles.title)
      .setOrigin(0.5)
      .setDepth(90)
      .setScale(0.4)
      .setAlpha(0);
    this.tweens.chain({
      targets: card,
      tweens: [
        { scale: 1, alpha: 1, duration: 350, ease: 'Back.Out' },
        { alpha: 0, y: card.y - 40, delay: 1300, duration: 400 },
      ],
      onComplete: () => card.destroy(),
    });
  }

  // ---- Shooting and movement

  private fireShot(): void {
    const shot = this.shots.get() as Projectile | null;
    if (!shot) return;
    shot
      .fire(Img.ShotPuff, this.player.muzzleX, this.player.muzzleY, SHOT_SPEED, 0, SHOT_RADIUS)
      .setDepth(15);
    shot.spin = 0;
    this.player.kick();
    audio().playSfx(Sfx.Shot, { volume: 0.35, detune: Phaser.Math.Between(-100, 100) });
  }

  private stepProjectiles(dt: number): void {
    for (const s of this.shots.getMatching('active', true) as Projectile[]) s.step(dt);
    for (const b of this.bullets.getMatching('active', true) as Projectile[]) b.step(dt);
  }

  private stepEnemies(dt: number, now: number): void {
    const ctx = { attack: (e: Enemy) => this.enemyAttack(e) };
    for (const e of this.enemies.getMatching('active', true) as Enemy[]) {
      if (!e.step(dt, now, ctx)) {
        e.kill();
        this.onGroupsDone(this.tracker.escape(e.groups));
      }
    }
  }

  private enemyAttack(enemy: Enemy): void {
    const attack = enemy.kind.attack;
    if (!attack) return;
    const gen = enemy.generation;
    telegraph(
      this,
      enemy,
      attack.telegraph * 1000,
      () => enemy.active && enemy.generation === gen && this.mode === 'playing',
      () => {
        const bullet = this.bullets.get() as Projectile | null;
        if (!bullet) return;
        const angle = Phaser.Math.Angle.Between(
          enemy.x,
          enemy.y,
          this.player.hitX,
          this.player.hitY,
        );
        bullet
          .fire(
            attack.bullet,
            enemy.x - 30,
            enemy.y,
            Math.cos(angle) * attack.speed,
            Math.sin(angle) * attack.speed,
            ENEMY_BULLET_RADIUS,
          )
          .setDepth(16);
        bullet.spin = 4;
      },
      { scale: 0.9, offsetX: -30 },
    );
  }

  // ---- Collisions, damage and scoring

  private collide(now: number): void {
    const enemies = this.enemies.getMatching('active', true) as Enemy[];
    for (const s of this.shots.getMatching('active', true) as Projectile[]) {
      for (const e of enemies) {
        if (!e.active || !hit(s.x, s.y, s.radius, e.x, e.y, e.radius)) continue;
        s.kill();
        if (e.damage(1, now)) this.destroyEnemy(e);
        else this.fx.sparkle(s.x, s.y, 3);
        break;
      }
    }

    if (this.player.isInvincible(now)) return;
    const px = this.player.hitX;
    const py = this.player.hitY;
    const pr = this.player.hitRadius;
    for (const b of this.bullets.getMatching('active', true) as Projectile[]) {
      if (hit(px, py, pr, b.x, b.y, b.radius)) {
        b.kill();
        this.hurtPlayer(now);
        return;
      }
    }
    for (const e of enemies) {
      // Bodies are a bit rounder than their sprites: use 75% of the radius for contact.
      if (e.active && hit(px, py, pr, e.x, e.y, e.radius * 0.75)) {
        this.hurtPlayer(now);
        return;
      }
    }
  }

  private destroyEnemy(e: Enemy): void {
    const { points, crust, filling } = e.kind;
    e.kill();
    this.run.addScore(points);
    this.fx.splat(e.x, e.y, crust, filling, e.radius / 34);
    this.fx.popup(e.x, e.y - 20, `+${points}`);
    audio().playSfx(Sfx.Splat, { detune: Phaser.Math.Between(-200, 200) });
    this.onGroupsDone(this.tracker.kill(e.groups), e.x, e.y);
  }

  private onGroupsDone(results: GroupResult[], x = GAME_WIDTH / 2, y = GAME_HEIGHT / 2): void {
    for (const r of results) {
      if (!r.cleared) continue;
      this.run.addScore(r.bonus);
      if (r.kind === 'swarm') {
        this.fx.popup(x, y - 60, t('game.swarmBonus', { points: r.bonus }), {
          color: '#ffe14f',
          size: 34,
        });
      } else {
        this.fx.popup(GAME_WIDTH / 2, 150, t('game.waveCleared', { points: r.bonus }), {
          color: '#9dff4f',
          size: 40,
        });
      }
      audio().playSfx(Sfx.Pickup, { volume: 0.7 });
    }
  }

  private hurtPlayer(now: number): void {
    const dead = this.run.hit();
    this.player.hurt(now);
    this.cameras.main.shake(180, 0.006);
    audio().playSfx(Sfx.Hurt);
    if (dead) this.gameOver();
  }

  private gameOver(): void {
    this.mode = 'dead';
    this.fx.splat(this.player.x, this.player.y, 0xff2f9a, 0xffd1ea, 1.4);
    this.player.setVisible(false);
    const title = i18nText(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 30,
      'game.gameOver',
      TextStyles.title,
    )
      .setOrigin(0.5)
      .setDepth(95);
    const hint = i18nText(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 50,
      'game.pressToRestart',
      TextStyles.body,
    )
      .setOrigin(0.5)
      .setDepth(95);
    this.overlay = [title, hint];
    // Minimal continue; the full "Try again!" flow comes in ticket #6.
    this.time.delayedCall(600, () => {
      const cont = () => this.continueLevel();
      this.input.keyboard?.once('keydown-SPACE', cont);
      this.input.once('pointerdown', () => {
        this.input.keyboard?.off('keydown-SPACE', cont);
        cont();
      });
    });
  }

  private continueLevel(): void {
    if (this.mode !== 'dead') return;
    this.overlay.forEach((o) => o.destroy());
    this.overlay = [];
    this.clearField();
    this.run.continueLevel();
    this.player.reset(PLAYER_START.x, PLAYER_START.y);
    this.mode = 'playing';
    this.startScript();
  }

  private clearField(): void {
    for (const g of [this.shots, this.bullets, this.enemies]) {
      for (const o of g.getMatching('active', true) as (Projectile | Enemy)[]) o.kill();
    }
  }
}
