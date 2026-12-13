// Bosses (PRD §8): big pies with their own personalities, plus their phase textures.
import { INK, eyes, ink, rng, shine, star, vgrad, write } from './lib.mjs';
import { pie } from './pies.mjs';

const W = 320;
const H = 260;

/** A big angry face on the tin, looking left. */
function bossFace(cx, cy, { open = false, s = 2.2 } = {}) {
  const m = open
    ? `<path d="M${cx - 30} ${cy + 34} Q${cx} ${cy + 18} ${cx + 30} ${cy + 34} Q${cx + 26} ${cy + 66} ${cx} ${cy + 66} Q${cx - 26} ${cy + 66} ${cx - 30} ${cy + 34} Z" fill="#7a1033" ${ink(6)}/>
       <path d="M${cx - 16} ${cy + 58} Q${cx} ${cy + 48} ${cx + 16} ${cy + 58}" fill="#ff6f91"/>
       <path d="M${cx - 22} ${cy + 30} L${cx - 18} ${cy + 40} L${cx - 12} ${cy + 29} M${cx + 12} ${cy + 29} L${cx + 18} ${cy + 40} L${cx + 22} ${cy + 30}" fill="#fff" ${ink(3)}/>`
    : `<path d="M${cx - 28} ${cy + 42} Q${cx} ${cy + 26} ${cx + 28} ${cy + 42}" ${ink(7)} fill="none"/>
       <path d="M${cx - 12} ${cy + 33} L${cx - 9} ${cy + 41} L${cx - 4} ${cy + 31}" fill="#fff" ${ink(3)}/>`;
  return eyes(cx, cy, s) + m;
}

/** Wisps of steam rising from the top. */
const steam = (xs, y) =>
  xs
    .map(
      (x) =>
        `<path d="M${x} ${y} Q${x - 10} ${y - 14} ${x} ${y - 26} Q${x + 10} ${y - 38} ${x} ${y - 50}" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.75"/>`,
    )
    .join('');

function appleBoss(open) {
  return (
    pie(W, H, {
      crust: '#e39a43',
      face: false,
      top: (rimY) => {
        const lattice = [0.24, 0.4, 0.56, 0.72]
          .map(
            (f) =>
              `M${W * f - 16} ${rimY - 4} Q${W * f + 4} ${rimY - 100} ${W * f + 22} ${rimY - 6}`,
          )
          .join(' ');
        const r = rng(5);
        let chunks = '';
        if (open) {
          for (let i = 0; i < 9; i++) {
            const x = 70 + r() * 180;
            const y = rimY - 18 - r() * 56;
            chunks += `<path d="M${x} ${y} l14 -6 l10 10 l-12 10 Z" fill="#fff1a8" ${ink(3)}/>`;
          }
        }
        return `<path d="M18 ${rimY} Q30 ${rimY - 112} 160 ${rimY - 106} Q290 ${rimY - 112} 302 ${rimY} Z" fill="${open ? '#ffd45c' : '#f7d774'}" ${ink(7)}/>
        ${chunks}
        ${
          open
            ? `<path d="M60 ${rimY - 30} L44 ${rimY - 70} M100 ${rimY - 70} L84 ${rimY - 110} M220 ${rimY - 70} L240 ${rimY - 108} M262 ${rimY - 30} L280 ${rimY - 64}" stroke="#d88a33" stroke-width="18" stroke-linecap="round"/>`
            : `<path d="${lattice}" stroke="#d88a33" stroke-width="20" fill="none" stroke-linecap="round"/>
               <path d="${lattice}" stroke="${INK}" stroke-opacity="0.35" stroke-width="5" fill="none"/>
               <path d="M36 ${rimY - 46} Q160 ${rimY - 92} 284 ${rimY - 46}" stroke="#d88a33" stroke-width="20" fill="none" stroke-linecap="round"/>`
        }
        <path d="M160 ${rimY - 106} Q164 ${rimY - 118} 176 ${rimY - 120}" ${ink(6)} fill="none"/>
        <path d="M172 ${rimY - 118} Q198 ${rimY - 128} 212 ${rimY - 112} Q194 ${rimY - 104} 172 ${rimY - 118} Z" fill="#7ac943" ${ink(4)}/>
        ${open ? steam([110, 214], rimY - 70) : ''}
        ${shine(96, rimY - 80, 26, 10)}`;
      },
    }) + bossFace(116, 168, { open })
  );
}
write('boss-apple', 'bosses/apple.svg', W, H, () => appleBoss(false));
write('boss-apple-open', 'bosses/apple-open.svg', W, H, () => appleBoss(true));

