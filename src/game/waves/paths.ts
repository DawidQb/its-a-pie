import type { PathDef } from './types';

export interface Point {
  x: number;
  y: number;
}

const DEFAULT_SPEED = 220;

/** Position on a path `t` seconds after spawning at (x0, y0). */
export function pathPosition(path: PathDef, t: number, x0: number, y0: number): Point {
  const speed = path.speed ?? DEFAULT_SPEED;
  switch (path.kind) {
    case 'straight':
      return { x: x0 - speed * t, y: y0 };
    case 'sine': {
      const amp = path.amp ?? 70;
      const period = path.period ?? 2.2;
      return { x: x0 - speed * t, y: y0 + amp * Math.sin((t / period) * Math.PI * 2) };
    }
    case 'swoop': {
      const duration = path.duration ?? 3;
      const p = Math.min(1, t / duration);
      const eased = p * p * (3 - 2 * p);
      return { x: x0 - speed * t, y: y0 + path.rise * eased };
    }
    case 'stop': {
      const arrive = Math.max(0, (x0 - path.stopX) / speed);
      if (t < arrive) {
        // Ease out over the last 30% of the approach.
        const p = t / arrive;
        const eased = 1 - Math.pow(1 - p, 2);
        return { x: x0 - (x0 - path.stopX) * eased, y: y0 };
      }
      const hover = Math.sin((t - arrive) * 3) * 6;
      if (t < arrive + path.hold) return { x: path.stopX, y: y0 + hover };
      const exit = path.exitSpeed ?? speed * 1.3;
      return { x: path.stopX - exit * (t - arrive - path.hold), y: y0 + hover };
    }
  }
}

/** True while a 'stop' path hovers in place (other paths never hover). */
export function isHovering(path: PathDef, t: number, x0: number): boolean {
  if (path.kind !== 'stop') return false;
  const arrive = Math.max(0, (x0 - path.stopX) / (path.speed ?? DEFAULT_SPEED));
  return t >= arrive && t < arrive + path.hold;
}
