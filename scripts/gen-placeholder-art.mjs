// Generates placeholder SVG art into public/assets/images and writes the image part of the
// manifest. Placeholders are replaced by real art in ticket #12: keep file names stable.
// Run: node scripts/gen-placeholder-art.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/assets/images');
const INK = '#3b1033';
const images = {};

function svg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${body}\n</svg>\n`;
}
function write(key, file, w, h, body) {
  const p = path.join(OUT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, svg(w, h, body));
  images[key] = { file: `images/${file}`, width: w, height: h };
}
const stroke = (sw = 5) =>
  `stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
const eyes = (cx, cy, s = 1, angry = true) => `
  <ellipse cx="${cx - 12 * s}" cy="${cy}" rx="${7 * s}" ry="${9 * s}" fill="#fff" ${stroke(3)}/>
  <ellipse cx="${cx + 12 * s}" cy="${cy}" rx="${7 * s}" ry="${9 * s}" fill="#fff" ${stroke(3)}/>
  <circle cx="${cx - 14 * s}" cy="${cy + 2 * s}" r="${3.5 * s}" fill="${INK}"/>
  <circle cx="${cx + 10 * s}" cy="${cy + 2 * s}" r="${3.5 * s}" fill="${INK}"/>
  ${angry ? `<path d="M${cx - 22 * s} ${cy - 13 * s} L${cx - 5 * s} ${cy - 7 * s} M${cx + 22 * s} ${cy - 13 * s} L${cx + 5 * s} ${cy - 7 * s}" ${stroke(4)}/>` : ''}`;

// A pie seen from the side, facing left (towards Żelka).
function pie(w, h, { crust, filling, top = crust, lattice = false, extra = '' }) {
  const cx = w / 2;
  const tinY = h * 0.55;
  return `
  <path d="M${w * 0.08} ${tinY} L${w * 0.18} ${h - 6} L${w * 0.82} ${h - 6} L${w * 0.92} ${tinY} Z" fill="${crust}" ${stroke()}/>
  <path d="M${w * 0.18} ${tinY + 8} L${w * 0.24} ${h - 10} M${w * 0.34} ${tinY + 8} L${w * 0.37} ${h - 10} M${w * 0.5} ${tinY + 8} L${w * 0.5} ${h - 10} M${w * 0.66} ${tinY + 8} L${w * 0.63} ${h - 10} M${w * 0.82} ${tinY + 8} L${w * 0.76} ${h - 10}" stroke="${INK}" stroke-opacity="0.35" stroke-width="3"/>
  <ellipse cx="${cx}" cy="${tinY}" rx="${w * 0.45}" ry="${h * 0.16}" fill="${filling}" ${stroke()}/>
  <path d="M${w * 0.06} ${tinY} Q${cx} ${-h * 0.05} ${w * 0.94} ${tinY} Q${cx} ${tinY + h * 0.12} ${w * 0.06} ${tinY} Z" fill="${top}" ${stroke()}/>
  ${lattice ? `<path d="M${w * 0.3} ${h * 0.25} L${w * 0.25} ${tinY + 4} M${w * 0.5} ${h * 0.17} L${w * 0.5} ${tinY + 8} M${w * 0.7} ${h * 0.25} L${w * 0.75} ${tinY + 4} M${w * 0.15} ${h * 0.42} Q${cx} ${h * 0.3} ${w * 0.85} ${h * 0.42}" stroke="${INK}" stroke-opacity="0.45" stroke-width="4" fill="none"/>` : ''}
  ${eyes(w * 0.4, h * 0.38, w / 100)}
  ${extra}`;
}

