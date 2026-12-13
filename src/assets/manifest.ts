/**
 * Asset manifest: public/assets/manifest.json maps stable keys to files. Code only ever uses
 * keys, so replacing a file (same name and format) changes it in game without code changes
 * (PRD §13, AC8). New assets can be added to the manifest without touching the loader.
 */
export interface ImageEntry {
  /** Path relative to the assets folder, e.g. "images/enemies/apple.svg". */
  file: string;
  /** Size the SVG is rendered at, in logical pixels. */
  width: number;
  height: number;
}

export type AudioEntry =
  | { file: string; loop?: boolean }
  /** A sound with random variations, e.g. several splats. */
  | { variants: string[] };

export interface AssetManifest {
  version: number;
  images: Record<string, ImageEntry>;
  audio: Record<string, AudioEntry>;
}

export const MANIFEST_KEY = 'asset-manifest';
export const ASSETS_DIR = 'assets/';

/** Loader key of the n-th variant of an audio entry. */
export const variantKey = (key: string, index: number): string => `${key}#${index}`;

/** Loader keys for an audio entry (one, or one per variant). */
export function audioLoaderKeys(key: string, entry: AudioEntry): string[] {
  return 'variants' in entry ? entry.variants.map((_, i) => variantKey(key, i)) : [key];
}

/** Validates a parsed manifest and returns a list of problems (empty when fine). */
export function validateManifest(m: unknown): string[] {
  const errors: string[] = [];
  if (!m || typeof m !== 'object') return ['manifest is not an object'];
  const man = m as Partial<AssetManifest>;
  if (!man.images || typeof man.images !== 'object') errors.push('missing "images"');
  if (!man.audio || typeof man.audio !== 'object') errors.push('missing "audio"');
  for (const [key, e] of Object.entries(man.images ?? {})) {
    if (typeof e?.file !== 'string') errors.push(`image ${key}: missing file`);
    if (!(e?.width > 0) || !(e?.height > 0)) errors.push(`image ${key}: bad size`);
  }
  for (const [key, e] of Object.entries(man.audio ?? {})) {
    const ok =
      (e && 'file' in e && typeof e.file === 'string') ||
      (e && 'variants' in e && Array.isArray(e.variants) && e.variants.length > 0);
    if (!ok) errors.push(`audio ${key}: needs "file" or non-empty "variants"`);
  }
  return errors;
}
