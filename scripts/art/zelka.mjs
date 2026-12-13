// Żelka (PRD §6): hot-pink hair, pastel-pink suit, magenta cape, rose-gold gummy-bear emblem and
// boots, purple/blue/teal accents, cotton candy on a stick. A rig of three parts facing right;
// canvas sizes and pivot points must stay as they are (see src/game/entities/Player.ts).
import { INK, ink, shine, vgrad, write } from './lib.mjs';

export const PINK = {
  hair: '#ff2f9a',
  hairDark: '#c4157a',
  hairLight: '#ff8fcd',
  suit: '#ffd0e6',
  suitDark: '#f3a6cb',
  cape: '#c2187a',
  capeDark: '#8e0f5a',
  capeLining: '#7b4dff',
  rose: '#e9a07e',
  roseDark: '#c57a5d',
  skin: '#ffe3d3',
  skinDark: '#f6c1aa',
  teal: '#2ec4b6',
  blue: '#4f8dff',
  purple: '#8a5cff',
};

/** Gummy-bear emblem (rose gold). */
export const gummy = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <circle cx="-5" cy="-7" r="3.2" fill="${PINK.rose}" ${ink(2)}/><circle cx="5" cy="-7" r="3.2" fill="${PINK.rose}" ${ink(2)}/>
  <ellipse cx="0" cy="1" rx="7.5" ry="9" fill="${PINK.rose}" ${ink(2.5)}/>
  <circle cx="0" cy="-3" r="4.2" fill="#f4bd9f"/><ellipse cx="-2.5" cy="-2" rx="1.8" ry="2.6" fill="#fff" opacity="0.8"/>
</g>`;

/** Fluffy cotton candy on a paper stick. */
export const cottonCandy = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <circle cx="-3" cy="2" r="11" fill="${INK}"/><circle cx="7" cy="-4" r="10" fill="${INK}"/><circle cx="6" cy="8" r="9" fill="${INK}"/>
  <circle cx="-3" cy="2" r="8" fill="#ffb3dc"/><circle cx="7" cy="-4" r="7" fill="#fff"/><circle cx="6" cy="8" r="6" fill="#ff8fcd"/>
  <circle cx="1" cy="-2" r="6" fill="#ffd9ee"/><circle cx="4" cy="-6" r="2.5" fill="#fff"/>
</g>`;

export const CAPE = () => {
  const [d, g] = vgrad(
    [
      [0, PINK.cape],
      [1, PINK.capeDark],
    ],
    1,
    0,
    0,
    1,
  );
  return `<defs>${d}</defs>
  <path d="M102 12 Q64 2 26 18 Q4 44 6 84 Q22 72 36 80 Q48 64 62 74 Q74 56 88 64 Q100 38 102 12 Z" fill="${g}" ${ink(5)}/>
  <path d="M98 16 Q70 12 44 26 Q30 34 22 52" stroke="${PINK.capeLining}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>
  <path d="M92 20 Q62 18 36 36" stroke="#ff7ac0" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M40 70 Q30 58 26 44 M66 66 Q56 52 54 40" stroke="${INK}" stroke-opacity="0.25" stroke-width="3" fill="none" stroke-linecap="round"/>`;
};
write('zelka-cape', 'zelka/cape.svg', 110, 90, CAPE);

export const HAIR = () => {
  const [d, g] = vgrad([
    [0, '#ff5fb4'],
    [1, PINK.hairDark],
  ]);
  return `<defs>${d}</defs>
  <path d="M116 22 Q84 -2 44 8 Q16 14 3 34 Q18 30 24 38 Q12 48 6 60 Q26 50 36 52 Q42 40 56 50 Q60 60 70 62 Q72 48 86 50 Q96 40 112 44 Z" fill="${g}" ${ink(5)}/>
  <path d="M104 16 Q70 6 38 22 Q26 28 18 38" stroke="${PINK.hairLight}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M96 30 Q70 26 48 38" stroke="${PINK.hairLight}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.8"/>
  <path d="M84 44 Q66 40 52 48" stroke="${INK}" stroke-opacity="0.25" stroke-width="3" fill="none" stroke-linecap="round"/>`;
};
write('zelka-hair', 'zelka/hair.svg', 120, 70, HAIR);

