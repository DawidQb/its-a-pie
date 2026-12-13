// Synthesizes placeholder music and SFX into public/assets/audio and writes the audio part of
// the manifest. Needs ffmpeg on PATH. Replaced by real audio in ticket #13: keep file names stable.
// Run: node scripts/gen-placeholder-audio.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/assets/audio');
const SR = 22050;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pie-audio-'));
const audio = {};

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const osc = {
  sine: (p) => Math.sin(2 * Math.PI * p),
  square: (p) => (p % 1 < 0.5 ? 1 : -1),
  tri: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
  saw: (p) => 2 * (p % 1) - 1,
};

function buffer(seconds) {
  return new Float32Array(Math.ceil(seconds * SR));
}
function tone(
  buf,
  t0,
  dur,
  freq,
  { wave = 'sine', vol = 0.3, attack = 0.005, release = 0.05, slide = 0 } = {},
) {
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  let phase = 0;
  for (let i = 0; i < n && s0 + i < buf.length; i++) {
    const t = i / SR;
    const f = freq * Math.pow(2, (slide * t) / dur);
    phase += f / SR;
    const env = Math.min(1, t / attack) * Math.min(1, (dur - t) / release);
    buf[s0 + i] += osc[wave](phase) * vol * Math.max(0, env);
  }
}
function noise(buf, t0, dur, { vol = 0.3, decay = 20 } = {}) {
  const s0 = Math.floor(t0 * SR);
  for (let i = 0; i < dur * SR && s0 + i < buf.length; i++) {
    buf[s0 + i] += (Math.random() * 2 - 1) * vol * Math.exp((-decay * i) / SR);
  }
}
function save(key, file, buf, { loop = false } = {}) {
  const pcm = Buffer.alloc(44 + buf.length * 2);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + buf.length * 2, 4);
  pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(buf.length * 2, 40);
  for (let i = 0; i < buf.length; i++) {
    pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), 44 + i * 2);
  }
  const wav = path.join(tmp, path.basename(file) + '.wav');
  fs.writeFileSync(wav, pcm);
  const out = path.join(OUT, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-b:a', '64k', out]);
  return { file: `audio/${file}`, loop };
}
function entry(key, files, { loop = false } = {}) {
  audio[key] =
    files.length === 1
      ? { file: files[0].file, ...(loop ? { loop } : {}) }
      : { variants: files.map((f) => f.file) };
}

// ---- Music: 8-bar loops at a given tempo.
function song(
  key,
  file,
  { bpm, root, scale, melody, bassWave = 'tri', leadWave = 'square', drums = 'pop', bars = 8 },
) {
  const beat = 60 / bpm;
  const len = bars * 4 * beat;
  const buf = buffer(len);
  const prog = [0, 5, 3, 4];
  for (let bar = 0; bar < bars; bar++) {
    const chordRoot = root + scale[prog[bar % 4]];
    for (let b = 0; b < 4; b++) {
      const t = (bar * 4 + b) * beat;
      tone(buf, t, beat * 0.9, midi(chordRoot - 24), { wave: bassWave, vol: 0.22 });
      if (drums === 'techno' || b % 2 === 0) {
        noise(buf, t, 0.12, { vol: 0.35, decay: 40 });
        tone(buf, t, 0.12, 110, { vol: 0.4, slide: -2 });
      }
      if (b % 2 === 1) noise(buf, t, 0.15, { vol: 0.25, decay: 25 });
      noise(buf, t + beat / 2, 0.04, { vol: 0.08, decay: 80 });
    }
    for (let s = 0; s < 8; s++) {
      const step = melody[(bar * 8 + s) % melody.length];
      if (step === null) continue;
      const deg = scale[((step % 7) + 7) % 7] + 12 * Math.floor(step / 7);
      tone(buf, (bar * 4 + s / 2) * beat, beat * 0.45, midi(root + deg), {
        wave: leadWave,
        vol: 0.09,
      });
    }
  }
  entry(key, [save(key, file, buf)], { loop: true });
}
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const tune = [
  0,
  2,
  4,
  2,
  4,
  5,
  4,
  null,
  2,
  4,
  5,
  7,
  5,
  4,
  2,
  null,
  4,
  5,
  7,
  9,
  7,
  5,
  4,
  2,
  0,
  2,
  4,
  2,
  1,
  0,
  null,
  null,
];
song('music-menu', 'music/menu.mp3', {
  bpm: 110,
  root: 67,
  scale: MAJOR,
  melody: tune,
  leadWave: 'tri',
});
song('music-l1', 'music/level1.mp3', { bpm: 132, root: 72, scale: MAJOR, melody: tune });
song('music-l2', 'music/level2.mp3', {
  bpm: 126,
  root: 64,
  scale: MINOR,
  melody: [0, null, 0, 3, null, 4, 3, null],
  bassWave: 'saw',
  drums: 'techno',
});
song('music-l3', 'music/level3.mp3', {
  bpm: 124,
  root: 69,
  scale: MAJOR,
  melody: tune.slice().reverse(),
  drums: 'techno',
});
song('music-l3-keychange', 'music/level3-keychange.mp3', {
  bpm: 124,
  root: 71,
  scale: MAJOR,
  melody: tune.slice().reverse(),
  drums: 'techno',
});
song('music-boss', 'music/boss.mp3', {
  bpm: 140,
  root: 62,
  scale: MINOR,
  melody: [0, 1, 0, -1, 0, 3, 2, 1],
  bassWave: 'saw',
  drums: 'techno',
  bars: 4,
});
{
  const buf = buffer(3);
  [0, 4, 7, 12].forEach((n, i) =>
    tone(buf, i * 0.15, 0.4, midi(72 + n), { wave: 'square', vol: 0.15 }),
  );
  [0, 4, 7, 12].forEach((n) =>
    tone(buf, 0.7, 2, midi(72 + n), { wave: 'tri', vol: 0.12, release: 1 }),
  );
  entry('music-victory', [save('music-victory', 'music/victory.mp3', buf)]);
}

