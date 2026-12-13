import { describe, expect, it } from 'vitest';
import { SafeStorage, type KeyValueStore } from '../src/core/storage';

class MapStore implements KeyValueStore {
  map = new Map<string, string>();
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

describe('SafeStorage', () => {
  it('round-trips JSON through the backend with a prefix', () => {
    const backend = new MapStore();
    const s = new SafeStorage(backend);
    s.setJSON('a', { x: 1 });
    expect(backend.map.get('itsapie.a')).toBe('{"x":1}');
    expect(new SafeStorage(backend).getJSON('a')).toEqual({ x: 1 });
    expect(s.persistent).toBe(true);
  });

  it('works in memory when storage is unavailable', () => {
    const s = new SafeStorage(null);
    expect(s.persistent).toBe(false);
    s.setJSON('a', 5);
    expect(s.getJSON('a')).toBe(5);
    s.remove('a');
    expect(s.getJSON('a')).toBeUndefined();
  });

  it('survives a backend that throws (quota, disabled storage)', () => {
    const throwing: KeyValueStore = {
      getItem: () => {
        throw new Error('nope');
      },
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {
        throw new Error('nope');
      },
    };
    const s = new SafeStorage(throwing);
    expect(() => s.setJSON('a', 1)).not.toThrow();
    expect(s.getJSON('a')).toBe(1);
    expect(s.persistent).toBe(false);
  });

  it('ignores corrupt JSON', () => {
    const backend = new MapStore();
    backend.setItem('itsapie.bad', '{oops');
    expect(new SafeStorage(backend).getJSON('bad')).toBeUndefined();
  });

  it('detect() returns null without localStorage (node)', () => {
    expect(SafeStorage.detect()).toBeNull();
  });
});
