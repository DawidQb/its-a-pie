import Phaser from 'phaser';
import { Img, Music, Sfx } from '../assets/keys';
import { GAME_WIDTH, SceneKeys } from '../config';
import { audio, highScores, i18n, t } from '../core/services';
import { MAX_NAME_LENGTH, sanitizeName } from '../game/highScores';
import { formatPlayTime, type RunSummary } from '../game/runSummary';
import { createLogo } from '../ui/logo';
import { FONT_FAMILY, TextStyles } from '../ui/text';
import { Button, keyboardMenu } from '../ui/widgets';
import { formatDate, formatScore, type HighScoresData } from './HighScoresScene';

const ROWS_X = { label: 560, value: 1100 };

/**
 * Results (PRD §10.2): made for screenshots — the title, Żelka's victory pose, a big score and
 * the breakdown. Shown after the victory and after giving up. If the score makes the top 10,
 * the player types a name (a real <input>, so Polish letters work on any keyboard).
 */
export class ResultsScene extends Phaser.Scene {
  private summary!: RunSummary;
  private nameInput: Phaser.GameObjects.DOMElement | null = null;
  private saved = false;

  constructor() {
    super(SceneKeys.Results);
  }

  /** For tests: the name field, while it's shown. */
  get nameField(): HTMLInputElement | null {
    return (this.nameInput?.node as HTMLInputElement | undefined) ?? null;
  }

  create(summary: RunSummary): void {
    this.summary = summary;
    this.saved = false;
    this.nameInput = null;
    audio().playMusic(Music.Menu);
    this.cameras.main.fadeIn(300, 42, 15, 46);

    // Left: title and Żelka. Right: score and breakdown. Bottom: name entry or buttons.
    this.add
      .rectangle(30, 30, GAME_WIDTH - 60, 660, 0x4a1d4f, 0.9)
      .setOrigin(0)
      .setStrokeStyle(6, 0xff5fb4);
    createLogo(this, 270, 120).setScale(0.5);
    const zelka = this.add.image(270, 420, Img.ZelkaVictory).setScale(1.15);
    this.tweens.add({
      targets: zelka,
      y: 405,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    const lines = this.add.container(0, 0);
    const render = () => {
      lines.removeAll(true);
      const progress =
        summary.progress === 'finished'
          ? t('results.finished')
          : t('results.reached', { n: summary.progress });
      lines.add(
        this.add
          .text(830, 70, progress, { ...TextStyles.body, fontSize: '36px', color: '#ffe14f' })
          .setOrigin(0.5),
      );
      lines.add(
        this.add
          .text(830, 120, t('results.score'), {
            ...TextStyles.body,
            fontSize: '28px',
            color: '#ffd1ea',
          })
          .setOrigin(0.5),
      );
      lines.add(
        this.add
          .text(830, 190, formatScore(summary.score), { ...TextStyles.title, fontSize: '110px' })
          .setOrigin(0.5),
      );
      const rows: [string, string][] = [
        ...summary.levels.map((l): [string, string] => [
          t('results.level', { n: l.level }),
          formatScore(l.score),
        ]),
        [t('results.hits'), String(summary.hits)],
        [t('results.continues'), String(summary.continues)],
        [t('results.time'), formatPlayTime(summary.playTimeMs)],
        [t('results.date'), formatDate(summary.date)],
      ];
      const style = {
        fontFamily: FONT_FAMILY,
        fontStyle: '800',
        fontSize: '26px',
        color: '#ffffff',
      };
      rows.forEach(([label, value], i) => {
        const y = 285 + i * 38;
        if (i % 2 === 0) lines.add(this.add.rectangle(830, y, 560, 34, 0xffffff, 0.06));
        lines.add(this.add.text(ROWS_X.label, y, label, style).setOrigin(0, 0.5));
        lines.add(this.add.text(ROWS_X.value, y, value, style).setOrigin(1, 0.5));
      });
    };
    render();
    const off = i18n.events.on('change', render);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);

    if (highScores.qualifies(summary.score)) this.askName();
    else this.showButtons(-1);
  }

  private askName(): void {
    const prompt = this.add
      .text(830, 590, t('results.newHigh'), {
        ...TextStyles.body,
        fontSize: '28px',
        color: '#ffe14f',
      })
      .setOrigin(0.5);
    const input = this.add.dom(
      700,
      645,
      'input',
      [
        'width: 340px',
        'height: 56px',
        'box-sizing: border-box',
        'padding: 0 16px',
        `font: 800 30px ${FONT_FAMILY}`,
        'color: #3b1033',
        'background: #fff4fa',
        'border: 4px solid #ff5fb4',
        'border-radius: 16px',
        'outline: none',
        'text-align: center',
      ].join(';'),
    );
    this.nameInput = input;
    const el = input.node as HTMLInputElement;
    el.type = 'text';
    el.value = highScores.lastName;
    el.maxLength = MAX_NAME_LENGTH * 2; // the cap is applied by characters below
    el.autocomplete = 'off';
    el.spellcheck = false;
    el.setAttribute('enterkeyhint', 'done');
    el.setAttribute('aria-label', t('results.newHigh'));
    // Keep only allowed characters (letters incl. Polish, digits, space, . ' ! _ -), max 12.
    el.addEventListener('input', () => {
      const v = [...el.value.normalize('NFC').replace(/[^\p{L}\p{N} .'!_-]/gu, '')]
        .slice(0, MAX_NAME_LENGTH)
        .join('');
      if (v !== el.value) el.value = v;
    });
    // Typing must not reach the game's keyboard handlers (and their preventDefault).
    el.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.repeat) save();
    });

    const save = () => {
      if (this.saved) return;
      this.saved = true;
      const name = sanitizeName(el.value);
      const rank = highScores.add({
        name,
        score: this.summary.score,
        date: this.summary.date,
        progress: this.summary.progress,
        continues: this.summary.continues,
      });
      audio().playSfx(Sfx.Confirm);
      el.blur();
      input.destroy();
      this.nameInput = null;
      button.destroy();
      prompt.setText(t('results.saved', { rank: rank + 1 }));
      this.showButtons(rank);
    };
    const button = new Button(this, 1010, 645, 'results.save', save, { width: 220, fontSize: 30 });
    // Focus after a moment, so a key held from gameplay doesn't land in the field.
    this.time.delayedCall(250, () => {
      if (!this.saved) {
        el.focus();
        el.select();
      }
    });
  }

  private showButtons(rank: number): void {
    let leaving = false;
    const go = (fn: () => void) => () => {
      if (leaving) return;
      leaving = true;
      fn();
    };
    const scores = new Button(
      this,
      700,
      648,
      'menu.highScores',
      go(() =>
        this.scene.start(SceneKeys.HighScores, { highlight: rank } satisfies HighScoresData),
      ),
      { width: 300, fontSize: 28 },
    );
    const menu = new Button(
      this,
      980,
      648,
      'results.menu',
      go(() => this.scene.start(SceneKeys.Menu)),
      {
        width: 220,
        fontSize: 28,
      },
    );
    // Wait a moment so the Enter that saved the name doesn't also press a button.
    this.time.delayedCall(300, () => keyboardMenu(this, [scores, menu]));
  }
}
