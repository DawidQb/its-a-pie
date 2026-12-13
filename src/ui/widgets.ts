import Phaser from 'phaser';
import { Img, Sfx } from '../assets/keys';
import { audio, i18n, settings, t } from '../core/services';
import type { Language } from '../core/settings';
import type { StringKey } from '../i18n/i18n';
import { TextStyles } from './text';

/** Something a keyboard menu can focus and activate. */
export interface Focusable {
  setFocus(on: boolean): void;
  activate(): void;
  /** Left/right adjustment (sliders). */
  adjust?(dir: -1 | 1): void;
}

const INK = 0x3b1033;

/** Pill button with a live-translated label. */
export class Button extends Phaser.GameObjects.Container implements Focusable {
  private readonly bg: Phaser.GameObjects.Image;
  private readonly label: Phaser.GameObjects.Text;
  private key: StringKey;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    key: StringKey,
    private readonly onClick: () => void,
    opts: { width?: number; fontSize?: number } = {},
  ) {
    super(scene, x, y);
    this.key = key;
    const w = opts.width ?? 320;
    this.bg = scene.add.image(0, 0, 'ui-button').setDisplaySize(w, 84 * (w / 320) ** 0.3);
    this.label = scene.add
      .text(0, -3, t(key), { ...TextStyles.body, fontSize: `${opts.fontSize ?? 34}px` })
      .setOrigin(0.5);
    this.add([this.bg, this.label]);
    this.setSize(this.bg.displayWidth, this.bg.displayHeight);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerover', () => this.setFocus(true));
    this.on('pointerout', () => this.setFocus(false));
    this.on('pointerup', () => this.activate());
    const off = i18n.events.on('change', () => this.label.setText(t(this.key)));
    this.once(Phaser.GameObjects.Events.DESTROY, off);
    scene.add.existing(this);
  }

  setLabel(key: StringKey): void {
    this.key = key;
    this.label.setText(t(key));
  }

  setFocus(on: boolean): void {
    this.setScale(on ? 1.07 : 1);
    this.bg.setTint(on ? 0xffe0f0 : 0xffffff);
  }

  activate(): void {
    audio().playSfx(Sfx.Click);
    this.onClick();
  }
}

/** Volume row: label, on/off toggle, −, 5 segments, +. Writes settings directly. */
export class VolumeRow extends Phaser.GameObjects.Container implements Focusable {
  private readonly label: Phaser.GameObjects.Text;
  private readonly toggle: Phaser.GameObjects.Text;
  private readonly segments: Phaser.GameObjects.Rectangle[];
  private readonly focusBg: Phaser.GameObjects.Rectangle;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly bus: 'music' | 'sfx',
  ) {
    super(scene, x, y);
    const style = { ...TextStyles.body, fontSize: '28px' };
    this.focusBg = scene.add.rectangle(0, 0, 640, 60, 0xffffff, 0.15).setVisible(false);
    this.label = scene.add.text(-300, 0, '', style).setOrigin(0, 0.5);
    this.toggle = scene.add
      .text(-40, 0, '', { ...style, color: '#ffe14f' })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    const minus = scene.add
      .text(30, 0, '−', { ...style, fontSize: '40px' })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    const plus = scene.add
      .text(290, 0, '+', { ...style, fontSize: '40px' })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.segments = Array.from({ length: 5 }, (_, i) =>
      scene.add
        .rectangle(75 + i * 40, 0, 32, 32, 0xff5fb4)
        .setStrokeStyle(4, INK)
        .setInteractive({ useHandCursor: true }),
    );
    this.toggle.on('pointerup', () => this.activate());
    minus.on('pointerup', () => this.adjust(-1));
    plus.on('pointerup', () => this.adjust(1));
    this.segments.forEach((s, i) => s.on('pointerup', () => this.setStep(i + 1)));
    this.add([this.focusBg, this.label, this.toggle, minus, ...this.segments, plus]);

    const offA = settings.events.on('change', () => this.refresh());
    const offB = i18n.events.on('change', () => this.refresh());
    this.once(Phaser.GameObjects.Events.DESTROY, () => (offA(), offB()));
    this.refresh();
    scene.add.existing(this);
  }

  private get isOn(): boolean {
    return this.bus === 'music' ? settings.get().musicOn : settings.get().sfxOn;
  }

  private get volume(): number {
    return this.bus === 'music' ? settings.get().musicVolume : settings.get().sfxVolume;
  }

  /** Sets the volume in whole steps of 1/5 (0..5), so values never drift off the grid. */
  private setStep(step: number): void {
    const v = Phaser.Math.Clamp(Math.round(step), 0, 5) / 5;
    if (this.bus === 'music') settings.update({ musicVolume: v, musicOn: v > 0 });
    else settings.update({ sfxVolume: v, sfxOn: v > 0 });
    audio().playSfx(Sfx.Click);
  }

  private refresh(): void {
    this.label.setText(t(this.bus === 'music' ? 'settings.music' : 'settings.sfx'));
    this.toggle.setText(t(this.isOn ? 'settings.on' : 'settings.off'));
    const filled = Math.round(this.volume * 5);
    this.segments.forEach((s, i) =>
      s.setFillStyle(i < filled ? 0xff5fb4 : 0x5a3355, this.isOn ? 1 : 0.45),
    );
  }

  setFocus(on: boolean): void {
    this.focusBg.setVisible(on);
  }

  activate(): void {
    if (this.bus === 'music') settings.update({ musicOn: !this.isOn });
    else settings.update({ sfxOn: !this.isOn });
    audio().playSfx(Sfx.Click);
  }

  adjust(dir: -1 | 1): void {
    this.setStep(Math.round(this.volume * 5) + dir);
  }
}