// ---- Żelka rig: cape (behind), hair (behind head), body (front). Pivot points documented in
// src/assets/keys.ts. Facing right.
write(
  'zelka-cape',
  'zelka/cape.svg',
  110,
  90,
  `
  <path d="M100 10 Q60 0 20 20 Q0 50 8 85 Q30 70 45 80 Q60 60 80 70 Q95 40 100 10 Z" fill="#c2187a" ${stroke()}/>
  <path d="M90 18 Q55 15 30 35" stroke="#ff7ac0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
);
write(
  'zelka-hair',
  'zelka/hair.svg',
  120,
  70,
  `
  <path d="M115 25 Q80 0 40 12 Q15 18 4 40 Q25 32 30 45 Q40 30 55 50 Q62 35 80 48 Q85 35 110 45 Z" fill="#ff2f9a" ${stroke()}/>
  <path d="M95 18 Q60 10 30 28" stroke="#ff8fcd" stroke-width="5" fill="none" stroke-linecap="round"/>`,
);
write(
  'zelka-body',
  'zelka/body.svg',
  150,
  120,
  `
  <path d="M30 70 L10 78" stroke="#f7b6d2" stroke-width="10" stroke-linecap="round"/>
  <path d="M40 62 Q55 50 75 56 L86 82 Q60 92 38 86 Z" fill="#f9c6dd" ${stroke()}/>
  <path d="M38 86 L14 96 L10 88 Z" fill="#c9a07a" ${stroke(4)}/>
  <path d="M50 66 L58 76 L66 66 Z" fill="#e8a2b6" ${stroke(3)}/>
  <circle cx="58" cy="70" r="7" fill="#e6b199" ${stroke(3)}/>
  <circle cx="90" cy="38" r="26" fill="#ffe1d0" ${stroke()}/>
  <path d="M66 30 Q80 8 108 20 Q114 30 112 36 Q96 24 74 36 Z" fill="#ff2f9a" ${stroke(4)}/>
  <ellipse cx="100" cy="40" rx="5" ry="7" fill="${INK}"/><circle cx="102" cy="37" r="2" fill="#fff"/>
  <path d="M95 52 Q103 57 110 50" ${stroke(3)} fill="none"/>
  <circle cx="86" cy="48" r="5" fill="#ff8fb5" opacity="0.6"/>
  <path d="M75 66 L112 70" stroke="#f7b6d2" stroke-width="10" stroke-linecap="round"/>
  <path d="M75 66 L112 70" stroke="${INK}" stroke-width="3" stroke-opacity="0.4"/>
  <path d="M112 70 L132 64" stroke="#f5f0e1" stroke-width="5" stroke-linecap="round"/>
  <circle cx="138" cy="56" r="14" fill="#ffc8e4" ${stroke(4)}/>
  <circle cx="132" cy="50" r="8" fill="#fff" opacity="0.8"/>
  <circle cx="143" cy="62" r="6" fill="#ff9fd0"/>
  <circle cx="34" cy="62" r="5" fill="#5fd3c4" ${stroke(2)}/>
  <circle cx="44" cy="58" r="4" fill="#7b6cf6" ${stroke(2)}/>`,
);
const ZELKA_VICTORY = `
  <path d="M60 90 Q20 150 30 230 Q100 200 170 230 Q180 150 140 90 Z" fill="#c2187a" ${stroke()}/>
  <path d="M55 70 Q30 120 50 170 Q70 140 60 100 Q100 60 140 100 Q130 140 150 170 Q170 120 145 70 Q100 30 55 70 Z" fill="#ff2f9a" ${stroke()}/>
  <path d="M75 120 L125 120 L130 200 L70 200 Z" fill="#f9c6dd" ${stroke()}/>
  <circle cx="100" cy="150" r="10" fill="#e6b199" ${stroke(3)}/>
  <path d="M75 125 L40 60 M125 125 L160 60" stroke="#f7b6d2" stroke-width="12" stroke-linecap="round"/>
  <circle cx="160" cy="45" r="20" fill="#ffc8e4" ${stroke(4)}/>
  <circle cx="100" cy="88" r="30" fill="#ffe1d0" ${stroke()}/>
  <path d="M86 84 Q90 78 94 84 M106 84 Q110 78 114 84" ${stroke(3)} fill="none"/>
  <path d="M86 98 Q100 112 114 98 Z" fill="#fff" ${stroke(3)}/>
  <path d="M70 200 L70 228 L92 228 L92 200 M108 200 L108 228 L130 228 L130 200" fill="#e6b199" ${stroke(4)}/>`;
write('zelka-victory', 'zelka/victory.svg', 200, 240, ZELKA_VICTORY);

// ---- Projectiles
write(
  'shot-puff',
  'projectiles/puff.svg',
  40,
  30,
  `
  <circle cx="12" cy="17" r="9" fill="#ffd1ea" ${stroke(3)}/>
  <circle cx="24" cy="12" r="10" fill="#fff0f8" ${stroke(3)}/>
  <circle cx="28" cy="20" r="8" fill="#ffb3dc" ${stroke(3)}/>`,
);
write(
  'bullet-cream',
  'projectiles/cream.svg',
  34,
  34,
  `
  <path d="M17 3 Q26 8 28 15 Q34 18 30 26 Q24 33 15 31 Q4 32 4 22 Q0 14 8 10 Q10 3 17 3 Z" fill="#fffbe9" ${stroke(3)}/>
  <circle cx="13" cy="13" r="3" fill="#fff"/>`,
);
write(
  'bullet-round',
  'projectiles/round.svg',
  26,
  26,
  `
  <circle cx="13" cy="13" r="10" fill="#ffe14d" ${stroke(3)}/><circle cx="10" cy="10" r="3" fill="#fff"/>`,
);
write(
  'fx-telegraph',
  'fx/telegraph.svg',
  64,
  64,
  `
  <circle cx="32" cy="32" r="26" fill="#ff3d6e" fill-opacity="0.18" stroke="#fff" stroke-width="9"/>
  <circle cx="32" cy="32" r="26" fill="none" stroke="#ff3d6e" stroke-width="5" stroke-dasharray="10 6"/>
  <path d="M32 18 V36 M32 43 V45" stroke="#ff3d6e" stroke-width="6" stroke-linecap="round"/>`,
);

// ---- Enemies (facing left)
write(
  'enemy-apple',
  'enemies/apple.svg',
  96,
  80,
  pie(96, 80, { crust: '#e8a54b', filling: '#f6d365', top: '#f0b562', lattice: true }),
);
write(
  'enemy-blueberry',
  'enemies/blueberry.svg',
  96,
  80,
  pie(96, 80, {
    crust: '#e3a857',
    filling: '#4b3fb5',
    top: '#6a5ae0',
    extra:
      '<circle cx="70" cy="20" r="6" fill="#3a2f9a" stroke="#3b1033" stroke-width="3"/><circle cx="80" cy="30" r="5" fill="#3a2f9a" stroke="#3b1033" stroke-width="3"/>',
  }),
);
write(
  'enemy-pumpkin',
  'enemies/pumpkin.svg',
  120,
  100,
  pie(120, 100, {
    crust: '#c97a2b',
    filling: '#f08a24',
    top: '#f39a3a',
    extra: '<path d="M30 70 L90 70" stroke="#3b1033" stroke-width="6" stroke-linecap="round"/>',
  }),
);
write(
  'enemy-cream',
  'enemies/cream.svg',
  100,
  90,
  pie(100, 90, {
    crust: '#e3b072',
    filling: '#fff6e0',
    top: '#fffdf4',
    extra:
      '<path d="M30 14 Q38 2 50 10 Q60 0 70 12" stroke="#3b1033" stroke-width="4" fill="#fffdf4"/>',
  }),
);
write(
  'enemy-tart',
  'enemies/tart.svg',
  52,
  46,
  pie(52, 46, { crust: '#e8a54b', filling: '#e4304f', top: '#ff5a78' }),
);
write(
  'enemy-meringue',
  'enemies/meringue.svg',
  100,
  100,
  pie(100, 100, {
    crust: '#e3a857',
    filling: '#ffe66d',
    top: '#fff8f0',
    extra:
      '<path d="M25 40 Q35 5 50 20 Q60 0 75 30" stroke="#3b1033" stroke-width="4" fill="#fffaf2"/>',
  }),
);
write(
  'enemy-meringue-small',
  'enemies/meringue-small.svg',
  56,
  56,
  pie(56, 56, { crust: '#e3a857', filling: '#ffe66d', top: '#fff8f0' }),
);
write(
  'enemy-shielded',
  'enemies/shielded.svg',
  100,
  86,
  pie(100, 86, { crust: '#d99a50', filling: '#9b2d5a', top: '#c25587' }),
);
write(
  'enemy-shield',
  'enemies/shield-tin.svg',
  34,
  90,
  `
  <path d="M28 4 Q4 20 4 45 Q4 70 28 86 Q20 45 28 4 Z" fill="#c8d0dc" ${stroke(4)}/>
  <path d="M20 16 Q10 45 20 74" stroke="#fff" stroke-width="4" fill="none" opacity="0.7"/>`,
);
write(
  'costume-berlin',
  'enemies/costume-berlin.svg',
  60,
  40,
  `
  <path d="M6 32 Q30 2 54 32 Z" fill="#2b2b2b" ${stroke(4)}/><rect x="0" y="30" width="60" height="8" rx="4" fill="#2b2b2b" ${stroke(3)}/>`,
);
write(
  'costume-sequins',
  'enemies/costume-sequins.svg',
  80,
  50,
  Array.from(
    { length: 14 },
    (_, i) =>
      `<circle cx="${8 + (i % 7) * 11}" cy="${12 + Math.floor(i / 7) * 18}" r="5" fill="${['#ff4fd8', '#4fe3ff', '#ffe14f', '#9dff4f'][i % 4]}" stroke="#fff" stroke-width="2"/>`,
  ).join(''),
);

// ---- Bosses (placeholders; phase states come with the boss tickets)
write(
  'boss-apple',
  'bosses/apple.svg',
  320,
  260,
  pie(320, 260, { crust: '#e8a54b', filling: '#f6d365', top: '#f0b562', lattice: true }),
);
write(
  'boss-currywurst',
  'bosses/currywurst.svg',
  320,
  260,
  pie(320, 260, {
    crust: '#e0a050',
    filling: '#c0392b',
    top: '#d9663a',
    extra:
      '<rect x="60" y="20" width="200" height="40" rx="20" fill="#b5532a" stroke="#3b1033" stroke-width="5" transform="rotate(-12 160 40)"/>',
  }),
);
write(
  'boss-diva',
  'bosses/diva.svg',
  320,
  300,
  pie(320, 300, {
    crust: '#e8b0d0',
    filling: '#ff4fa8',
    top: '#ffd6f0',
    extra:
      '<path d="M110 40 L130 0 L160 30 L190 0 L210 40 Z" fill="#ffe14f" stroke="#3b1033" stroke-width="5"/>',
  }),
);

write(
  'boss-apple-open',
  'bosses/apple-open.svg',
  320,
  260,
  pie(320, 260, {
    crust: '#e8a54b',
    filling: '#f6d365',
    top: '#f0b562',
    extra:
      '<path d="M90 70 Q160 10 230 70 L200 110 Q160 80 120 110 Z" fill="#7a3b10" stroke="#3b1033" stroke-width="5"/><circle cx="140" cy="88" r="10" fill="#f6d365" stroke="#3b1033" stroke-width="3"/><circle cx="178" cy="84" r="9" fill="#f6d365" stroke="#3b1033" stroke-width="3"/>',
  }),
);
write(
  'enemy-apple-chunk',
  'enemies/apple-chunk.svg',
  44,
  40,
  `
  <path d="M6 30 Q4 10 20 6 Q38 4 40 22 Q40 36 22 36 Q8 38 6 30 Z" fill="#f6d365" ${stroke(4)}/>
  <path d="M10 28 Q22 34 36 24" stroke="#d94f2b" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="17" cy="18" r="3.5" fill="${INK}"/><circle cx="27" cy="17" r="3.5" fill="${INK}"/>
  <path d="M12 11 L20 14 M32 10 L25 13" ${stroke(3)}/>`,
);
write(
  'bullet-apple-slice',
  'projectiles/apple-slice.svg',
  34,
  24,
  `
  <path d="M3 16 Q17 -6 31 16 Q17 24 3 16 Z" fill="#fff3c4" ${stroke(3)}/>
  <path d="M5 16 Q17 21 29 16" stroke="#d94f2b" stroke-width="4" fill="none" stroke-linecap="round"/>`,
);
write(
  'fx-steam',
  'fx/steam.svg',
  40,
  32,
  `<path d="M8 24 Q2 14 12 10 Q14 2 24 5 Q34 3 34 13 Q40 20 32 26 Z" fill="#ffffff" stroke="#d8d8e8" stroke-width="3"/>`,
);

write(
  'boss-currywurst-pommes',
  'bosses/currywurst-pommes.svg',
  320,
  260,
  pie(320, 260, {
    crust: '#e0a050',
    filling: '#c0392b',
    top: '#d9663a',
    extra:
      '<rect x="60" y="20" width="200" height="40" rx="20" fill="#b5532a" stroke="#3b1033" stroke-width="5" transform="rotate(-12 160 40)"/>' +
      [70, 100, 130, 190, 220, 250]
        .map(
          (x, i) =>
            `<rect x="${x}" y="${-6 + (i % 3) * 8}" width="14" height="60" rx="4" fill="#ffd54f" stroke="#3b1033" stroke-width="3" transform="rotate(${(i - 3) * 9} ${x} 40)"/>`,
        )
        .join(''),
  }),
);
write(
  'bullet-curry',
  'projectiles/curry.svg',
  30,
  30,
  `
  <path d="M15 3 Q25 8 26 17 Q27 27 15 27 Q3 27 4 17 Q5 8 15 3 Z" fill="#d84315" ${stroke(3)}/>
  <circle cx="11" cy="13" r="3.5" fill="#ffab91"/>`,
);
write(
  'bullet-sausage',
  'projectiles/sausage.svg',
  34,
  34,
  `
  <circle cx="17" cy="17" r="13" fill="#b5532a" ${stroke(3)}/>
  <circle cx="17" cy="17" r="8" fill="#e08a5a"/>
  <circle cx="14" cy="14" r="2" fill="#7a2e12"/><circle cx="20" cy="19" r="2" fill="#7a2e12"/>`,
);
write(
  'bullet-fry',
  'projectiles/fry.svg',
  40,
  14,
  `<rect x="2" y="2" width="36" height="10" rx="4" fill="#ffd54f" ${stroke(3)}/>`,
);

write(
  'boss-diva-stage',
  'bosses/diva-stage.svg',
  360,
  90,
  `
  <rect x="6" y="20" width="348" height="64" rx="10" fill="#2a1a6e" ${stroke(5)}/>
  <rect x="20" y="6" width="320" height="22" rx="8" fill="#ff4fd8" ${stroke(4)}/>
  ${[50, 110, 170, 230, 290].map((x, i) => `<circle cx="${x}" cy="52" r="9" fill="${['#ffe14f', '#4fe3ff', '#9dff4f'][i % 3]}"/>`).join('')}`,
);
write(
  'bullet-note',
  'projectiles/note.svg',
  28,
  34,
  `
  <path d="M19 4 L19 24" ${stroke(4)}/><path d="M19 4 Q26 8 24 15" ${stroke(4)} fill="none"/>
  <ellipse cx="12" cy="25" rx="9" ry="7" fill="#ff4fd8" ${stroke(3)} transform="rotate(-20 12 25)"/>`,
);
write(
  'fx-wind',
  'fx/wind.svg',
  120,
  16,
  `<path d="M4 8 Q40 2 70 8 T116 8" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`,
);

// ---- Power-ups
const bubble = (inner, color) =>
  `<circle cx="32" cy="32" r="28" fill="${color}" ${stroke(4)}/><circle cx="22" cy="20" r="7" fill="#fff" opacity="0.6"/>${inner}`;
write(
  'pu-triple',
  'powerups/triple.svg',
  64,
  64,
  bubble(
    `<path d="M18 32 L46 32 M20 34 L44 20 M20 30 L44 44" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    '#ff5fb4',
  ),
);
write(
  'pu-rush',
  'powerups/rush.svg',
  64,
  64,
  bubble(
    `<path d="M36 12 L22 36 L32 36 L28 52 L44 26 L34 26 Z" fill="#ffe14f" ${stroke(3)}/>`,
    '#7b6cf6',
  ),
);
write(
  'pu-shield',
  'powerups/shield.svg',
  64,
  64,
  bubble(
    `<path d="M32 14 L48 20 Q48 42 32 52 Q16 42 16 20 Z" fill="#9ef0ff" ${stroke(3)}/>`,
    '#2fb7a5',
  ),
);
write(
  'pu-heart',
  'powerups/heart.svg',
  64,
  64,
  bubble(
    `<path d="M32 48 Q12 34 16 24 Q20 14 32 22 Q44 14 48 24 Q52 34 32 48 Z" fill="#ff3d6e" ${stroke(3)}/>`,
    '#ffd1ea',
  ),
);
write(
  'pu-bomb',
  'powerups/bomb.svg',
  64,
  64,
  bubble(
    `<circle cx="30" cy="36" r="13" fill="#5b3a8c" ${stroke(3)}/><path d="M38 26 L44 18" ${stroke(3)}/><circle cx="46" cy="16" r="4" fill="#ffe14f"/>`,
    '#4fe3ff',
  ),
);
write(
  'fx-shield-bubble',
  'fx/shield-bubble.svg',
  170,
  150,
  `
  <ellipse cx="85" cy="75" rx="80" ry="70" fill="#9ef0ff" fill-opacity="0.25" stroke="#4fe3ff" stroke-width="5"/>
  <path d="M40 40 Q60 15 95 15" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>`,
);

