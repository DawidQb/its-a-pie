import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Img, Music, Sfx, levelBackground } from '../src/assets/keys';
import { validateManifest, type AssetManifest } from '../src/assets/manifest';

const assetsDir = path.resolve(import.meta.dirname, '../public/assets');
const manifest = JSON.parse(
  fs.readFileSync(path.join(assetsDir, 'manifest.json'), 'utf8'),
) as AssetManifest;

describe('asset manifest', () => {
  it('is valid', () => {
    expect(validateManifest(manifest)).toEqual([]);
  });

  it('points only at files that exist', () => {
    const files = [
      ...Object.values(manifest.images).map((i) => i.file),
      ...Object.values(manifest.audio).flatMap((a) => ('variants' in a ? a.variants : [a.file])),
    ];
    for (const f of files) expect(fs.existsSync(path.join(assetsDir, f)), f).toBe(true);
  });

  it('contains every key the code uses', () => {
    const imageKeys = [
      ...Object.values(Img),
      ...([1, 2, 3] as const).flatMap((l) => levelBackground(l)),
    ];
    for (const k of imageKeys) expect(manifest.images[k], k).toBeDefined();
    for (const k of [...Object.values(Sfx), ...Object.values(Music)]) {
      expect(manifest.audio[k], k).toBeDefined();
    }
  });

  it('marks level music as looping', () => {
    for (const k of [Music.Menu, Music.Level1, Music.Level2, Music.Level3, Music.Boss]) {
      const e = manifest.audio[k];
      expect('file' in e && e.loop, k).toBe(true);
    }
  });
});

describe('SVG files', () => {
  // A malformed SVG fails to render silently in the browser, so catch it here.
  const svgs = Object.values(manifest.images).map((i) => i.file);

  it.each(svgs)('%s is well-formed (no duplicate attributes, balanced tags)', (file) => {
    const src = fs.readFileSync(path.join(assetsDir, file), 'utf8');
    expect(src).toMatch(/^<svg[\s>]/);
    for (const tag of src.match(/<[a-zA-Z][^>]*>/g) ?? []) {
      const names = [...tag.matchAll(/\s([a-zA-Z:-]+)=/g)].map((m) => m[1]);
      expect(new Set(names).size, `${file}: ${tag.slice(0, 80)}`).toBe(names.length);
    }
    const opened = (src.match(/<[a-zA-Z][^>]*[^/]>|<[a-zA-Z]+>/g) ?? []).length;
    const closed = (src.match(/<\/[a-zA-Z]+>/g) ?? []).length;
    expect(closed, file).toBe(opened);
  });
});
