import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-ext-600.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { PauseScene } from './scenes/PauseScene';
import { SettingsScene } from './scenes/SettingsScene';
import { IntroScene } from './scenes/IntroScene';
import { HighScoresScene } from './scenes/HighScoresScene';
import { VictoryScene } from './scenes/VictoryScene';
import { ResultsScene } from './scenes/ResultsScene';
import { i18n } from './core/services';
import { initRotateOverlay } from './ui/rotateOverlay';
import { TOUCH_MODE_KEY } from './game/input/TouchControls';
import { setupMobileAudio } from './audio/mobileAudio';

document.documentElement.lang = i18n.language;
initRotateOverlay();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#2a0f2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { activePointers: 3 },
  render: { antialias: true, roundPixels: false },
  scene: [
    BootScene,
    PreloadScene,
    MenuScene,
    GameScene,
    PauseScene,
    SettingsScene,
    IntroScene,
    HighScoresScene,
    VictoryScene,
    ResultsScene,
  ],
  // DOM elements for the name entry field (a real <input>, so any keyboard can type Polish).
  dom: { createContainer: true },
});
setupMobileAudio(game);

// Any touch (even tapping Play in the menu) switches the game to touch controls, so phones that
// under-report touch support still get them from the first level on.
window.addEventListener('touchstart', () => game.registry.set(TOUCH_MODE_KEY, true), {
  once: true,
  passive: true,
});

// Handy for debugging in the browser console.
(window as unknown as { __game: Phaser.Game }).__game = game;
