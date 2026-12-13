import type { FormationDef } from './types';

export interface Member {
  dx: number;
  dy: number;
  /** Extra seconds before this member spawns. */
  delay: number;
}

/** Offsets and delays for each member of a formation. */
export function formationMembers(f: FormationDef | undefined): Member[] {
  if (!f || f.kind === 'single') return [{ dx: 0, dy: 0, delay: 0 }];
  const n = Math.max(1, Math.floor(f.count));
  const idx = Array.from({ length: n }, (_, i) => i);
  switch (f.kind) {
    case 'column': {
      const s = f.spacing ?? 90;
      return idx.map((i) => ({ dx: 0, dy: (i - (n - 1) / 2) * s, delay: 0 }));
    }
    case 'train': {
      const gap = f.gap ?? 0.45;
      return idx.map((i) => ({ dx: 0, dy: 0, delay: i * gap }));
    }
    case 'v': {
      const s = f.spacing ?? 70;
      return idx.map((i) => {
        const rank = Math.ceil(i / 2);
        const side = i === 0 ? 0 : i % 2 === 1 ? -1 : 1;
        return { dx: rank * s, dy: side * rank * s * 0.8, delay: 0 };
      });
    }
    case 'cluster': {
      const s = f.spread ?? 60;
      // Deterministic golden-angle spiral so a wave always looks the same.
      return idx.map((i) => {
        const r = s * Math.sqrt(i);
        const a = i * 2.39996;
        return { dx: Math.abs(r * Math.cos(a)), dy: r * Math.sin(a) * 0.9, delay: 0 };
      });
    }
  }
}
