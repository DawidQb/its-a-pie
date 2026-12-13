// Projectiles, enemy bullets, power-ups and effects. Enemy bullets use a dark outline plus a
// bright core so they read on every background (PRD §15). Splat, crumb and drop are drawn
// near-white: the game tints them with each pie's colours.
import { INK, ink, rgrad, shine, star, vgrad, write } from './lib.mjs';
import { cottonCandy, gummy } from './zelka.mjs';

// Żelka's shot: a fluffy cotton-candy puff with a little motion trail.
write(
  'shot-puff',
  'projectiles/puff.svg',
  40,
  30,
  `
  <path d="M2 15 Q8 11 14 13 M3 21 Q9 19 14 18" stroke="#ffb3dc" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>
  <circle cx="20" cy="16" r="9" fill="${INK}"/><circle cx="28" cy="11" r="8" fill="${INK}"/><circle cx="29" cy="20" r="7.5" fill="${INK}"/>
  <circle cx="20" cy="16" r="6.5" fill="#ffb3dc"/><circle cx="28" cy="11" r="5.5" fill="#fff"/><circle cx="29" cy="20" r="5" fill="#ff8fcd"/>
  <circle cx="24" cy="14" r="4.5" fill="#ffd9ee"/><circle cx="27" cy="9" r="2" fill="#fff"/>`,
);

// Enemy bullets.
write('bullet-cream', 'projectiles/cream.svg', 34, 34, () => {
  const [d, g] = rgrad(
    [
      [0, '#ffffff'],
      [0.7, '#fff3c4'],
      [1, '#ffd36e'],
    ],
    0.4,
    0.35,
    0.6,
  );
  return `<defs>${d}</defs>
  <path d="M17 3 Q23 9 28 8 Q27 14 31 18 Q25 21 26 28 Q20 26 17 31 Q14 26 8 28 Q9 21 3 18 Q7 14 6 8 Q11 9 17 3 Z" fill="${g}" ${ink(3.5)}/>
  <circle cx="13" cy="13" r="3" fill="#fff"/>`;
});
write('bullet-round', 'projectiles/round.svg', 26, 26, () => {
  const [d, g] = rgrad(
    [
      [0, '#ffffff'],
      [0.5, '#ff9fd0'],
      [1, '#e0207f'],
    ],
    0.35,
    0.35,
    0.65,
  );
  return `<defs>${d}</defs><circle cx="13" cy="13" r="10" fill="${g}" ${ink(3.5)}/><circle cx="10" cy="10" r="2.6" fill="#fff"/>`;
});
write(
  'bullet-apple-slice',
  'projectiles/apple-slice.svg',
  34,
  24,
  `
  <path d="M3 8 Q17 2 31 8 Q28 20 17 21 Q6 20 3 8 Z" fill="#fff6c8" ${ink(3.5)}/>
  <path d="M4 8 Q17 3 30 8" stroke="#e53935" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M14 13 Q15 16 14 18 M20 13 Q19 16 20 18" stroke="#8a5a2b" stroke-width="2.5" stroke-linecap="round"/>`,
);
write('bullet-curry', 'projectiles/curry.svg', 30, 30, () => {
  const [d, g] = rgrad(
    [
      [0, '#ffd28a'],
      [0.55, '#f07c1e'],
      [1, '#b8460f'],
    ],
    0.38,
    0.35,
    0.65,
  );
  return `<defs>${d}</defs>
  <path d="M15 3 Q26 5 27 15 Q27 26 15 27 Q4 26 3 16 Q4 9 10 6 Q12 2 15 3 Z" fill="${g}" ${ink(3.5)}/>
  <circle cx="11" cy="11" r="3" fill="#fff" opacity="0.85"/><circle cx="19" cy="19" r="1.6" fill="#ffe14f"/><circle cx="17" cy="9" r="1.3" fill="#ffe14f"/>`;
});
write(
  'bullet-sausage',
  'projectiles/sausage.svg',
  34,
  34,
  `
  <circle cx="17" cy="17" r="13" fill="#b5532a" ${ink(3.5)}/>
  <circle cx="17" cy="17" r="8.5" fill="#e48a5c"/>
  <circle cx="14" cy="14" r="1.6" fill="#fff4e6"/><circle cx="20" cy="18" r="1.4" fill="#fff4e6"/><circle cx="15" cy="21" r="1.2" fill="#fff4e6"/>
  <path d="M9 10 Q12 7 16 7" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>`,
);
write(
  'bullet-fry',
  'projectiles/fry.svg',
  40,
  14,
  `
  <rect x="3" y="3" width="34" height="8" rx="3" fill="#ffd23f" ${ink(3)}/>
  <rect x="7" y="5" width="22" height="2.5" rx="1.2" fill="#fff6b0"/>
  <path d="M34 4 L36 10" stroke="#e0a21a" stroke-width="2"/>`,
);
write(
  'bullet-note',
  'projectiles/note.svg',
  28,
  34,
  `
  <path d="M19 4 L19 25" ${ink(5)}/><path d="M19 4 L19 25" stroke="#ff4fd8" stroke-width="2.5"/>
  <path d="M19 4 Q27 7 25 15" ${ink(5)} fill="none"/><path d="M19 4 Q27 7 25 15" stroke="#ff4fd8" stroke-width="2.5" fill="none"/>
  <ellipse cx="12" cy="25" rx="9" ry="7" fill="#ff4fd8" ${ink(3.5)} transform="rotate(-20 12 25)"/>
  <ellipse cx="9.5" cy="23" rx="3" ry="1.8" fill="#fff" transform="rotate(-20 9.5 23)"/>`,
);

