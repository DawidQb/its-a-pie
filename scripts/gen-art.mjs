// Generates the game's SVG art into public/assets/images and writes the image part of the
// manifest. The art is drawn in code (decision for the open question in docs/TICKETS.md); any file
// can still be replaced by hand-made art with the same name, without code changes (PRD §13.1).
// Run: node scripts/gen-art.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, images } from './art/lib.mjs';
import './art/zelka.mjs';
import './art/pies.mjs';
import './art/bosses.mjs';
import './art/fx.mjs';
import './art/ui.mjs';
import './art/backgrounds.mjs';
import './art/comic.mjs';

const manifestPath = path.join(ROOT, 'public/assets/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.images = images;
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Wrote ${Object.keys(images).length} images`);