export const BODY = () => {
  const [d1, suit] = vgrad([
    [0, '#ffe2f0'],
    [1, PINK.suitDark],
  ]);
  return `<defs>${d1}</defs>
  <!-- trailing leg and boot -->
  <path d="M44 84 Q26 90 14 92" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
  <path d="M44 84 Q26 90 14 92" stroke="${PINK.suitDark}" stroke-width="8" stroke-linecap="round"/>
  <path d="M20 86 Q6 86 4 96 Q14 102 24 98 Z" fill="${PINK.rose}" ${ink(4)}/>
  <path d="M48 88 Q34 98 26 106" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
  <path d="M48 88 Q34 98 26 106" stroke="${PINK.suit}" stroke-width="8" stroke-linecap="round"/>
  <path d="M31 100 Q16 104 16 113 Q28 116 36 108 Z" fill="${PINK.rose}" ${ink(4)}/>
  <path d="M22 106 L30 104" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
  <!-- torso -->
  <path d="M38 62 Q56 48 78 56 L88 82 Q64 94 38 88 Q32 76 38 62 Z" fill="${suit}" ${ink(5)}/>
  <path d="M40 80 Q62 86 86 78" stroke="${PINK.teal}" stroke-width="6" fill="none"/>
  <path d="M40 80 Q62 86 86 78" ${ink(2)} fill="none" opacity="0.6"/>
  ${gummy(60, 69, 0.95)}
  <!-- back arm -->
  <circle cx="36" cy="62" r="5.5" fill="${PINK.teal}" ${ink(2.5)}/>
  <circle cx="45" cy="57" r="4.5" fill="${PINK.purple}" ${ink(2.5)}/>
  <!-- head -->
  <circle cx="90" cy="38" r="26" fill="${PINK.skin}" ${ink(5)}/>
  <path d="M70 50 Q80 62 98 63" stroke="${PINK.skinDark}" stroke-width="4" fill="none" opacity="0.6"/>
  <path d="M64 34 Q74 6 106 14 Q118 22 116 36 Q104 22 88 28 Q78 30 72 42 Z" fill="${PINK.hair}" ${ink(4.5)}/>
  <path d="M78 22 Q92 12 108 18" stroke="${PINK.hairLight}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M104 26 L112 20" stroke="${PINK.purple}" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="101" cy="40" rx="5" ry="7" fill="${INK}"/>
  <circle cx="103" cy="37" r="2.2" fill="#fff"/><circle cx="99" cy="43" r="1.1" fill="#fff"/>
  <path d="M95 31 L106 29" ${ink(3)}/>
  <path d="M96 52 Q104 57 111 49" ${ink(3)} fill="none"/>
  <ellipse cx="88" cy="48" rx="6" ry="4" fill="#ff8fb5" opacity="0.55"/>
  <!-- front arm with a purple glove -->
  <path d="M74 66 L110 70" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
  <path d="M74 66 L110 70" stroke="${PINK.suit}" stroke-width="7" stroke-linecap="round"/>
  <circle cx="112" cy="70" r="6.5" fill="${PINK.purple}" ${ink(3)}/>
  <!-- cotton-candy stick -->
  <path d="M112 70 L127 62" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <path d="M112 70 L127 62" stroke="#f5f0e1" stroke-width="3.5" stroke-linecap="round"/>
  ${cottonCandy(131, 58, 0.95)}`;
};
write('zelka-body', 'zelka/body.svg', 150, 120, BODY);

export const VICTORY = () => {
  const [d1, cape] = vgrad([
    [0, PINK.cape],
    [1, PINK.capeDark],
  ]);
  const [d2, hair] = vgrad([
    [0, '#ff5fb4'],
    [1, PINK.hairDark],
  ]);
  return `<defs>${d1}${d2}</defs>
  <!-- cape spread wide -->
  <path d="M64 96 Q14 140 14 232 Q52 214 70 226 Q100 208 130 226 Q150 214 186 232 Q186 140 136 96 Z" fill="${cape}" ${ink(6)}/>
  <path d="M70 104 Q34 150 30 214 M130 104 Q166 150 170 214" stroke="${PINK.capeLining}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>
  <!-- hair behind -->
  <path d="M58 66 Q34 120 46 178 Q62 160 64 132 Q72 150 80 150 L120 150 Q128 150 136 132 Q138 160 154 178 Q166 120 142 66 Q100 28 58 66 Z" fill="${hair}" ${ink(6)}/>
  <!-- legs and boots -->
  <path d="M86 196 L84 222 M114 196 L116 222" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
  <path d="M86 196 L84 222 M114 196 L116 222" stroke="${PINK.suit}" stroke-width="10" stroke-linecap="round"/>
  <path d="M74 218 Q72 234 96 234 Q98 222 94 216 Z M126 218 Q128 234 104 234 Q102 222 106 216 Z" fill="${PINK.rose}" ${ink(4)}/>
  <!-- body -->
  <path d="M74 118 Q100 108 126 118 L132 198 Q100 208 68 198 Z" fill="#ffd9ec" ${ink(6)}/>
  <path d="M70 186 Q100 194 130 186" stroke="${PINK.teal}" stroke-width="7" fill="none"/>
  ${gummy(100, 152, 1.5)}
  <!-- arms up -->
  <path d="M78 124 L46 66 M122 124 L154 66" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
  <path d="M78 124 L46 66 M122 124 L154 66" stroke="${PINK.suit}" stroke-width="10" stroke-linecap="round"/>
  <circle cx="44" cy="62" r="8" fill="${PINK.purple}" ${ink(3.5)}/>
  <circle cx="156" cy="62" r="8" fill="${PINK.purple}" ${ink(3.5)}/>
  <path d="M158 60 L166 34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <path d="M158 60 L166 34" stroke="#f5f0e1" stroke-width="3.5" stroke-linecap="round"/>
  ${cottonCandy(168, 24, 1.5)}
  <!-- head -->
  <circle cx="100" cy="86" r="31" fill="${PINK.skin}" ${ink(6)}/>
  <path d="M68 80 Q70 46 100 46 Q130 46 132 80 Q118 64 100 66 Q82 64 68 80 Z" fill="${PINK.hair}" ${ink(5)}/>
  <path d="M80 56 Q100 46 120 56" stroke="${PINK.hairLight}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M84 84 Q89 77 94 84 M106 84 Q111 77 116 84" ${ink(3.5)} fill="none"/>
  <path d="M86 96 Q100 114 114 96 Z" fill="#fff" ${ink(3.5)}/>
  <path d="M93 104 Q100 110 107 104" fill="#ff7aa8"/>
  <ellipse cx="80" cy="96" rx="6" ry="4" fill="#ff8fb5" opacity="0.6"/><ellipse cx="120" cy="96" rx="6" ry="4" fill="#ff8fb5" opacity="0.6"/>
  ${shine(88, 70, 6, 3, -20, 0.5)}`;
};
write('zelka-victory', 'zelka/victory.svg', 200, 240, VICTORY);
