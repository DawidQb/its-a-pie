// UI: buttons, pause button, flags and the cotton-candy logo backdrop.
import { INK, ink, write } from './lib.mjs';

const stroke = ink;

write(
  'ui-button',
  'ui/button.svg',
  320,
  84,
  `
  <defs><linearGradient id="b1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fcd"/><stop offset="1" stop-color="#ff4fa8"/></linearGradient></defs>
  <rect x="6" y="10" width="308" height="68" rx="34" fill="${INK}" opacity="0.35"/>
  <rect x="4" y="4" width="312" height="70" rx="35" fill="url(#b1)" ${ink(5)}/>
  <rect x="22" y="12" width="276" height="16" rx="8" fill="#fff" opacity="0.4"/>
  <circle cx="26" cy="54" r="3" fill="#fff" opacity="0.5"/><circle cx="294" cy="54" r="3" fill="#fff" opacity="0.5"/>`,
);
write(
  'ui-button-round',
  'ui/button-round.svg',
  120,
  120,
  `
  <circle cx="60" cy="64" r="52" fill="${INK}" opacity="0.3"/>
  <circle cx="60" cy="60" r="52" fill="#ff5fb4" fill-opacity="0.85" ${ink(5)}/>
  <path d="M28 40 Q40 18 66 14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.55"/>`,
);
write(
  'ui-pause',
  'ui/pause.svg',
  64,
  64,
  `
  <circle cx="32" cy="32" r="27" fill="#ff5fb4" fill-opacity="0.85" ${ink(4.5)}/>
  <rect x="21" y="19" width="8" height="26" rx="3" fill="#fff" ${ink(3)}/><rect x="35" y="19" width="8" height="26" rx="3" fill="#fff" ${ink(3)}/>`,
);
write(
  'flag-pl',
  'ui/flag-pl.svg',
  72,
  48,
  `
  <clipPath id="f"><rect x="3" y="3" width="66" height="42" rx="8"/></clipPath>
  <g clip-path="url(#f)"><rect x="3" y="3" width="66" height="21" fill="#ffffff"/><rect x="3" y="24" width="66" height="21" fill="#dc143c"/></g>
  <rect x="3" y="3" width="66" height="42" rx="8" fill="none" ${ink(3.5)}/>
  <path d="M10 9 L34 9" stroke="#e6e6ef" stroke-width="3" stroke-linecap="round"/>`,
);
write(
  'flag-en',
  'ui/flag-en.svg',
  72,
  48,
  `
  <clipPath id="f"><rect x="3" y="3" width="66" height="42" rx="8"/></clipPath>
  <g clip-path="url(#f)">
    <rect x="3" y="3" width="66" height="42" fill="#012169"/>
    <path d="M0 0 L72 48 M72 0 L0 48" stroke="#fff" stroke-width="9"/>
    <path d="M0 0 L36 24 M72 48 L36 24" stroke="#c8102e" stroke-width="3" transform="translate(-1.5 1)"/>
    <path d="M72 0 L36 24 M0 48 L36 24" stroke="#c8102e" stroke-width="3" transform="translate(1.5 1)"/>
    <path d="M36 0 V48 M0 24 H72" stroke="#fff" stroke-width="13"/>
    <path d="M36 0 V48 M0 24 H72" stroke="#c8102e" stroke-width="7"/>
  </g>
  <rect x="3" y="3" width="66" height="42" rx="8" fill="none" ${ink(3.5)}/>`,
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
  core.push([300, 175, 80], [420, 180, 95], [540, 175, 80]);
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
