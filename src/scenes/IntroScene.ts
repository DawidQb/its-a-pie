import Phaser from 'phaser';
import { COMIC_PANELS, Sfx } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio } from '../core/services';
import type { StringKey } from '../i18n/i18n';
import { TextStyles, i18nText } from '../ui/text';
import { Button } from '../ui/widgets';

export interface IntroData {
  /** Where to go afterwards: Level 1 on a new game, or back to the menu when replayed. */
  then: 'game' | 'menu';
}

const CAPTIONS: StringKey[] = ['intro.1', 'intro.2', 'intro.3', 'intro.4'];
/** A tap or key right after a panel appears is ignored, so a double tap can't skip two. */
const MIN_PANEL_TIME = 350;

/**
 * Intro comic (PRD §5.1): four panels, each with a live-translated caption. Tap, click, Space,
 * Enter or → goes to the next panel; "Skip intro" or Esc skips the rest.
 */
export class IntroScene extends Phaser.Scene {
  private index = -1;
  private shownAt = 0;
  private done = false;
  private then: IntroData['then'] = 'menu';
  private panel: Phaser.GameObjects.Image | null = null;
  private caption: Phaser.GameObjects.Text | null = null;
  private counter!: Phaser.GameObjects.Text;

  constructor() {
    super(SceneKeys.Intro);
  }

  /** For tests: which panel (0–3) is showing. */
  get panelIndex(): number {
    return this.index;
  }

  create(data: IntroData): void {
    this.then = data?.then ?? 'menu';
    this.index = -1;
    this.done = false;
    this.panel = null;
    this.caption = null;

    // Panels go at depth 0; the caption box and buttons sit above them.
    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 80, GAME_WIDTH - 80, 120, 0x2a0f2e, 0.85)
      .setStrokeStyle(5, 0xff5fb4)
      .setDepth(5);
    this.counter = this.add
      .text(70, GAME_HEIGHT - 128, '', { ...TextStyles.body, fontSize: '20px', color: '#ffd1ea' })
      .setDepth(6);
    i18nText(this, GAME_WIDTH - 70, GAME_HEIGHT - 128, 'intro.next', {
      ...TextStyles.body,
      fontSize: '20px',
      color: '#ffd1ea',
    })
      .setOrigin(1, 0)
      .setDepth(6);
    const skip = new Button(this, GAME_WIDTH - 170, 60, 'intro.skip', () => this.finish(), {
      width: 280,
      fontSize: 26,
    }).setDepth(7);
    // The skip button handles its own taps; everywhere else a tap means "next".
    this.input.on(
      'pointerup',
      (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        if (!over.includes(skip)) this.next();
      },
    );
    const kb = this.input.keyboard;
    const onKey = (e: KeyboardEvent) => {
      if (!e.repeat) this.next();
    };
    kb?.on('keydown-SPACE', onKey);
    kb?.on('keydown-ENTER', onKey);
    kb?.on('keydown-RIGHT', onKey);
    kb?.on('keydown-ESC', () => this.finish());

    this.next(true);
  }

  private next(force = false): void {
    if (this.done) return;
    if (!force && this.time.now - this.shownAt < MIN_PANEL_TIME) return;
    if (this.index >= COMIC_PANELS.length - 1) {
      this.finish();
      return;
    }
    this.index++;
    this.shownAt = this.time.now;
    if (!force) audio().playSfx(Sfx.Click, { volume: 0.5 });

    // Cross-fade to the next panel with a slow push-in.
    const old = this.panel;
    if (old)
      this.tweens.add({ targets: old, alpha: 0, duration: 300, onComplete: () => old.destroy() });
    const img = this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, COMIC_PANELS[this.index])
      .setDepth(this.index * 0.01)
      .setAlpha(0)
      .setScale(1.02);
    this.tweens.add({ targets: img, alpha: 1, duration: 350 });
    this.tweens.add({ targets: img, scale: 1.08, duration: 9000, ease: 'Sine.Out' });
    this.panel = img;

    this.caption?.destroy();
    this.caption = i18nText(this, GAME_WIDTH / 2, GAME_HEIGHT - 72, CAPTIONS[this.index], {
      ...TextStyles.body,
      fontSize: '32px',
      align: 'center',
      wordWrap: { width: GAME_WIDTH - 160 },
    })
      .setOrigin(0.5)
      .setDepth(6);
    this.counter.setText(`${this.index + 1} / ${COMIC_PANELS.length}`);
  }

  private finish(): void {
    if (this.done) return;
    this.done = true;
    audio().playSfx(Sfx.Confirm);
    this.cameras.main.fadeOut(300, 42, 15, 46);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.then === 'game') this.scene.start(SceneKeys.Game, { level: 1 });
      else this.scene.start(SceneKeys.Menu);
    });
  }
}
