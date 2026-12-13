import { describe, expect, it } from 'vitest';
import { installKeyState, isHeld } from '../src/game/input/keyState';

class FakeWindow extends EventTarget {}
const key = (type: string, code: string) => Object.assign(new Event(type), { code });

describe('keyState', () => {
  it('tracks held keys page-wide and releases all on blur', () => {
    const w = new FakeWindow();
    installKeyState(w as unknown as Window);
    w.dispatchEvent(key('keydown', 'Space'));
    w.dispatchEvent(key('keydown', 'KeyW'));
    expect(isHeld('Space')).toBe(true);
    expect(isHeld('ArrowUp', 'KeyW')).toBe(true);
    w.dispatchEvent(key('keyup', 'Space'));
    expect(isHeld('Space')).toBe(false);
    w.dispatchEvent(new Event('blur'));
    expect(isHeld('KeyW')).toBe(false);
  });
});