// Telegraph: a pulsing warning ring with a "!" (drawn white-pink on a dark rim).
write(
  'fx-telegraph',
  'fx/telegraph.svg',
  64,
  64,
  `
  <circle cx="32" cy="32" r="26" fill="#ff2f6d" fill-opacity="0.25" stroke="${INK}" stroke-width="7"/>
  <circle cx="32" cy="32" r="26" fill="none" stroke="#ffe14f" stroke-width="4" stroke-dasharray="10 6"/>
  <path d="M32 17 L32 36" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M32 17 L32 36" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="32" cy="46" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`,
);
write(
  'fx-steam',
  'fx/steam.svg',
  40,
  32,
  `
  <path d="M6 24 Q2 14 12 12 Q12 4 22 6 Q30 2 34 10 Q40 14 36 22 Q34 28 24 26 Q16 30 6 24 Z" fill="#ffffff" fill-opacity="0.9" stroke="#d7d9e8" stroke-width="3"/>
  <circle cx="16" cy="14" r="3" fill="#fff"/>`,
);
write(
  'fx-wind',
  'fx/wind.svg',
  120,
  16,
  `
  <path d="M4 8 Q40 1 70 8 T116 8" stroke="#a9e6ff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.5"/>
  <path d="M4 8 Q40 1 70 8 T116 8" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>`,
);

// Power-ups: a candy-wrapper bubble with an icon.
function bubble(color, icon) {
  const [d, g] = rgrad(
    [
      [0, '#ffffff'],
      [0.55, color],
      [1, color],
    ],
    0.35,
    0.3,
    0.75,
  );
  return `<defs>${d}</defs>
  <circle cx="32" cy="32" r="26" fill="${g}" ${ink(5)}/>
  ${icon}
  <path d="M14 22 Q20 12 32 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.9"/>`;
}
write('pu-triple', 'powerups/triple.svg', 64, 64, () =>
  bubble(
    '#ff6fc8',
    `
    <path d="M18 32 L46 32 M20 26 L44 18 M20 38 L44 46" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M18 32 L46 32 M20 26 L44 18 M20 38 L44 46" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    ${cottonCandy(48, 32, 0.6)}`,
  ),
);
write('pu-rush', 'powerups/rush.svg', 64, 64, () =>
  bubble(
    '#ffb02e',
    `<path d="M36 12 L20 36 L31 36 L26 52 L44 27 L33 27 Z" fill="#fff36b" ${ink(4)}/>`,
  ),
);
write('pu-shield', 'powerups/shield.svg', 64, 64, () =>
  bubble(
    '#2ec4b6',
    `<path d="M32 14 L46 20 Q46 40 32 50 Q18 40 18 20 Z" fill="#c9fff6" ${ink(4)}/><path d="M32 20 L40 24 Q40 36 32 43" stroke="#2ec4b6" stroke-width="3" fill="none"/>`,
  ),
);
write('pu-heart', 'powerups/heart.svg', 64, 64, () =>
  bubble(
    '#ff4f7b',
    `<path d="M32 48 Q14 36 16 24 Q20 14 32 22 Q44 14 48 24 Q50 36 32 48 Z" fill="#ff2f5d" ${ink(4)}/>${shine(25, 24, 4, 2.5)}`,
  ),
);
write('pu-bomb', 'powerups/bomb.svg', 64, 64, () =>
  bubble(
    '#8a5cff',
    `
    <circle cx="30" cy="36" r="13" fill="#3b2a6e" ${ink(4)}/>
    <path d="M38 26 Q44 18 50 18" ${ink(3.5)} fill="none"/>
    ${star(51, 16, 6, '#ffe14f', `stroke="${INK}" stroke-width="1.5"`)}
    <circle cx="25" cy="33" r="2.5" fill="#ff4fd8"/><circle cx="33" cy="40" r="2.5" fill="#4fe3ff"/><circle cx="27" cy="42" r="2.2" fill="#ffe14f"/><circle cx="34" cy="31" r="2" fill="#9dff4f"/>`,
  ),
);