// ---- FX
write(
  'fx-splat',
  'fx/splat.svg',
  80,
  80,
  `
  <path d="M40 6 Q48 22 60 12 Q58 30 76 32 Q60 42 72 60 Q52 54 46 74 Q38 58 22 70 Q26 50 6 46 Q22 36 10 20 Q30 26 40 6 Z" fill="#fff" ${stroke(4)}/>`,
);
write(
  'fx-crumb',
  'fx/crumb.svg',
  16,
  16,
  `<path d="M3 8 L8 2 L14 6 L12 13 L5 14 Z" fill="#e8a54b" ${stroke(2)}/>`,
);
write(
  'fx-drop',
  'fx/drop.svg',
  14,
  14,
  `<circle cx="7" cy="7" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`,
);
write(
  'fx-sparkle',
  'fx/sparkle.svg',
  24,
  24,
  `<path d="M12 1 L15 9 L23 12 L15 15 L12 23 L9 15 L1 12 L9 9 Z" fill="#fff8a8" stroke="#fff" stroke-width="1"/>`,
);

// ---- HUD / UI
write(
  'hud-heart',
  'ui/heart.svg',
  40,
  36,
  `<path d="M20 33 Q2 20 4 11 Q7 2 20 9 Q33 2 36 11 Q38 20 20 33 Z" fill="#ff3d6e" ${stroke(3)}/><circle cx="12" cy="12" r="3" fill="#fff" opacity="0.7"/>`,
);
write(
  'hud-heart-empty',
  'ui/heart-empty.svg',
  40,
  36,
  `<path d="M20 33 Q2 20 4 11 Q7 2 20 9 Q33 2 36 11 Q38 20 20 33 Z" fill="#5a3355" fill-opacity="0.6" ${stroke(3)}/>`,
);
write(
  'hud-bomb',
  'ui/bomb.svg',
  36,
  36,
  `<circle cx="16" cy="21" r="12" fill="#5b3a8c" ${stroke(3)}/><path d="M24 12 L30 6" ${stroke(3)}/><circle cx="31" cy="5" r="3.5" fill="#ffe14f"/>`,
);
write(
  'ui-pause',
  'ui/pause.svg',
  64,
  64,
  `<circle cx="32" cy="32" r="28" fill="#fff" fill-opacity="0.85" ${stroke(4)}/><rect x="22" y="18" width="7" height="28" rx="3" fill="${INK}"/><rect x="35" y="18" width="7" height="28" rx="3" fill="${INK}"/>`,
);
write(
  'ui-button',
  'ui/button.svg',
  320,
  84,
  `<rect x="4" y="4" width="312" height="76" rx="38" fill="#ff5fb4" ${stroke(5)}/><rect x="24" y="12" width="272" height="18" rx="9" fill="#fff" opacity="0.35"/>`,
);
write(
  'flag-pl',
  'ui/flag-pl.svg',
  72,
  48,
  `<rect x="3" y="3" width="66" height="42" rx="8" fill="#fff" ${stroke(3)}/><path d="M3 24 H69 V37 Q69 45 61 45 H11 Q3 45 3 37 Z" fill="#dc143c" ${stroke(3)}/>`,
);
write(
  'flag-en',
  'ui/flag-en.svg',
  72,
  48,
  `<rect x="3" y="3" width="66" height="42" rx="8" fill="#012169" ${stroke(3)}/><path d="M6 6 L66 42 M66 6 L6 42" stroke="#fff" stroke-width="8"/><path d="M6 6 L66 42 M66 6 L6 42" stroke="#c8102e" stroke-width="3"/><path d="M36 4 V44 M4 24 H68" stroke="#fff" stroke-width="12"/><path d="M36 4 V44 M4 24 H68" stroke="#c8102e" stroke-width="7"/><rect x="3" y="3" width="66" height="42" rx="8" fill="none" ${stroke(3)}/>`,
);
// Logo backdrop: a cotton-candy cloud on a paper stick. The lettering is drawn in the menu with
// the game font, and the dot of its "i" is the little pie below.
{
  // Deterministic pseudo-random puffs around an ellipse, so the edge is fluffy but stable.
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = ['#ffb8dd', '#bfe0ff', '#dccbff', '#ffd3ec'];
  const puffs = [];
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2;
    puffs.push([420 + Math.cos(a) * 320, 165 + Math.sin(a) * 92, 38 + rand() * 18]);
  }
  const core = [];
  for (let i = 0; i < 22; i++) {
    core.push([130 + rand() * 580, 95 + rand() * 140, 50 + rand() * 30]);
  }
  const all = [...puffs, ...core];
  const circle = ([x, y, r], extra = 0, attrs = '') =>
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + extra).toFixed(1)}" ${attrs}/>`;
  // Big soft colour blobs, blurred together inside the cloud's silhouette.
  const blobs = [];
  for (let i = 0; i < 16; i++) {
    blobs.push(
      circle(
        [110 + rand() * 620, 70 + rand() * 190, 60 + rand() * 40],
        0,
        `fill="${colors[i % 4]}"`,
      ),
    );
  }
  // Faint wispy strands, like spun sugar.
  const wisps = [];
  for (let i = 0; i < 18; i++) {
    const x = 140 + rand() * 560;
    const y = 80 + rand() * 170;
    const w = 30 + rand() * 50;
    wisps.push(
      `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -14 ${w.toFixed(0)} 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.55"/>`,
    );
  }
  const sparkle = ([x, y]) =>
    `<path d="M${x} ${y - 13} Q${x + 2} ${y - 2} ${x + 13} ${y} Q${x + 2} ${y + 2} ${x} ${y + 13} Q${x - 2} ${y + 2} ${x - 13} ${y} Q${x - 2} ${y - 2} ${x} ${y - 13} Z" fill="#fffbd1" stroke="#fff" stroke-width="2"/>`;
  write(
    'logo',
    'ui/logo.svg',
    840,
    340,
    `
  <defs>
    <clipPath id="fluff">${all.map((c) => circle(c)).join('')}</clipPath>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>
  <path d="M410 250 L430 250 L425 336 L415 336 Z" fill="#f5f0e1" ${stroke(4)}/>
  <path d="M417 270 L423 270 M416 300 L424 300" stroke="#ff8fc8" stroke-width="4"/>
  ${all.map((c) => circle(c, 6, `fill="${INK}"`)).join('')}
  <g clip-path="url(#fluff)">
    <rect x="0" y="0" width="840" height="340" fill="#ffc9e6"/>
    <g filter="url(#soft)">${blobs.join('')}</g>
    ${all.map(([x, y, r]) => `<circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.45).toFixed(1)}" r="${(r * 0.3).toFixed(1)}" fill="#fff" opacity="0.35"/>`).join('')}
    ${wisps.join('')}
  </g>
  ${[
    [150, 34],
    [700, 44],
    [806, 230],
    [36, 214],
    [560, 16],
  ]
    .map(sparkle)
    .join('')}`,
  );
}
write(
  'fx-confetti',
  'fx/confetti.svg',
  14,
  20,
  `<rect x="1" y="1" width="12" height="18" rx="3" fill="#ffffff"/>`,
);
write(
  'logo-pie',
  'ui/logo-pie.svg',
  64,
  64,
  `
  <path d="M8 34 L14 54 L50 54 L56 34 Z" fill="#e8a54b" ${stroke(4)}/>
  <path d="M18 38 L20 52 M32 38 L32 52 M46 38 L44 52" stroke="${INK}" stroke-opacity="0.35" stroke-width="3"/>
  <path d="M5 35 Q32 4 59 35 Q32 44 5 35 Z" fill="#f4bf6a" ${stroke(4)}/>
  <path d="M20 26 L26 33 M32 22 L32 31 M44 26 L38 33" stroke="${INK}" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="22" cy="24" rx="6" ry="3" fill="#fff" opacity="0.6" transform="rotate(-25 22 24)"/>
  <path d="M26 12 Q22 6 26 1 M38 12 Q34 6 38 1" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`,
);
write(
  'ui-button-round',
  'ui/button-round.svg',
  120,
  120,
  `<circle cx="60" cy="60" r="54" fill="#ff5fb4" fill-opacity="0.85" ${stroke(5)}/><circle cx="44" cy="40" r="12" fill="#fff" opacity="0.4"/>`,
);

// ---- Parallax backgrounds: 1280x720 tiles, seamless horizontally.
function hills(color, baseY, amp, periods, phase = 0) {
  let d = `M0 720 L0 ${baseY}`;
  for (let x = 0; x <= 1280; x += 20) {
    const y =
      baseY -
      amp * Math.sin((x / 1280) * Math.PI * 2 * periods + phase) -
      amp * 0.4 * Math.sin((x / 1280) * Math.PI * 2 * periods * 3);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `<path d="${d} L1280 720 Z" fill="${color}" ${stroke(5)}/>`;
}
const cloud = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q0 15 30 18 Q40 -5 70 8 Q95 0 105 22 Q130 22 128 44 Z" fill="#fff" stroke="#c9d8f5" stroke-width="4"/></g>`;
const tree = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="0" width="12" height="40" fill="#8b5a2b" ${stroke(3)}/><circle cx="0" cy="-10" r="30" fill="#4caf50" ${stroke(4)}/><circle cx="-10" cy="-14" r="5" fill="#e53935"/><circle cx="12" cy="-4" r="5" fill="#e53935"/></g>`;
write(
  'bg-l1-sky',
  'backgrounds/l1/sky.svg',
  1280,
  720,
  `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ec6ff"/><stop offset="1" stop-color="#d6f1ff"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/><circle cx="1050" cy="130" r="70" fill="#fff59d" stroke="#ffe082" stroke-width="10"/>`,
);
write(
  'bg-l1-far',
  'backgrounds/l1/far.svg',
  1280,
  720,
  `${cloud(80, 90, 1.1)}${cloud(520, 160, 0.8)}${cloud(900, 60, 1.3)}${hills('#a5d6a7', 520, 40, 2)}`,
);
write(
  'bg-l1-mid',
  'backgrounds/l1/mid.svg',
  1280,
  720,
  `${hills('#81c784', 590, 30, 3, 1)}
  <g transform="translate(300 470)"><rect x="-20" y="0" width="40" height="100" fill="#eee2c8" ${stroke(4)}/><path d="M0 10 L-60 -50 M0 10 L60 -50 M0 10 L-60 70 M0 10 L60 70" stroke="#8d6e63" stroke-width="8" stroke-linecap="round"/></g>
  <g transform="translate(850 500)"><rect x="0" y="0" width="140" height="80" fill="#ffccbc" ${stroke(4)}/><path d="M-12 2 L70 -50 L152 2 Z" fill="#d84315" ${stroke(4)}/><rect x="20" y="22" width="30" height="24" fill="#fff59d" ${stroke(3)}/><ellipse cx="35" cy="20" rx="16" ry="6" fill="#e8a54b" ${stroke(2)}/></g>`,
);
write(
  'bg-l1-near',
  'backgrounds/l1/near.svg',
  1280,
  720,
  `${hills('#66bb6a', 660, 20, 2, 2)}${tree(140, 610, 1)}${tree(520, 630, 0.8)}${tree(1000, 615, 1.1)}`,
);
write(
  'bg-l2-sky',
  'backgrounds/l2/sky.svg',
  1280,
  720,
  `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2a86"/><stop offset="0.6" stop-color="#ff7e5f"/><stop offset="1" stop-color="#feb47b"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/><circle cx="640" cy="520" r="110" fill="#ffd56b" opacity="0.8"/>`,
);
write(
  'bg-l2-far',
  'backgrounds/l2/far.svg',
  1280,
  720,
  `<g fill="#6b3a6e" ${stroke(4)}><rect x="40" y="440" width="120" height="280"/><rect x="200" y="400" width="90" height="320"/><rect x="700" y="420" width="150" height="300"/><rect x="1000" y="380" width="110" height="340"/></g>
  <g transform="translate(470 0)"><rect x="-8" y="180" width="16" height="540" fill="#8a7d9a" ${stroke(4)}/><circle cx="0" cy="250" r="34" fill="#b0a7c0" ${stroke(4)}/><rect x="-3" y="100" width="6" height="110" fill="#8a7d9a" ${stroke(3)}/></g>`,
);
write(
  'bg-l2-mid',
  'backgrounds/l2/mid.svg',
  1280,
  720,
  `<g transform="translate(900 470)"><rect x="0" y="40" width="260" height="210" fill="#e6cf9e" ${stroke(4)}/><rect x="-10" y="20" width="280" height="30" fill="#d9bf8a" ${stroke(4)}/>${[20, 70, 120, 170, 220].map((x) => `<rect x="${x}" y="80" width="22" height="170" fill="#c9ad74" ${stroke(3)}/>`).join('')}</g>
  <rect x="0" y="560" width="1280" height="20" fill="#5d4037" ${stroke(4)}/>${[60, 380, 700, 1020].map((x) => `<rect x="${x}" y="580" width="24" height="140" fill="#5d4037" ${stroke(3)}/>`).join('')}
  <g transform="translate(150 520)"><rect x="0" y="0" width="260" height="40" rx="10" fill="#ffd54f" ${stroke(4)}/>${[20, 80, 140, 200].map((x) => `<rect x="${x}" y="8" width="40" height="18" rx="4" fill="#90caf9" ${stroke(2)}/>`).join('')}</g>`,
);
write(
  'bg-l2-near',
  'backgrounds/l2/near.svg',
  1280,
  720,
  `<rect x="0" y="640" width="1280" height="80" fill="#3f6fa0" ${stroke(4)}/><path d="M0 665 Q160 655 320 665 T640 665 T960 665 T1280 665" stroke="#8ec5ff" stroke-width="4" fill="none"/>
  <g transform="translate(600 560)"><rect x="0" y="0" width="110" height="80" fill="#455a64" ${stroke(4)}/><rect x="10" y="10" width="90" height="24" fill="#ffeb3b" ${stroke(3)}/></g>`,
);
write(
  'bg-l3-sky',
  'backgrounds/l3/sky.svg',
  1280,
  720,
  `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140a3a"/><stop offset="1" stop-color="#3d1466"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${100 + i * 220} 0 L${40 + i * 220} 720 L${200 + i * 220} 720 Z" fill="${['#ff4fd8', '#4fe3ff', '#ffe14f'][i % 3]}" opacity="0.12"/>`).join('')}`,
);
write(
  'bg-l3-far',
  'backgrounds/l3/far.svg',
  1280,
  720,
  `<rect x="200" y="80" width="880" height="200" rx="16" fill="#1d1050" stroke="#4fe3ff" stroke-width="5"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="230" y="${100 + i * 34}" width="820" height="26" rx="6" fill="#2a1a6e"/>`).join('')}
  ${[160, 1120].map((x) => `<circle cx="${x}" cy="90" r="40" fill="#cfd8dc" ${stroke(4)}/><path d="M${x - 40} 90 H${x + 40} M${x} 50 V130" stroke="#90a4ae" stroke-width="3"/>`).join('')}`,
);
write(
  'bg-l3-mid',
  'backgrounds/l3/mid.svg',
  1280,
  720,
  `<rect x="0" y="560" width="1280" height="160" fill="#2b0f4c" ${stroke(4)}/><rect x="0" y="545" width="1280" height="24" fill="#ff4fd8" ${stroke(4)}/>`,
);
write(
  'bg-l3-near',
  'backgrounds/l3/near.svg',
  1280,
  720,
  Array.from(
    { length: 16 },
    (_, i) =>
      `<g transform="translate(${40 + i * 80} ${650 + (i % 3) * 10})"><circle cx="0" cy="0" r="24" fill="#1a0b33" ${stroke(3)}/><rect x="-4" y="-70" width="8" height="50" rx="4" fill="${['#9dff4f', '#ff4fd8', '#4fe3ff', '#ffe14f'][i % 4]}" transform="rotate(${(i % 5) * 8 - 16})"/></g>`,
  ).join(''),
);

