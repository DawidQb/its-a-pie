// Shared helpers for the game's SVG art (PRD §13.1): Flash-era cartoon style with thick dark-plum
// outlines, flat colours, one cel-shade tone and white highlights.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'public/assets/images');
export const INK = '#3b1033';
export const images = {};

let uid = 0;
/** A unique id for gradients and clip paths inside one file. */
export const id = (name) => `${name}${++uid}`;

export function write(key, file, w, h, body) {
  uid = 0;
  const p = path.join(OUT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const content = typeof body === 'function' ? body() : body;
  fs.writeFileSync(
    p,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${content}\n</svg>\n`,
  );
  images[key] = { file: `images/${file}`, width: w, height: h };
}

/** Outline attributes. */
export const ink = (sw = 6) =>
  `stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;

/** A soft white highlight ellipse. */
export const shine = (cx, cy, rx, ry, rot = -25, o = 0.7) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${cx} ${cy})"/>`;

/** Vertical linear gradient; returns [defs, url]. */
export function vgrad(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  const g = id('g');
  const s = stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join('');
  return [
    `<linearGradient id="${g}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`,
    `url(#${g})`,
  ];
}

export function rgrad(stops, cx = 0.5, cy = 0.5, r = 0.5) {
  const g = id('r');
  const s = stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join('');
  return [
    `<radialGradient id="${g}" cx="${cx}" cy="${cy}" r="${r}">${s}</radialGradient>`,
    `url(#${g})`,
  ];
}

/** Deterministic random numbers, so re-running the script gives identical files. */
export function rng(seed = 1) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Cartoon eyes: whites, pupils looking left (towards Żelka), optional angry brows. */
export function eyes(cx, cy, s = 1, { angry = true, look = -1 } = {}) {
  const e = (x) => `
    <ellipse cx="${x}" cy="${cy}" rx="${8 * s}" ry="${10.5 * s}" fill="#fff" ${ink(3 * s)}/>
    <ellipse cx="${x + look * 3 * s}" cy="${cy + 2 * s}" rx="${4 * s}" ry="${5.2 * s}" fill="${INK}"/>
    <circle cx="${x + look * 3 * s - 1.5 * s}" cy="${cy - 0.5 * s}" r="${1.6 * s}" fill="#fff"/>`;
  const brows = angry
    ? `<path d="M${cx - 24 * s} ${cy - 15 * s} L${cx - 5 * s} ${cy - 8 * s} M${cx + 24 * s} ${cy - 15 * s} L${cx + 5 * s} ${cy - 8 * s}" ${ink(4.5 * s)} fill="none"/>`
    : '';
  return e(cx - 12 * s) + e(cx + 12 * s) + brows;
}

/** A grumpy little mouth. */
export const mouth = (cx, cy, s = 1) =>
  `<path d="M${cx - 8 * s} ${cy + 2 * s} Q${cx} ${cy - 4 * s} ${cx + 8 * s} ${cy + 2 * s}" ${ink(3.5 * s)} fill="none"/>`;

/** Four-point sparkle star. */
export const star = (x, y, r, fill = '#fffbd1', extra = '') =>
  `<path d="M${x} ${y - r} Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y} Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r} Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y} Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r} Z" fill="${fill}" ${extra}/>`;

/** Darken/lighten a #rrggbb colour by a factor (−1..1). */
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f),
  );
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
