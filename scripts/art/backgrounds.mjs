// Parallax backgrounds (PRD §8): 4 layers per level, 1280×720, tiling seamlessly horizontally.
// Backgrounds use soft outlines in a darker shade of their own colours and mid-tone values, so
// Żelka, the pies and the bullets (thick dark outlines) always stand out (PRD §15).
//
// Anything standing on a hill is planted on that hill's surface: `ground()` gives the ridge's
// height at x, and `lowest()` the lowest surface point under an object's footprint. Objects that
// stand behind a ridge's edge are drawn before the ridge and sunk into it a little, so the ridge
// hides their base; objects in front sit on the lowest point so they never hover.
import { id, rng, shade, star, vgrad, write } from './lib.mjs';

const BW = 1280;
const BH = 720;
const TAU = Math.PI * 2;

/** Height of a rolling ridge (sum of sines with whole periods across the tile) at x. */
const ground = (baseY, waves) => (x) =>
  waves.reduce(
    (acc, [amp, periods, phase = 0]) => acc - amp * Math.sin((x / BW) * TAU * periods + phase),
    baseY,
  );

/** The lowest surface point (largest y) under [x - halfW, x + halfW]. */
const lowest = (g, x, halfW) => {
  let y = -Infinity;
  for (let dx = -halfW; dx <= halfW; dx += 2) y = Math.max(y, g(x + dx));
  return y;
};

const ridgeD = (g) => {
  let d = `M-32 ${BH + 20}`;
  for (let x = -32; x <= BW + 32; x += 16) d += ` L${x} ${g(x).toFixed(1)}`;
  return `${d} L${BW + 32} ${BH + 20} Z`;
};

function ridge(g, fill, edge = shade(fill, -0.3), sw = 5) {
  return `<path d="${ridgeD(g)}" fill="${fill}" stroke="${edge}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

/** Draws `fn(x)` at x, and again shifted by ±1280 when it pokes over an edge. */
const tiled = (x, halfW, fn) =>
  fn(x) + (x - halfW < 0 ? fn(x + BW) : '') + (x + halfW > BW ? fn(x - BW) : '');

const at = (x, y, body, s = 1) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s})` : ''}">${body}</g>`;

const cloud = (x, y, s, fill = '#ffffff', edge = '#c9d8f5') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q-4 16 26 18 Q34 -4 64 6 Q90 -4 102 20 Q130 18 128 42 Q126 52 110 52 L12 52 Q0 52 0 40 Z" fill="${fill}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/><path d="M20 30 Q30 22 44 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/></g>`;

// ---- Level 1: countryside on a sunny day.
write('bg-l1-sky', 'backgrounds/l1/sky.svg', BW, BH, () => {
  const [d, g] = vgrad([
    [0, '#6ec6ff'],
    [0.65, '#bfe9ff'],
    [1, '#ffe3f1'],
  ]);
  // Sun rays, a soft halo, and clouds.
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    rays += `<path d="M${(Math.cos(a) * 80).toFixed(1)} ${(Math.sin(a) * 80).toFixed(1)} L${(Math.cos(a - 0.09) * 118).toFixed(1)} ${(Math.sin(a - 0.09) * 118).toFixed(1)} L${(Math.cos(a + 0.09) * 118).toFixed(1)} ${(Math.sin(a + 0.09) * 118).toFixed(1)} Z" fill="#fff6b8" opacity="0.55"/>`;
  }
  return `<defs>${d}</defs><rect width="${BW}" height="${BH}" fill="${g}"/>
    ${at(1040, 150, `${rays}<circle r="90" fill="#fff6b8" opacity="0.5"/><circle r="62" fill="#ffe66d" stroke="#ffcf3f" stroke-width="6"/><circle cx="-20" cy="-22" r="14" fill="#fff9cf" opacity="0.8"/>`)}
    ${cloud(120, 90, 1.2)}${cloud(520, 50, 0.9)}${cloud(760, 170, 0.7)}${cloud(330, 230, 0.55, '#ffffff', '#d6e3fa')}${cloud(1180, 300, 0.6, '#ffffff', '#d6e3fa')}`;
});

