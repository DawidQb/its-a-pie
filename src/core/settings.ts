import { Emitter } from './Emitter';
import type { SafeStorage } from './storage';

export type Language = 'pl' | 'en';
export const LANGUAGES: readonly Language[] = ['pl', 'en'];

export interface SettingsData {
  language: Language;
  /** 0..1 */
  musicVolume: number;
  musicOn: boolean;
  /** 0..1 */
  sfxVolume: number;
  sfxOn: boolean;
}

export const DEFAULT_SETTINGS: Readonly<SettingsData> = {
  language: 'pl',
  musicVolume: 0.7,
  musicOn: true,
  sfxVolume: 0.8,
  sfxOn: true,
};

const STORAGE_KEY = 'settings.v1';

const clamp01 = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);

/** Accepts anything read from storage and returns valid settings. */
export function sanitizeSettings(raw: unknown): SettingsData {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<
    Record<keyof SettingsData, unknown>
  >;
  const d = DEFAULT_SETTINGS;
  return {
    language: LANGUAGES.includes(r.language as Language) ? (r.language as Language) : d.language,
    musicVolume: clamp01(r.musicVolume, d.musicVolume),
    musicOn: bool(r.musicOn, d.musicOn),
    sfxVolume: clamp01(r.sfxVolume, d.sfxVolume),
    sfxOn: bool(r.sfxOn, d.sfxOn),
  };
}

export class Settings {
  readonly events = new Emitter<{
    change: { data: SettingsData; changed: (keyof SettingsData)[] };
  }>();
  private data: SettingsData;

  constructor(private readonly storage: SafeStorage) {
    this.data = sanitizeSettings(storage.getJSON(STORAGE_KEY));
  }

  get(): Readonly<SettingsData> {
    return this.data;
  }

  /** Effective music volume (0 when music is off). */
  get musicLevel(): number {
    return this.data.musicOn ? this.data.musicVolume : 0;
  }

  /** Effective SFX volume (0 when SFX are off). */
  get sfxLevel(): number {
    return this.data.sfxOn ? this.data.sfxVolume : 0;
  }

  update(patch: Partial<SettingsData>): void {
    const next = sanitizeSettings({ ...this.data, ...patch });
    const changed = (Object.keys(next) as (keyof SettingsData)[]).filter(
      (k) => next[k] !== this.data[k],
    );
    if (changed.length === 0) return;
    this.data = next;
    this.storage.setJSON(STORAGE_KEY, next);
    this.events.emit('change', { data: next, changed });
  }
}
