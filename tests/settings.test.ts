import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, Settings, sanitizeSettings } from '../src/core/settings';
import { SafeStorage, type KeyValueStore } from '../src/core/storage';

const memoryBackend = (): KeyValueStore => {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};

describe('Settings', () => {
  it('defaults to Polish with music and SFX on', () => {
    const s = new Settings(new SafeStorage(null));
    expect(s.get()).toEqual(DEFAULT_SETTINGS);
    expect(s.get().language).toBe('pl');
  });

  it('persists across "reloads" (new instances over the same storage)', () => {
    const backend = memoryBackend();
    new Settings(new SafeStorage(backend)).update({
      language: 'en',
      musicVolume: 0.25,
      sfxOn: false,
    });
    const reloaded = new Settings(new SafeStorage(backend));
    expect(reloaded.get()).toMatchObject({ language: 'en', musicVolume: 0.25, sfxOn: false });
  });

  it('emits change with the changed keys only', () => {
    const s = new Settings(new SafeStorage(null));
    const fn = vi.fn();
    s.events.on('change', fn);
    s.update({ language: 'pl' });
    expect(fn).not.toHaveBeenCalled();
    s.update({ musicOn: false, language: 'pl' });
    expect(fn).toHaveBeenCalledWith(expect.objectContaining({ changed: ['musicOn'] }));
  });

  it('computes effective bus levels', () => {
    const s = new Settings(new SafeStorage(null));
    s.update({ musicVolume: 0.5, sfxVolume: 0.4 });
    expect(s.musicLevel).toBe(0.5);
    s.update({ musicOn: false });
    expect(s.musicLevel).toBe(0);
    expect(s.sfxLevel).toBe(0.4);
  });

  it('sanitizes garbage from storage', () => {
    expect(
      sanitizeSettings({ language: 'de', musicVolume: 7, sfxVolume: 'x', musicOn: 1 }),
    ).toEqual({
      ...DEFAULT_SETTINGS,
      musicVolume: 1,
    });
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});