write('bg-l1-far', 'backgrounds/l1/far.svg', BW, BH, () => {
  const mountains = ground(470, [
    [28, 2],
    [14, 5, 1],
  ]);
  const hills = ground(520, [
    [22, 3, 2],
    [10, 7],
  ]);
  const LINE = '#9a86c9';
  // Windmills with lattice sails, a door and a window; their base is sunk into the hill.
  const windmill = (x, rot) => {
    const sails = [0, 90, 180, 270]
      .map(
        (a) =>
          `<g transform="rotate(${a + rot})"><path d="M0 0 L0 -50" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/><rect x="2" y="-48" width="11" height="36" rx="2" fill="#f4eefc" stroke="${LINE}" stroke-width="2.5"/><path d="M2 -36 L13 -36 M2 -24 L13 -24" stroke="${LINE}" stroke-width="1.5"/></g>`,
      )
      .join('');
    return tiled(x, 60, (tx) =>
      at(
        tx,
        lowest(hills, tx, 18) + 8,
        `<path d="M-18 0 L-11 -70 L11 -70 L18 0 Z" fill="#ddd0f2" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-6 -8 L-6 -20 Q0 -27 6 -20 L6 -8 Z" fill="${LINE}"/><circle cy="-46" r="4.5" fill="${LINE}"/>
        <path d="M-15 -68 Q0 -90 15 -68 Z" fill="#c9b8e8" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>
        <g transform="translate(0 -74)">${sails}<circle r="6" fill="#c9b8e8" stroke="${LINE}" stroke-width="3"/></g>`,
      ),
    );
  };
  const farmhouse = (x, s) =>
    at(
      x,
      lowest(hills, x, 22 * s) + 6,
      `<rect x="-20" y="-28" width="40" height="30" fill="#f3e6f7" stroke="${LINE}" stroke-width="3.5"/>
      <path d="M-25 -26 L0 -46 L25 -26 Z" fill="#e99aa8" stroke="#b97384" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="9" y="-50" width="7" height="14" fill="#e99aa8" stroke="#b97384" stroke-width="2.5"/>
      <rect x="-13" y="-20" width="9" height="9" fill="#ffe9a8" stroke="${LINE}" stroke-width="2"/><rect x="4" y="-16" width="8" height="16" fill="${LINE}"/>`,
      s,
    );
  const bush = (x, r) => {
    const y = hills(x) + r * 0.25;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" fill="#7fbf8f" stroke="#6a9e84" stroke-width="3"/>`;
  };
  // Patchwork fields painted on the hills, clipped to their shape.
  const clip = id('fields');
  let fields = '';
  const colors = ['#b7dc96', '#9fd0b8', '#e6dc95', '#a8d8a0'];
  for (let i = -1; i <= 8; i++) {
    const x = i * 160;
    fields += `<path d="M${x} 470 L${x + 160} 470 L${x + 110} 720 L${x - 50} 720 Z" fill="${colors[(i + 4) % 4]}" stroke="#86b79a" stroke-width="3"/>`;
    // Crop rows on the wheat fields.
    if ((i + 4) % 4 === 2)
      for (let k = 1; k < 6; k++)
        fields += `<path d="M${x + k * 26} 470 L${x + k * 26 - 50} 720" stroke="#d2c47a" stroke-width="3"/>`;
  }
  let bushes = '';
  for (const [x, r] of [
    [90, 12],
    [112, 9],
    [430, 11],
    [700, 13],
    [722, 9],
    [1010, 12],
    [1190, 10],
  ])
    bushes += bush(x, r);
  return `<defs><clipPath id="${clip}"><path d="${ridgeD(hills)}"/></clipPath></defs>
    ${ridge(mountains, '#a99ee0')}
    ${ridge(
      ground(452, [
        [30, 2],
        [14, 5, 1],
      ]),
      'none',
      '#bdb3ea',
      3,
    )}
    ${windmill(240, 18)}${windmill(900, 52)}${farmhouse(560, 0.9)}${farmhouse(605, 0.7)}${farmhouse(1120, 0.8)}
    ${bushes}
    <path d="${ridgeD(hills)}" fill="#9fd0b8"/>
    <g clip-path="url(#${clip})">${fields}</g>
    <path d="${ridgeD(hills)}" fill="none" stroke="#7fae99" stroke-width="5" stroke-linejoin="round"/>`;
});

write('bg-l1-mid', 'backgrounds/l1/mid.svg', BW, BH, () => {
  const g = ground(600, [
    [30, 2, 1],
    [12, 4],
  ]);
  const r = rng(2);
  // Trees (round apple trees and tall poplars), planted: their trunks go into the hill.
  const appleTree = (x) =>
    tiled(x, 40, (tx) =>
      at(
        tx,
        lowest(g, tx, 8) + 8,
        `<rect x="-7" y="-46" width="14" height="48" rx="3" fill="#a8743f" stroke="#7a5229" stroke-width="4"/>
        <circle cy="-70" r="34" fill="#66bb55" stroke="#3f8a3a" stroke-width="5"/><circle cx="-12" cy="-80" r="12" fill="#86d36f"/>
        <circle cx="-14" cy="-60" r="5" fill="#ff5f6d" stroke="#b33440" stroke-width="2"/><circle cx="12" cy="-72" r="5" fill="#ff5f6d" stroke="#b33440" stroke-width="2"/><circle cx="18" cy="-54" r="4.5" fill="#ff5f6d" stroke="#b33440" stroke-width="2"/>`,
      ),
    );
  const poplar = (x) =>
    tiled(x, 24, (tx) =>
      at(
        tx,
        lowest(g, tx, 6) + 8,
        `<rect x="-5" y="-30" width="10" height="32" rx="3" fill="#a8743f" stroke="#7a5229" stroke-width="4"/>
        <ellipse cy="-82" rx="22" ry="58" fill="#4fa257" stroke="#357a3d" stroke-width="5"/><path d="M-8 -118 Q-14 -90 -10 -60" stroke="#6cc070" stroke-width="6" fill="none" stroke-linecap="round"/>`,
      ),
    );
  const barnX = 700;
  const barn = at(
    barnX,
    lowest(g, barnX, 100) + 6,
    `<rect x="70" y="-130" width="40" height="132" rx="4" fill="#d8dde8" stroke="#8c93a8" stroke-width="5"/>
    <path d="M70 -130 Q90 -156 110 -130 Z" fill="#b9c0d3" stroke="#8c93a8" stroke-width="5"/>
    <path d="M70 -100 L110 -100 M70 -70 L110 -70 M70 -40 L110 -40" stroke="#b9c0d3" stroke-width="3"/>
    <path d="M-64 2 L-64 -62 L0 -104 L64 -62 L64 2 Z" fill="#e0606e" stroke="#a83a4a" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-72 -58 L0 -108 L72 -58" fill="none" stroke="#fff0e6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-50 -10 L50 -10 M-50 -30 L50 -30" stroke="#c94e5c" stroke-width="3"/>
    <rect x="-12" y="-82" width="24" height="18" rx="3" fill="#fff0e6" stroke="#a83a4a" stroke-width="4"/>
    <rect x="-22" y="-50" width="44" height="52" fill="#fff0e6" stroke="#a83a4a" stroke-width="4"/><path d="M-22 -50 L22 2 M22 -50 L-22 2" stroke="#a83a4a" stroke-width="3"/>`,
  );
  let trees = '';
  const spots = [60, 190, 330, 450, 560, 860, 990, 1120, 1230];
  spots.forEach((x, i) => {
    const jx = x + (r() - 0.5) * 30;
    trees += i % 3 === 1 ? poplar(jx) : appleTree(jx);
  });
  // In front of the ridge: hay bales, a cow and a sheep, grass tufts.
  const hay = (x) =>
    at(
      x,
      lowest(g, x, 16) + 3,
      `<rect x="-18" y="-26" width="36" height="28" rx="12" fill="#f0cf6a" stroke="#b8902e" stroke-width="4"/><path d="M-10 -22 Q-4 -12 -10 -2 M2 -22 Q8 -12 2 -2" stroke="#d3ad45" stroke-width="2.5" fill="none"/>`,
    );
  const cow = (x) =>
    at(
      x,
      lowest(g, x, 22) + 2,
      `<path d="M-14 0 L-14 -12 M14 0 L14 -12 M-6 0 L-6 -12 M6 0 L6 -12" stroke="#5a4650" stroke-width="5" stroke-linecap="round"/>
      <rect x="-22" y="-34" width="44" height="26" rx="12" fill="#fff" stroke="#7a6a74" stroke-width="3.5"/>
      <path d="M-12 -34 Q-6 -26 -14 -20 Q-20 -24 -18 -32 Z M6 -24 Q14 -26 12 -14 Q4 -14 6 -24 Z" fill="#5a4650"/>
      <rect x="18" y="-44" width="20" height="18" rx="7" fill="#fff" stroke="#7a6a74" stroke-width="3.5"/><rect x="26" y="-34" width="14" height="9" rx="4" fill="#ffb3c7" stroke="#7a6a74" stroke-width="2"/><circle cx="24" cy="-38" r="2.2" fill="#3b1033"/>`,
    );
  const sheep = (x) =>
    at(
      x,
      lowest(g, x, 16) + 2,
      `<path d="M-8 0 L-8 -10 M8 0 L8 -10" stroke="#5a4650" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M-18 -14 Q-22 -26 -12 -28 Q-8 -38 2 -34 Q12 -38 16 -28 Q24 -24 18 -14 Z" fill="#fffdf6" stroke="#9a8f96" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="-20" cy="-22" rx="7" ry="8" fill="#5a4650"/><circle cx="-22" cy="-23" r="1.8" fill="#fff"/>`,
    );
  let tufts = '';
  for (let i = 0; i < 22; i++) {
    const x = (i + r()) * (BW / 22);
    tufts += tiled(x, 10, (tx) =>
      at(
        tx,
        g(tx) + 6,
        `<path d="M-7 0 L-4 -12 L0 0 L3 -14 L6 0" fill="#86d36f" stroke="#4f9c45" stroke-width="2.5" stroke-linejoin="round"/>`,
      ),
    );
  }
  return `${barn}${trees}${ridge(g, '#7ccd6a', '#4f9c45')}${tufts}${hay(820)}${hay(852)}${cow(400)}${sheep(1040)}${sheep(1075)}`;
});

