import Phaser from 'phaser';
import { Img, Music, Sfx } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio, t } from '../core/services';
import type { StringKey } from '../i18n/i18n';
import type { Boss, BossContext } from '../game/bosses/Boss';
import { CurrywurstPie } from '../game/bosses/CurrywurstPie';
import { DivaPie } from '../game/bosses/DivaPie';
import { Scoreboard, StageLights } from '../game/fx/Arena';
import { GiantApplePie } from '../game/bosses/GiantApplePie';
import { ENEMY_TYPES, type EnemyTypeId } from '../game/enemies/enemyTypes';
import { Enemy } from '../game/entities/Enemy';
import { Pickup } from '../game/entities/Pickup';
import { Player } from '../game/entities/Player';
import { Projectile } from '../game/entities/Projectile';
import { Effects } from '../game/fx/Effects';
import { telegraph } from '../game/fx/telegraph';
import { Hud } from '../game/Hud';
import { InputController } from '../game/input/InputController';
import { TouchControls } from '../game/input/TouchControls';
import { summarizeRun } from '../game/runSummary';
import { LEVELS, levelByNumber } from '../game/levels';
import type { BossId, LevelDef } from '../game/levels/types';
import { Parallax } from '../game/Parallax';
import { PowerUps, rollDrop, type PowerUpId } from '../game/powerups';
import { RunState } from '../game/RunState';
import { computeTally, type Tally } from '../game/tally';
import { buildSchedule, type ScheduledSpawn } from '../game/waves/schedule';
import { WaveTracker, type GroupResult } from '../game/waves/WaveTracker';
import { PORTRAIT_QUERY } from '../ui/rotateOverlay';
import { TextStyles, i18nText } from '../ui/text';
import { Button, keyboardMenu } from '../ui/widgets';
import type { PauseData } from './PauseScene';

const FIRE_INTERVAL = 1 / 6; // ~6 shots per second (PRD §7.2)
const SHOT_SPEED = 950;
const SHOT_RADIUS = 14;
const ENEMY_BULLET_RADIUS = 13;
const BOMB_DAMAGE = 4;
const BOMB_BOSS_DAMAGE = 12;
const SHIELD_GRACE_MS = 1000;
const PLAYER_START = { x: 220, y: GAME_HEIGHT / 2 };

/** waves → boss → tally; dead = the "Try again!" screen. */
type Mode = 'waves' | 'boss' | 'tally' | 'dead';

export interface GameData {
  /** Level number, 1-based. */
  level?: number;
  run?: RunState;
  /** True when restarting the level after "Try again!". */
  continued?: boolean;
}

const BOSSES: Record<BossId, ((ctx: BossContext) => Boss) | undefined> = {
  apple: (ctx) => new GiantApplePie(ctx),
  currywurst: (ctx) => new CurrywurstPie(ctx),
  diva: (ctx) => new DivaPie(ctx),
};

const hit = (ax: number, ay: number, ar: number, bx: number, by: number, br: number) =>
  (ax - bx) ** 2 + (ay - by) ** 2 < (ar + br) ** 2;

