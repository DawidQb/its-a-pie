import Phaser from 'phaser';
import { FONT_FAMILY } from '../../ui/text';

/** Made-up countries for the song-contest scoreboard (no real branding, PRD §1.3). */
const COUNTRIES = ['Cukrolandia', 'Piernikowo', 'Marcepania', 'Budyniowo', 'Sernikowo'];
const BOARD = { x: 230, y: 100, w: 820, rowH: 34 };
const MAX_POINTS = 60;

/**
 * Background scoreboard that fills with points as pies are defeated (PRD §8, L3). Every kill
 * gives a random row 1–12 points; a row's bar grows with its total.
 */
export class Scoreboard {
  private readonly totals = COUNTRIES.map(() => 0);
  private readonly bars: Phaser.GameObjects.Rectangle[];
  private readonly labels: Phaser.GameObjects.Text[];

  constructor(scene: Phaser.Scene, depth: number) {
    const style = {
      fontFamily: FONT_FAMILY,
      fontStyle: '800',
      fontSize: '20px',
      color: '#ffffff',
    };
    this.bars = COUNTRIES.map((_, i) =>
      scene.add
        .rectangle(
          BOARD.x + 190,
          BOARD.y + 13 + i * BOARD.rowH,
          0,
          20,
          i % 2 ? 0x4fe3ff : 0xff4fd8,
          0.85,
        )
        .setOrigin(0, 0.5)
        .setDepth(depth),
    );
    COUNTRIES.forEach((name, i) =>
      scene.add
        .text(BOARD.x + 12, BOARD.y + 13 + i * BOARD.rowH, name, style)
        .setOrigin(0, 0.5)
        .setDepth(depth),
    );
    this.labels = COUNTRIES.map((_, i) =>
      scene.add
        .text(BOARD.x + BOARD.w - 20, BOARD.y + 13 + i * BOARD.rowH, '0', style)
        .setOrigin(1, 0.5)
        .setDepth(depth),
    );
  }

  /** A pie was defeated: some country gets points. */
  score(rng: () => number = Math.random): void {
    const i = Math.floor(rng() * COUNTRIES.length);
    const points = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12][Math.floor(rng() * 10)];
    this.totals[i] += points;
    const w = Math.min(1, this.totals[i] / MAX_POINTS) * (BOARD.w - 270);
    this.bars[i].width = w;
    this.labels[i].setText(String(this.totals[i]));
  }

  get total(): number {
    return this.totals.reduce((a, b) => a + b, 0);
  }
}

/**
 * Gentle stage lights: a few soft, translucent beams that sweep slowly. No flashing (PRD §15).
 */
export class StageLights {
  private readonly beams: { g: Phaser.GameObjects.Graphics; phase: number; speed: number }[];
  private time = 0;

  constructor(scene: Phaser.Scene, depth: number) {
    const colors = [0xff4fd8, 0x4fe3ff, 0xffe14f, 0x9dff4f];
    this.beams = [160, 480, 800, 1120].map((x, i) => {
      const g = scene.add
        .graphics({ x, y: -10 })
        .setDepth(depth)
        .setBlendMode(Phaser.BlendModes.ADD);
      g.fillStyle(colors[i], 0.11).fillTriangle(0, 0, -110, 760, 110, 760);
      g.fillStyle(colors[i], 0.08).fillTriangle(0, 0, -45, 760, 45, 760);
      return { g, phase: i * 1.7, speed: 0.35 + i * 0.06 };
    });
  }

  update(dt: number): void {
    this.time += dt;
    for (const b of this.beams) b.g.setRotation(Math.sin(this.time * b.speed + b.phase) * 0.35);
  }
}
