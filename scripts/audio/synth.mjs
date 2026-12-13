// A small offline synthesizer for the game's music and sound effects (PRD §13.2): band-limited
// oscillators, a resonant state-variable filter, synthesized drums, delay and sidechain pumping.
// Everything is deterministic (seeded noise), so re-running gives identical files.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const SR = 32000;
export const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'public/assets/audio');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pie-audio-'));
export const audio = {};

export const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "C#5" → MIDI number. */
export function note(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

let seed = 1;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = (s) => (seed = s);
const white = () => rand() * 2 - 1;

// PolyBLEP band-limiting for saw and square.
function blep(t, dt) {
  if (t < dt) {
    t /= dt;
    return t + t - t * t - 1;
  }
  if (t > 1 - dt) {
    t = (t - 1) / dt;
    return t * t + t + t + 1;
  }
  return 0;
}
const OSC = {
  sine: (p) => Math.sin(2 * Math.PI * p),
  tri: (p) => 1 - 4 * Math.abs(p - 0.5),
  saw: (p, dt) => 2 * p - 1 - blep(p, dt),
  square: (p, dt) => (p < 0.5 ? 1 : -1) + blep(p, dt) - blep((p + 0.5) % 1, dt),
  pulse25: (p, dt) => (p < 0.25 ? 1 : -1) + blep(p, dt) - blep((p + 0.75) % 1, dt),
};

/** State-variable low/band/high-pass filter. */
export class SVF {
  constructor(res = 0.7) {
    this.low = 0;
    this.band = 0;
    this.q = 1 / Math.max(0.5, res * 4);
  }
  step(x, fc, mode = 'low') {
    const f = 2 * Math.sin((Math.PI * Math.min(fc, SR / 6)) / SR);
    this.low += f * this.band;
    const high = x - this.low - this.q * this.band;
    this.band += f * high;
    return mode === 'low' ? this.low : mode === 'band' ? this.band : high;
  }
}

/** A mono buffer with a few helpers. */
export class Buf {
  constructor(seconds) {
    this.data = new Float32Array(Math.ceil(seconds * SR));
  }
  add(i, v) {
    if (i >= 0 && i < this.data.length) this.data[i] += v;
  }
}

/** ADSR amplitude at time t (s) for a note of length dur. */
function adsr(t, dur, { a = 0.005, d = 0.1, s = 0.7, r = 0.08 }) {
  if (t < a) return t / a;
  const sus = t < a + d ? 1 - (1 - s) * ((t - a) / d) : s;
  if (t < dur) return sus;
  return sus * Math.max(0, 1 - (t - dur) / r);
}

/**
 * A synth voice. Options: wave (or waves with detune list), vol, env {a,d,s,r}, cutoff and
 * cutoffEnv (filter sweep in Hz on top of cutoff, decaying with fdecay), res, vibrato, slide
 * (semitones over the note), fm (bell-like ratio/index).
 */
export function voice(buf, t0, dur, freq, o = {}) {
  const env = o.env ?? {};
  const r = env.r ?? 0.08;
  const n = Math.floor((dur + r) * SR);
  const s0 = Math.floor(t0 * SR);
  const waves = o.detune ? o.detune.map((d) => [o.wave ?? 'saw', d]) : [[o.wave ?? 'saw', 0]];
  const phases = waves.map(() => rand());
  const filt = o.cutoff ? new SVF(o.res ?? 0.7) : null;
  const vol = (o.vol ?? 0.2) / Math.sqrt(waves.length);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let f = freq * Math.pow(2, ((o.slide ?? 0) * Math.min(1, t / (o.slideTime ?? dur))) / 12);
    if (o.vibrato) f *= 1 + Math.sin(2 * Math.PI * 5.5 * t) * o.vibrato * Math.min(1, t / 0.25);
    let x = 0;
    for (let w = 0; w < waves.length; w++) {
      const fw = f * Math.pow(2, waves[w][1] / 1200);
      if (o.fm) {
        const mod =
          Math.sin(2 * Math.PI * fw * o.fm.ratio * t) *
          o.fm.index *
          Math.exp(-t * (o.fm.decay ?? 6));
        x += Math.sin(2 * Math.PI * phases[w] + mod);
      } else {
        x += OSC[waves[w][0]](phases[w], fw / SR);
      }
      phases[w] = (phases[w] + fw / SR) % 1;
    }
    if (filt) {
      const fc = o.cutoff + (o.cutoffEnv ?? 0) * Math.exp(-t * (o.fdecay ?? 8));
      x = filt.step(x, fc);
    }
    buf.add(s0 + i, x * vol * adsr(t, dur, env));
  }
}