write('fx-shield-bubble', 'fx/shield-bubble.svg', 170, 150, () => {
  const [d, g] = rgrad([
    [0, '#ffffff', 0],
    [0.75, '#7ff6e6', 0.18],
    [1, '#2ec4b6', 0.55],
  ]);
  return `<defs>${d}</defs>
  <ellipse cx="85" cy="75" rx="80" ry="70" fill="${g}" stroke="#2ec4b6" stroke-width="5" stroke-opacity="0.9"/>
  <ellipse cx="85" cy="75" rx="80" ry="70" fill="none" stroke="#ffffff" stroke-width="2" stroke-opacity="0.8" stroke-dasharray="4 10"/>
  <path d="M30 50 Q50 20 85 14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.75"/>
  ${star(140, 40, 8, '#fff')}`;
});

// Tinted in code: keep these light.
write(
  'fx-splat',
  'fx/splat.svg',
  80,
  80,
  `
  <path d="M40 8 Q48 20 56 12 Q58 26 72 24 Q64 36 76 44 Q62 48 66 62 Q52 58 48 72 Q40 60 30 72 Q28 58 14 62 Q20 48 6 42 Q18 36 10 24 Q24 26 26 12 Q34 20 40 8 Z" fill="#ffffff" ${ink(4)}/>
  <circle cx="34" cy="34" r="7" fill="#f2f2f2"/><circle cx="48" cy="46" r="4" fill="#ececec"/>
  <circle cx="70" cy="10" r="4" fill="#fff" ${ink(2.5)}/><circle cx="10" cy="72" r="3.5" fill="#fff" ${ink(2.5)}/>`,
);
write(
  'fx-crumb',
  'fx/crumb.svg',
  16,
  16,
  `<path d="M3 6 L10 2 L14 9 L8 14 L2 11 Z" fill="#ffffff" ${ink(2)}/>`,
);
write(
  'fx-drop',
  'fx/drop.svg',
  14,
  14,
  `<path d="M7 1 Q13 8 11 11 Q7 14 3 11 Q1 8 7 1 Z" fill="#ffffff" ${ink(1.8)}/><circle cx="5.5" cy="9" r="1.4" fill="#fff"/>`,
);
write(
  'fx-sparkle',
  'fx/sparkle.svg',
  24,
  24,
  star(12, 12, 10, '#fffbd1', 'stroke="#fff" stroke-width="1.5"'),
);
write(
  'fx-confetti',
  'fx/confetti.svg',
  14,
  20,
  `<rect x="1.5" y="1.5" width="11" height="17" rx="3" fill="#ffffff" stroke="#d9d9d9" stroke-width="1.5"/>`,
);

// HUD.
write('hud-heart', 'ui/heart.svg', 40, 36, () => {
  const [d, g] = vgrad([
    [0, '#ff7a9c'],
    [1, '#e0144d'],
  ]);
  return `<defs>${d}</defs><path d="M20 33 Q2 21 4 11 Q8 1 20 9 Q32 1 36 11 Q38 21 20 33 Z" fill="${g}" ${ink(3.5)}/>${shine(12, 11, 4, 2.5)}`;
});
write(
  'hud-heart-empty',
  'ui/heart-empty.svg',
  40,
  36,
  `<path d="M20 33 Q2 21 4 11 Q8 1 20 9 Q32 1 36 11 Q38 21 20 33 Z" fill="#5a3355" fill-opacity="0.7" ${ink(3.5)}/>`,
);
write(
  'hud-bomb',
  'ui/bomb.svg',
  36,
  36,
  `
  <circle cx="16" cy="21" r="12" fill="#3b2a6e" ${ink(3.5)}/>
  <path d="M24 12 Q28 6 32 6" ${ink(3)} fill="none"/>${star(32, 5, 4.5, '#ffe14f', `stroke="${INK}" stroke-width="1.2"`)}
  <circle cx="12" cy="18" r="2.2" fill="#ff4fd8"/><circle cx="19" cy="25" r="2.2" fill="#4fe3ff"/><circle cx="13" cy="26" r="2" fill="#ffe14f"/>`,
);

// Logo pie (the dot of the i) — kept from the logo work.
write(
  'logo-pie',
  'ui/logo-pie.svg',
  64,
  64,
  `
  <path d="M8 34 L14 54 L50 54 L56 34 Z" fill="#e8a54b" ${ink(4)}/>
  <path d="M18 38 L20 52 M32 38 L32 52 M46 38 L44 52" stroke="${INK}" stroke-opacity="0.35" stroke-width="3"/>
  <path d="M5 35 Q32 4 59 35 Q32 44 5 35 Z" fill="#f4bf6a" ${ink(4)}/>
  <path d="M20 26 L26 33 M32 22 L32 31 M44 26 L38 33" stroke="${INK}" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
  ${shine(22, 24, 6, 3)}
  <path d="M26 12 Q22 6 26 1 M38 12 Q34 6 38 1" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`,
);

export { gummy };