/**
 * Gameplay for one level: title card, scripted waves, the boss, and the level-cleared tally.
 * The run (score, hearts, stats) is passed from level to level.
 */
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
  private mode: Mode = 'waves';
  private boss: Boss | null = null;
  private bossPoints = 0;
  private push = { vx: 0, vy: 0 };
  private overlay: Phaser.GameObjects.GameObject[] = [];
  private disposeMenu: (() => void) | null = null;
  private scoreboard: Scoreboard | null = null;
  private stageLights: StageLights | null = null;
  private wavesCleared = 0;

  constructor() {
    super(SceneKeys.Game);
  }

  create(data: GameData = {}): void {
    this.level = levelByNumber(data.level ?? 1);
    this.run = data.run ?? new RunState();
    if (!data.continued) this.run.startLevel(this.level.number);
    this.tracker = new WaveTracker();
    this.powerUps = new PowerUps();
    this.mode = 'waves';
    this.boss = null;
    this.bossPoints = 0;
    this.push = { vx: 0, vy: 0 };
    this.overlay = [];
    this.disposeMenu = null;
    this.fireCooldown = 0;

    this.parallax = new Parallax(this, this.level.background);
    this.wavesCleared = 0;
    this.scoreboard = this.level.songContest ? new Scoreboard(this, -98.5) : null;
    this.stageLights = this.level.songContest ? new StageLights(this, -98.7) : null;
    this.shots = this.add.group({ classType: Projectile, maxSize: 120 });
    this.bullets = this.add.group({ classType: Projectile, maxSize: 120 });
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
    this.tracker.reset();
    this.schedule = buildSchedule(this.level.waves, this.tracker);
    this.nextSpawn = 0;
    this.levelTime = 0;
    this.showTitleCard();
  }

  // ---- Debugging and automated checks

  get debugState() {
    return {
      level: this.level.number,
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
      boss: this.boss
        ? { id: this.boss.def.id, state: this.boss.state, phase: this.boss.phase, hp: this.boss.hp }
        : null,
    };
  }

  debugDrop(kind: PowerUpId): void {
    this.dropPickup(kind, this.player.x + 160, this.player.y);
  }

  /** Ends the waves at once so the boss arrives. */
  debugSkipToBoss(): void {
    this.nextSpawn = this.schedule.length;
    for (const e of this.enemies.getMatching('active', true) as Enemy[]) {
      e.kill();
      this.tracker.escape(e.groups);
    }
  }

  debugSetBossHp(fraction: number): void {
    if (this.boss) this.boss.hp = Math.max(1, Math.round(this.boss.def.hp * fraction));
  }

  // ---- Frame

  update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.parallax.update(dt, this.mode === 'dead' ? 0.3 : 1);
    this.stageLights?.update(dt);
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
    if (this.mode === 'dead') {
      this.stepProjectiles(dt);
      return;
    }

    const target = this.input2.target;
    if (target) this.player.moveToward(target, dt);
    else this.player.move(this.input2.move, dt);
    if (this.push.vx || this.push.vy) this.player.nudge(this.push.vx * dt, this.push.vy * dt);

    if (this.mode === 'tally') {
      this.stepProjectiles(dt);
      this.stepPickups(dt);
      this.collectPickups();
      return;
    }

    this.run.tick(delta);
    this.powerUps.tick(delta);
    this.levelTime += dt;
    if (this.input2.consumeBomb()) this.useBomb(time);

    this.fireCooldown -= dt;
    if (this.input2.shoot && this.fireCooldown <= 0) {
      this.fireCooldown = this.powerUps.fireInterval(FIRE_INTERVAL);
      this.fireShot();
    }

    this.spawnDue();
    this.stepEnemies(dt, time);
    this.boss?.update(dt);
    if (this.boss) this.hud.setBossHealth(this.boss.fraction);
    this.stepProjectiles(dt);
    this.stepPickups(dt);
    this.collide(time);
    this.checkWavesDone();
  }

  // ---- Level flow

  private showTitleCard(): void {
    const text = t('game.levelTitle', { n: this.level.number, name: t(this.level.name) });
    this.banner(text, 1600);
  }

  private banner(text: string, holdMs: number, color = '#ff5fb4'): void {
    const card = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, text, { ...TextStyles.title, color })
      .setOrigin(0.5)
      .setDepth(90)
      .setScale(0.4)
      .setAlpha(0);
    this.tweens.chain({
      targets: card,
      tweens: [
        { scale: 1, alpha: 1, duration: 350, ease: 'Back.Out' },
        { alpha: 0, y: card.y - 40, delay: holdMs, duration: 400 },
      ],
      onComplete: () => card.destroy(),
    });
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
      enemy.spawn({ ...s, costume: this.level.costume }).setDepth(10);
    }
  }

  private checkWavesDone(): void {
    if (this.mode !== 'waves') return;
    if (this.nextSpawn < this.schedule.length || this.enemies.countActive() > 0) return;
    this.startBoss();
  }

  private startBoss(): void {
    this.mode = 'boss';
    this.banner(t('boss.warning'), 1200, '#ffe14f');
    audio().playMusic(this.level.bossMusic, { fade: 1200 });
    this.time.delayedCall(1500, () => {
      const make = BOSSES[this.level.boss];
      if (!make || this.mode !== 'boss') return;
      this.boss = make(this.bossContext());
      this.hud.showBoss(t(this.boss.def.name));
    });
  }

  private bossContext(): BossContext {
    return {
      scene: this,
      fx: this.fx,
      player: () => ({ x: this.player.hitX, y: this.player.hitY }),
      fire: (b) => {
        const p = this.bullets.get() as Projectile | null;
        p?.fire(b.texture, b.x, b.y, b.vx, b.vy, b.radius ?? ENEMY_BULLET_RADIUS, b).setDepth(16);
      },
      spawnEnemy: (type, x, y, path) => {
        const e = this.enemies.get() as Enemy | null;
        e?.spawn({ type: ENEMY_TYPES[type], path, x, y, groups: [] }).setDepth(11);
      },
      telegraph: (target, ms, onFire, opts) =>
        telegraph(this, target, ms, () => target.active && this.mode === 'boss', onFire, opts),
      clearBullets: () => this.clearBullets(),
      sfx: (key, volume) => audio().playSfx(key, { volume }),
      playMusic: (key) => audio().playMusic(key, { fade: 500, syncPosition: true }),
      announce: (key: StringKey) => this.banner(t(key), 900, '#ffe14f'),
      setPlayerPush: (vx, vy) => (this.push = { vx, vy }),
      onDefeated: (boss) => this.onBossDefeated(boss),
    };
  }

  private onBossDefeated(boss: Boss): void {
    this.bossPoints = boss.def.points;
    this.run.addScore(boss.def.points);
    this.fx.popup(boss.x, boss.y - 60, `+${boss.def.points.toLocaleString('pl-PL')}`, {
      color: '#ffe14f',
      size: 56,
    });
    this.hud.hideBoss();
    this.push = { vx: 0, vy: 0 };
    for (const e of this.enemies.getMatching('active', true) as Enemy[]) {
      this.fx.splat(e.x, e.y, e.kind.crust, e.kind.filling, 0.8);
      e.kill();
    }
    this.clearBullets();
    this.time.delayedCall(1800, () => this.showTally());
  }

  private showTally(): void {
    this.mode = 'tally';
    this.boss?.destroy();
    this.boss = null;
    audio().playMusic(Music.Victory, { fade: 300, loop: false });
    const stats = this.run.current!;
    const tally = computeTally(stats, this.run.score, this.bossPoints, this.powerUps.bombs);
    this.run.addScore(tally.bonusToAdd);
    this.powerUps.bombs = 0;
    this.run.endLevel();
    this.renderTally(tally);
  }

  private renderTally(tally: Tally): void {
    const cx = GAME_WIDTH / 2;
    const fmt = (n: number) => n.toLocaleString('pl-PL');
    const items: Phaser.GameObjects.GameObject[] = [];
    const panel = this.add.rectangle(cx, 385, 720, 570, 0x4a1d4f, 0.94).setStrokeStyle(6, 0xff5fb4);
    const title = i18nText(this, cx, 160, 'tally.title', TextStyles.title).setOrigin(0.5);
    items.push(panel, title);
    const rows: [StringKey, string, Record<string, number>?][] = [
      ['tally.pies', fmt(tally.pies)],
      ['tally.boss', `+${fmt(tally.boss)}`],
      ['tally.hits', String(tally.hits)],
      ['tally.noHit', tally.noHitBonus ? `+${fmt(tally.noHitBonus)}` : t('tally.none')],
      [
        'tally.bombs',
        tally.bombBonus ? `+${fmt(tally.bombBonus)}` : t('tally.none'),
        { n: tally.bombs },
      ],
      ['tally.total', fmt(tally.levelTotal)],
    ];
    rows.forEach(([key, value, params], i) => {
      const y = 245 + i * 52;
      const last = i === rows.length - 1;
      const style = {
        ...TextStyles.body,
        fontSize: last ? '34px' : '28px',
        color: last ? '#ffe14f' : '#ffffff',
      };
      const label = i18nText(this, cx - 300, y, key, style, params).setOrigin(0, 0.5);
      const val = this.add.text(cx + 300, y, value, style).setOrigin(1, 0.5);
      [label, val].forEach((o) => o.setAlpha(0));
      this.tweens.add({ targets: [label, val], alpha: 1, delay: 300 + i * 280, duration: 200 });
      this.time.delayedCall(300 + i * 280, () => audio().playSfx(Sfx.Click));
      items.push(label, val);
    });
    const next = new Button(this, cx, 600, 'tally.next', () => this.nextLevel(), { width: 300 });
    next.setAlpha(0).disableInteractive();
    items.push(next);
    items.forEach((o) => (o as unknown as Phaser.GameObjects.Components.Depth).setDepth(95));
    this.time.delayedCall(300 + rows.length * 280 + 300, () => {
      next.setAlpha(1).setInteractive({ useHandCursor: true });
      this.disposeMenu = keyboardMenu(this, [next]);
    });
    this.overlay = items;
  }

  private nextLevel(): void {
    this.disposeMenu?.();
    if (this.level.number < LEVELS.length) {
      this.scene.restart({ level: this.level.number + 1, run: this.run } satisfies GameData);
    } else {
      this.scene.start(SceneKeys.Victory, summarizeRun(this.run, true));
    }
  }

  // ---- Pause

  /** Opens the pause menu. Returns false when pausing isn't possible right now. */
  private openPause(): boolean {
    if (this.mode === 'dead' || this.mode === 'tally' || !this.scene.isActive()) return false;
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

  /** Ends the run (pause menu or Try again screen): results, recording the level reached. */
  giveUp(): void {
    this.disposeMenu?.();
    this.scene.stop(SceneKeys.Pause);
    this.scene.start(SceneKeys.Results, summarizeRun(this.run, false));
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
    }
    this.player.kick();
    audio().playSfx(Sfx.Shot, { volume: 0.35, detune: Phaser.Math.Between(-100, 100) });
  }

  private stepProjectiles(dt: number): void {
    const target = { x: this.player.hitX, y: this.player.hitY };
    for (const s of this.shots.getMatching('active', true) as Projectile[]) s.step(dt);
    for (const b of this.bullets.getMatching('active', true) as Projectile[]) b.step(dt, target);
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
      () => enemy.active && enemy.generation === gen && this.mode !== 'dead',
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
            { spin: 4 },
          )
          .setDepth(16);
      },
      { scale: 0.9, offsetX: -30 },
    );
  }

  private clearBullets(): void {
    for (const b of this.bullets.getMatching('active', true) as Projectile[]) {
      this.fx.sparkle(b.x, b.y, 2);
      b.kill();
    }
  }

  // ---- Power-ups

  private dropPickup(kind: PowerUpId, x: number, y: number): void {
    const p = this.pickups.get() as Pickup | null;
    p?.drop(kind, x, y).setDepth(18);
  }

  private collectPickups(): void {
    for (const p of this.pickups.getMatching('active', true) as Pickup[]) {
      if (hit(this.player.hitX, this.player.hitY, this.player.hitRadius + 20, p.x, p.y, p.radius)) {
        this.collect(p);
      }
    }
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
    this.clearBullets();
    for (const e of this.enemies.getMatching('active', true) as Enemy[]) {
      if (e.x > GAME_WIDTH + e.radius) continue; // not on screen yet
      if (e.damage(BOMB_DAMAGE, now, 'bomb')) this.destroyEnemy(e);
    }
    this.boss?.damage(BOMB_BOSS_DAMAGE, now);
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
    const boss = this.boss;
    shots: for (const s of this.shots.getMatching('active', true) as Projectile[]) {
      if (boss?.hits(s.x, s.y, s.radius)) {
        s.kill();
        if (!boss.damage(1, now)) this.fx.sparkle(s.x, s.y, 1);
        continue;
      }
      for (const e of enemies) {
        if (!e.active || !hit(s.x, s.y, s.radius, e.x, e.y, e.radius)) continue;
        s.kill();
        if (e.blocks(s.x, s.y)) {
          // Clink: the tin shield stops shots from the front.
          this.fx.sparkle(s.x, s.y, 2);
          audio().playSfx(Sfx.ShieldPop, { volume: 0.25, rate: 1.6 });
          continue shots;
        }
        if (e.damage(1, now)) this.destroyEnemy(e);
        else this.fx.sparkle(s.x, s.y, 3);
        break;
      }
    }

    this.collectPickups();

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
    if (
      boss &&
      (boss.state === 'fighting' || boss.state === 'transition') &&
      boss.hits(px, py, pr)
    ) {
      this.hurtPlayer(now);
    }
  }

  private destroyEnemy(e: Enemy): void {
    const { points, crust, filling, splitInto } = e.kind;
    if (splitInto) this.split(e, splitInto.type, splitInto.count);
    e.kill();
    this.scoreboard?.score();
    this.run.addScore(points);
    this.fx.splat(e.x, e.y, crust, filling, e.radius / 34);
    this.fx.popup(e.x, e.y - 20, `+${points}`);
    audio().playSfx(Sfx.Splat, { detune: Phaser.Math.Between(-200, 200) });
    const drop = rollDrop(e.drop);
    if (drop) this.dropPickup(drop, e.x, e.y);
    this.onGroupsDone(this.tracker.kill(e.groups), e.x, e.y);
  }

  /** Meringue Pie: small pies burst out and join the same wave (so its bonus still counts). */
  private split(e: Enemy, type: EnemyTypeId, count: number): void {
    for (const id of e.groups) this.tracker.addMembers(id, count);
    for (let i = 0; i < count; i++) {
      const child = this.enemies.get() as Enemy | null;
      if (!child) {
        this.tracker.escape(e.groups);
        continue;
      }
      const rise = (i - (count - 1) / 2) * 260;
      child
        .spawn({
          type: ENEMY_TYPES[type],
          path: { kind: 'swoop', speed: 230, rise, duration: 1.4 },
          x: e.x,
          y: e.y,
          groups: e.groups,
          costume: this.level.costume,
        })
        .setDepth(10);
    }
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
      } else if (this.level.songContest) {
        // "12 points!" alternating with "douze points!" (PRD §8, L3).
        const key = this.wavesCleared++ % 2 === 0 ? 'game.twelvePoints' : 'game.douzePoints';
        this.fx.popup(GAME_WIDTH / 2, 150, `${t(key)} +${r.bonus}`, { color: '#ffe14f', size: 48 });
        audio().playSfx(Sfx.TwelvePoints);
        continue;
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
    this.push = { vx: 0, vy: 0 };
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

  /** Restarts the level from its beginning (PRD §7.1). */
  private continueLevel(): void {
    if (this.mode !== 'dead') return;
    this.disposeMenu?.();
    this.run.continueLevel();
    this.scene.restart({
      level: this.level.number,
      run: this.run,
      continued: true,
    } satisfies GameData);
  }
}
