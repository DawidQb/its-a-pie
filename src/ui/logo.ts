import Phaser from 'phaser';
import { Img } from '../assets/keys';
import { FONT_FAMILY } from './text';

const INK = '#3b1033';
const SIZE = 112;
// The title is the same in both languages. The "i" in "Pie" is dotless: a pie is its dot.
const BEFORE = "It's a P";
const STEM = 'ı';
const AFTER = 'e!';

/**
 * Title logo: puffy candy-pink lettering on a cotton-candy cloud, with a tiny pie for the dot
 * of the "i". It's drawn with the game font so the pie lands exactly over the "i" whatever the
 * glyph widths; the cloud and the pie are swappable images.
 */
export function createLogo(
  scene: Phaser.Scene,
  x: number,
  y: number,
): Phaser.GameObjects.Container {
  const logo = scene.add.container(x, y);
  logo.add(scene.add.image(0, 0, Img.Logo));

  const style: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: FONT_FAMILY,
    fontStyle: '800',
    fontSize: `${SIZE}px`,
    padding: { x: 16, y: 12 },
  };
  const layer = (stroke: string, thickness: number, fill: string | null) => {
    const t = scene.add
      .text(0, 0, BEFORE + STEM + AFTER, {
        ...style,
        color: fill ?? stroke,
        stroke,
        strokeThickness: thickness,
      })
      .setOrigin(0.5);
    if (!fill) {
      // Cotton-candy gradient: light pink at the top to deep pink at the bottom.
      const g = t.context.createLinearGradient(0, t.height * 0.2, 0, t.height * 0.8);
      g.addColorStop(0, '#ffb3dc');
      g.addColorStop(0.5, '#ff5fb4');
      g.addColorStop(1, '#e0207f');
      t.setFill(g);
    }
    return t;
  };
  const back = layer(INK, 26, INK);
  back.setShadow(0, 6, 'rgba(59, 16, 51, 0.35)', 0, true, true);
  const front = layer('#ffffff', 12, null);
  logo.add([back, front]);

  // Where the "ı" sits inside the text: measure the text before it and the glyph itself.
  const ctx = front.context;
  ctx.save();
  ctx.font = `800 ${SIZE}px ${FONT_FAMILY}`;
  const before = ctx.measureText(BEFORE).width;
  const stem = ctx.measureText(STEM).width;
  const total = ctx.measureText(BEFORE + STEM + AFTER).width;
  const xHeight = ctx.measureText('x').actualBoundingBoxAscent || SIZE * 0.5;
  ctx.restore();
  const dotX = -total / 2 + before + stem / 2;
  // The text's vertical centre sits near the middle of its line box; the dot goes just above x-height.
  const baseline = SIZE * 0.32;
  const dotY = baseline - xHeight - 22;
  const pie = scene.add.image(dotX, dotY, Img.LogoPie).setScale(1.1);
  logo.add(pie);

  // A gentle float and a little bounce on the pie dot.
  scene.tweens.add({
    targets: logo,
    y: y - 6,
    duration: 1600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  scene.tweens.add({
    targets: pie,
    y: dotY - 8,
    angle: { from: -6, to: 6 },
    duration: 700,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return logo;
}
