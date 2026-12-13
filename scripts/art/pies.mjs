// The pie roster (PRD §9), drawn from the side and facing left (towards Żelka): a fluted crust
// tin, a crimped rim, a top that tells the types apart, and a grumpy face.
import { INK, eyes, ink, mouth, rng, shade, shine, star, vgrad, write } from './lib.mjs';

/**
 * A pie in a w×h box. `top` draws the filling/top above the rim (y = rimY); returns the svg.
 * Proportions follow the old placeholders so hitboxes and costume anchors still fit.
 */
export function pie(w, h, { crust, top, face = true, faceY = 0.71, faceS = w / 100 }) {
  const rimY = h * 0.5;
  const tinTop = rimY + h * 0.04;
  const [d, side] = vgrad([
    [0, crust],
    [1, shade(crust, -0.28)],
  ]);
  // Fluted tin sides.
  let flutes = '';
  for (let i = 1; i < 8; i++) {
    const x = w * (0.14 + (i / 8) * 0.72);
    const xb = w * (0.2 + (i / 8) * 0.6);
    flutes += `M${x.toFixed(1)} ${(tinTop + 6).toFixed(1)} L${xb.toFixed(1)} ${(h - 9).toFixed(1)} `;
  }
  // Crimped rim: a row of bumps.
  const n = Math.max(6, Math.round(w / 12));
  let crimp = `M${(w * 0.05).toFixed(1)} ${rimY.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const x0 = w * (0.05 + (i / n) * 0.9);
    const x1 = w * (0.05 + ((i + 1) / n) * 0.9);
    crimp += ` Q${((x0 + x1) / 2).toFixed(1)} ${(rimY - h * 0.07).toFixed(1)} ${x1.toFixed(1)} ${rimY.toFixed(1)}`;
  }
  crimp += ` Q${(w / 2).toFixed(1)} ${(rimY + h * 0.1).toFixed(1)} ${(w * 0.05).toFixed(1)} ${rimY.toFixed(1)} Z`;
  return `<defs>${d}</defs>
  <path d="M${w * 0.07} ${tinTop} L${w * 0.17} ${h - 5} Q${w / 2} ${h + 1} ${w * 0.83} ${h - 5} L${w * 0.93} ${tinTop} Z" fill="${side}" ${ink(Math.min(7, Math.max(3.5, w / 18)))}/>
  <path d="${flutes}" stroke="${INK}" stroke-opacity="0.3" stroke-width="${Math.max(2, w / 45)}" stroke-linecap="round"/>
  ${top(rimY)}
  <path d="${crimp}" fill="${shade(crust, 0.12)}" ${ink(Math.min(7, Math.max(3.5, w / 18)))}/>
  ${shine(w * 0.25, rimY - h * 0.01, w * 0.06, h * 0.02, -10, 0.6)}
  ${face ? eyes(w * 0.36, h * faceY, faceS) + mouth(w * 0.36, h * (faceY + 0.15), faceS) : ''}`;
}

const dome = (w, h, rimY, fill, rise = 0.42) =>
  `<path d="M${w * 0.06} ${rimY} Q${w * 0.12} ${rimY - h * rise} ${w / 2} ${rimY - h * rise * 0.96} Q${w * 0.88} ${rimY - h * rise} ${w * 0.94} ${rimY} Z" fill="${fill}" ${ink(Math.min(7, Math.max(3.5, w / 18)))}/>`;

// Apple: golden lattice over a peeking apple filling, with steam slits.
export function applePie(w, h, { open = false } = {}) {
  return pie(w, h, {
    crust: '#e8a54b',
    top: (rimY) => {
      const lattice = [0.25, 0.42, 0.58, 0.75]
        .map(
          (f) =>
            `M${w * f - w * 0.06} ${rimY - h * 0.02} Q${w * f} ${rimY - h * 0.38} ${w * f + w * 0.06} ${rimY - h * 0.03}`,
        )
        .join(' ');
      return `${dome(w, h, rimY, '#f7d774')}
        ${open ? '' : `<path d="${lattice}" stroke="#d88a33" stroke-width="${w / 14}" fill="none" stroke-linecap="round"/>`}
        ${open ? '' : `<path d="${lattice}" stroke="${INK}" stroke-opacity="0.35" stroke-width="${w / 50}" fill="none"/>`}
        <path d="M${w * 0.14} ${rimY - h * 0.2} Q${w / 2} ${rimY - h * 0.36} ${w * 0.86} ${rimY - h * 0.2}" stroke="#d88a33" stroke-width="${w / 16}" fill="none" stroke-linecap="round"/>
        ${shine(w * 0.36, rimY - h * 0.3, w * 0.08, h * 0.04)}`;
    },
  });
}

write('enemy-apple', 'enemies/apple.svg', 96, 80, () => applePie(96, 80));

write('enemy-blueberry', 'enemies/blueberry.svg', 96, 80, () =>
  pie(96, 80, {
    crust: '#e3a557',
    top: (rimY) => {
      const r = rng(3);
      let berries = '';
      for (let i = 0; i < 9; i++) {
        const x = 18 + r() * 60;
        const y = rimY - 6 - r() * 20 * Math.sin(((x - 6) / 84) * Math.PI);
        berries += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="#4b3bb5" ${ink(2.5)}/><circle cx="${(x - 2).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="1.8" fill="#b7b0ff"/>`;
      }
      return `${dome(96, 80, rimY, '#3a2c8f', 0.42)}${berries}
        <path d="M22 ${rimY - 4} L74 ${rimY - 24} M30 ${rimY - 24} L72 ${rimY - 6}" stroke="#e3a557" stroke-width="7" stroke-linecap="round"/>
        <path d="M22 ${rimY - 4} L74 ${rimY - 24} M30 ${rimY - 24} L72 ${rimY - 6}" stroke="${INK}" stroke-opacity="0.35" stroke-width="2"/>`;
    },
  }),
);

