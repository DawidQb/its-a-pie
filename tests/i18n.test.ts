import { describe, expect, it, vi } from 'vitest';
import { en } from '../src/i18n/en';
import { I18n } from '../src/i18n/i18n';
import { pl } from '../src/i18n/pl';

describe('i18n', () => {
  it('has the same keys in every language, none empty', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(pl).sort());
    for (const table of [pl, en]) {
      for (const [k, v] of Object.entries(table)) expect(v, k).not.toBe('');
    }
  });

  it('defaults to Polish', () => {
    expect(new I18n().t('menu.play')).toBe('Graj');
  });

  it('switches language live and emits change', () => {
    const i = new I18n('pl');
    const fn = vi.fn();
    i.events.on('change', fn);
    i.setLanguage('en');
    expect(fn).toHaveBeenCalledWith('en');
    expect(i.t('menu.play')).toBe('Play');
  });

  it('fills placeholders', () => {
    const i = new I18n('en');
    expect(i.t('game.levelTitle', { n: 2, name: 'Berlin' })).toBe('Level 2 — Berlin');
    expect(i.t('game.waveCleared')).toBe('Wave cleared! +{points}');
  });
});
