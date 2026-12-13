import Phaser from 'phaser';
import { Img, Sfx } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio, t } from '../core/services';
import { Enemy } from '../game/entities/Enemy';
import { Pickup } from '../game/entities/Pickup';
import { Player } from '../game/entities/Player';
import { Projectile } from '../game/entities/Projectile';
import { Effects } from '../game/fx/Effects';
import { telegraph } from '../game/fx/telegraph';
import { Hud } from '../game/Hud';
import { InputController } from '../game/input/InputController';
import { TouchControls } from '../game/input/TouchControls';
import { PORTRAIT_QUERY } from '../ui/rotateOverlay';
import { Button, keyboardMenu } from '../ui/widgets';
import type { PauseData } from './PauseScene';
import { TEST_LEVEL } from '../game/levels/testLevel';
import type { LevelDef } from '../game/levels/types';
import { Parallax } from '../game/Parallax';
import { PowerUps, rollDrop, type PowerUpId } from '../game/powerups';
import { RunState } from '../game/RunState';
import { buildSchedule, type ScheduledSpawn } from '../game/waves/schedule';
import { WaveTracker, type GroupResult } from '../game/waves/WaveTracker';
import { TextStyles, i18nText } from '../ui/text';

const FIRE_INTERVAL = 1 / 6; // ~6 shots per second (PRD §7.2)
const SHOT_SPEED = 950;
const SHOT_RADIUS = 14;
const ENEMY_BULLET_RADIUS = 13;
const BOMB_DAMAGE = 4;
const SHIELD_GRACE_MS = 1000;
const PLAYER_START = { x: 220, y: GAME_HEIGHT / 2 };

type Mode = 'playing' | 'dead' | 'done';

const hit = (ax: number, ay: number, ar: number, bx: number, by: number, br: number) =>
  (ax - bx) ** 2 + (ay - by) ** 2 < (ar + br) ** 2;

/** Gameplay: one level's wave script with Żelka, pies, bullets, power-ups, scoring and hearts. */
export class GameScene extends Phaser.Scene {
  private level!: LevelDef;
  private run!: RunState;
  private input2!: InputController;
  private touch!: TouchControls;
  private player!: Player;
  private parallax!: Parallax;
  private fx!: Effects;
  private hud!: Hud;
  private shots!: Phaser.GameObjects.Group;
  private bullets!: Phaser.GameObjects.Group;
  private enemies!: Phaser.GameObjects.Group;
  private pickups!: Phaser.GameObjects.Group;
  private shieldBubble!: Phaser.GameObjects.Image;
  private powerUps = new PowerUps();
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
    this.powerUps = new PowerUps();
    this.mode = 'playing';
    this.loop = 0;
    this.overlay = [];