write('enemy-pumpkin', 'enemies/pumpkin.svg', 120, 100, () =>
  pie(120, 100, {
    crust: '#d98c3f',
    top: (rimY) => `${dome(120, 100, rimY, '#f08a24', 0.3)}
      <path d="M30 ${rimY - 18} Q60 ${rimY - 30} 90 ${rimY - 18}" stroke="#c96b12" stroke-width="4" fill="none" opacity="0.6"/>
      <path d="M48 ${rimY - 24} Q46 ${rimY - 42} 62 ${rimY - 44} Q80 ${rimY - 42} 74 ${rimY - 26} Q62 ${rimY - 20} 48 ${rimY - 24} Z" fill="#fffaf0" ${ink(4)}/>
      <path d="M54 ${rimY - 31} Q62 ${rimY - 40} 70 ${rimY - 31}" stroke="#e8dccb" stroke-width="3" fill="none"/>
      <circle cx="40" cy="${rimY - 14}" r="2.2" fill="#8a4a12"/><circle cx="86" cy="${rimY - 16}" r="2.2" fill="#8a4a12"/><circle cx="70" cy="${rimY - 12}" r="2.2" fill="#8a4a12"/>
      ${shine(38, rimY - 26, 9, 4)}`,
  }),
);

write('enemy-cream', 'enemies/cream.svg', 100, 90, () =>
  pie(100, 90, {
    crust: '#e6b06a',
    top: (rimY) => `<g transform="translate(50 ${rimY}) scale(0.72) translate(-50 ${-rimY})">
      <path d="M8 ${rimY} Q4 ${rimY - 18} 18 ${rimY - 22} Q16 ${rimY - 40} 34 ${rimY - 38} Q40 ${rimY - 54} 56 ${rimY - 46} Q72 ${rimY - 52} 74 ${rimY - 36} Q92 ${rimY - 36} 86 ${rimY - 20} Q98 ${rimY - 14} 92 ${rimY} Z" fill="#fffdf7" ${ink(5)}/>
      <path d="M22 ${rimY - 14} Q34 ${rimY - 24} 44 ${rimY - 16} M56 ${rimY - 28} Q66 ${rimY - 36} 74 ${rimY - 26}" stroke="#eadfcf" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="56" cy="${rimY - 52}" r="8" fill="#e8253f" ${ink(3.5)}/>
      <path d="M58 ${rimY - 58} Q64 ${rimY - 70} 72 ${rimY - 70}" ${ink(3)} fill="none"/>
      <circle cx="53" cy="${rimY - 55}" r="2.4" fill="#fff"/></g>`,
  }),
);

write('enemy-tart', 'enemies/tart.svg', 52, 46, () =>
  pie(52, 46, {
    crust: '#e7a24f',
    faceS: 0.55,
    top: (rimY) => `<path d="M4 ${rimY} Q26 ${rimY - 16} 48 ${rimY} Z" fill="#ff4f7b" ${ink(3.5)}/>
      <circle cx="18" cy="${rimY - 5}" r="4" fill="#d81e4f" ${ink(2)}/><circle cx="30" cy="${rimY - 7}" r="4" fill="#d81e4f" ${ink(2)}/><circle cx="38" cy="${rimY - 3}" r="3.5" fill="#d81e4f" ${ink(2)}/>
      ${shine(16, rimY - 7, 3, 1.5)}`,
  }),
);