function curryBoss(pommes) {
  const r = rng(9);
  let fries = '';
  if (pommes) {
    for (let i = 0; i < 11; i++) {
      const x = 40 + i * 24 + r() * 6;
      const tilt = (r() - 0.5) * 26;
      const len = 60 + r() * 34;
      fries += `<g transform="rotate(${tilt.toFixed(1)} ${x} 96)"><rect x="${x - 7}" y="${96 - len}" width="14" height="${len}" rx="3" fill="#ffd23f" ${ink(4)}/><rect x="${x - 3}" y="${100 - len}" width="4" height="${len - 10}" fill="#fff3a8"/></g>`;
    }
  }
  return (
    pie(W, H, {
      crust: '#d98a3f',
      face: false,
      top: (rimY) => {
        let slices = '';
        const rr = rng(4);
        for (let i = 0; i < 8; i++) {
          const x = 52 + i * 31;
          const y = rimY - 22 - Math.sin((i / 7) * Math.PI) * 60 + rr() * 8;
          slices += `<ellipse cx="${x}" cy="${y.toFixed(1)}" rx="20" ry="15" fill="#b5532a" ${ink(4)}/><ellipse cx="${x}" cy="${(y - 2).toFixed(1)}" rx="13" ry="9" fill="#e48a5c"/><circle cx="${x - 4}" cy="${(y - 4).toFixed(1)}" r="2.5" fill="#fff" opacity="0.6"/>`;
        }
        let powder = '';
        for (let i = 0; i < 26; i++) {
          powder += `<circle cx="${(40 + rr() * 240).toFixed(1)}" cy="${(rimY - 10 - rr() * 70).toFixed(1)}" r="2" fill="#f2b705"/>`;
        }
        return `${fries}
        <path d="M18 ${rimY} Q30 ${rimY - 110} 160 ${rimY - 106} Q290 ${rimY - 110} 302 ${rimY} Z" fill="#d1452b" ${ink(7)}/>
        ${slices}
        <path d="M30 ${rimY - 20} Q70 ${rimY - 70} 110 ${rimY - 40} Q150 ${rimY - 90} 196 ${rimY - 50} Q240 ${rimY - 90} 290 ${rimY - 22}" stroke="#ff7a3d" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.85"/>
        ${powder}
        ${shine(90, rimY - 76, 24, 8)}`;
      },
    }) + bossFace(116, 168, { open: pommes })
  );
}
write('boss-currywurst', 'bosses/currywurst.svg', W, H, () => curryBoss(false));
write('boss-currywurst-pommes', 'bosses/currywurst-pommes.svg', W, H, () => curryBoss(true));