// ---- SFX
function sfx(key, file, dur, fn) {
  const buf = buffer(dur);
  fn(buf);
  entry(key, [save(key, file, buf)]);
}
sfx('sfx-shot', 'sfx/shot.mp3', 0.12, (b) =>
  tone(b, 0, 0.12, 900, { wave: 'sine', vol: 0.35, slide: 1 }),
);
entry(
  'sfx-splat',
  [1, 2, 3].map((i) => {
    const b = buffer(0.3);
    noise(b, 0, 0.3, { vol: 0.6, decay: 14 + i * 4 });
    tone(b, 0, 0.2, 180 + i * 40, { vol: 0.4, slide: -1.5 });
    return save('sfx-splat', `sfx/splat-${i}.mp3`, b);
  }),
);
sfx('sfx-hurt', 'sfx/hurt.mp3', 0.4, (b) =>
  tone(b, 0, 0.4, 600, { wave: 'square', vol: 0.25, slide: -2 }),
);
sfx('sfx-pickup', 'sfx/pickup.mp3', 0.35, (b) =>
  [0, 4, 7, 12].forEach((n, i) =>
    tone(b, i * 0.06, 0.12, midi(76 + n), { wave: 'square', vol: 0.18 }),
  ),
);
sfx('sfx-bomb', 'sfx/bomb.mp3', 1.0, (b) => {
  noise(b, 0, 1, { vol: 0.8, decay: 4 });
  tone(b, 0, 0.8, 120, { vol: 0.5, slide: -2 });
});
sfx('sfx-shield-pop', 'sfx/shield-pop.mp3', 0.25, (b) => {
  tone(b, 0, 0.2, 500, { vol: 0.4, slide: 1.5 });
  noise(b, 0, 0.1, { vol: 0.3, decay: 50 });
});
sfx('sfx-boss-hit', 'sfx/boss-hit.mp3', 0.15, (b) => {
  tone(b, 0, 0.15, 220, { wave: 'square', vol: 0.25, slide: -0.5 });
  noise(b, 0, 0.08, { vol: 0.2, decay: 60 });
});
sfx('sfx-boss-phase', 'sfx/boss-phase.mp3', 0.8, (b) =>
  [0, 3, 6, 9].forEach((n, i) => tone(b, i * 0.15, 0.3, midi(55 + n), { wave: 'saw', vol: 0.15 })),
);
sfx('sfx-boss-defeat', 'sfx/boss-defeat.mp3', 1.6, (b) => {
  noise(b, 0, 1.2, { vol: 0.7, decay: 3 });
  [0, 4, 7, 12].forEach((n, i) =>
    tone(b, 0.5 + i * 0.12, 0.5, midi(72 + n), { wave: 'square', vol: 0.15 }),
  );
});
sfx('sfx-twelve-points', 'sfx/twelve-points.mp3', 1.2, (b) =>
  [0, 4, 7, 12, 16].forEach((n, i) =>
    tone(b, i * 0.1, 0.7 - i * 0.05, midi(72 + n), { wave: 'square', vol: 0.12, release: 0.3 }),
  ),
);
sfx('sfx-click', 'sfx/click.mp3', 0.06, (b) => tone(b, 0, 0.06, 1200, { wave: 'sine', vol: 0.4 }));
sfx('sfx-confirm', 'sfx/confirm.mp3', 0.3, (b) => {
  tone(b, 0, 0.1, midi(79), { wave: 'square', vol: 0.18 });
  tone(b, 0.1, 0.2, midi(84), { wave: 'square', vol: 0.18 });
});

fs.rmSync(tmp, { recursive: true, force: true });
const manifestPath = path.join(ROOT, 'public/assets/manifest.json');
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};
fs.writeFileSync(
  manifestPath,
  JSON.stringify({ version: 1, images: manifest.images ?? {}, audio }, null, 2) + '\n',
);
console.log(`Wrote ${Object.keys(audio).length} audio entries`);