// ---- Drums.
export function kick(buf, t0, vol = 0.9, { punch = 1 } = {}) {
  const s0 = Math.floor(t0 * SR);
  let ph = 0;
  for (let i = 0; i < 0.42 * SR; i++) {
    const t = i / SR;
    const f = 45 + 130 * punch * Math.exp(-t * 28);
    ph += f / SR;
    const amp = Math.exp(-t * 7.5) * (t < 0.002 ? t / 0.002 : 1);
    buf.add(
      s0 + i,
      Math.sin(2 * Math.PI * ph) * amp * vol + (t < 0.004 ? white() * 0.25 * vol : 0),
    );
  }
}
export function snare(buf, t0, vol = 0.45) {
  const s0 = Math.floor(t0 * SR);
  const hp = new SVF(0.6);
  let ph = 0;
  for (let i = 0; i < 0.25 * SR; i++) {
    const t = i / SR;
    ph += 185 / SR;
    const n = hp.step(white(), 1800, 'high') * Math.exp(-t * 16);
    const body = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 30) * 0.6;
    buf.add(s0 + i, (n + body) * vol);
  }
}
export function clap(buf, t0, vol = 0.4) {
  const s0 = Math.floor(t0 * SR);
  const bp = new SVF(1.2);
  for (let i = 0; i < 0.3 * SR; i++) {
    const t = i / SR;
    const bursts = [0, 0.011, 0.022].reduce(
      (a, b) => a + (t >= b ? Math.exp(-(t - b) * (b === 0.022 ? 13 : 90)) : 0),
      0,
    );
    buf.add(s0 + i, bp.step(white(), 1400, 'band') * bursts * vol * 1.6);
  }
}
export function hat(buf, t0, vol = 0.12, open = false) {
  const s0 = Math.floor(t0 * SR);
  const hp = new SVF(0.8);
  const len = open ? 0.28 : 0.05;
  for (let i = 0; i < len * SR; i++) {
    const t = i / SR;
    buf.add(s0 + i, hp.step(white(), 7000, 'high') * Math.exp(-t * (open ? 9 : 70)) * vol);
  }
}
export function tom(buf, t0, f0 = 140, vol = 0.5) {
  const s0 = Math.floor(t0 * SR);
  let ph = 0;
  for (let i = 0; i < 0.35 * SR; i++) {
    const t = i / SR;
    ph += (f0 * (0.6 + 0.4 * Math.exp(-t * 12))) / SR;
    buf.add(s0 + i, Math.sin(2 * Math.PI * ph) * Math.exp(-t * 9) * vol);
  }
}
/** A noise sweep (riser or whoosh). */
export function sweep(buf, t0, dur, f0, f1, vol = 0.2, { fadeIn = true } = {}) {
  const s0 = Math.floor(t0 * SR);
  const bp = new SVF(1.5);
  for (let i = 0; i < dur * SR; i++) {
    const t = i / SR;
    const k = t / dur;
    const fc = f0 * Math.pow(f1 / f0, k);
    const amp = fadeIn ? k : 1 - k;
    buf.add(s0 + i, bp.step(white(), fc, 'band') * amp * vol);
  }
}

// ---- Effects and output.
/** Feedback delay (send → wet) added into out. */
export function delay(src, out, time, feedback = 0.35, mix = 0.3, damp = 3500) {
  const d = Math.floor(time * SR);
  const line = new Float32Array(src.data.length);
  // One-pole (non-resonant) damping keeps the loop gain below 1 at every frequency.
  const k = 1 - Math.exp((-2 * Math.PI * damp) / SR);
  let lp = 0;
  for (let i = 0; i < src.data.length; i++) {
    const back = i >= d ? line[i - d] : 0;
    lp += k * (back - lp);
    line[i] = src.data[i] + lp * feedback;
    out.data[i] += back * mix;
  }
}
/** A cheap room: a few damped comb echoes. */
export function room(src, out, mix = 0.18) {
  for (const [ms, fb] of [
    [29.7, 0.55],
    [37.1, 0.5],
    [41.1, 0.47],
    [43.7, 0.45],
  ])
    delay(src, out, ms / 1000, fb, mix / 4, 4500);
}
/** Sidechain: dips `src` after each kick time, adds into out. */
export function pump(src, out, kicks, depth = 0.6, release = 0.22) {
  const env = new Float32Array(src.data.length).fill(1);
  for (const k of kicks) {
    const s0 = Math.floor(k * SR);
    for (let i = 0; i < release * SR && s0 + i < env.length; i++) {
      const v = 1 - depth * (1 - i / (release * SR)) ** 2;
      env[s0 + i] = Math.min(env[s0 + i], v);
    }
  }
  for (let i = 0; i < src.data.length; i++) out.data[i] += src.data[i] * env[i];
}

/** Wraps everything past `loopLen` seconds back to the start, for seamless loops. */
export function wrapLoop(buf, loopLen) {
  const n = Math.floor(loopLen * SR);
  const out = new Buf(loopLen);
  for (let i = 0; i < buf.data.length; i++) out.data[i % n] += buf.data[i];
  return out;
}

/** Normalizes to a peak, with a gentle soft clip. */
export function master(buf, peak = 0.89) {
  let max = 0;
  for (const v of buf.data) max = Math.max(max, Math.abs(v));
  const g = max > 0 ? (peak * 1.15) / max : 1;
  for (let i = 0; i < buf.data.length; i++)
    buf.data[i] = Math.tanh(buf.data[i] * g) * (peak / Math.tanh(peak * 1.15));
  return buf;
}

/** Encodes to MP3 (mono) and records the manifest entry. */
export function save(file, buf, bitrate = '64k') {
  const pcm = Buffer.alloc(44 + buf.data.length * 2);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + buf.data.length * 2, 4);
  pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(buf.data.length * 2, 40);
  for (let i = 0; i < buf.data.length; i++) {
    pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf.data[i])) * 32767), 44 + i * 2);
  }
  const wav = path.join(tmp, file.replaceAll('/', '_') + '.wav');
  fs.writeFileSync(wav, pcm);
  const out = path.join(OUT, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-b:a', bitrate, out]);
  return `audio/${file}`;
}

export function cleanup() {
  fs.rmSync(tmp, { recursive: true, force: true });
}