// ---- Comic panels (text is overlaid live, see PRD §12)
const panel = (bg, inner) =>
  `<rect width="1280" height="720" fill="${bg}"/>${inner}<rect x="8" y="8" width="1264" height="704" fill="none" ${stroke(14)}/>`;
write(
  'comic-1',
  'comic/panel-1.svg',
  1280,
  720,
  panel(
    '#bfe9ff',
    `${hills('#ffb3dc', 520, 40, 2)}${hills('#c5f5c0', 610, 30, 3, 1)}<g transform="translate(640 330)"><rect x="-80" y="-60" width="160" height="160" fill="#fff0f8" ${stroke(6)}/><path d="M-100 -60 L0 -160 L100 -60 Z" fill="#ff5fb4" ${stroke(6)}/></g>`,
  ),
);
write(
  'comic-2',
  'comic/panel-2.svg',
  1280,
  720,
  panel(
    '#4a3a6a',
    `${Array.from({ length: 9 }, (_, i) => `<g transform="translate(${120 + i * 130} ${120 + (i % 3) * 90}) scale(0.9)">${pie(96, 80, { crust: '#e8a54b', filling: '#f6d365' })}</g>`).join('')}${hills('#6a5a8a', 600, 30, 2)}`,
  ),
);
write(
  'comic-3',
  'comic/panel-3.svg',
  1280,
  720,
  panel('#ffd1ea', `<g transform="translate(540 220) scale(1.6)">${ZELKA_VICTORY}</g>`),
);
write(
  'comic-4',
  'comic/panel-4.svg',
  1280,
  720,
  panel(
    '#6ec6ff',
    `${cloud(100, 500, 2)}${cloud(900, 100, 1.5)}<g transform="translate(420 160) scale(3)"><path d="M100 10 Q60 0 20 20 Q0 50 8 85 Q30 70 45 80 Q60 60 80 70 Q95 40 100 10 Z" fill="#c2187a" ${stroke()}/></g>`,
  ),
);

const manifestPath = path.join(ROOT, 'public/assets/manifest.json');
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};
manifest.images = images;
fs.writeFileSync(
  manifestPath,
  JSON.stringify({ version: 1, images: manifest.images, audio: manifest.audio ?? {} }, null, 2) +
    '\n',
);
console.log(`Wrote ${Object.keys(images).length} images`);
