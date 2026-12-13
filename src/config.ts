/** Logical resolution. Everything in the game is laid out in these units. */
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const SceneKeys = {
  Boot: 'Boot',
  Preload: 'Preload',
  Menu: 'Menu',
  Game: 'Game',
  Pause: 'Pause',
  Settings: 'Settings',
  Intro: 'Intro',
  HighScores: 'HighScores',
  Victory: 'Victory',
  Results: 'Results',
} as const;

export const BUILD_ID = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev';
