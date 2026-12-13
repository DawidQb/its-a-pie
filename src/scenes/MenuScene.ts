import Phaser from 'phaser';
import { Music } from '../assets/keys';
import { GAME_WIDTH, SceneKeys } from '../config';
import { audio } from '../core/services';
import { Player } from '../game/entities/Player';
import type { IntroData } from './IntroScene';
import { createLogo } from '../ui/logo';
import { Button, LanguageSwitch, keyboardMenu } from '../ui/widgets';

/**
 * Main menu (PRD §4.1): logo, Żelka flying in place, Play / Watch intro / High scores /
 * Settings, and the PL/EN flags always visible. Arrow keys or W/S move, Space or Enter picks.
 */
export class MenuScene extends Phaser.Scene {
  private zelka!: Player;
  private leaving = false;

  constructor() {
    super(SceneKeys.Menu);
  }

  create(): void {
    this.leaving = false;
    createLogo(this, GAME_WIDTH / 2, 150).setScale(0.72);

    this.zelka = new Player(this, 250, 470).setScale(1.3);
    this.tweens.add({
      targets: this.zelka,
      y: 440,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    const go = (fn: () => void) => () => {
      if (this.leaving) return;
      this.leaving = true;
      fn();
    };
    const intro = (then: IntroData['then']) => this.scene.start(SceneKeys.Intro, { then });
    const x = GAME_WIDTH / 2 + 120;
    const items = [
      new Button(
        this,
        x,
        345,
        'menu.play',
        go(() => intro('game')),
        { width: 380, fontSize: 40 },
      ),
      new Button(
        this,
        x,
        440,
        'menu.watchIntro',
        go(() => intro('menu')),
        { width: 380 },
      ),
      new Button(
        this,
        x,
        525,
        'menu.highScores',
        go(() => this.scene.start(SceneKeys.HighScores)),
        { width: 380 },
      ),
      new Button(
        this,
        x,
        610,
        'menu.settings',
        go(() => this.scene.start(SceneKeys.Settings)),
        {
          width: 380,
        },
      ),
    ];
    keyboardMenu(this, items);
    new LanguageSwitch(this, GAME_WIDTH - 115, 50);

    audio().playMusic(Music.Menu);
  }

  update(time: number, delta: number): void {
    this.zelka.animate(time, delta / 1000);
  }
}
