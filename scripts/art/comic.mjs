// Intro comic (PRD §5.1): four panels. Captions are drawn by the game over the bottom band
// (y > 580), so the key art stays in the upper part.
import { INK, ink, rng, star, vgrad, write } from './lib.mjs';
import { applePie, pie } from './pies.mjs';
import { BODY, CAPE, HAIR, PINK, cottonCandy, gummy } from './zelka.mjs';

const W = 1280;
const H = 720;
const frame = (body) =>
  `${body}<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="18" fill="none" stroke="${INK}" stroke-width="12"/>`;
const at = (x, y, s, content, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${content}</g>`;
/** Żelka flying, assembled from her rig parts (same offsets as the game). */
const zelka = (x, y, s, rot = 0) =>
  at(
    x,
    y,
    s,
    `${at(-36 - 101, 4 - 13.5, 1, CAPE())}${at(10 - 108, -30 - 24.5, 1, HAIR())}${at(-75, -60, 1, BODY())}`,
    rot,
  );

const lollipop = (x, y, s, c) =>
  at(
    x,
    y,
    s,
    `<path d="M0 0 L0 90" stroke="#fff" stroke-width="10"/><path d="M0 0 L0 90" ${ink(3)} opacity="0.4"/>
  <circle r="38" fill="${c}" ${ink(6)}/><path d="M0 0 m-26 0 a26 26 0 1 1 26 26 a18 18 0 1 1 -18 -18 a10 10 0 1 1 10 10" stroke="#fff" stroke-width="7" fill="none" opacity="0.85"/>`,
  );
const gumdrop = (x, y, s, c) =>
  at(
    x,
    y,
    s,
    `<path d="M-40 0 Q-40 -60 0 -62 Q40 -60 40 0 Z" fill="${c}" ${ink(6)}/><ellipse cx="-14" cy="-38" rx="8" ry="12" fill="#fff" opacity="0.5"/>`,
  );
function castle(dark = false) {
  const wall = dark ? '#b08bbf' : '#ffc4e1';
  const roof = dark ? '#7f5aa0' : '#ff6fb5';
  const tower = (
    x,
    h,
  ) => `<rect x="${x - 34}" y="${560 - h}" width="68" height="${h}" fill="${wall}" ${ink(6)}/>
    <path d="M${x - 46} ${560 - h} L${x} ${470 - h} L${x + 46} ${560 - h} Z" fill="${roof}" ${ink(6)}/>
    <circle cx="${x}" cy="${466 - h}" r="9" fill="#ffe14f" ${ink(3)}/>
    <rect x="${x - 12}" y="${590 - h}" width="24" height="34" rx="12" fill="${dark ? '#5a3c74' : '#8fd8ff'}" ${ink(4)}/>`;
  return `<rect x="500" y="360" width="280" height="200" fill="${wall}" ${ink(6)}/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${506 + i * 40}" y="340" width="26" height="24" fill="${wall}" ${ink(5)}/>`).join('')}
    <path d="M600 560 L600 470 Q640 430 680 470 L680 560 Z" fill="${dark ? '#5a3c74' : '#ffe14f'}" ${ink(6)}/>
    ${tower(480, 300)}${tower(800, 300)}${tower(640, 380)}
    <path d="M530 410 Q640 440 750 410" stroke="${dark ? '#8a6aa8' : '#fff'}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.8"/>`;
}

write('comic-1', 'comic/panel-1.svg', W, H, () => {
  const [d, sky] = vgrad([
    [0, '#8fd8ff'],
    [1, '#ffe3f1'],
  ]);
  const rainbow = ['#ff6f91', '#ffb02e', '#ffe14f', '#7ed957', '#4fc3ff', '#b28cff']
    .map(
      (c, i) =>
        `<path d="M80 600 A560 520 0 0 1 1200 600" stroke="${c}" stroke-width="22" fill="none" transform="translate(0 ${i * 22})"/>`,
    )
    .join('');
  return frame(`<defs>${d}</defs><rect width="${W}" height="${H}" fill="${sky}"/>
    <g opacity="0.75">${rainbow}</g>
    <path d="M0 560 Q200 500 420 560 Q640 610 860 550 Q1080 500 1280 560 L1280 720 L0 720 Z" fill="#9de39a" ${ink(6)}/>
    ${castle()}
    ${lollipop(180, 420, 1.1, '#ff6fb5')}${lollipop(1090, 410, 1.2, '#4fc3ff')}${lollipop(320, 470, 0.8, '#ffe14f')}${lollipop(960, 470, 0.8, '#b28cff')}
    ${gumdrop(90, 580, 1, '#ff4f7b')}${gumdrop(1180, 590, 1.1, '#7ed957')}${gumdrop(400, 600, 0.8, '#ffb02e')}${gumdrop(880, 600, 0.9, '#b28cff')}
    ${star(140, 100, 16, '#fff')}${star(1150, 140, 12, '#fff')}${star(640, 60, 10, '#fff')}`);
});

write('comic-2', 'comic/panel-2.svg', W, H, () => {
  const [d, sky] = vgrad([
    [0, '#2b1446'],
    [0.6, '#5b2b6e'],
    [1, '#8a4a7a'],
  ]);
  const r = rng(8);
  let pies = '';
  const kinds = [
    () => applePie(96, 80),
    () =>
      pie(96, 80, {
        crust: '#e3a557',
        top: (y) => `<path d="M6 ${y} Q48 ${y - 34} 90 ${y} Z" fill="#3a2c8f" ${ink(5)}/>`,
      }),
  ];
  for (let i = 0; i < 9; i++) {
    const x = 80 + r() * 1100;
    const y = 60 + r() * 240;
    pies += at(x, y, 0.9 + r() * 0.8, kinds[i % 2](), (r() - 0.5) * 40);
  }
  let sugar = '';
  for (let i = 0; i < 7; i++) {
    const x = 300 + r() * 700;
    const y = 200 + r() * 220;
    sugar += at(
      x,
      y,
      1,
      `<rect x="-16" y="-16" width="32" height="32" rx="5" fill="#fff" ${ink(4)}/><path d="M-8 -8 L-2 -8" stroke="#ddd" stroke-width="3"/>`,
      r() * 60,
    );
  }
  const swirl = `<path d="M100 200 Q400 60 700 180 Q1000 300 1220 120" stroke="#b78bd6" stroke-width="16" fill="none" opacity="0.5" stroke-linecap="round"/>
    <path d="M60 330 Q380 230 680 320 Q980 410 1240 270" stroke="#b78bd6" stroke-width="12" fill="none" opacity="0.4" stroke-linecap="round"/>`;
  return frame(`<defs>${d}</defs><rect width="${W}" height="${H}" fill="${sky}"/>
    <path d="M0 140 Q120 80 240 130 Q360 60 500 120 Q640 50 780 120 Q920 60 1060 120 Q1180 70 1280 120 L1280 0 L0 0 Z" fill="#1d0c33" ${ink(6)}/>
    ${swirl}
    <path d="M0 560 Q200 520 420 560 Q640 600 860 550 Q1080 510 1280 560 L1280 720 L0 720 Z" fill="#6b8f78" ${ink(6)}/>
    ${castle(true)}
    ${sugar}${pies}`);
});

write('comic-3', 'comic/panel-3.svg', W, H, () => {
  const [d, bg] = vgrad([
    [0, '#ff8fcd'],
    [1, '#ffd1ea'],
  ]);
  let rays = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const a2 = a + Math.PI / 24;
    rays += `<path d="M640 330 L${640 + Math.cos(a) * 1200} ${330 + Math.sin(a) * 1200} L${640 + Math.cos(a2) * 1200} ${330 + Math.sin(a2) * 1200} Z" fill="#ffb3dc" opacity="0.6"/>`;
  }
  // Close-up: Żelka's determined face and a fist around the cotton-candy stick.
  const face = `
    <path d="M520 150 Q470 330 430 600 L850 600 Q810 330 760 150 Z" fill="${PINK.hair}" ${ink(8)}/>
    <path d="M470 600 Q520 460 560 420 L720 420 Q760 460 810 600 Z" fill="${PINK.suit}" ${ink(8)}/>
    ${at(640, 520, 2.6, gummy(0, 0, 1))}
    <circle cx="640" cy="290" r="150" fill="${PINK.skin}" ${ink(8)}/>
    <path d="M490 270 Q500 130 640 128 Q780 130 790 270 Q740 190 640 196 Q540 190 490 270 Z" fill="${PINK.hair}" ${ink(8)}/>
    <path d="M540 170 Q640 120 740 170" stroke="${PINK.hairLight}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M556 262 L618 280 M724 262 L662 280" ${ink(10)}/>
    <ellipse cx="590" cy="306" rx="20" ry="26" fill="${INK}"/><ellipse cx="690" cy="306" rx="20" ry="26" fill="${INK}"/>
    <circle cx="598" cy="296" r="7" fill="#fff"/><circle cx="698" cy="296" r="7" fill="#fff"/>
    <path d="M600 378 Q640 366 680 378" ${ink(8)} fill="none"/>
    <ellipse cx="548" cy="350" rx="22" ry="12" fill="#ff8fb5" opacity="0.55"/><ellipse cx="732" cy="350" rx="22" ry="12" fill="#ff8fb5" opacity="0.55"/>
    <path d="M810 560 L930 240" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M810 560 L930 240" stroke="#f5f0e1" stroke-width="12" stroke-linecap="round"/>
    ${at(950, 190, 5.2, cottonCandy(0, 0, 1))}
    <circle cx="836" cy="480" r="42" fill="${PINK.purple}" ${ink(8)}/>
    <path d="M808 466 L862 466 M808 486 L862 486" ${ink(5)} opacity="0.5"/>`;
  return frame(`<defs>${d}</defs><rect width="${W}" height="${H}" fill="${bg}"/>${rays}${face}
    ${star(200, 140, 30, '#fff')}${star(1100, 520, 24, '#fff')}${star(260, 470, 18, '#fff')}`);
});

write('comic-4', 'comic/panel-4.svg', W, H, () => {
  const [d, sky] = vgrad([
    [0, '#4fc3ff'],
    [1, '#c9f0ff'],
  ]);
  let lines = '';
  const r = rng(4);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r1 = 300 + r() * 80;
    lines += `<path d="M${640 + Math.cos(a) * r1} ${300 + Math.sin(a) * r1} L${640 + Math.cos(a) * (r1 + 400)} ${300 + Math.sin(a) * (r1 + 400)}" stroke="#fff" stroke-width="${6 + r() * 8}" stroke-linecap="round" opacity="0.7"/>`;
  }
  const cloud = (x, y, s) =>
    at(
      x,
      y,
      s,
      `<path d="M0 40 Q-4 16 26 18 Q34 -4 64 6 Q90 -4 102 20 Q130 18 128 42 Q126 52 110 52 L12 52 Q0 52 0 40 Z" fill="#fff" stroke="#c9d8f5" stroke-width="5"/>`,
    );
  return frame(`<defs>${d}</defs><rect width="${W}" height="${H}" fill="${sky}"/>${lines}
    ${cloud(60, 460, 2)}${cloud(980, 80, 1.6)}${cloud(1020, 470, 1.2)}
    ${zelka(640, 320, 3.4, -18)}
    ${at(1120, 200, 0.7, applePie(96, 80))}${at(200, 160, 0.55, applePie(96, 80), 20)}`);
});
