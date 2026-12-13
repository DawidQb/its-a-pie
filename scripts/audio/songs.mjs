// The soundtrack (PRD §13.2). Each song renders a whole number of bars, then wraps its tail
// (delay and release) back to the start so the loop is seamless.
import {
  Buf,
  SR,
  audio,
  clap,
  delay,
  hat,
  kick,
  master,
  note,
  pump,
  reseed,
  room,
  save,
  snare,
  sweep,
  tom,
  voice,
  wrapLoop,
} from './synth.mjs';

const CHORD = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  sus4: [0, 5, 7],
  dom7: [0, 4, 7, 10],
  min7: [0, 3, 7, 10],
};
/** "D", "Bm", "F#m", "G7" → { root midi (octave 3), tones } */
function chord(name, octave = 3) {
  const m = /^([A-G][#b]?)(m7|m|7|sus4)?$/.exec(name);
  const root = note(`${m[1]}${octave}`);
  const q = { m: 'min', 7: 'dom7', m7: 'min7', sus4: 'sus4' }[m[2]] ?? 'maj';
  return { root, tones: CHORD[q].map((i) => root + i) };
}
/** "E5:1 G5:.5 -:.5" → [[beat, dur, midi], …] starting at `start` beats. Durations in beats. */
function mel(str, start = 0) {
  const out = [];
  let b = start;
  for (const tok of str.trim().split(/\s+/)) {
    const [n, d] = tok.split(':');
    const dur = Number(d);
    if (n !== '-') out.push([b, dur, note(n)]);
    b += dur;
  }
  return out;
}

function makeSong({ bpm, bars, tail = 3 }) {
  const beat = 60 / bpm;
  const len = bars * 4 * beat;
  const mk = () => new Buf(len + tail);
  return {
    beat,
    len,
    bars,
    drums: mk(),
    music: mk(),
    pumped: mk(),
    send: mk(),
    at: (bar, b = 0) => (bar * 4 + b) * beat,
    kicks: [],
  };
}

function finish(
  s,
  key,
  file,
  { pumpDepth = 0.5, delayBeats = 0.75, delayMix = 0.28, roomMix = 0.15 } = {},
) {
  const mix = new Buf(s.len + 3);
  for (let i = 0; i < mix.data.length; i++)
    mix.data[i] = s.drums.data[i] + s.music.data[i] + s.send.data[i];
  pump(s.pumped, mix, s.kicks, pumpDepth);
  delay(s.send, mix, s.beat * delayBeats, 0.38, delayMix);
  room(s.music, mix, roomMix);
  const out = master(wrapLoop(mix, s.len), 0.85);
  audio[key] = { file: save(file, out), loop: true };
}

const K = (s, t, v = 0.9) => (kick(s.drums, t, v), s.kicks.push(t));

// ---- Menu: dreamy and light. F major, 100 bpm, 16 bars.
function menu() {
  reseed(11);
  const s = makeSong({ bpm: 100, bars: 16 });
  const prog = [
    'F',
    'Dm',
    'Bb',
    'C',
    'F',
    'Dm',
    'Bb',
    'C',
    'Bb',
    'C',
    'Am',
    'Dm',
    'Bb',
    'C',
    'F',
    'F',
  ];
  prog.forEach((c, bar) => {
    const { root, tones } = chord(c);
    for (const n of tones)
      voice(s.music, s.at(bar), 4 * s.beat, 440 * 2 ** ((n + 12 - 69) / 12), {
        wave: 'saw',
        detune: [-9, 0, 8],
        vol: 0.07,
        env: { a: 0.6, d: 0.5, s: 0.8, r: 0.8 },
        cutoff: 1300,
      });
    voice(s.music, s.at(bar), 1.8 * s.beat, 440 * 2 ** ((root - 12 - 69) / 12), {
      wave: 'tri',
      vol: 0.32,
      env: { a: 0.01, d: 0.3, s: 0.6, r: 0.2 },
    });
    voice(s.music, s.at(bar, 2), 1.8 * s.beat, 440 * 2 ** ((root - 12 + 7 - 69) / 12), {
      wave: 'tri',
      vol: 0.26,
      env: { a: 0.01, d: 0.3, s: 0.6, r: 0.2 },
    });
    // Music-box arpeggio.
    const arp = [
      tones[0] + 24,
      tones[1] + 24,
      tones[2] + 24,
      tones[1] + 24,
      tones[0] + 36,
      tones[2] + 24,
      tones[1] + 24,
      tones[2] + 24,
    ];
    arp.forEach((n, i) =>
      voice(i % 2 ? s.send : s.music, s.at(bar, i / 2), 0.4, 440 * 2 ** ((n - 69) / 12), {
        fm: { ratio: 3.5, index: 1.6, decay: 9 },
        vol: 0.09,
        env: { a: 0.002, d: 0.35, s: 0, r: 0.2 },
      }),
    );
    if (bar >= 2) {
      K(s, s.at(bar), 0.45);
      if (bar % 2) clap(s.drums, s.at(bar, 3), 0.16);
      for (let i = 0; i < 8; i++) hat(s.drums, s.at(bar, i / 2), i % 2 ? 0.05 : 0.03);
    }
  });
  const tune = [
    ...mel(
      'A5:1 C6:1 A5:.5 G5:.5 F5:1  F5:1 A5:1 D6:2  D6:1 C6:.5 Bb5:.5 A5:1 G5:1  G5:1 A5:.5 Bb5:.5 C6:2',
      16,
    ),
    ...mel('D6:1 C6:1 Bb5:1 A5:1  G5:1 A5:1 C6:2  C6:1 A5:1 E5:1 A5:1  D5:3 -:1', 32),
    ...mel('D6:1 C6:1 Bb5:1 D6:1  C6:2 G5:2  A5:1 G5:.5 F5:.5 G5:1 A5:1  F5:4', 48),
  ];
  for (const [b, d, n] of tune)
    voice(s.send, b * s.beat, d * s.beat * 0.95, 440 * 2 ** ((n - 69) / 12), {
      wave: 'tri',
      vol: 0.2,
      vibrato: 0.006,
      env: { a: 0.03, d: 0.2, s: 0.8, r: 0.2 },
    });
  finish(s, 'music-menu', 'music/menu.mp3', {
    pumpDepth: 0.2,
    delayBeats: 0.75,
    delayMix: 0.35,
    roomMix: 0.25,
  });
}

// ---- Level 1: bouncy and cheerful. C major, 132 bpm, 24 bars.
function level1() {
  reseed(21);
  const s = makeSong({ bpm: 132, bars: 24 });
  const A = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'];
  const B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];
  const prog = [...A, ...B, ...A];
  prog.forEach((c, bar) => {
    const { root, tones } = chord(c);
    // Oom-pah bass.
    [0, 1, 2, 3].forEach((b) => {
      const n = b % 2 ? root : root - 12;
      voice(s.music, s.at(bar, b), 0.45 * s.beat, 440 * 2 ** ((n - 69) / 12), {
        wave: 'square',
        vol: 0.18,
        cutoff: 700,
        cutoffEnv: 900,
        res: 0.6,
        env: { a: 0.003, d: 0.15, s: 0.5, r: 0.05 },
      });
    });
    // Offbeat chord plucks.
    [0.5, 1.5, 2.5, 3.5].forEach((b) => {
      for (const n of tones)
        voice(s.music, s.at(bar, b), 0.2 * s.beat, 440 * 2 ** ((n + 12 - 69) / 12), {
          wave: 'pulse25',
          vol: 0.06,
          cutoff: 1800,
          cutoffEnv: 2500,
          env: { a: 0.002, d: 0.12, s: 0.2, r: 0.05 },
        });
    });
    K(s, s.at(bar), 0.8);
    K(s, s.at(bar, 2), 0.7);
    snare(s.drums, s.at(bar, 1), 0.32);
    snare(s.drums, s.at(bar, 3), 0.32);
    for (let i = 0; i < 8; i++) hat(s.drums, s.at(bar, i / 2), i % 2 ? 0.06 : 0.035);
    if (bar % 8 === 7)
      [0, 0.5, 1, 1.5].forEach((b, i) => tom(s.drums, s.at(bar, 2 + b), 200 - i * 30, 0.35));
  });
  const a =
    'E5:1 G5:.5 E5:.5 C5:1 G4:1  D5:1 G5:.5 D5:.5 B4:2  C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1  C5:1 A4:1 F5:2  E5:1 G5:.5 E5:.5 C5:1 E5:1  D5:1 B4:.5 D5:.5 G5:2  A5:1 F5:.5 A5:.5 C6:1 A5:1  G5:3 -:1';
  const b =
    'A5:1 G5:1 F5:1 A5:1  G5:1 F5:1 D5:2  E5:1 G5:1 B5:1 G5:1  E5:2 C5:2  A5:.5 G5:.5 F5:.5 G5:.5 A5:1 C6:1  B5:1 A5:.5 B5:.5 G5:2  C6:1 G5:.5 E5:.5 C5:1 E5:.5 G5:.5  C6:3 -:1';
  const lead = [...mel(a, 0), ...mel(b, 32), ...mel(a, 64)];
  for (const [bt, d, n] of lead)
    voice(s.music, bt * s.beat, d * s.beat * 0.85, 440 * 2 ** ((n - 69) / 12), {
      wave: 'square',
      vol: 0.13,
      cutoff: 2600,
      vibrato: 0.005,
      env: { a: 0.005, d: 0.1, s: 0.7, r: 0.06 },
    });
  // Glockenspiel doubles the B section an octave up.
  for (const [bt, d, n] of mel(b, 32))
    voice(s.send, bt * s.beat, d * s.beat, 440 * 2 ** ((n + 12 - 69) / 12), {
      fm: { ratio: 3.5, index: 1.4, decay: 8 },
      vol: 0.07,
      env: { a: 0.002, d: 0.4, s: 0, r: 0.2 },
    });
  finish(s, 'music-l1', 'music/level1.mp3', { pumpDepth: 0.2, delayBeats: 0.5, delayMix: 0.2 });
}

// ---- Level 2: cheerful techno. A minor / C major, 128 bpm, 32 bars, breakdown and drop.
function level2() {
  reseed(31);
  const s = makeSong({ bpm: 128, bars: 32 });
  const prog = ['Am', 'F', 'C', 'G'];
  const acid = [0, 0, 12, 0, 7, 0, 12, 10, 0, 0, 12, 0, 3, 5, 7, 12];
  for (let bar = 0; bar < 32; bar++) {
    const { root, tones } = chord(prog[bar % 4]);
    const breakdown = bar >= 16 && bar < 20;
    if (!breakdown) {
      for (let b = 0; b < 4; b++) K(s, s.at(bar, b), 0.95);
      clap(s.drums, s.at(bar, 1), 0.3);
      clap(s.drums, s.at(bar, 3), 0.3);
      for (let i = 0; i < 4; i++) hat(s.drums, s.at(bar, i + 0.5), 0.08, true);
      for (let i = 0; i < 16; i++) hat(s.drums, s.at(bar, i / 4), i % 4 === 2 ? 0.05 : 0.025);
      // Acid bass, 16ths with accents.
      acid.forEach((o, i) => {
        const acc = i % 4 === 2 || i === 15;
        voice(s.pumped, s.at(bar, i / 4), 0.2 * s.beat, 440 * 2 ** ((root - 12 + o - 69) / 12), {
          wave: 'saw',
          vol: 0.17,
          cutoff: 350,
          cutoffEnv: acc ? 2600 : 1200 + 300 * Math.sin(bar / 2),
          fdecay: 14,
          res: 1.6,
          env: { a: 0.002, d: 0.1, s: 0.6, r: 0.03 },
        });
      });
    } else {
      sweep(s.drums, s.at(16), 4 * 4 * s.beat, 300, 6000, 0.15);
      if (bar === 19) [0, 1, 2, 3].forEach((b) => snare(s.drums, s.at(bar, b), 0.15 + b * 0.05));
      if (bar === 19)
        [0.25, 0.5, 0.75, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.25, 3.5, 3.75].forEach((b) =>
          snare(s.drums, s.at(bar, b), 0.12 + b * 0.05),
        );
    }
    // Stab chords on a syncopated pattern.
    [0, 0.75, 1.5, 2.5, 3.25].forEach((b) => {
      for (const n of tones)
        voice(s.pumped, s.at(bar, b), 0.22 * s.beat, 440 * 2 ** ((n + 12 - 69) / 12), {
          wave: 'saw',
          detune: [-12, 0, 11],
          vol: breakdown ? 0.05 : 0.08,
          cutoff: breakdown ? 900 : 2200,
          cutoffEnv: 2000,
          env: { a: 0.003, d: 0.15, s: 0.3, r: 0.08 },
        });
    });
    // Bright arpeggio from bar 8 (and over the breakdown).
    if (bar >= 8) {
      for (let i = 0; i < 8; i++) {
        const n = tones[[0, 1, 2, 1, 2, 0, 2, 1][i]] + 24 + (i === 4 ? 12 : 0);
        voice(s.send, s.at(bar, i / 2), 0.3 * s.beat, 440 * 2 ** ((n - 69) / 12), {
          wave: 'square',
          vol: 0.06,
          cutoff: 3200,
          env: { a: 0.002, d: 0.1, s: 0.3, r: 0.05 },
        });
      }
    }
  }
  const hook = mel(
    'E5:.75 E5:.75 G5:.5 A5:1 -:1  C6:.75 B5:.75 G5:.5 E5:2  E5:.75 E5:.75 G5:.5 A5:1 C6:1  D6:1 C6:.5 B5:.5 G5:2',
  );
  for (const start of [80, 96, 112])
    for (const [bt, d, n] of hook)
      voice(s.send, (start + bt) * s.beat, d * s.beat * 0.9, 440 * 2 ** ((n - 69) / 12), {
        wave: 'saw',
        detune: [-8, 8],
        vol: 0.11,
        cutoff: 3000,
        env: { a: 0.005, d: 0.1, s: 0.8, r: 0.1 },
      });
  finish(s, 'music-l2', 'music/level2.mp3', {
    pumpDepth: 0.65,
    delayBeats: 0.75,
    delayMix: 0.3,
    roomMix: 0.1,
  });
}

// ---- Level 3: euro-pop. D major (and a key change +2 for the boss), 124 bpm, 32 bars.
function level3(tr, key, file) {
  reseed(41);
  const s = makeSong({ bpm: 124, bars: 32 });
  const verse = ['D', 'A', 'Bm', 'G'];
  const chorus = ['G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'D'];
  const prog = [...verse, ...verse, ...chorus, ...verse, ...verse, ...chorus];
  prog.forEach((c, bar) => {
    const { root, tones } = chord(c);
    const isChorus = (bar >= 8 && bar < 16) || bar >= 24;
    for (let b = 0; b < 4; b++) K(s, s.at(bar, b), 0.9);
    clap(s.drums, s.at(bar, 1), 0.3);
    clap(s.drums, s.at(bar, 3), 0.3);
    for (let i = 0; i < 4; i++) hat(s.drums, s.at(bar, i + 0.5), 0.07, true);
    if (isChorus) for (let i = 0; i < 16; i++) hat(s.drums, s.at(bar, i / 4), 0.025);
    // Octave bass in 8ths.
    for (let i = 0; i < 8; i++) {
      const n = root - 12 + (i % 2 ? 12 : 0) + tr;
      voice(s.pumped, s.at(bar, i / 2), 0.4 * s.beat, 440 * 2 ** ((n - 69) / 12), {
        wave: 'saw',
        vol: 0.15,
        cutoff: 600,
        cutoffEnv: 700,
        env: { a: 0.003, d: 0.1, s: 0.7, r: 0.04 },
      });
    }
    // Supersaw offbeat chords (bigger in the chorus).
    [0.5, 1.5, 2.5, 3.5].forEach((b) => {
      for (const n of tones)
        voice(s.pumped, s.at(bar, b), 0.4 * s.beat, 440 * 2 ** ((n + 12 + tr - 69) / 12), {
          wave: 'saw',
          detune: [-18, -7, 0, 7, 18],
          vol: isChorus ? 0.09 : 0.06,
          cutoff: isChorus ? 4200 : 2400,
          env: { a: 0.005, d: 0.2, s: 0.6, r: 0.1 },
        });
    });
    if (isChorus)
      for (const n of tones)
        voice(s.music, s.at(bar), 4 * s.beat, 440 * 2 ** ((n + 24 + tr - 69) / 12), {
          wave: 'saw',
          detune: [-10, 10],
          vol: 0.03,
          env: { a: 0.3, d: 0.5, s: 0.7, r: 0.4 },
          cutoff: 3000,
        });
    if (bar % 8 === 7) sweep(s.drums, s.at(bar), 4 * s.beat, 500, 7000, 0.1);
  });
  const v =
    'F#5:1 F#5:.5 E5:.5 D5:1 A4:1  C#5:1 E5:1 A5:2  B5:1 A5:.5 F#5:.5 D5:1 F#5:1  G5:1 F#5:1 E5:2';
  const ch =
    'D6:1 C#6:1 B5:1 A5:1  A5:1 B5:.5 C#6:.5 E6:2  C#6:1 B5:1 A5:1 F#5:1  F#5:1 E5:1 D5:1 B4:1  D6:1 C#6:1 B5:1 D6:1  E6:1 D6:.5 C#6:.5 A5:2  F#6:1.5 E6:.5 D6:1 C#6:1  D6:3 -:1';
  const lead = [
    ...mel(v, 0),
    ...mel(v, 16),
    ...mel(ch, 32),
    ...mel(v, 64),
    ...mel(v, 80),
    ...mel(ch, 96),
  ];
  for (const [bt, d, n] of lead)
    voice(s.send, bt * s.beat, d * s.beat * 0.9, 440 * 2 ** ((n + tr - 69) / 12), {
      wave: 'saw',
      detune: [-10, 0, 10],
      vol: 0.13,
      cutoff: 3600,
      vibrato: 0.004,
      env: { a: 0.006, d: 0.1, s: 0.85, r: 0.12 },
    });
  finish(s, key, file, { pumpDepth: 0.6, delayBeats: 0.75, delayMix: 0.25, roomMix: 0.12 });
}

// ---- Boss: driving and dramatic. E minor, 150 bpm, 16 bars.
function boss() {
  reseed(51);
  const s = makeSong({ bpm: 150, bars: 16 });
  const prog = ['Em', 'C', 'D', 'B', 'Em', 'C', 'Am', 'B'];
  for (let bar = 0; bar < 16; bar++) {
    const c = prog[bar % 8];
    const { root, tones } = chord(c === 'B' ? 'B' : c, 3);
    K(s, s.at(bar), 0.95);
    K(s, s.at(bar, 1.5), 0.7);
    K(s, s.at(bar, 2), 0.9);
    snare(s.drums, s.at(bar, 1), 0.4);
    snare(s.drums, s.at(bar, 3), 0.4);
    for (let i = 0; i < 8; i++) hat(s.drums, s.at(bar, i / 2), 0.05);
    if (bar % 4 === 3)
      [3, 3.25, 3.5, 3.75].forEach((b, i) => tom(s.drums, s.at(bar, b), 220 - i * 35, 0.45));
    for (let i = 0; i < 8; i++) {
      const n = root - 12 + (i === 3 || i === 7 ? 12 : 0);
      voice(s.pumped, s.at(bar, i / 2), 0.42 * s.beat, 440 * 2 ** ((n - 69) / 12), {
        wave: 'saw',
        vol: 0.17,
        cutoff: 500,
        cutoffEnv: 1600,
        fdecay: 12,
        res: 1.1,
        env: { a: 0.002, d: 0.1, s: 0.6, r: 0.03 },
      });
    }
    [0, 1.5, 3].forEach((b) => {
      for (const n of tones)
        voice(s.music, s.at(bar, b), 0.3 * s.beat, 440 * 2 ** ((n + 12 - 69) / 12), {
          wave: 'square',
          vol: 0.05,
          cutoff: 2000,
          env: { a: 0.003, d: 0.12, s: 0.3, r: 0.06 },
        });
    });
  }
  const riff =
    'E5:.5 G5:.5 B5:1 A5:.5 G5:.5  E5:1 G5:.5 F#5:.5 E5:1 D5:1  E5:.5 F#5:.5 G5:1 A5:.5 B5:.5  D#5:2 B4:2';
  const riff2 =
    'B5:.5 G5:.5 E6:1 D6:.5 B5:.5  C6:1 B5:.5 A5:.5 G5:1 E5:1  A5:.5 B5:.5 C6:1 B5:.5 A5:.5  B5:2 D#6:2';
  const lead = [...mel(riff, 0), ...mel(riff, 16), ...mel(riff2, 32), ...mel(riff, 48)];
  for (const [bt, d, n] of lead)
    voice(s.send, bt * s.beat, d * s.beat * 0.9, 440 * 2 ** ((n - 69) / 12), {
      wave: 'square',
      detune: [-6, 6],
      vol: 0.12,
      cutoff: 2800,
      vibrato: 0.005,
      env: { a: 0.004, d: 0.1, s: 0.8, r: 0.06 },
    });
  finish(s, 'music-boss', 'music/boss.mp3', { pumpDepth: 0.35, delayBeats: 0.5, delayMix: 0.18 });
}

// ---- Victory jingle (plays once).
function victory() {
  reseed(61);
  const len = 5;
  const b = new Buf(len + 1);
  const brass = (t, d, n, v = 0.12) =>
    voice(b, t, d, 440 * 2 ** ((n - 69) / 12), {
      wave: 'saw',
      detune: [-8, 0, 8],
      vol: v,
      cutoff: 900,
      cutoffEnv: 2500,
      fdecay: 4,
      env: { a: 0.03, d: 0.2, s: 0.8, r: 0.25 },
    });
  for (let i = 0; i < 12; i++) snare(b, i * 0.05, 0.05 + i * 0.015);
  const hits = [
    [0.6, 0.2, ['C5', 'E5', 'G5']],
    [0.85, 0.2, ['C5', 'E5', 'G5']],
    [1.1, 0.2, ['C5', 'E5', 'G5']],
    [1.35, 0.7, ['F5', 'A5', 'C6']],
    [2.1, 0.7, ['G5', 'B5', 'D6']],
    [2.85, 1.8, ['C5', 'E5', 'G5', 'C6']],
  ];
  for (const [t, d, ns] of hits) {
    for (const n of ns) brass(t, d, note(n));
    kick(b, t, 0.7);
  }
  for (const [t, n] of [
    [2.85, 'C7'],
    [3.0, 'G6'],
    [3.15, 'E6'],
    [3.3, 'C6'],
  ])
    voice(b, t, 0.6, 440 * 2 ** ((note(n) - 69) / 12), {
      fm: { ratio: 3.5, index: 1.5, decay: 6 },
      vol: 0.08,
      env: { a: 0.002, d: 0.6, s: 0, r: 0.3 },
    });
  hat(b, 2.85, 0.25, true);
  sweep(b, 2.85, 1.6, 9000, 3000, 0.12, { fadeIn: false });
  const out = new Buf(len);
  out.data.set(b.data.subarray(0, out.data.length));
  for (let i = 0; i < 0.4 * SR; i++) out.data[out.data.length - 1 - i] *= i / (0.4 * SR);
  audio['music-victory'] = { file: save('music/victory.mp3', master(out, 0.85)) };
}

export function renderSongs() {
  menu();
  level1();
  level2();
  level3(0, 'music-l3', 'music/level3.mp3');
  level3(2, 'music-l3-keychange', 'music/level3-keychange.mp3');
  boss();
  victory();
}
