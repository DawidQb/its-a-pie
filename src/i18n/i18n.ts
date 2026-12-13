import { Emitter } from '../core/Emitter';
import type { Language } from '../core/settings';
import { en } from './en';
import { pl, type StringKey, type Strings } from './pl';

export type { StringKey } from './pl';

const TABLES: Record<Language, Strings> = { pl, en };

export type Params = Record<string, string | number>;

export class I18n {
  readonly events = new Emitter<{ change: Language }>();
  private lang: Language;

  constructor(initial: Language = 'pl') {
    this.lang = initial;
  }

  get language(): Language {
    return this.lang;
  }

  setLanguage(lang: Language): void {
    if (lang === this.lang) return;
    this.lang = lang;
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
    this.events.emit('change', lang);
  }

  t(key: StringKey, params?: Params): string {
    const template = TABLES[this.lang][key] ?? pl[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (m, name: string) =>
      name in params ? String(params[name]) : m,
    );
  }
}
