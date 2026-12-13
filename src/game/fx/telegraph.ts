import Phaser from 'phaser';
import { Img } from '../../assets/keys';

export interface TelegraphTarget {
  x: number;
  y: number;
  active: boolean;
}

/**
 * Shows a wind-up before an attack (PRD §7.4): a shrinking warning ring on the attacker.
 * `onFire` runs after `durationMs` only if `stillValid()` is true (the attacker may have been
 * destroyed or reused meanwhile). Returns a cancel function.
 */
export function telegraph(
  scene: Phaser.Scene,
  target: TelegraphTarget,
  durationMs: number,
  stillValid: () => boolean,
  onFire: () => void,
  opts: { scale?: number; offsetX?: number; offsetY?: number } = {},
): () => void {
  const s = opts.scale ?? 1.4;
  const ox = opts.offsetX ?? 0;
  const oy = opts.offsetY ?? 0;
  const ring = scene.add
    .image(target.x + ox, target.y + oy, Img.Telegraph)
    .setDepth(25)
    .setScale(s * 1.6)
    .setAlpha(0.2);
  const tween = scene.tweens.add({
    targets: ring,
    scale: s * 0.5,
    alpha: 1,
    angle: 180,
    duration: durationMs,
    ease: 'Sine.In',
    onUpdate: () => {
      if (!stillValid()) {
        cancel();
        return;
      }
      ring.setPosition(target.x + ox, target.y + oy);
    },
    onComplete: () => {
      ring.destroy();
      if (stillValid()) onFire();
    },
  });
  const cancel = () => {
    tween.stop();
    ring.destroy();
  };
  return cancel;
}
