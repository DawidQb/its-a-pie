// Parallax backgrounds (PRD §8): 4 layers per level, 1280×720, tiling seamlessly horizontally.
// Backgrounds use soft outlines in a darker shade of their own colours and mid-tone values, so
// Żelka, the pies and the bullets (thick dark outlines) always stand out (PRD §15).
import { rng, shade, star, vgrad, write } from './lib.mjs';

const BW = 1280;
const BH = 720;

/** A seamless rolling ridge: sum of sines with whole periods across the tile. */
function ridge(baseY, waves, fill, edge = shade(fill, -0.3), sw = 5) {
  let d = `M-32 ${BH + 20}`;
  for (let x = -32; x <= BW + 32; x += 16) {
    const y = waves.reduce(
      (acc, [amp, periods, phase = 0]) =>
        acc - amp * Math.sin((x / BW) * Math.PI * 2 * periods + phase),
      baseY,
    );
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `<path d="${d} L${BW + 32} ${BH + 20} Z" fill="${fill}" stroke="${edge}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

/** Draws `fn(x)` at x, and again shifted by ±1280 when it pokes over an edge. */
const tiled = (x, halfW, fn) =>
  fn(x) + (x - halfW < 0 ? fn(x + BW) : '') + (x + halfW > BW ? fn(x - BW) : '');

const cloud = (x, y, s, fill = '#ffffff', edge = '#c9d8f5') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q-4 16 26 18 Q34 -4 64 6 Q90 -4 102 20 Q130 18 128 42 Q126 52 110 52 L12 52 Q0 52 0 40 Z" fill="${fill}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/><path d="M20 30 Q30 22 44 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/></g>`;

// ---- Level 1: countryside on a sunny day.
write('bg-l1-sky', 'backgrounds/l1/sky.svg', BW, BH, () => {
  const [d, g] = vgrad([
    [0, '#6ec6ff'],
    [0.65, '#bfe9ff'],
    [1, '#ffe3f1'],
  ]);
  return `<defs>${d}</defs><rect width="${BW}" height="${BH}" fill="${g}"/>
    <circle cx="1040" cy="150" r="90" fill="#fff6b8" opacity="0.5"/><circle cx="1040" cy="150" r="62" fill="#ffe66d" stroke="#ffcf3f" stroke-width="6"/>
    ${cloud(120, 90, 1.2)}${cloud(520, 50, 0.9)}${cloud(760, 170, 0.7)}`;
});
write('bg-l1-far', 'backgrounds/l1/far.svg', BW, BH, () => {
  let mills = '';
  for (const x of [240, 900]) {
    mills += `<g transform="translate(${x} 410)"><path d="M-14 0 L-8 -60 L8 -60 L14 0 Z" fill="#c9b8e8" stroke="#9a86c9" stroke-width="4"/>
      <g transform="translate(0 -60)"><path d="M0 0 L0 -44 M0 0 L42 0 M0 0 L0 44 M0 0 L-42 0" stroke="#9a86c9" stroke-width="7" stroke-linecap="round"/></g></g>`;
  }
  return `${ridge(
    470,
    [
      [28, 2],
      [14, 5, 1],
    ],
    '#a99ee0',
  )}${ridge(
    520,
    [
      [22, 3, 2],
      [10, 7],
    ],
    '#9fd0b8',
    '#7fae99',
  )}${mills}`;
});
write('bg-l1-mid', 'backgrounds/l1/mid.svg', BW, BH, () => {
  const r = rng(2);
  let trees = '';
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 140 + r() * 40;
    const y = 560 + Math.sin(i) * 12;
    trees += tiled(
      x,
      50,
      (
        tx,
      ) => `<g transform="translate(${tx.toFixed(0)} ${y.toFixed(0)})"><rect x="-7" y="-4" width="14" height="44" rx="3" fill="#a8743f" stroke="#7a5229" stroke-width="4"/>
      <circle cx="0" cy="-26" r="34" fill="#66bb55" stroke="#3f8a3a" stroke-width="5"/><circle cx="-12" cy="-36" r="12" fill="#86d36f"/>
      <circle cx="-14" cy="-16" r="5" fill="#ff5f6d" stroke="#b33440" stroke-width="2"/><circle cx="12" cy="-28" r="5" fill="#ff5f6d" stroke="#b33440" stroke-width="2"/></g>`,
    );
  }
  const barn = `<g transform="translate(700 540)"><path d="M-60 0 L-60 -60 L0 -100 L60 -60 L60 0 Z" fill="#e0606e" stroke="#a83a4a" stroke-width="5"/>
    <rect x="-18" y="-44" width="36" height="44" fill="#fff0e6" stroke="#a83a4a" stroke-width="4"/><path d="M-18 -44 L18 0 M18 -44 L-18 0" stroke="#a83a4a" stroke-width="3"/></g>`;
  return `${ridge(
    600,
    [
      [30, 2, 1],
      [12, 4],
    ],
    '#7ccd6a',
    '#4f9c45',
  )}${barn}${trees}`;
});
write('bg-l1-near', 'backgrounds/l1/near.svg', BW, BH, () => {
  const r = rng(7);
  let flowers = '';
  for (let i = 0; i < 26; i++) {
    const x = (i / 26) * BW + r() * 30;
    const y = 668 + r() * 36;
    const c = ['#ff7ac0', '#ffe14f', '#ffffff', '#b28cff'][i % 4];
    flowers += tiled(
      x,
      12,
      (fx) =>
        `<g transform="translate(${fx.toFixed(0)} ${y.toFixed(0)})"><path d="M0 0 L0 18" stroke="#3f8a3a" stroke-width="3"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * 6).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * 6).toFixed(1)}" r="4.5" fill="${c}" stroke="#7a3a5a" stroke-width="1.5"/>`).join('')}<circle r="3.5" fill="#ffb02e"/></g>`,
    );
  }
  let fence = '';
  for (let x = 40; x < BW; x += 160) {
    fence += `<rect x="${x}" y="612" width="14" height="70" rx="4" fill="#f1d3a8" stroke="#a57c4c" stroke-width="4"/>`;
  }
  fence += `<path d="M0 630 L${BW} 630 M0 656 L${BW} 656" stroke="#a57c4c" stroke-width="12"/><path d="M0 630 L${BW} 630 M0 656 L${BW} 656" stroke="#f1d3a8" stroke-width="6"/>`;
  return `${fence}${ridge(
    670,
    [
      [8, 5],
      [5, 11, 2],
    ],
    '#5db04f',
    '#3c7f35',
  )}${flowers}`;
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
    ${cloud(150, 120, 1, '#ffb3c7', '#e0809f')}${cloud(940, 80, 1.3, '#ffb3c7', '#e0809f')}
    ${star(300, 60, 6, '#fff')}${star(1180, 200, 5, '#fff')}${star(760, 40, 4, '#fff')}`;
});
write('bg-l2-far', 'backgrounds/l2/far.svg', BW, BH, () => {
  const r = rng(12);
  let blocks = '';
  let x = 0;
  while (x < BW) {
    const w = 50 + r() * 70;
    const h = 120 + r() * 140;
    blocks += `<rect x="${x.toFixed(0)}" y="${(560 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#6a3d82" stroke="#4e2a63" stroke-width="4"/>`;
    x += w - 2;
  }
  // TV tower and a city gate (generic shapes).
  const tower = (
    tx,
  ) => `<g transform="translate(${tx} 0)"><rect x="-9" y="170" width="18" height="400" fill="#7d5a9a" stroke="#4e2a63" stroke-width="5"/>
    <circle cx="0" cy="250" r="34" fill="#9f87c2" stroke="#4e2a63" stroke-width="5"/><rect x="-4" y="90" width="8" height="90" fill="#7d5a9a" stroke="#4e2a63" stroke-width="4"/>
    <circle cx="0" cy="88" r="5" fill="#ff5f6d"/></g>`;
  const gate = `<g transform="translate(900 560)"><rect x="-110" y="-110" width="220" height="24" fill="#c9a8d8" stroke="#4e2a63" stroke-width="5"/>
    ${[-96, -54, -12, 30, 72].map((cx) => `<rect x="${cx}" y="-86" width="20" height="86" fill="#b48fc8" stroke="#4e2a63" stroke-width="4"/>`).join('')}
    <rect x="-30" y="-140" width="60" height="30" rx="6" fill="#c9a8d8" stroke="#4e2a63" stroke-width="5"/></g>`;
  return `${blocks}${tower(300)}${gate}<rect x="0" y="556" width="${BW}" height="${BH - 556}" fill="#5a3270"/>`;
});
write('bg-l2-mid', 'backgrounds/l2/mid.svg', BW, BH, () => {
  const r = rng(31);
  let houses = '';
  let x = 0;
  while (x < BW - 20) {
    const w = Math.min(BW - x, 110 + r() * 70);
    const h = 150 + r() * 110;
    const c = ['#e8857a', '#f2b26b', '#d77aa0', '#9c8bd6'][Math.floor(r() * 4)];
    let windows = '';
    for (let wy = 600 - h + 24; wy < 560; wy += 38) {
      for (let wx = x + 16; wx < x + w - 24; wx += 30) {
        windows += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="16" height="22" rx="3" fill="${r() < 0.45 ? '#ffe9a8' : '#6b4a7e'}" stroke="${shade(c, -0.35)}" stroke-width="2.5"/>`;
      }
    }
    houses += `<rect x="${x.toFixed(0)}" y="${(600 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 20).toFixed(0)}" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="5"/>${windows}`;
    x += w;
  }
  return houses;
});
write('bg-l2-near', 'backgrounds/l2/near.svg', BW, BH, () => {
  let pillars = '';
  for (let x = 80; x < BW; x += 320) {
    pillars += `<rect x="${x}" y="580" width="40" height="80" fill="#8a6f9c" stroke="#55406a" stroke-width="5"/>`;
  }
  const train = `<g transform="translate(140 520)"><rect x="0" y="0" width="420" height="56" rx="14" fill="#ffd23f" stroke="#a07a10" stroke-width="5"/>
    ${[24, 104, 184, 264, 344].map((wx) => `<rect x="${wx}" y="10" width="56" height="22" rx="5" fill="#9fd4ff" stroke="#a07a10" stroke-width="3"/>`).join('')}
    <rect x="0" y="38" width="420" height="8" fill="#e0a21a"/></g>`;
  const [d, water] = vgrad([
    [0, '#4a7fbf'],
    [1, '#2f5a94'],
  ]);
  let ripples = '';
  for (let x = 40; x < BW; x += 140)
    ripples += `<path d="M${x} 690 q20 -8 40 0" stroke="#9fd4ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<defs>${d}</defs>${train}
    <rect x="0" y="572" width="${BW}" height="20" fill="#6b5480" stroke="#45325a" stroke-width="5"/>
    ${pillars}
    <rect x="0" y="660" width="${BW}" height="60" fill="${water}" stroke="#2a4a7a" stroke-width="5"/>${ripples}`;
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
  return `<defs>${d}</defs><rect width="${BW}" height="${BH}" fill="${g}"/>${dots}`;
});
write('bg-l3-far', 'backgrounds/l3/far.svg', BW, BH, () => {
  // Truss, the scoreboard frame (the game draws the rows into it, see src/game/fx/Arena.ts),
  // side LED screens with hearts, and two disco balls.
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
    <path d="M-38 -12 L38 -12 M-40 6 L40 6 M-34 24 L34 24 M-14 -38 L-14 38 M10 -39 L10 39" stroke="#8a86a8" stroke-width="2.5"/><circle cx="-14" cy="-16" r="7" fill="#fff" opacity="0.85"/></g>`;
  return `<path d="M0 40 L${BW} 40" stroke="#5a5480" stroke-width="18"/><path d="M0 40 L${BW} 40" stroke="#8a86a8" stroke-width="6" stroke-dasharray="20 14"/>
    <rect x="212" y="82" width="856" height="200" rx="18" fill="#1c0f4a" fill-opacity="0.85" stroke="#4fe3ff" stroke-width="6"/>
    <rect x="224" y="94" width="832" height="176" rx="12" fill="none" stroke="#ff4fd8" stroke-width="2" stroke-dasharray="3 9" opacity="0.8"/>
    ${screen(40)}${screen(1088)}
    ${ball(110)}${ball(1170)}
    <rect x="0" y="520" width="${BW}" height="40" fill="#2a1a6e" stroke="#ff4fd8" stroke-width="5"/>`;
});
write('bg-l3-mid', 'backgrounds/l3/mid.svg', BW, BH, () => {
  let rigs = '';
  for (let x = 80; x < BW; x += 320) {
    rigs += tiled(
      x,
      40,
      (
        rx,
      ) => `<g transform="translate(${rx} 0)"><rect x="-30" y="560" width="60" height="110" rx="6" fill="#2b2148" stroke="#5a4a8a" stroke-width="5"/>
      <circle cx="0" cy="590" r="14" fill="#14102a" stroke="#5a4a8a" stroke-width="4"/><circle cx="0" cy="636" r="20" fill="#14102a" stroke="#5a4a8a" stroke-width="4"/></g>`,
    );
  }
  return `<rect x="0" y="556" width="${BW}" height="14" fill="#ff4fd8" opacity="0.7"/>${rigs}`;
});
write('bg-l3-near', 'backgrounds/l3/near.svg', BW, BH, () => {
  const r = rng(17);
  let crowd = '';
  for (let i = 0; i < 18; i++) {
    const x = (i + 0.5) * (BW / 18);
    const y = 664 + r() * 10;
    const c = ['#ff4fd8', '#4fe3ff', '#ffe14f', '#9dff4f'][i % 4];
    const lean = (r() - 0.5) * 30;
    crowd += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M-30 60 Q-30 6 0 6 Q30 6 30 60 Z" fill="#1d1238" stroke="#3b2a66" stroke-width="4"/>
      <circle cx="0" cy="-12" r="20" fill="#1d1238" stroke="#3b2a66" stroke-width="4"/>
      <path d="M14 10 L${(22 + lean / 3).toFixed(0)} -34" stroke="#1d1238" stroke-width="10" stroke-linecap="round"/>
      <path d="M${(22 + lean / 3).toFixed(0)} -34 L${(26 + lean / 2).toFixed(0)} -62" stroke="${c}" stroke-width="7" stroke-linecap="round"/></g>`;
  }
  return crowd;
});