write('bg-l1-near', 'backgrounds/l1/near.svg', BW, BH, () => {
  const g = ground(670, [
    [8, 5],
    [5, 11, 2],
  ]);
  const r = rng(7);
  let fence = '';
  for (let x = 40; x < BW; x += 160) {
    fence += `<rect x="${x}" y="606" width="16" height="80" rx="4" fill="#f1d3a8" stroke="#a57c4c" stroke-width="4"/><path d="M${x + 2} 609 L${x + 8} 603 L${x + 14} 609" fill="#f1d3a8" stroke="#a57c4c" stroke-width="3"/><path d="M${x + 8} 622 L${x + 8} 680" stroke="#dcb886" stroke-width="2.5"/>`;
  }
  fence += `<path d="M0 630 L${BW} 630 M0 656 L${BW} 656" stroke="#a57c4c" stroke-width="12"/><path d="M0 630 L${BW} 630 M0 656 L${BW} 656" stroke="#f1d3a8" stroke-width="6"/>`;
  let flowers = '';
  for (let i = 0; i < 30; i++) {
    const x = (i / 30) * BW + r() * 30;
    const y = g(x) - 8 + r() * 30;
    const c = ['#ff7ac0', '#ffe14f', '#ffffff', '#b28cff'][i % 4];
    flowers += tiled(x, 12, (fx) =>
      at(
        fx,
        y,
        `<path d="M0 0 L0 22" stroke="#3f8a3a" stroke-width="3"/><path d="M0 14 Q6 8 10 12 Q6 16 0 14" fill="#5db04f" stroke="#3f8a3a" stroke-width="1.5"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * 6).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * 6).toFixed(1)}" r="4.5" fill="${c}" stroke="#7a3a5a" stroke-width="1.5"/>`).join('')}<circle r="3.5" fill="#ffb02e"/>`,
      ),
    );
  }
  // Grass tufts, toadstools and pebbles along the bank.
  let extras = '';
  for (let i = 0; i < 18; i++) {
    const x = ((i + 0.3 + r() * 0.4) / 18) * BW;
    extras += tiled(x, 14, (tx) =>
      at(
        tx,
        g(tx) + 4,
        `<path d="M-10 2 L-6 -14 L-2 2 L2 -18 L6 2 L10 -12 L12 2" fill="#78c766" stroke="#3c7f35" stroke-width="2.5" stroke-linejoin="round"/>`,
      ),
    );
  }
  const toadstool = (x, s) =>
    tiled(x, 20, (tx) =>
      at(
        tx,
        g(tx) + 10,
        `<rect x="-5" y="-16" width="10" height="16" rx="4" fill="#fff4e6" stroke="#a57c4c" stroke-width="2.5"/><path d="M-15 -14 Q-14 -32 0 -32 Q14 -32 15 -14 Z" fill="#ff5f6d" stroke="#b33440" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="-22" r="3" fill="#fff"/><circle cx="6" cy="-25" r="2.5" fill="#fff"/><circle cx="9" cy="-17" r="2" fill="#fff"/>`,
        s,
      ),
    );
  const pebbles = (x) =>
    tiled(x, 20, (tx) =>
      at(
        tx,
        g(tx) + 14,
        `<ellipse cx="-8" rx="11" ry="7" fill="#c7bfd6" stroke="#8a7fa0" stroke-width="2.5"/><ellipse cx="8" cy="3" rx="8" ry="5" fill="#d8d2e3" stroke="#8a7fa0" stroke-width="2.5"/>`,
      ),
    );
  return `${fence}${ridge(g, '#5db04f', '#3c7f35')}${extras}${toadstool(300, 1)}${toadstool(318, 0.7)}${toadstool(980, 0.9)}${pebbles(620)}${pebbles(1180)}${flowers}`;
});

// ---- Level 2: Berlin at sunset.
write('bg-l2-sky', 'backgrounds/l2/sky.svg', BW, BH, () => {
  const [d, g] = vgrad([
    [0, '#4b2c86'],
    [0.45, '#c2508f'],
    [0.8, '#ff9d6c'],
    [1, '#ffd08a'],
  ]);
  return `<defs>${d}</defs><rect width="${BW}" height="${BH}" fill="${g}"/>
    <circle cx="640" cy="520" r="150" fill="#ffd36e" opacity="0.35"/><circle cx="640" cy="520" r="110" fill="#ffc35a" stroke="#ff9a3c" stroke-width="6"/>
    <path d="M560 500 L720 500 M575 530 L705 530 M600 556 L680 556" stroke="#ffd98c" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
    ${cloud(150, 120, 1, '#ffb3c7', '#e0809f')}${cloud(940, 80, 1.3, '#ffb3c7', '#e0809f')}${cloud(420, 210, 0.6, '#ffa9b8', '#e0809f')}
    ${star(300, 60, 6, '#fff')}${star(1180, 200, 5, '#fff')}${star(760, 40, 4, '#fff')}${star(80, 30, 4, '#fff')}${star(560, 120, 3, '#fff')}`;
});

write('bg-l2-far', 'backgrounds/l2/far.svg', BW, BH, () => {
  const r = rng(12);
  let blocks = '';
  let x = 0;
  while (x < BW) {
    const w = Math.min(BW - x + 2, 50 + r() * 70);
    const h = 120 + r() * 140;
    const top = 560 - h;
    blocks += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#6a3d82" stroke="#4e2a63" stroke-width="4"/>`;
    // Tiny windows, a few lit.
    for (let wy = top + 14; wy < 540; wy += 20)
      for (let wx = x + 9; wx < x + w - 12; wx += 15)
        blocks += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="9" fill="${r() < 0.22 ? '#f6c26b' : '#5a3272'}" opacity="0.85"/>`;
    // Rooftop antennas and water tanks.
    const k = r();
    if (k < 0.3)
      blocks += `<path d="M${(x + w / 2).toFixed(0)} ${top.toFixed(0)} L${(x + w / 2).toFixed(0)} ${(top - 26).toFixed(0)} M${(x + w / 2 - 8).toFixed(0)} ${(top - 18).toFixed(0)} L${(x + w / 2 + 8).toFixed(0)} ${(top - 18).toFixed(0)}" stroke="#4e2a63" stroke-width="3"/>`;
    else if (k < 0.5)
      blocks += `<rect x="${(x + 10).toFixed(0)}" y="${(top - 16).toFixed(0)}" width="18" height="16" rx="3" fill="#7d5a9a" stroke="#4e2a63" stroke-width="3"/>`;
    x += w - 2;
  }
  // TV tower (generic sphere-on-a-needle shape), a city gate and a construction crane.
  const tower = `<g transform="translate(300 0)"><path d="M-12 570 L-7 280 L7 280 L12 570 Z" fill="#7d5a9a" stroke="#4e2a63" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="0" cy="250" r="36" fill="#9f87c2" stroke="#4e2a63" stroke-width="5"/>
    <path d="M-35 244 L35 244" stroke="#4e2a63" stroke-width="4"/><path d="M-34 256 L34 256" stroke="#ffd98c" stroke-width="5" stroke-dasharray="6 6"/>
    <circle cx="-12" cy="234" r="8" fill="#c2b2dc" opacity="0.8"/>
    <rect x="-6" y="200" width="12" height="18" fill="#7d5a9a" stroke="#4e2a63" stroke-width="4"/>
    <rect x="-4" y="96" width="8" height="106" fill="#c9a8d8" stroke="#4e2a63" stroke-width="3.5"/><path d="M-4 130 L4 130 M-4 160 L4 160" stroke="#ff6f6f" stroke-width="5"/>
    <circle cx="0" cy="92" r="5" fill="#ff5f6d"/></g>`;
  const gate = `<g transform="translate(900 560)"><rect x="-116" y="-112" width="232" height="26" fill="#c9a8d8" stroke="#4e2a63" stroke-width="5"/>
    ${[-100, -58, -16, 26, 68].map((cx) => `<rect x="${cx}" y="-86" width="32" height="86" fill="#b48fc8" stroke="#4e2a63" stroke-width="4"/><path d="M${cx + 10} -80 L${cx + 10} -4 M${cx + 22} -80 L${cx + 22} -4" stroke="#a27db7" stroke-width="2.5"/>`).join('')}
    <path d="M-116 -86 L116 -86" stroke="#4e2a63" stroke-width="4"/>
    <path d="M-44 -112 L-44 -140 Q0 -150 44 -140 L44 -112 Z" fill="#c9a8d8" stroke="#4e2a63" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-20 -146 L-12 -166 L12 -166 L20 -146 Z" fill="#a2c9b0" stroke="#4e2a63" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-172" r="7" fill="#a2c9b0" stroke="#4e2a63" stroke-width="3"/></g>`;
  let lattice = '';
  for (let y = 260; y < 556; y += 22) lattice += `M-9 ${y} L9 ${y + 22} M9 ${y} L-9 ${y + 22} `;
  const crane = `<g transform="translate(1130 0)" opacity="0.9"><rect x="-9" y="260" width="18" height="300" fill="none" stroke="#4e2a63" stroke-width="4"/><path d="${lattice}" stroke="#4e2a63" stroke-width="2"/>
    <path d="M-60 262 L150 262 M-60 262 L0 226 L150 262 M0 226 L0 262" fill="none" stroke="#4e2a63" stroke-width="4" stroke-linejoin="round"/>
    <rect x="-66" y="262" width="26" height="20" fill="#4e2a63"/><path d="M110 262 L110 330" stroke="#4e2a63" stroke-width="2"/><path d="M104 330 L116 330 L110 340 Z" fill="#ffd23f" stroke="#4e2a63" stroke-width="2"/>
    <circle cx="0" cy="222" r="4" fill="#ff5f6d"/></g>`;
  return `${blocks}${crane}${tower}${gate}<rect x="0" y="556" width="${BW}" height="${BH - 556}" fill="#5a3270"/>`;
});

write('bg-l2-mid', 'backgrounds/l2/mid.svg', BW, BH, () => {
  const r = rng(31);
  const BOTTOM = 640;
  let houses = '';
  let x = 0;
  while (x < BW - 20) {
    const w = Math.min(BW - x, 110 + r() * 70);
    const h = 150 + r() * 110;
    const top = BOTTOM - 40 - h;
    const c = ['#e8857a', '#f2b26b', '#d77aa0', '#9c8bd6', '#7fb8a8'][Math.floor(r() * 5)];
    const line = shade(c, -0.35);
    const roof = r();
    let body = '';
    // Roof: pitched gable, mansard or flat with a cornice; chimneys.
    if (roof < 0.35)
      body += `<path d="M${x - 4} ${top} L${x + w / 2} ${top - 40} L${x + w + 4} ${top} Z" fill="${shade(c, -0.18)}" stroke="${line}" stroke-width="5" stroke-linejoin="round"/><circle cx="${x + w / 2}" cy="${top - 16}" r="7" fill="#ffe9a8" stroke="${line}" stroke-width="3"/>`;
    else if (roof < 0.65)
      body += `<path d="M${x} ${top} L${x + 12} ${top - 26} L${x + w - 12} ${top - 26} L${x + w} ${top} Z" fill="#7a6a96" stroke="#55406a" stroke-width="5" stroke-linejoin="round"/>${[0.3, 0.7].map((f) => `<rect x="${(x + w * f - 7).toFixed(0)}" y="${top - 22}" width="14" height="14" rx="3" fill="#ffe9a8" stroke="#55406a" stroke-width="2.5"/>`).join('')}`;
    else
      body += `<rect x="${x + w - 34}" y="${top - 22}" width="14" height="24" fill="${shade(c, -0.2)}" stroke="${line}" stroke-width="4"/>`;
    body += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${(BOTTOM - top).toFixed(0)}" fill="${c}" stroke="${line}" stroke-width="5"/>`;
    if (roof >= 0.65)
      body += `<rect x="${(x - 4).toFixed(0)}" y="${(top - 6).toFixed(0)}" width="${(w + 8).toFixed(0)}" height="12" fill="${shade(c, 0.25)}" stroke="${line}" stroke-width="4"/>`;
    // Floor band and windows with sills; some have flower boxes.
    for (let wy = top + 24; wy < BOTTOM - 70; wy += 40) {
      for (let wx = x + 16; wx < x + w - 24; wx += 30) {
        body += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="16" height="22" rx="3" fill="${r() < 0.45 ? '#ffe9a8' : '#6b4a7e'}" stroke="${line}" stroke-width="2.5"/><path d="M${(wx - 2).toFixed(0)} ${(wy + 24).toFixed(0)} L${(wx + 18).toFixed(0)} ${(wy + 24).toFixed(0)}" stroke="${shade(c, 0.3)}" stroke-width="3"/>`;
        if (r() < 0.12)
          body += `<rect x="${(wx - 1).toFixed(0)}" y="${(wy + 20).toFixed(0)}" width="18" height="6" fill="#9c6a4a"/><circle cx="${(wx + 3).toFixed(0)}" cy="${(wy + 19).toFixed(0)}" r="3" fill="#ff7ac0"/><circle cx="${(wx + 12).toFixed(0)}" cy="${(wy + 19).toFixed(0)}" r="3" fill="#ffe14f"/>`;
      }
    }
    // Ground floor: a striped shop awning over glowing windows and a door.
    const aw = ['#ff6f91', '#4fc3c7', '#ffd23f', '#9dd36a'][Math.floor(r() * 4)];
    body += `<path d="M${x + 6} ${BOTTOM - 44} L${x + w - 6} ${BOTTOM - 44}" stroke="${line}" stroke-width="4"/>
      <path d="M${x + 8} ${BOTTOM - 42} L${x + w - 8} ${BOTTOM - 42} L${x + w - 14} ${BOTTOM - 30} L${x + 14} ${BOTTOM - 30} Z" fill="${aw}" stroke="${shade(aw, -0.35)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M${x + 14} ${BOTTOM - 36} L${x + w - 14} ${BOTTOM - 36}" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" opacity="0.8"/>
      <rect x="${x + 14}" y="${BOTTOM - 26}" width="${Math.max(10, w - 56).toFixed(0)}" height="20" rx="3" fill="#ffe2a0" stroke="${line}" stroke-width="3"/>
      <rect x="${x + w - 34}" y="${BOTTOM - 28}" width="18" height="28" rx="3" fill="${shade(c, -0.3)}" stroke="${line}" stroke-width="3"/>`;
    houses += body;
    x += w;
  }
  // The river embankment below the street.
  let stones = '';
  for (let sx = 0; sx < BW; sx += 64)
    stones += `<path d="M${sx} ${BOTTOM + 2} L${sx} ${BOTTOM + 30} M${sx + 32} ${BOTTOM + 30} L${sx + 32} ${BOTTOM + 52}" stroke="#4e3a66" stroke-width="3"/>`;
  return `${houses}<rect x="-5" y="${BOTTOM}" width="${BW + 10}" height="60" fill="#7a6496" stroke="#4e3a66" stroke-width="5"/><path d="M0 ${BOTTOM + 30} L${BW} ${BOTTOM + 30}" stroke="#4e3a66" stroke-width="3"/>${stones}`;
});

write('bg-l2-near', 'backgrounds/l2/near.svg', BW, BH, () => {
  // A brick railway viaduct with arches, a yellow city train on it, and the river below.
  const DECK = 566;
  const BASE = 664;
  let arches = `M-10 ${DECK + 26} L${BW + 10} ${DECK + 26} L${BW + 10} ${BASE} L-10 ${BASE} Z`;
  for (let p = 0; p < BW; p += 160) {
    const a = p + 40;
    arches += ` M${a} ${BASE} L${a} ${BASE - 22} A60 32 0 0 1 ${a + 120} ${BASE - 22} L${a + 120} ${BASE} Z`;
  }
  const clip = id('viaduct');
  let bricks = '';
  for (let y = DECK + 36; y < BASE; y += 12) {
    bricks += `<path d="M0 ${y} L${BW} ${y}" stroke="#7d4058" stroke-width="2"/>`;
    for (let bx = (y / 12) % 2 ? 0 : 20; bx < BW; bx += 40)
      bricks += `<path d="M${bx} ${y} L${bx} ${y + 12}" stroke="#7d4058" stroke-width="2"/>`;
  }
  let keystones = '';
  for (let p = 0; p < BW; p += 160)
    keystones += `<path d="M${p + 40} ${BASE - 22} A60 32 0 0 1 ${p + 160} ${BASE - 22}" fill="none" stroke="#c98a8a" stroke-width="6"/><rect x="${p + 92}" y="${BASE - 60}" width="16" height="12" rx="2" fill="#c98a8a" stroke="#6b3049" stroke-width="2.5"/>`;
  let railing = '';
  for (let x = 0; x < BW; x += 32) railing += `M${x} ${DECK - 2} L${x} ${DECK - 22} `;
  const car = (
    x0,
  ) => `<g transform="translate(${x0} ${DECK - 58})"><rect x="0" y="0" width="300" height="56" rx="14" fill="#ffd23f" stroke="#a07a10" stroke-width="5"/>
    <rect x="0" y="34" width="300" height="16" fill="#e0505e"/><rect x="0" y="34" width="300" height="16" fill="none" stroke="#a07a10" stroke-width="3"/>
    ${[22, 92, 202, 252].map((wx) => `<rect x="${wx}" y="9" width="40" height="20" rx="5" fill="#9fd4ff" stroke="#a07a10" stroke-width="3"/><path d="M${wx + 6} 13 L${wx + 14} 13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join('')}
    ${[146, 172].map((dx) => `<rect x="${dx}" y="6" width="22" height="44" rx="3" fill="#ffe17a" stroke="#a07a10" stroke-width="3"/>`).join('')}
    <path d="M140 0 L150 -10 L180 -10" fill="none" stroke="#5a4650" stroke-width="3"/>
    ${[40, 80, 220, 260].map((wx) => `<circle cx="${wx}" cy="56" r="7" fill="#5a4650" stroke="#2a1a33" stroke-width="2.5"/>`).join('')}</g>`;
  const train = `${car(120)}${car(424)}<rect x="420" y="${DECK - 40}" width="6" height="30" fill="#5a4650"/>
    <path d="M${120 + 2} ${DECK - 44} Q${120 - 6} ${DECK - 44} ${120 - 4} ${DECK - 20}" fill="none" stroke="#a07a10" stroke-width="4"/><circle cx="${128}" cy="${DECK - 16}" r="5" fill="#fff6b8"/>`;
  const [d, water] = vgrad([
    [0, '#4a7fbf'],
    [1, '#2f5a94'],
  ]);
  let ripples = '';
  for (let x = 40; x < BW; x += 140)
    ripples += `<path d="M${x} 694 q20 -8 40 0" stroke="#9fd4ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // Warm reflections of the lit windows and the sunset.
  for (let x = 90; x < BW; x += 110)
    ripples += `<path d="M${x} 676 L${x + 22} 676 M${x + 6} 684 L${x + 16} 684" stroke="#ffc98a" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  const boat = `<g transform="translate(980 700)"><path d="M-70 -14 L70 -14 L58 6 L-60 6 Z" fill="#fff4f8" stroke="#5a5a8a" stroke-width="4" stroke-linejoin="round"/>
    <rect x="-46" y="-36" width="84" height="22" rx="6" fill="#9fd4ff" stroke="#5a5a8a" stroke-width="4"/><path d="M-30 -36 L-30 -14 M-10 -36 L-10 -14 M10 -36 L10 -14" stroke="#5a5a8a" stroke-width="2.5"/>
    <path d="M-70 -4 L70 -4" stroke="#ff6f91" stroke-width="4"/><path d="M40 -36 L40 -52 L54 -47 L40 -42" fill="#ffd23f" stroke="#5a5a8a" stroke-width="2.5"/></g>`;
  return `<defs>${d}<clipPath id="${clip}"><path d="${arches}" fill-rule="evenodd" clip-rule="evenodd"/></clipPath></defs>
    <rect x="-5" y="${BASE - 4}" width="${BW + 10}" height="${BH - BASE + 9}" fill="${water}" stroke="#2a4a7a" stroke-width="5"/>${ripples}${boat}
    <path d="${arches}" fill="#a85a70" fill-rule="evenodd" stroke="#6b3049" stroke-width="5" stroke-linejoin="round"/>
    <g clip-path="url(#${clip})">${bricks}</g>${keystones}
    <path d="${railing}" stroke="#55406a" stroke-width="4"/><path d="M0 ${DECK - 22} L${BW} ${DECK - 22}" stroke="#55406a" stroke-width="5"/>
    ${train}
    <rect x="-5" y="${DECK}" width="${BW + 10}" height="26" fill="#6b5480" stroke="#45325a" stroke-width="5"/><path d="M0 ${DECK + 13} L${BW} ${DECK + 13}" stroke="#8a72a0" stroke-width="3"/>`;
});

// ---- Level 3: the song-contest arena (doesn't scroll much).
write('bg-l3-sky', 'backgrounds/l3/sky.svg', BW, BH, () => {
  const [d, g] = vgrad([
    [0, '#12082e'],
    [1, '#3a1460'],
  ]);
  let dots = '';
  const r = rng(5);
  for (let i = 0; i < 70; i++)
    dots += `<circle cx="${(r() * BW).toFixed(0)}" cy="${(r() * 460).toFixed(0)}" r="${(1 + r() * 2).toFixed(1)}" fill="#ffd9f6" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`;
  // Faint upper-tier audience silhouettes with phone lights at the very bottom.
  let tier = '';
  for (let x = 10; x < BW; x += 26) {
    const y = 500 + r() * 10;
    tier += `<circle cx="${x}" cy="${y.toFixed(0)}" r="10" fill="#241147"/>`;
    if (r() < 0.25)
      tier += `<circle cx="${x + 6}" cy="${(y - 16).toFixed(0)}" r="2.5" fill="#fff6d0" opacity="0.8"/>`;
  }
  return `<defs>${d}</defs><rect width="${BW}" height="${BH}" fill="${g}"/>${dots}${tier}<rect x="0" y="506" width="${BW}" height="${BH - 506}" fill="#241147"/>`;
});

write('bg-l3-far', 'backgrounds/l3/far.svg', BW, BH, () => {
  // Truss with hanging lights, the scoreboard frame (the game draws the rows into it, see
  // src/game/fx/Arena.ts), side LED screens with hearts, two disco balls and an LED stage band.
  const screen = (x0) => {
    let led = '';
    for (let x = x0 + 12; x < x0 + 140; x += 18) {
      for (let y = 312; y < 492; y += 18) {
        const dx = (x + 7 - (x0 + 76)) / 52;
        const dy = -(y + 7 - 400) / 52;
        const heart = (dx * dx + dy * dy - 1) ** 3 - dx * dx * dy ** 3 < 0;
        led += `<rect x="${x}" y="${y}" width="13" height="13" rx="3" fill="${heart ? '#ff4fd8' : '#2c1a6e'}" opacity="${heart ? 0.6 : 0.8}"/>`;
      }
    }
    return `<rect x="${x0}" y="300" width="152" height="200" rx="14" fill="#1c0f4a" stroke="#4fe3ff" stroke-width="5" opacity="0.9"/>${led}`;
  };
  const ball = (
    x,
  ) => `<g transform="translate(${x} 110)"><path d="M0 -110 L0 -40" stroke="#8a86a8" stroke-width="4"/><circle r="40" fill="#cfd3e6" stroke="#6b6890" stroke-width="5"/>
    <path d="M-38 -12 L38 -12 M-40 6 L40 6 M-34 24 L34 24 M-14 -38 L-14 38 M10 -39 L10 39" stroke="#8a86a8" stroke-width="2.5"/><circle cx="-14" cy="-16" r="7" fill="#fff" opacity="0.85"/>
    ${star(24, -20, 5, '#fff')}${star(-26, 18, 4, '#bff6ff')}</g>`;
  let cans = '';
  const lens = ['#ff4fd8', '#4fe3ff', '#ffe14f', '#9dff4f'];
  for (let x = 260, i = 0; x < 1040; x += 72, i++)
    cans += `<g transform="translate(${x} 48)"><path d="M0 0 L0 8" stroke="#5a5480" stroke-width="4"/><path d="M-10 8 L10 8 L8 26 L-8 26 Z" fill="#3a3460" stroke="#6b6890" stroke-width="3" stroke-linejoin="round"/><ellipse cy="26" rx="8" ry="3.5" fill="${lens[i % 4]}"/></g>`;
  // Truss towers on both sides, beside the LED screens.
  const towerTruss = (x) => {
    let l = '';
    for (let y = 40; y < 520; y += 24)
      l += `M${x - 10} ${y} L${x + 10} ${y + 24} M${x + 10} ${y} L${x - 10} ${y + 24} `;
    return `<rect x="${x - 10}" y="40" width="20" height="480" fill="none" stroke="#5a5480" stroke-width="5"/><path d="${l}" stroke="#5a5480" stroke-width="2.5"/>`;
  };
  let led = '';
  for (let x = 12, i = 0; x < BW; x += 24, i++)
    led += `<circle cx="${x}" cy="540" r="5" fill="${lens[i % 4]}" opacity="0.85"/>`;
  return `${towerTruss(20)}${towerTruss(1260)}
    <path d="M0 40 L${BW} 40" stroke="#5a5480" stroke-width="18"/><path d="M0 40 L${BW} 40" stroke="#8a86a8" stroke-width="6" stroke-dasharray="20 14"/>${cans}
    <rect x="212" y="82" width="856" height="200" rx="18" fill="#1c0f4a" fill-opacity="0.85" stroke="#4fe3ff" stroke-width="6"/>
    <rect x="224" y="94" width="832" height="176" rx="12" fill="none" stroke="#ff4fd8" stroke-width="2" stroke-dasharray="3 9" opacity="0.8"/>
    ${screen(40)}${screen(1088)}
    ${ball(110)}${ball(1170)}
    <rect x="0" y="520" width="${BW}" height="40" fill="#2a1a6e" stroke="#ff4fd8" stroke-width="5"/>${led}`;
});

write('bg-l3-mid', 'backgrounds/l3/mid.svg', BW, BH, () => {
  // Stage front: footlights, speaker stacks, floor wedges and confetti on the floor.
  let rigs = '';
  for (let x = 80; x < BW; x += 320) {
    rigs += tiled(
      x,
      40,
      (
        rx,
      ) => `<g transform="translate(${rx} 0)"><rect x="-30" y="560" width="60" height="110" rx="6" fill="#2b2148" stroke="#5a4a8a" stroke-width="5"/>
      <circle cx="0" cy="590" r="14" fill="#14102a" stroke="#5a4a8a" stroke-width="4"/><circle cx="0" cy="590" r="5" fill="#3a2f63"/>
      <circle cx="0" cy="636" r="20" fill="#14102a" stroke="#5a4a8a" stroke-width="4"/><circle cx="0" cy="636" r="7" fill="#3a2f63"/>
      <circle cx="20" cy="566" r="3" fill="#9dff4f"/></g>`,
    );
  }
  let wedges = '';
  for (let x = 240; x < BW; x += 320)
    wedges += `<path d="M${x - 34} 600 L${x + 34} 600 L${x + 26} 578 L${x - 22} 582 Z" fill="#2b2148" stroke="#5a4a8a" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 16} 584 L${x + 18} 581 L${x + 22} 594 L${x - 18} 595 Z" fill="#14102a"/>`;
  let foot = '';
  const lens = ['#ff4fd8', '#4fe3ff', '#ffe14f'];
  for (let x = 20, i = 0; x < BW; x += 40, i++)
    foot += `<path d="M${x - 8} 572 Q${x} 560 ${x + 8} 572 Z" fill="${lens[i % 3]}" stroke="#14102a" stroke-width="2"/>`;
  const r = rng(23);
  let confetti = '';
  for (let i = 0; i < 40; i++) {
    const x = r() * BW;
    confetti += `<rect x="${x.toFixed(0)}" y="${(578 + r() * 20).toFixed(0)}" width="7" height="3.5" rx="1" fill="${['#ff4fd8', '#4fe3ff', '#ffe14f', '#9dff4f', '#ffffff'][i % 5]}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(0)} 588)" opacity="0.85"/>`;
  }
  return `<rect x="0" y="556" width="${BW}" height="14" fill="#ff4fd8" opacity="0.7"/><rect x="0" y="570" width="${BW}" height="40" fill="#1f1640"/>${foot}${confetti}${wedges}${rigs}`;
});

write('bg-l3-near', 'backgrounds/l3/near.svg', BW, BH, () => {
  // The audience: a back row, then a front row waving glow sticks, phones, made-up flags
  // (heart and star patterns) and "12" signs.
  const r = rng(17);
  const glow = ['#ff4fd8', '#4fe3ff', '#ffe14f', '#9dff4f'];
  let back = '';
  for (let i = 0; i < 24; i++) {
    const x = (i + 0.2) * (BW / 24);
    const y = 650 + r() * 8;
    back += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M-22 70 Q-22 8 0 8 Q22 8 22 70 Z" fill="#2a1b4d" stroke="#3b2a66" stroke-width="3"/><circle cy="-6" r="15" fill="#2a1b4d" stroke="#3b2a66" stroke-width="3"/></g>`;
  }
  let crowd = '';
  for (let i = 0; i < 18; i++) {
    const x = (i + 0.5) * (BW / 18);
    const y = 664 + r() * 10;
    const c = glow[i % 4];
    const lean = (r() - 0.5) * 30;
    const hx = (22 + lean / 3).toFixed(0);
    const tx = (26 + lean / 2).toFixed(0);
    const kind = i % 6;
    let held;
    if (kind === 2)
      held = `<path d="M${hx} -34 L${tx} -80" stroke="#8a86a8" stroke-width="3"/><g transform="translate(${tx} -80)"><path d="M0 0 L34 2 L32 24 L0 22 Z" fill="${c}" stroke="#14102a" stroke-width="3" stroke-linejoin="round"/><path d="M10 9 Q13 5 16 9 Q19 5 22 9 Q22 14 16 18 Q10 14 10 9 Z" fill="#fff"/></g>`;
    else if (kind === 4)
      held = `<g transform="translate(${tx} -62) rotate(${(lean / 2).toFixed(0)})"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#fff4fb" stroke="#14102a" stroke-width="3"/><text x="0" y="8" font-family="Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="800" font-size="22" text-anchor="middle" fill="#ff4fd8">12</text></g>`;
    else if (kind === 5)
      held = `<g transform="translate(${tx} -48)"><rect x="-7" y="-12" width="14" height="22" rx="3" fill="#14102a" stroke="#3b2a66" stroke-width="2"/><rect x="-5" y="-10" width="10" height="16" rx="2" fill="#fff6d0"/><circle r="16" fill="#fff6d0" opacity="0.18"/></g>`;
    else
      held = `<path d="M${hx} -34 L${tx} -62" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M${hx} -34 L${tx} -62" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`;
    const hair =
      i % 3 === 0
        ? `<circle cx="-12" cy="-28" r="8" fill="#1d1238" stroke="#3b2a66" stroke-width="3"/><circle cx="12" cy="-28" r="8" fill="#1d1238" stroke="#3b2a66" stroke-width="3"/>`
        : i % 3 === 1
          ? `<circle cy="-34" r="9" fill="#1d1238" stroke="#3b2a66" stroke-width="3"/>`
          : '';
    crowd += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${hair}<path d="M-30 60 Q-30 6 0 6 Q30 6 30 60 Z" fill="#1d1238" stroke="#3b2a66" stroke-width="4"/>
      <circle cx="0" cy="-12" r="20" fill="#1d1238" stroke="#3b2a66" stroke-width="4"/>
      <path d="M14 10 L${hx} -34" stroke="#1d1238" stroke-width="10" stroke-linecap="round"/>${held}</g>`;
  }
  return back + crowd;
});
