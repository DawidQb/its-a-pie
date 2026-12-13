import Phaser from 'phaser';

export interface Vec {
  x: number;
  y: number;
}

/**
 * Turns devices into game actions: move, shoot, bomb, pause. Keyboard now; touch controls
 * (ticket #6) plug in through `setTouchMove` and `autoFire`.
 */
export class InputController {
  /** Shoot all the time (touch devices). */
  autoFire = false;
  private touchMove: Vec | null = null;
  private bombQueued = false;
  private pauseQueued = false;
  private readonly keys: Record<
    'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd' | 'space',
    Phaser.Input.Keyboard.Key
  >;

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({
      up: K.UP,
      down: K.DOWN,
      left: K.LEFT,
      right: K.RIGHT,
      w: K.W,
      a: K.A,
      s: K.S,
      d: K.D,
      space: K.SPACE,
    }) as InputController['keys'];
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

  /** Movement direction, length at most 1 (diagonals are normalised). */
  get move(): Vec {
    if (this.touchMove) return this.touchMove;
    const k = this.keys;
    const x = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    const y = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
    const len = Math.hypot(x, y);
    return len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
  }

  get shoot(): boolean {
    return this.autoFire || this.keys.space.isDown;
  }

  setTouchMove(v: Vec | null): void {
    this.touchMove = v;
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
