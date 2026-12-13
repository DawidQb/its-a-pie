import Phaser from 'phaser';
import { Img } from '../../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { TextStyles } from '../../ui/text';
import type { InputController, Vec } from './InputController';

const DRAG_AREA = GAME_WIDTH * (2 / 3);
const DEPTH = 110;
/** Registry flag so touch mode survives level changes and restarts. */
export const TOUCH_MODE_KEY = 'touchMode';

/**
 * Touch controls (PRD §3.2): drag anywhere on the left ⅔ and Żelka follows the finger's
 * movement relative to where the drag started; always-on auto-fire; bomb button with count
 * (bottom-right); pause button (top-right). Shown once the device is used with touch.
 */
export class TouchControls {
  enabled = false;
  private dragId: number | null = null;
  private dragStart: Vec = { x: 0, y: 0 };
  private playerStart: Vec = { x: 0, y: 0 };
  private readonly bombButton: Phaser.GameObjects.Container;
  private readonly bombCount: Phaser.GameObjects.Text;
  private readonly pauseButton: Phaser.GameObjects.Image;
  private readonly registry: Phaser.Data.DataManager;

  constructor(
    scene: Phaser.Scene,
    private readonly input: InputController,
    private readonly playerPos: () => Vec,
  ) {
    this.registry = scene.registry;
    const bg = scene.add.image(0, 0, 'ui-button-round');
    const icon = scene.add.image(-4, 4, Img.HudBomb).setScale(1.6);
    this.bombCount = scene.add
      .text(30, 30, '0', { ...TextStyles.hud, fontSize: '34px' })
      .setOrigin(0.5);
    this.bombButton = scene.add
      .container(GAME_WIDTH - 90, GAME_HEIGHT - 90, [bg, icon, this.bombCount])
      .setSize(120, 120)
      .setDepth(DEPTH)
      .setInteractive()
      .setVisible(false);
    this.bombButton.on('pointerdown', () => {
      input.queueBomb();
      scene.tweens.add({ targets: this.bombButton, scale: { from: 0.85, to: 1 }, duration: 150 });
    });
    this.pauseButton = scene.add
      .image(GAME_WIDTH - 50, 46, 'ui-pause')
      .setDepth(DEPTH)
      .setInteractive()
      .setVisible(false);
    this.pauseButton.on('pointerdown', () => input.queuePause());

    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.onDown, this);
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.onMove, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.onUp, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onUp, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.onDown, this);
      scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.onMove, this);
      scene.input.off(Phaser.Input.Events.POINTER_UP, this.onUp, this);
      scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onUp, this);
    });
    scene.events.on(Phaser.Scenes.Events.PAUSE, () => this.endDrag());

    const touchDevice = scene.sys.game.device.input.touch && navigator.maxTouchPoints > 0;
    if (touchDevice || scene.registry.get(TOUCH_MODE_KEY)) this.enable();
  }

  enable(): void {
    if (this.enabled) return;
    this.enabled = true;
    this.registry.set(TOUCH_MODE_KEY, true);
    this.input.autoFire = true;
    this.bombButton.setVisible(true);
    this.pauseButton.setVisible(true);
  }

  update(bombs: number): void {
    if (!this.enabled) return;
    this.bombCount.setText(String(bombs));
    this.bombButton.setAlpha(bombs > 0 ? 1 : 0.45);
  }

  setVisible(on: boolean): void {
    this.bombButton.setVisible(on && this.enabled);
    this.pauseButton.setVisible(on && this.enabled);
  }

  private onDown(pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (!pointer.wasTouch) return;
    this.enable();
    if (over.length > 0 || this.dragId !== null || pointer.x > DRAG_AREA) return;
    this.dragId = pointer.id;
    this.dragStart = { x: pointer.x, y: pointer.y };
    this.playerStart = { ...this.playerPos() };
    this.input.setTouchTarget({ ...this.playerStart });
  }

  private onMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.dragId) return;
    this.input.setTouchTarget({
      x: this.playerStart.x + (pointer.x - this.dragStart.x),
      y: this.playerStart.y + (pointer.y - this.dragStart.y),
    });
  }

  private onUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.dragId) this.endDrag();
  }

  private endDrag(): void {
    this.dragId = null;
    this.input.setTouchTarget(null);
  }
}
