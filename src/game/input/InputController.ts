import Phaser from 'phaser';
import { installKeyState, isHeld } from './keyState';

export interface Vec {
  x: number;
  y: number;
}

/**
 * Turns devices into game actions: move, shoot, bomb, pause. Keyboard now; touch controls
 * plug in through `setTouchTarget`, `queueBomb`, `queuePause` and `autoFire`.
 */
export class InputController {
  /** Shoot all the time (touch devices). */
  autoFire = false;
  private touchTarget: Vec | null = null;
  private bombQueued = false;
  private pauseQueued = false;
  constructor(scene: Phaser.Scene) {
    installKeyState();
    const kb = scene.input.keyboard!;
    // Stop the page from scrolling on arrows/space; state itself comes from keyState.
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    const onBomb = () => (this.bombQueued = true);
    const onPause = () => (this.pauseQueued = true);
    kb.on('keydown-B', onBomb);
    kb.on('keydown-X', onBomb);
    kb.on('keydown-P', onPause);
    kb.on('keydown-ESC', onPause);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      kb.off('keydown-B', onBomb);
      kb.off('keydown-X', onBomb);
      kb.off('keydown-P', onPause);
      kb.off('keydown-ESC', onPause);
    });
  }

  /** Where a touch drag wants Żelka to be, or null when not dragging. */
  get target(): Vec | null {
    return this.touchTarget;
  }

  /** Movement direction, length at most 1 (diagonals are normalised). */
  get move(): Vec {
    const x = (isHeld('ArrowRight', 'KeyD') ? 1 : 0) - (isHeld('ArrowLeft', 'KeyA') ? 1 : 0);
    const y = (isHeld('ArrowDown', 'KeyS') ? 1 : 0) - (isHeld('ArrowUp', 'KeyW') ? 1 : 0);
    const len = Math.hypot(x, y);
    return len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
  }

  get shoot(): boolean {
    return this.autoFire || isHeld('Space');
  }

  setTouchTarget(v: Vec | null): void {
    this.touchTarget = v;
  }

  queueBomb(): void {
    this.bombQueued = true;
  }

  queuePause(): void {
    this.pauseQueued = true;
  }

  /** True once per bomb press. */
  consumeBomb(): boolean {
    const v = this.bombQueued;
    this.bombQueued = false;
    return v;
  }

  /** True once per pause press. */
  consumePause(): boolean {
    const v = this.pauseQueued;
    this.pauseQueued = false;
    return v;
  }

  /** Drops presses that happened while the game wasn't listening (e.g. paused). */
  clear(): void {
    this.bombQueued = false;
    this.pauseQueued = false;
  }
}