/** PL / EN flags; the current language is highlighted. */
export class LanguageSwitch extends Phaser.GameObjects.Container implements Focusable {
  private readonly flags: [Language, Phaser.GameObjects.Image][];
  private readonly focusBg: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.focusBg = scene.add.rectangle(0, 0, 200, 64, 0xffffff, 0.15).setVisible(false);
    this.flags = (
      [
        ['pl', Img.FlagPl],
        ['en', Img.FlagEn],
      ] as [Language, string][]
    ).map(([lang, key], i) => {
      const img = scene.add.image(-45 + i * 90, 0, key).setInteractive({ useHandCursor: true });
      img.on('pointerup', () => {
        audio().playSfx(Sfx.Click);
        i18n.setLanguage(lang);
      });
      return [lang, img];
    });
    this.add([this.focusBg, ...this.flags.map(([, f]) => f)]);
    const off = i18n.events.on('change', () => this.refresh());
    this.once(Phaser.GameObjects.Events.DESTROY, off);
    this.refresh();
    scene.add.existing(this);
  }

  private refresh(): void {
    for (const [lang, img] of this.flags) {
      const on = i18n.language === lang;
      img.setAlpha(on ? 1 : 0.45).setScale(on ? 1.1 : 0.9);
    }
  }

  setFocus(on: boolean): void {
    this.focusBg.setVisible(on);
  }

  activate(): void {
    audio().playSfx(Sfx.Click);
    i18n.setLanguage(i18n.language === 'pl' ? 'en' : 'pl');
  }

  adjust(): void {
    this.activate();
  }
}

/**
 * Keyboard navigation for a list of focusables: Up/Down (W/S) move, Enter/Space activate,
 * Left/Right (A/D) adjust. Mouse and touch work through the widgets themselves.
 */
export function keyboardMenu(scene: Phaser.Scene, items: Focusable[], start = 0): () => void {
  let index = start;
  const focus = (i: number) => {
    items[index]?.setFocus(false);
    index = (i + items.length) % items.length;
    items[index].setFocus(true);
  };
  focus(start);
  const kb = scene.input.keyboard!;
  const move = (d: number) => () => {
    audio().playSfx(Sfx.Click, { volume: 0.4 });
    focus(index + d);
  };
  const adjust = (d: -1 | 1) => () => items[index].adjust?.(d);
  // Ignore auto-repeat: a key held from gameplay must not click a button that just appeared.
  const activate = (e?: KeyboardEvent) => {
    if (!e?.repeat) items[index].activate();
  };
  const bindings: [string, (e?: KeyboardEvent) => void][] = [
    ['keydown-UP', move(-1)],
    ['keydown-W', move(-1)],
    ['keydown-DOWN', move(1)],
    ['keydown-S', move(1)],
    ['keydown-LEFT', adjust(-1)],
    ['keydown-A', adjust(-1)],
    ['keydown-RIGHT', adjust(1)],
    ['keydown-D', adjust(1)],
    ['keydown-ENTER', activate],
    ['keydown-SPACE', activate],
  ];
  bindings.forEach(([e, fn]) => kb.on(e, fn));
  const dispose = () => bindings.forEach(([e, fn]) => kb.off(e, fn));
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, dispose);
  return dispose;
}
