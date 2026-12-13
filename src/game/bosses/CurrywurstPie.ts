import Phaser from 'phaser';
import { Sfx } from '../../assets/keys';
import { GAME_HEIGHT } from '../../config';
import { BOSS_HOME, Boss, type BossContext, type BossDef } from './Boss';

export const CURRYWURST_PIE: BossDef = {
  id: 'currywurst',
  name: 'boss.currywurst',
  hp: 280,
  points: 7500,
  phases: [0.66, 0.33],
  crust: 0xe0a050,
  filling: 0xc0392b,
};

const GRAVITY = 420;

/**
 * Level 2 boss (PRD §8), a huge pie with currywurst sticking out, sitting in a paper tray:
 * 1. Lobs curry-sauce blobs in arcs.
 * 2. Sends out sausage slices that slowly home in on Żelka.
 * 3. "Mit Pommes": a spray of fries.
 */
export class CurrywurstPie extends Boss {
  private timer = 1.2;
  private sprayAngle = 0;
  private sprayDir = 1;
  private sprayLeft = 0;
  private friesState: 'pause' | 'windup' | 'spray' = 'pause';
  private pauseLeft = 0;

  constructor(ctx: BossContext) {
    super(ctx, CURRYWURST_PIE, 'boss-currywurst');
    this.hitCircles = [{ x: 0, y: 30, r: 120 }];
  }

  protected onPhase(phase: number): void {
    this.timer = 1.6;
    if (phase === 2) {
      this.friesState = 'pause';
      this.pauseLeft = 0.5;
      this.sprite.setTexture('boss-currywurst-pommes');
      this.ctx.announce('boss.mitPommes');
    }
  }

  protected behave(dt: number): void {
    // A heavy, slow drift up and down.
    this.y = BOSS_HOME.y + Math.sin(this.phaseTime * 0.6) * 120;
    this.x = BOSS_HOME.x + Math.sin(this.phaseTime * 0.35) * 25;
    this.timer -= dt;
    if (this.phase === 0 && this.timer <= 0) {
      this.timer = 2.6;
      this.windUp(650, () => this.lobCurry(3), -60, -110);
    } else if (this.phase === 1 && this.timer <= 0) {
      this.timer = 3.4;
      this.windUp(700, () => this.sausages(3));
      // An occasional curry lob keeps the arcs in play.
      this.ctx.scene.time.delayedCall(
        1700,
        () => this.state === 'fighting' && this.phase === 1 && this.lobCurry(2),
      );
    } else if (this.phase === 2) {
      this.fries(dt);
    }
  }

  /** Blobs aimed to land around Żelka, flying in arcs. */
  private lobCurry(n: number): void {
    const p = this.ctx.player();
    const x0 = this.x - 60;
    const y0 = this.y - 110;
    for (let i = 0; i < n; i++) {
      const tx = p.x + (i - (n - 1) / 2) * 110;
      const ty = Phaser.Math.Clamp(p.y + (i % 2 ? 40 : -20), 100, GAME_HEIGHT - 60);
      const T = 1.7 + i * 0.15;
      this.ctx.fire({
        texture: 'bullet-curry',
        x: x0,
        y: y0,
        vx: (tx - x0) / T,
        vy: (ty - y0 - 0.5 * GRAVITY * T * T) / T,
        ay: GRAVITY,
        radius: 12,
        spin: 3,
      });
    }
    this.ctx.sfx(Sfx.Shot, 0.6);
  }

  /** Slow sausage slices that home in for a few seconds, then fly straight. */
  private sausages(n: number): void {
    const base = this.angleToPlayer(this.x - 120, this.y);
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * 0.6;
      this.ctx.fire({
        texture: 'bullet-sausage',
        x: this.x - 120,
        y: this.y,
        vx: Math.cos(a) * 150,
        vy: Math.sin(a) * 150,
        homing: 0.9,
        homingTime: 2.6,
        life: 9,
        radius: 13,
        spin: 2,
      });
    }
    this.ctx.sfx(Sfx.Shot, 0.6);
  }

  /** Bursts of fries sweeping up and down, with a telegraphed wind-up before each burst. */
  private fries(dt: number): void {
    switch (this.friesState) {
      case 'pause':
        this.pauseLeft -= dt;
        if (this.pauseLeft <= 0) {
          this.friesState = 'windup';
          this.windUp(
            700,
            () => {
              this.friesState = 'spray';
              this.sprayLeft = 2.6;
              this.sprayAngle = -0.6;
              this.sprayDir = 1;
              this.timer = 0;
            },
            -110,
            -40,
          );
        }
        break;
      case 'windup':
        break;
      case 'spray':
        this.sprayLeft -= dt;
        this.sprayAngle += this.sprayDir * dt * 1.1;
        if (Math.abs(this.sprayAngle) > 0.6) this.sprayDir *= -1;
        if (this.timer <= 0) {
          this.timer = 0.16;
          const a = Math.PI + this.sprayAngle;
          this.ctx.fire({
            texture: 'bullet-fry',
            x: this.x - 110,
            y: this.y - 40,
            vx: Math.cos(a) * 240,
            vy: Math.sin(a) * 240,
            radius: 9,
            faceVelocity: true,
          });
        }
        if (this.sprayLeft <= 0) {
          this.friesState = 'pause';
          this.pauseLeft = 1.8;
        }
        break;
    }
  }
}