function meringueTop(w, h, rimY) {
  const peaks = [
    [0.18, 0.28],
    [0.36, 0.4],
    [0.5, 0.48],
    [0.64, 0.42],
    [0.82, 0.3],
  ];
  return peaks
    .map(([fx, fh], i) => {
      const x = w * fx;
      const top = rimY - h * fh;
      const half = w * 0.13;
      const shadeC = i % 2 ? '#fff2e0' : '#fffaf2';
      return `<path d="M${x - half} ${rimY} Q${x - half * 0.7} ${top + h * 0.12} ${x - 2} ${top} Q${x + half * 0.4} ${top + h * 0.1} ${x + half} ${rimY} Z" fill="${shadeC}" ${ink(Math.max(3, w / 22))}/>
        <path d="M${x - 2} ${top + 2} Q${x + half * 0.3} ${top + h * 0.1} ${x + half * 0.7} ${rimY - h * 0.08}" stroke="#e9b77a" stroke-width="${w / 30}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    })
    .join('');
}
write('enemy-meringue', 'enemies/meringue.svg', 100, 100, () =>
  pie(100, 100, { crust: '#e3a857', faceY: 0.66, top: (rimY) => meringueTop(100, 100, rimY) }),
);
write('enemy-meringue-small', 'enemies/meringue-small.svg', 56, 56, () =>
  pie(56, 56, {
    crust: '#e3a857',
    faceY: 0.66,
    faceS: 0.55,
    top: (rimY) => meringueTop(56, 56, rimY),
  }),
);

write('enemy-shielded', 'enemies/shielded.svg', 100, 86, () =>
  pie(100, 86, {
    crust: '#d99a50',
    top: (rimY) => `${dome(100, 86, rimY, '#9b2d5a', 0.4)}
      <path d="M20 ${rimY - 8} Q50 ${rimY - 42} 80 ${rimY - 8}" stroke="#d99a50" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M36 ${rimY - 24} L64 ${rimY - 24}" stroke="#d99a50" stroke-width="7" stroke-linecap="round"/>
      ${shine(34, rimY - 26, 6, 3)}`,
  }),
);

// The tin shield the Shielded Pie holds in front (left) of itself.
write('enemy-shield', 'enemies/shield-tin.svg', 34, 90, () => {
  const [d, g] = vgrad(
    [
      [0, '#f4f6fb'],
      [0.45, '#b9c0d0'],
      [1, '#7f879c'],
    ],
    0,
    0,
    1,
    0,
  );
  return `<defs>${d}</defs>
  <path d="M24 4 Q4 20 4 45 Q4 70 24 86 L30 82 Q14 66 14 45 Q14 24 30 8 Z" fill="${g}" ${ink(4)}/>
  <path d="M10 30 L14 30 M8 45 L13 45 M10 60 L14 60" stroke="${INK}" stroke-opacity="0.35" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M20 14 Q10 28 10 40" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>`;
});

write(
  'enemy-apple-chunk',
  'enemies/apple-chunk.svg',
  44,
  40,
  () => `
  <path d="M6 26 Q4 8 22 6 Q40 6 40 24 Q38 36 22 36 Q8 36 6 26 Z" fill="#f7d774" ${ink(4)}/>
  <path d="M8 24 Q10 34 22 35 Q36 34 38 24" stroke="#e8a54b" stroke-width="5" fill="none"/>
  <path d="M22 6 Q24 0 30 1" ${ink(3)} fill="none"/>
  <path d="M28 3 Q36 -1 38 6 Q32 8 28 3 Z" fill="#7ac943" ${ink(2)}/>
  ${eyes(19, 20, 0.5)}
  ${shine(30, 12, 4, 2)}`,
);

// Costumes (anchors set per level in src/game/levels).
write(
  'costume-berlin',
  'enemies/costume-berlin.svg',
  60,
  40,
  () => `
  <ellipse cx="30" cy="32" rx="27" ry="6" fill="#2b2b33" ${ink(4)}/>
  <path d="M12 32 Q12 8 30 7 Q48 8 48 32 Z" fill="#2f2f3a" ${ink(4)}/>
  <path d="M13 25 Q30 29 47 25" stroke="#d7263d" stroke-width="5" fill="none"/>
  <path d="M18 14 Q24 10 30 10" stroke="#5c5c6e" stroke-width="3" fill="none" stroke-linecap="round"/>`,
);

// A sequinned band arched over the pie's top (L3); it leaves the face free.
write('costume-sequins', 'enemies/costume-sequins.svg', 80, 34, () => {
  const r = rng(11);
  const cols = ['#ff4fd8', '#4fe3ff', '#ffe14f', '#c58bff', '#ffffff'];
  let seq = '';
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5 + (row % 2) * 0.5) / 10.5;
      const x = 6 + t * 68;
      const y = 22 - Math.sin(t * Math.PI) * 12 + row * 7;
      seq += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${cols[Math.floor(r() * cols.length)]}" stroke="${INK}" stroke-width="1"/>`;
    }
  }
  return `<path d="M3 26 Q40 -2 77 26 L77 32 Q40 12 3 32 Z" fill="#7a1fa2" ${ink(3.5)}/>
    <path d="M3 22 Q40 -6 77 22" stroke="#7a1fa2" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M3 22 Q40 -6 77 22" stroke="${INK}" stroke-width="20" fill="none" stroke-linecap="round" opacity="0"/>
    ${seq}
    ${star(40, 6, 6, '#fff')}${star(70, 20, 4, '#fff')}`;
});
