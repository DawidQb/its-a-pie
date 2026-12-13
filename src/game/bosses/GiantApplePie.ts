import Phaser from 'phaser';
import { Sfx } from '../../assets/keys';
import { GAME_WIDTH } from '../../config';
import { BOSS_HOME, Boss, type BossContext, type BossDef } from './Boss';

export const GIANT_APPLE_PIE: BossDef = {
  id: 'apple',
  name: 'boss.apple',
  hp: 220,
  points: 5000,
  phases: [0.66, 0.33],
  crust: 0xe8a54b,
  filling: 0xf6d365,
};

type ChargeStep = 'aim' | 'steam' | 'charge' | 'return';

/**
 * Level 1 boss (PRD §8):
 * 1. Bobs up and down and fires slow spreads of apple slices.
 * 2. The lattice opens and releases small apple-chunk minions.
 * 3. A slow charge across the screen, telegraphed by steam puffing out.
 */
export class GiantApplePie extends Boss {
  private shotTimer = 1.2;
  private minionTimer = 1;
  private charge: ChargeStep = 'aim';
  private chargeTime = 0;
  private chargeY = BOSS_HOME.y;
  private readonly steam: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(ctx: BossContext) {
    super(ctx, GIANT_APPLE_PIE, 'boss-apple');
    this.hitCircles = [{ x: 0, y: 25, r: 118 }];
    this.steam = ctx.scene.add
      .particles(0, 0, 'fx-steam', {
        emitting: false,
        lifespan: 900,
        speed: { min: 60, max: 160 },
        angle: { min: 230, max: 310 },
        scale: { start: 0.8, end: 2 },
        alpha: { start: 0.9, end: 0 },
        frequency: 40,
      })
      .setDepth(13);
    this.once(Phaser.GameObjects.Events.DESTROY, () => this.steam.destroy());
  }

  protected onPhase(phase: number): void {
    if (phase >= 1) this.sprite.setTexture('boss-apple-open');
    this.shotTimer = 2;
    this.minionTimer = 1.5;
    this.charge = 'aim';
    this.chargeTime = 0;
  }

  protected behave(dt: number): void {
    if (this.phase === 2) {
      this.behaveCharge(dt);
      return;
    }
    // Phases 1 and 2: bob up and down.
    const amp = this.phase === 0 ? 170 : 140;
    this.y = BOSS_HOME.y + Math.sin(this.phaseTime * 0.9) * amp;
    this.x = BOSS_HOME.x + Math.sin(this.phaseTime * 0.4) * 30;

    this.shotTimer -= dt;
    if (this.shotTimer <= 0) {
      this.shotTimer = this.phase === 0 ? 2.4 : 3.6;
      const n = this.phase === 0 ? 5 : 3;
      this.windUp(600, () => this.sliceFan(n));
    }
    if (this.phase === 1) {
      this.minionTimer -= dt;
      if (this.minionTimer <= 0) {
        this.minionTimer = 3.4;
        this.releaseChunks(3);
      }
    }
  }

  private sliceFan(n: number): void {
    const x = this.x - 120;
    this.fan('bullet-apple-slice', x, this.y, this.angleToPlayer(x, this.y), n, 0.75, 230, {
      radius: 12,
      faceVelocity: true,
    });
    this.ctx.sfx(Sfx.Shot, 0.6);
  }

  private releaseChunks(n: number): void {
    const p = this.ctx.player();
    for (let i = 0; i < n; i++) {
      const y = this.y - 70;
      const targetY = Phaser.Math.Clamp(p.y + (i - (n - 1) / 2) * 90, 110, 660);
      this.ctx.spawnEnemy('appleChunk', this.x - 20 - i * 30, y, {
        kind: 'swoop',
        speed: 260,
        rise: targetY - y,
        duration: 1.8,
      });
    }
    this.ctx.fx.sparkle(this.x, this.y - 70, 10);
  }

  private behaveCharge(dt: number): void {
    this.chargeTime += dt;
    switch (this.charge) {
      case 'aim':
        // Drift towards Żelka's height, firing a fan once.
        this.y += (this.ctx.player().y - this.y) * Math.min(1, dt * 1.5);
        this.x += (BOSS_HOME.x - this.x) * Math.min(1, dt * 2);
        if (this.chargeTime > 0.8 && this.shotTimer > 0) {
          this.shotTimer = 0;
          this.windUp(500, () => this.sliceFan(5));
        }
        if (this.chargeTime >= 2.4) this.goTo('steam');
        break;
      case 'steam':
        // Telegraph: steam puffs out and the pie trembles.
        this.steam.setPosition(this.x, this.y - 90);
        if (!this.steam.emitting) this.steam.start();
        this.sprite.setPosition(Math.sin(this.chargeTime * 70) * 5, 0);
        if (this.chargeTime >= 1.5) {
          this.steam.stop();
          this.sprite.setPosition(0, 0);
          this.chargeY = this.y;
          this.goTo('charge');
        }
        break;
      case 'charge': {
        const speed = Math.min(620, 150 + this.chargeTime * 900);
        this.x -= speed * dt;
        this.y = this.chargeY;
        if (this.x < -260) {
          this.x = GAME_WIDTH + 260;
          this.y = BOSS_HOME.y;
          this.goTo('return');
        }
        break;
      }
      case 'return':
        this.x += (BOSS_HOME.x - this.x) * Math.min(1, dt * 2.5);
        if (Math.abs(this.x - BOSS_HOME.x) < 4) {
          this.shotTimer = 1;
          this.goTo('aim');
        }
        break;
    }
  }

  private goTo(step: ChargeStep): void {
    this.charge = step;
    this.chargeTime = 0;
  }
}
