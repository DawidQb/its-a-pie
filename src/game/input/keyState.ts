/**
 * Page-wide record of which keys are held, by `KeyboardEvent.code`. Phaser tracks keys per
 * scene, so a key pressed in one scene (e.g. Space on the menu) and still held when the game
 * scene starts would read as "up" there. This listens on the window once and survives scene
 * changes. Everything is released when the page loses focus.
 */
const held = new Set<string>();
let installed = false;

export function installKeyState(target: Window = window): void {
  if (installed) return;
  installed = true;
  target.addEventListener('keydown', (e) => held.add(e.code), true);
  target.addEventListener('keyup', (e) => held.delete(e.code), true);
  target.addEventListener('blur', () => held.clear());
}

export function isHeld(...codes: string[]): boolean {
  return codes.some((c) => held.has(c));
}

/** For tests. */
export function _setHeld(code: string, down: boolean): void {
  if (down) held.add(code);
  else held.delete(code);
}
