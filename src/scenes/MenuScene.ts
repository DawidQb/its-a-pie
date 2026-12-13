import Phaser from 'phaser';
import { Img, Music, Sfx } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { audio, i18n, settings, t } from '../core/services';
import type { Language } from '../core/settings';
import { createLogo } from '../ui/logo';
import { TextStyles, i18nText } from '../ui/text';

/**
 * Main menu placeholder. The real menu and settings screen come in ticket #10; this one is
 * enough to start a game and to exercise language and audio settings.
 */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Menu);
  }

  create(): void {
    this.starting = false;
    createLogo(this, GAME_WIDTH / 2, 170).setScale(0.82);

    const play = this.add
      .image(GAME_WIDTH / 2, 360, 'ui-button')
      .setInteractive({ useHandCursor: true });
    i18nText(this, play.x, play.y - 4, 'menu.play', {
      ...TextStyles.body,
      fontSize: '44px',
    }).setOrigin(0.5);
    play.on('pointerdown', () => this.startGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());

    i18nText(this, GAME_WIDTH / 2, 430, 'menu.pressToPlay', {
      ...TextStyles.body,
      fontSize: '24px',
    }).setOrigin(0.5);

    this.addLanguageFlags();
    this.addAudioToggles();
    i18nText(this, GAME_WIDTH / 2, GAME_HEIGHT - 30, 'debug.fontSample', {
      ...TextStyles.body,
      fontSize: '20px',
      strokeThickness: 0,
      color: '#ffd1ea',
    }).setOrigin(0.5);

    audio().playMusic(Music.Menu);
  }

  private starting = false;

  private startGame(): void {
    if (this.starting) return;
    this.starting = true;
    audio().playSfx(Sfx.Confirm);
    this.scene.start(SceneKeys.Game, { level: 1 });
  }

  private addLanguageFlags(): void {
    const flags: [Language, string][] = [
      ['pl', Img.FlagPl],
      ['en', Img.FlagEn],
    ];
    flags.forEach(([lang, key], i) => {
      const flag = this.add
        .image(GAME_WIDTH - 140 + i * 90, 50, key)
        .setInteractive({ useHandCursor: true });
      const refresh = () =>
        flag
          .setAlpha(i18n.language === lang ? 1 : 0.45)
          .setScale(i18n.language === lang ? 1.1 : 0.9);
      refresh();
      const off = i18n.events.on('change', refresh);
      flag.once(Phaser.GameObjects.Events.DESTROY, off);
      flag.on('pointerdown', () => {
        audio().playSfx(Sfx.Click);
        i18n.setLanguage(lang);
      });
    });
  }

  private addAudioToggles(): void {
    const toggle = (y: number, label: () => string, onClick: () => void) => {
      const text = this.add
        .text(GAME_WIDTH / 2, y, label(), { ...TextStyles.body, fontSize: '26px' })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      text.on('pointerdown', () => {
        onClick();
        audio().playSfx(Sfx.Click);
      });
      const refresh = () => text.setText(label());
      const offA = settings.events.on('change', refresh);
      const offB = i18n.events.on('change', refresh);
      text.once(Phaser.GameObjects.Events.DESTROY, () => (offA(), offB()));
    };
    const onOff = (on: boolean) => t(on ? 'settings.on' : 'settings.off');
    toggle(
      500,
      () => `${t('settings.music')}: ${onOff(settings.get().musicOn)}`,
      () => settings.update({ musicOn: !settings.get().musicOn }),
    );
    toggle(
      545,
      () => `${t('settings.sfx')}: ${onOff(settings.get().sfxOn)}`,
      () => settings.update({ sfxOn: !settings.get().sfxOn }),
    );
  }
}
