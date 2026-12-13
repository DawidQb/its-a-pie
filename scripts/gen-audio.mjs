// Synthesizes the game's music and sound effects into public/assets/audio and writes the audio
// part of the manifest (decision for #13: audio is synthesized in code, no samples, no licences).
// Needs ffmpeg on PATH. Run: node scripts/gen-audio.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, audio, cleanup } from './audio/synth.mjs';
import { renderSongs } from './audio/songs.mjs';
import { renderSfx } from './audio/sfx.mjs';

const t0 = Date.now();
renderSfx();
renderSongs();
cleanup();
const manifestPath = path.join(ROOT, 'public/assets/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.audio = Object.fromEntries(Object.keys(manifest.audio).map((k) => [k, audio[k]]));
const missing = Object.keys(manifest.audio).filter((k) => !manifest.audio[k]);
if (missing.length) throw new Error(`not rendered: ${missing.join(', ')}`);
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(
  `Wrote ${Object.keys(audio).length} audio entries in ${((Date.now() - t0) / 1000).toFixed(1)} s`,
);