    this.parallax = new Parallax(this, this.level.background);
    this.shots = this.add.group({ classType: Projectile, maxSize: 120 });
    this.bullets = this.add.group({ classType: Projectile, maxSize: 80 });
    this.enemies = this.add.group({ classType: Enemy, maxSize: 60 });
    this.pickups = this.add.group({ classType: Pickup, maxSize: 12 });
    this.player = new Player(this, PLAYER_START.x, PLAYER_START.y).setDepth(20);
    this.shieldBubble = this.add.image(0, 0, Img.ShieldBubble).setDepth(21).setVisible(false);
    this.fx = new Effects(this);
    this.hud = new Hud(this);
    this.input2 = new InputController(this);
    this.touch = new TouchControls(this, this.input2, () => ({
      x: this.player.x,
      y: this.player.y,
    }));
    this.setupAutoPause();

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
      bombs: this.powerUps.bombs,
      powerUps: this.powerUps.active(),
      pickups: (this.pickups.getMatching('active', true) as Pickup[]).map((p) => p.kind),
      stats: this.run.current,
      touch: this.touch.enabled,
    };
  }

  /** Debug helper: drop a power-up right in front of Żelka. */
  debugDrop(kind: PowerUpId): void {
    this.dropPickup(kind, this.player.x + 160, this.player.y);
  }

  update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.parallax.update(dt, this.mode === 'dead' ? 0.3 : 1);
    this.player.animate(time, dt);
    this.updateShieldBubble(time);
    this.touch.update(this.powerUps.bombs);
    this.hud.update(
      {
        score: this.run.score,
        hearts: this.run.hearts,
        bombs: this.powerUps.bombs,
        powerUps: this.powerUps.active(),
      },
      dt,
    );

    if (this.input2.consumePause() && this.openPause()) return;
    if (this.mode !== 'playing') {
      this.stepProjectiles(dt);
      return;
    }

    this.run.tick(delta);
    this.powerUps.tick(delta);
    this.levelTime += dt;
    if (this.input2.consumeBomb()) this.useBomb(time);

    const target = this.input2.target;
    if (target) this.player.moveToward(target, dt);
    else this.player.move(this.input2.move, dt);
    this.fireCooldown -= dt;
    if (this.input2.shoot && this.fireCooldown <= 0) {
      this.fireCooldown = this.powerUps.fireInterval(FIRE_INTERVAL);
      this.fireShot();
    }

    this.spawnDue();
    this.stepEnemies(dt, time);
    this.stepProjectiles(dt);
    this.stepPickups(dt);
    this.collide(time);
    this.checkScriptEnd();
  }

  // ---- Pause

  /** Opens the pause menu. Returns false when pausing isn't possible right now. */
  private openPause(): boolean {
    if (this.mode !== 'playing' || !this.scene.isActive()) return false;
    const data: PauseData = {
      onResume: () => this.scene.resume(),
      onGiveUp: () => this.giveUp(),
    };
    this.scene.launch(SceneKeys.Pause, data);
    this.scene.pause();
    return true;
  }

  /** Pauses when the tab loses focus or visibility, or a phone is turned upright. */
  private setupAutoPause(): void {
    const auto = () => this.openPause();
    const portrait = window.matchMedia(PORTRAIT_QUERY);
    const onOrientation = () => portrait.matches && auto();
    this.game.events.on(Phaser.Core.Events.BLUR, auto);
    this.game.events.on(Phaser.Core.Events.HIDDEN, auto);
    portrait.addEventListener('change', onOrientation);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, auto);
      this.game.events.off(Phaser.Core.Events.HIDDEN, auto);
      portrait.removeEventListener('change', onOrientation);
    });
  }

  /** Ends the run from the pause menu. The results screen arrives with ticket #11. */
  giveUp(): void {
    this.scene.stop(SceneKeys.Pause);
    this.scene.start(SceneKeys.Menu);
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
    for (const angle of this.powerUps.shotAngles()) {
      const shot = this.shots.get() as Projectile | null;
      if (!shot) break;
      shot
        .fire(
          Img.ShotPuff,
          this.player.muzzleX,
          this.player.muzzleY,
          Math.cos(angle) * SHOT_SPEED,
          Math.sin(angle) * SHOT_SPEED,
          SHOT_RADIUS,
        )
        .setRotation(angle)
        .setDepth(15);
      shot.spin = 0;
    }
    this.player.kick();
    audio().playSfx(Sfx.Shot, { volume: 0.35, detune: Phaser.Math.Between(-100, 100) });
  }

  private stepProjectiles(dt: number): void {
    for (const s of this.shots.getMatching('active', true) as Projectile[]) s.step(dt);
    for (const b of this.bullets.getMatching('active', true) as Projectile[]) b.step(dt);
  }

  private stepPickups(dt: number): void {
    for (const p of this.pickups.getMatching('active', true) as Pickup[]) p.step(dt);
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

  // ---- Power-ups

  private dropPickup(kind: PowerUpId, x: number, y: number): void {
    const p = this.pickups.get() as Pickup | null;
    p?.drop(kind, x, y).setDepth(18);
  }

  private collect(p: Pickup): void {
    p.kill();
    const bonus = this.powerUps.apply(p.kind, this.run);
    this.run.addScore(bonus);
    this.fx.sparkle(p.x, p.y, 12);
    this.fx.popup(p.x, p.y - 30, bonus ? `+${bonus}` : t(`powerup.${p.kind}`), {
      color: '#ffe14f',
      size: 30,
    });
    audio().playSfx(Sfx.Pickup);
  }

  private useBomb(now: number): void {
    if (!this.powerUps.useBomb()) return;
    audio().playSfx(Sfx.Bomb);
    this.fx.bombBlast(this.player.x, this.player.y);
    for (const b of this.bullets.getMatching('active', true) as Projectile[]) {
      this.fx.sparkle(b.x, b.y, 3);
      b.kill();
    }
    for (const e of this.enemies.getMatching('active', true) as Enemy[]) {
      if (e.x > GAME_WIDTH + e.radius) continue; // not on screen yet
      if (e.damage(BOMB_DAMAGE, now, 'bomb')) this.destroyEnemy(e);
    }
  }

  private updateShieldBubble(now: number): void {
    const on = this.powerUps.shield && this.player.visible;
    this.shieldBubble.setVisible(on);
    if (on) {
      this.shieldBubble
        .setPosition(this.player.x - 4, this.player.y + 4)
        .setScale(1 + Math.sin(now / 180) * 0.03);
    }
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

    const px = this.player.hitX;
    const py = this.player.hitY;
    const pr = this.player.hitRadius;
    for (const p of this.pickups.getMatching('active', true) as Pickup[]) {
      if (hit(px, py, pr + 20, p.x, p.y, p.radius)) this.collect(p);
    }

    if (this.player.isInvincible(now)) return;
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
    const drop = rollDrop(e.drop);
    if (drop) this.dropPickup(drop, e.x, e.y);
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
    if (this.powerUps.absorbHit()) {
      this.player.protect(now, SHIELD_GRACE_MS);
      this.fx.sparkle(this.player.x, this.player.y, 16);
      audio().playSfx(Sfx.ShieldPop);
      return;
    }
    const dead = this.run.hit();
    this.player.hurt(now);
    this.cameras.main.shake(180, 0.006);
    audio().playSfx(Sfx.Hurt);
    if (dead) this.gameOver();
  }

  /** "Try again!": free, unlimited continue (PRD §7.1). */
  private gameOver(): void {
    this.mode = 'dead';
    this.fx.splat(this.player.x, this.player.y, 0xff2f9a, 0xffd1ea, 1.4);
    this.player.setVisible(false);
    this.shieldBubble.setVisible(false);
    this.touch.setVisible(false);
    this.input2.setTouchTarget(null);
    const cx = GAME_WIDTH / 2;
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a0f2e, 0.55).setOrigin(0);
    const title = i18nText(this, cx, 230, 'game.gameOver', TextStyles.title).setOrigin(0.5);
    const info = i18nText(this, cx, 310, 'continue.info', {
      ...TextStyles.body,
      fontSize: '26px',
    }).setOrigin(0.5);
    const again = new Button(this, cx, 420, 'continue.button', () => this.continueLevel(), {
      width: 380,
    });
    const quit = new Button(this, cx, 520, 'pause.giveUp', () => this.giveUp(), {
      width: 300,
      fontSize: 28,
    });
    this.overlay = [dim, title, info, again, quit];
    this.overlay.forEach((o) => (o as unknown as Phaser.GameObjects.Components.Depth).setDepth(95));
    [again, quit].forEach((b) => b.setAlpha(0).disableInteractive());
    // A short delay so a held Space or a stray tap doesn't skip the screen.
    this.time.delayedCall(700, () => {
      if (this.mode !== 'dead') return;
      [again, quit].forEach((b) => b.setAlpha(1).setInteractive({ useHandCursor: true }));
      this.disposeMenu = keyboardMenu(this, [again, quit]);
    });
    this.tweens.add({
      targets: title,
      scale: { from: 0.4, to: 1 },
      duration: 400,
      ease: 'Back.Out',
    });
  }

  private disposeMenu: (() => void) | null = null;

  private continueLevel(): void {
    if (this.mode !== 'dead') return;
    this.disposeMenu?.();
    this.disposeMenu = null;
    this.overlay.forEach((o) => o.destroy());
    this.overlay = [];
    this.clearField();
    this.run.continueLevel();
    this.powerUps.clear();
    this.player.reset(PLAYER_START.x, PLAYER_START.y);
    this.touch.setVisible(true);
    this.mode = 'playing';
    this.startScript();
  }

  private clearField(): void {
    for (const g of [this.shots, this.bullets, this.enemies, this.pickups]) {
      for (const o of g.getMatching('active', true) as (Projectile | Enemy | Pickup)[]) o.kill();
    }
  }
}
