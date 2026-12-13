/**
 * `localStorage` wrapper. If storage is unavailable (private mode, disabled cookies, quota),
 * it falls back to memory: the game keeps working, nothing is saved (PRD §15).
 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const PREFIX = 'itsapie.';

export class SafeStorage {
  private readonly memory = new Map<string, string>();
  private backend: KeyValueStore | null;

  constructor(backend: KeyValueStore | null = SafeStorage.detect()) {
    this.backend = backend;
  }

  /** True when values survive a reload. */
  get persistent(): boolean {
    return this.backend !== null;
  }

  static detect(): KeyValueStore | null {
    try {
      const ls = globalThis.localStorage;
      if (!ls) return null;
      const probe = `${PREFIX}__probe__`;
      ls.setItem(probe, '1');
      ls.removeItem(probe);
      return ls;
    } catch {
      return null;
    }
  }

  getJSON<T>(key: string): T | undefined {
    const raw = this.getRaw(PREFIX + key);
    if (raw === null) return undefined;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return undefined;
    }
  }

  setJSON(key: string, value: unknown): void {
    const raw = JSON.stringify(value);
    this.memory.set(PREFIX + key, raw);
    if (!this.backend) return;
    try {
      this.backend.setItem(PREFIX + key, raw);
    } catch {
      // Quota or a storage that went away: keep going in memory.
      this.backend = null;
    }
  }

  remove(key: string): void {
    this.memory.delete(PREFIX + key);
    try {
      this.backend?.removeItem(PREFIX + key);
    } catch {
      this.backend = null;
    }
  }

  private getRaw(fullKey: string): string | null {
    if (this.backend) {
      try {
        return this.backend.getItem(fullKey);
      } catch {
        this.backend = null;
      }
    }
    return this.memory.get(fullKey) ?? null;
  }
}
