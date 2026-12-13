// Sound effects (PRD §13.2). Short, soft-edged and cartoonish; normalized per sound.
import {
  Buf,
  SR,
  SVF,
  audio,
  hat,
  kick,
  master,
  note,
  rand,
  reseed,
  save,
  snare,
  sweep,
  voice,
} from './synth.mjs';

const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function sfx(key, file, seconds, fn, peak = 0.8) {
  const b = new Buf(seconds);
  fn(b);
  return save(file, master(b, peak), '64k');
}
function one(key, file, seconds, fn, peak) {
  audio[key] = { file: sfx(key, file, seconds, fn, peak) };
}

/** Filtered noise burst with its own envelope. */
function puff(b, t0, dur, fc, { vol = 0.4, decay = 18, mode = 'low', fcEnd = fc, res = 0.7 } = {}) {
  const f = new SVF(res);
  const s0 = Math.floor(t0 * SR);
  for (let i = 0; i < dur * SR; i++) {
    const t = i / SR;
    const c = fc * Math.pow(fcEnd / fc, t / dur);
    b.add(
      s0 + i,
      f.step(rand() * 2 - 1, c, mode) * Math.exp(-t * decay) * vol * Math.min(1, t / 0.004),
    );
  }
}

export function renderSfx() {
  reseed(71);
  // Cotton-candy shot: a soft airy "fwip".
  one(
    'sfx-shot',
    'sfx/shot.mp3',
    0.16,
    (b) => {
      puff(b, 0, 0.12, 1800, { vol: 0.5, decay: 30, mode: 'band', fcEnd: 4200, res: 1.2 });
      voice(b, 0, 0.06, hz(note('C6')), {
        wave: 'sine',
        vol: 0.18,
        slide: 7,
        env: { a: 0.002, d: 0.05, s: 0, r: 0.02 },
      });
    },
    0.6,
  );

  // Pie splats: wet squish + falling blob, three variations.
  const splats = [0, 1, 2].map((i) =>
    sfx('sfx-splat', `sfx/splat-${i + 1}.mp3`, 0.4, (b) => {
      puff(b, 0, 0.28, 1400 - i * 250, { vol: 0.7, decay: 13, fcEnd: 300 });
      voice(b, 0, 0.18, hz(note(['G3', 'E3', 'A3'][i])), {
        wave: 'sine',
        vol: 0.5,
        slide: -14,
        env: { a: 0.002, d: 0.15, s: 0, r: 0.05 },
      });
      puff(b, 0.05 + i * 0.02, 0.1, 3000, { vol: 0.25, decay: 40, mode: 'band' });
    }),
  );
  audio['sfx-splat'] = { variants: splats };

  // Hurt: a cartoon "oof" (descending wobble) with a soft thump.
  one('sfx-hurt', 'sfx/hurt.mp3', 0.45, (b) => {
    voice(b, 0, 0.32, hz(note('A4')), {
      wave: 'square',
      vol: 0.25,
      slide: -9,
      vibrato: 0.04,
      cutoff: 1800,
      env: { a: 0.005, d: 0.2, s: 0.4, r: 0.08 },
    });
    kick(b, 0, 0.5, { punch: 0.6 });
  });

  // Power-up pickup: sparkly rising arpeggio.
  one('sfx-pickup', 'sfx/pickup.mp3', 0.55, (b) => {
    ['C6', 'E6', 'G6', 'C7'].forEach((n, i) =>
      voice(b, i * 0.06, 0.18, hz(note(n)), {
        fm: { ratio: 3.5, index: 1.2, decay: 10 },
        vol: 0.3,
        env: { a: 0.002, d: 0.25, s: 0, r: 0.15 },
      }),
    );
    hat(b, 0.18, 0.08, true);
  });

  // Sprinkle bomb: deep boom, crackle, then twinkling sprinkles.
  one('sfx-bomb', 'sfx/bomb.mp3', 1.4, (b) => {
    kick(b, 0, 1, { punch: 0.8 });
    puff(b, 0, 0.9, 2500, { vol: 0.6, decay: 4.5, fcEnd: 200 });
    for (let i = 0; i < 10; i++)
      voice(b, 0.25 + i * 0.07, 0.12, hz(note('C6') + [0, 4, 7, 12, 16][i % 5]), {
        fm: { ratio: 3.5, index: 1, decay: 12 },
        vol: 0.12,
        env: { a: 0.002, d: 0.12, s: 0, r: 0.08 },
      });
  });

  // Shield pop: a bubble "bloop" up.
  one('sfx-shield-pop', 'sfx/shield-pop.mp3', 0.3, (b) => {
    voice(b, 0, 0.12, hz(note('C5')), {
      wave: 'sine',
      vol: 0.5,
      slide: 14,
      env: { a: 0.002, d: 0.1, s: 0, r: 0.04 },
    });
    puff(b, 0.02, 0.08, 5000, { vol: 0.2, decay: 50, mode: 'high' });
  });

  // Boss hit: short dull "thock".
  one(
    'sfx-boss-hit',
    'sfx/boss-hit.mp3',
    0.15,
    (b) => {
      voice(b, 0, 0.06, hz(note('E3')), {
        wave: 'tri',
        vol: 0.5,
        slide: -5,
        env: { a: 0.001, d: 0.06, s: 0, r: 0.02 },
      });
      puff(b, 0, 0.05, 900, { vol: 0.35, decay: 60 });
    },
    0.55,
  );

  // Boss phase change: rumble and a rising siren whoosh.
  one('sfx-boss-phase', 'sfx/boss-phase.mp3', 1.3, (b) => {
    sweep(b, 0, 1.1, 200, 4000, 0.5);
    voice(b, 0, 1.0, hz(note('E3')), {
      wave: 'saw',
      detune: [-15, 15],
      vol: 0.25,
      slide: 12,
      cutoff: 600,
      cutoffEnv: 1500,
      fdecay: 2,
      env: { a: 0.05, d: 0.3, s: 0.8, r: 0.2 },
    });
    kick(b, 1.05, 0.8);
  });

  // Boss defeat: big splat, explosion, descending tones and a sparkle shower.
  one('sfx-boss-defeat', 'sfx/boss-defeat.mp3', 2.4, (b) => {
    for (const t of [0, 0.25, 0.5]) {
      kick(b, t, 0.9, { punch: 0.9 });
      puff(b, t, 0.5, 2000, { vol: 0.5, decay: 6, fcEnd: 250 });
    }
    voice(b, 0.5, 1.0, hz(note('G4')), {
      wave: 'square',
      vol: 0.15,
      slide: -24,
      cutoff: 1500,
      env: { a: 0.01, d: 0.5, s: 0.5, r: 0.3 },
    });
    for (let i = 0; i < 14; i++)
      voice(b, 0.9 + i * 0.08, 0.3, hz(note('C6') + [0, 4, 7, 12, 16, 19][i % 6]), {
        fm: { ratio: 3.5, index: 1.2, decay: 8 },
        vol: 0.12,
        env: { a: 0.002, d: 0.3, s: 0, r: 0.2 },
      });
  });

  // "12 points!" fanfare: three bright brass stabs.
  one('sfx-twelve-points', 'sfx/twelve-points.mp3', 1.3, (b) => {
    const stab = (t, d, ns) =>
      ns.forEach((n) =>
        voice(b, t, d, hz(note(n)), {
          wave: 'saw',
          detune: [-10, 0, 10],
          vol: 0.15,
          cutoff: 1200,
          cutoffEnv: 3000,
          fdecay: 5,
          env: { a: 0.01, d: 0.15, s: 0.8, r: 0.15 },
        }),
      );
    stab(0, 0.14, ['D5', 'F#5', 'A5']);
    stab(0.18, 0.14, ['D5', 'F#5', 'A5']);
    stab(0.36, 0.7, ['G5', 'B5', 'D6']);
    snare(b, 0, 0.2);
    snare(b, 0.18, 0.2);
    hat(b, 0.36, 0.2, true);
  });

  // UI click and the name-entry confirm chime.
  one(
    'sfx-click',
    'sfx/click.mp3',
    0.08,
    (b) => {
      voice(b, 0, 0.03, hz(note('E6')), {
        wave: 'sine',
        vol: 0.4,
        env: { a: 0.001, d: 0.03, s: 0, r: 0.01 },
      });
      puff(b, 0, 0.02, 4000, { vol: 0.15, decay: 120, mode: 'band' });
    },
    0.5,
  );
  one('sfx-confirm', 'sfx/confirm.mp3', 0.6, (b) => {
    voice(b, 0, 0.18, hz(note('E6')), {
      fm: { ratio: 2, index: 0.8, decay: 6 },
      vol: 0.3,
      env: { a: 0.002, d: 0.3, s: 0, r: 0.2 },
    });
    voice(b, 0.11, 0.3, hz(note('B6')), {
      fm: { ratio: 2, index: 0.8, decay: 6 },
      vol: 0.3,
      env: { a: 0.002, d: 0.4, s: 0, r: 0.25 },
    });
  });
}