// Diva Pie: towering pink cream "hair", lashes, lipstick, a microphone and sequins.
write('boss-diva', 'bosses/diva.svg', 320, 300, () => {
  const [d1, hair] = vgrad([
    [0, '#ffd1ee'],
    [1, '#ff6fc8'],
  ]);
  const r = rng(21);
  let sequins = '';
  for (let i = 0; i < 40; i++) {
    const x = 60 + r() * 200;
    const y = 270 + r() * 18;
    const c = ['#ffe14f', '#4fe3ff', '#ffffff', '#ff4fd8', '#c58bff'][i % 5];
    sequins += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`;
  }
  const base = pie(320, 300, {
    crust: '#e7a8c6',
    face: false,
    top: (rimY) => `<g transform="translate(0 ${rimY}) scale(1 0.74) translate(0 ${-rimY})">
      <path d="M24 ${rimY} Q0 ${rimY - 60} 40 ${rimY - 84} Q20 ${rimY - 130} 76 ${rimY - 132} Q86 ${rimY - 150} 150 ${rimY - 146} Q190 ${rimY - 154} 230 ${rimY - 128} Q290 ${rimY - 120} 276 ${rimY - 70} Q316 ${rimY - 40} 296 ${rimY} Z" fill="${hair}" ${ink(7)}/>
      <path d="M60 ${rimY - 40} Q80 ${rimY - 100} 140 ${rimY - 110} M170 ${rimY - 120} Q230 ${rimY - 110} 254 ${rimY - 60} M90 ${rimY - 16} Q130 ${rimY - 60} 190 ${rimY - 54}" stroke="#ffeefa" stroke-width="8" fill="none" stroke-linecap="round"/>
      </g>
      <path d="M118 46 L128 14 L144 36 L160 6 L176 36 L192 14 L202 46 Q160 54 118 46 Z" fill="#ffe14f" ${ink(5)}/>
      <circle cx="160" cy="26" r="6" fill="#4fe3ff" ${ink(3)}/>
      ${star(64, 72, 12, '#fff')}${star(256, 84, 10, '#fff')}`,
  });
  return `<defs>${d1}</defs>${base}${sequins}
    <!-- lashes, eyes, lipstick -->
    ${eyes(116, 196, 2.3, { angry: false })}
    <path d="M86 176 L78 166 M96 172 L92 160 M136 172 L140 160 M146 176 L154 166" ${ink(4)}/>
    <path d="M92 168 Q104 160 114 168 M120 168 Q130 160 142 168" stroke="#c58bff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="116" cy="242" rx="17" ry="14" fill="#7a1033" ${ink(5)}/>
    <path d="M98 240 Q116 224 134 240 Q116 234 98 240 Z" fill="#ff2f6d" ${ink(3)}/>
    <path d="M100 246 Q116 262 132 246 Q116 254 100 246 Z" fill="#ff2f6d" ${ink(3)}/>
    <path d="M154 210 q8 -10 2 -20 M166 220 q12 -14 4 -30" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <!-- microphone -->
    <path d="M76 262 L56 246" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M76 262 L56 246" stroke="#555a6e" stroke-width="6" stroke-linecap="round"/>
    <circle cx="66" cy="250" r="7" fill="#ffd0e6" ${ink(3)}/>
    <circle cx="48" cy="238" r="14" fill="#c8ccd8" ${ink(5)}/>
    <path d="M40 230 L56 246 M36 240 L50 252 M44 226 L60 240" stroke="${INK}" stroke-opacity="0.4" stroke-width="2"/>`;
});

write('boss-diva-stage', 'bosses/diva-stage.svg', 360, 90, () => {
  const [d, g] = vgrad([
    [0, '#3a2192'],
    [1, '#1f1056'],
  ]);
  const lights = [40, 100, 160, 220, 280, 320]
    .map(
      (x, i) =>
        `<circle cx="${x}" cy="56" r="8" fill="${['#ffe14f', '#4fe3ff', '#ff4fd8'][i % 3]}" ${ink(2.5)}/><circle cx="${x - 2}" cy="54" r="2.5" fill="#fff"/>`,
    )
    .join('');
  return `<defs>${d}</defs>
    <path d="M8 26 L352 26 L340 84 L20 84 Z" fill="${g}" ${ink(5)}/>
    <rect x="4" y="8" width="352" height="22" rx="10" fill="#ff4fd8" ${ink(5)}/>
    <path d="M18 14 L340 14" stroke="#ffc2f0" stroke-width="4" stroke-linecap="round"/>
    ${lights}
    ${star(70, 40, 6, '#fff')}${star(300, 72, 5, '#fff')}`;
});
