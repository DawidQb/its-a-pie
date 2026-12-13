import Phaser from 'phaser';
import { Music, Sfx } from '../../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { BOSS_HOME, Boss, type BossContext, type BossDef } from './Boss';

export const DIVA_PIE: BossDef = {
  id: 'diva',
  name: 'boss.diva',
  hp: 340,
  points: 10000,
  phases: [0.66, 0.33],
  crust: 0xe8b0d0,
  filling: 0xff4fa8,
};

/** Wind machine push on Żelka, px/s (her speed is 430, so she can always fly against it). */
export const WIND_PUSH = -120;

type Pattern = 'ring' | 'spiral' | 'staff';

/**
 * Level 3 boss (PRD §8), a glittering diva on a rising stage:
 * 1. Music-note bullet patterns (rings, spirals, a wavy "staff").
 * 2. "Key change!": the music shifts up a key and her attacks speed up.
 * 3. "Wind machine": a gust pushes Żelka left while she keeps singing.
 */
export class DivaPie extends Boss {
  private timer = 1.2;
  private patternIndex = 0;
  private spiralLeft = 0;
  private spiralAngle = 0;
  private spiralTimer = 0;
  private readonly stage: Phaser.GameObjects.Image;
  private readonly wind: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(ctx: BossContext) {
    super(ctx, DIVA_PIE, 'boss-diva');
    this.hitCircles = [{ x: 0, y: 20, r: 125 }];
    this.sprite.setY(-30);
    this.stage = ctx.scene.add.image(0, 140, 'boss-diva-stage');
    this.addAt(this.stage, 0);
    this.wind = ctx.scene.add
      .particles(GAME_WIDTH + 60, 0, 'fx-wind', {
        emitting: false,
        y: { min: 60, max: GAME_HEIGHT - 40 },
        speedX: { min: -900, max: -600 },
        lifespan: 2400,
        alpha: { start: 0.7, end: 0.2 },
        frequency: 60,
      })
      .setDepth(14);
    this.once(Phaser.GameObjects.Events.DESTROY, () => this.wind.destroy());
  }

  /** Attack speed factor: faster after the key change. */
  private get tempo(): number {
    return this.phase >= 1 ? 1.35 : 1;
  }

  protected onPhase(phase: number): void {
    this.timer = 1.8;
    this.spiralLeft = 0;
    if (phase === 1) {
      this.ctx.announce('boss.keyChange');
      this.ctx.playMusic(Music.Level3KeyChange);
    } else if (phase === 2) {
      this.ctx.announce('boss.windMachine');
      this.ctx.scene.time.delayedCall(1200, () => {
        if (this.state === 'dying' || this.state === 'dead') return;
        this.ctx.setPlayerPush(WIND_PUSH, 0);
        this.wind.start();
      });
    }
  }

  update(dt: number): void {
    super.update(dt);
    if ((this.state === 'dying' || this.state === 'dead') && this.wind.emitting) this.wind.stop();
  }

  protected behave(dt: number): void {
    this.y = BOSS_HOME.y + Math.sin(this.phaseTime * 0.8) * 90;
    this.x = BOSS_HOME.x + Math.sin(this.phaseTime * 0.5) * 20;
    this.sprite.setRotation(Math.sin(this.phaseTime * 3) * 0.05);

    if (this.spiralLeft > 0) {
      this.spiralLeft -= dt;
      this.spiralTimer -= dt;
      if (this.spiralTimer <= 0) {
        this.spiralTimer = 0.11 / this.tempo;
        this.spiralAngle += 0.42;
        // Two mirrored arms sweeping up and down.
        this.note(Math.PI + Math.sin(this.spiralAngle) * 0.9, 190);
        this.note(Math.PI - Math.sin(this.spiralAngle) * 0.9, 190);
      }
      return;
    }

    this.timer -= dt;
    if (this.timer > 0) return;
    // The wind phase is already hard work, so attacks are a bit sparser there.
    const pause = this.phase === 2 ? 3.2 : 2.6;
    this.timer = pause / this.tempo;
    const patterns: Pattern[] = ['ring', 'staff', 'spiral'];
    const p = patterns[this.patternIndex++ % patterns.length];
    this.windUp(650 / this.tempo, () => this.play(p), -100, -40);
  }

  private play(p: Pattern): void {
    this.ctx.sfx(Sfx.Shot, 0.6);
    if (p === 'ring') {
      // A ring of notes with a gap aimed at Żelka, so there's always a way through.
      const aim = this.angleToPlayer();
      const n = 14;
      for (let i = 1; i < n; i++) this.note(aim + (i / n) * Math.PI * 2, 170);
    } else if (p === 'staff') {
      // Five notes on "staff lines" flying left in a gentle wave.
      for (let i = 0; i < 5; i++) {
        this.ctx.fire({
          texture: 'bullet-note',
          x: this.x - 110,
          y: this.y - 120 + i * 60,
          vx: -200 * this.tempo,
          vy: (i - 2) * 18,
          radius: 11,
        });
      }
    } else {
      this.spiralLeft = 1.6;
      this.spiralTimer = 0;
      this.spiralAngle = 0;
    }
  }

  private note(angle: number, speed: number): void {
    const s = speed * this.tempo;
    this.ctx.fire({
      texture: 'bullet-note',
      x: this.x - 100,
      y: this.y - 40,
      vx: Math.cos(angle) * s,
      vy: Math.sin(angle) * s,
      radius: 11,
    });
  }
}
