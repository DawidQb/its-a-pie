import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { highScores, i18n, t } from '../core/services';
import type { HighScoreEntry } from '../game/highScores';
import type { StringKey } from '../i18n/i18n';
import { FONT_FAMILY, TextStyles, i18nText } from '../ui/text';
import { Button, keyboardMenu } from '../ui/widgets';

export interface HighScoresData {
  /** Index of a just-added entry to highlight. */
  highlight?: number;
}

/** Formats a score with thin spaces as thousands separators, like the HUD. */
export const formatScore = (n: number): string =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(i18n.language === 'pl' ? 'pl-PL' : 'en-GB');

export const progressLabel = (e: Pick<HighScoreEntry, 'progress'>): string =>
  e.progress === 'finished' ? t('highScores.finished') : t('results.level', { n: e.progress });

// Column x positions and alignment: rank, name, score, progress, continues, date.
const COLS: [number, number][] = [
  [250, 1],
  [275, 0],
  [660, 1],
  [700, 0],
  [880, 0.5],
  [1000, 0.5],
];
const HEADERS: (StringKey | null)[] = [
  null,
  'highScores.name',
  'results.score',
  'highScores.progress',
  'highScores.continues',
  'highScores.date',
];

/** Top-10 table (PRD §10.3), with a just-added entry highlighted. */
export class HighScoresScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.HighScores);
  }

  create(data: HighScoresData = {}): void {
    const cx = GAME_WIDTH / 2;
    this.add.rectangle(cx, GAME_HEIGHT / 2, 940, 680, 0x4a1d4f, 0.95).setStrokeStyle(6, 0xff5fb4);
    i18nText(this, cx, 70, 'highScores.title', { ...TextStyles.title, fontSize: '56px' }).setOrigin(
      0.5,
    );

    const list = highScores.list();
    if (list.length === 0) {
      i18nText(this, cx, 330, 'highScores.empty', {
        ...TextStyles.body,
        fontSize: '28px',
        wordWrap: { width: 640 },
        align: 'center',
      }).setOrigin(0.5);
    } else {
      this.drawTable(list, data.highlight ?? -1);
    }

    let leaving = false;
    const back = () => {
      if (leaving) return;
      leaving = true;
      this.scene.start(SceneKeys.Menu);
    };
    keyboardMenu(this, [new Button(this, cx, 650, 'menu.back', back, { width: 280 })]);
    this.input.keyboard?.on('keydown-ESC', back);
  }

  private drawTable(list: readonly HighScoreEntry[], highlight: number): void {
    const style = {
      fontFamily: FONT_FAMILY,
      fontStyle: '800',
      fontSize: '24px',
      color: '#ffffff',
    };
    const top = 140;
    const rowH = 44;
    HEADERS.forEach((key, c) => {
      if (!key) return;
      i18nText(this, COLS[c][0], top, key, {
        ...style,
        fontSize: '20px',
        color: '#ffd1ea',
      }).setOrigin(COLS[c][1], 0.5);
    });
    const cells: Phaser.GameObjects.Text[][] = [];
    list.forEach((_e, i) => {
      const y = top + 42 + i * rowH;
      const isNew = i === highlight;
      if (isNew) {
        const bar = this.add.rectangle(GAME_WIDTH / 2, y, 880, rowH - 4, 0xff5fb4, 0.45);
        bar.setStrokeStyle(3, 0xffe14f);
        this.tweens.add({ targets: bar, alpha: 0.6, duration: 900, yoyo: true, repeat: -1 });
      } else if (i % 2 === 0) {
        this.add.rectangle(GAME_WIDTH / 2, y, 880, rowH - 4, 0xffffff, 0.06);
      }
      const color = isNew ? '#ffe14f' : i < 3 ? '#ffd1ea' : '#ffffff';
      cells.push(
        COLS.map(([x, ox]) => this.add.text(x, y, '', { ...style, color }).setOrigin(ox, 0.5)),
      );
    });
    const fill = () =>
      list.forEach((e, i) => {
        const values = [
          `${i + 1}.`,
          e.name,
          formatScore(e.score),
          progressLabel(e),
          String(e.continues),
          formatDate(e.date),
        ];
        cells[i].forEach((cell, c) => cell.setText(values[c]));
      });
    fill();
    const off = i18n.events.on('change', fill);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  }
}
