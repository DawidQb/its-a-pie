/**
 * Polish strings: the default language and the source of truth for string keys.
 * Placeholders use {name} syntax.
 */
export const pl = {
  'lang.name': 'Polski',
  'loading.title': 'Ładowanie…',
  'loading.tapToStart': 'Dotknij, aby zacząć',
  'menu.play': 'Graj',
  'menu.watchIntro': 'Obejrzyj intro',
  'menu.highScores': 'Najlepsze wyniki',
  'menu.settings': 'Ustawienia',
  'menu.pressToPlay': 'Naciśnij spację lub dotknij, aby grać',
  'settings.music': 'Muzyka',
  'settings.sfx': 'Efekty dźwiękowe',
  'settings.language': 'Język',
  'settings.on': 'Wł.',
  'settings.off': 'Wył.',
  'game.score': 'Wynik',
  'game.testWave': 'Fala testowa',
  'game.waveCleared': 'Fala zaliczona! +{points}',
  'game.gameOver': 'Spróbuj jeszcze raz!',
  'game.levelTitle': 'Poziom {n} — {name}',
  'game.allWavesDone': 'Koniec fal testowych!',
  'pause.title': 'Pauza',
  'pause.resume': 'P / Esc — graj dalej',
  'game.swarmBonus': 'Cały rój! +{points}',
  'powerup.triple': 'Potrójny wir!',
  'powerup.rush': 'Cukrowy szał!',
  'powerup.shield': 'Cukrowa tarcza!',
  'powerup.heart': 'Serduszko!',
  'powerup.bomb': 'Bomba z posypką!',
  'pause.resumeButton': 'Graj dalej',
  'pause.giveUp': 'Poddaj się',
  'pause.giveUpConfirm': 'Na pewno? Kliknij znowu',
  'continue.button': 'Kontynuuj',
  'continue.info': 'Poziom zacznie się od nowa, z pełnymi serduszkami',
  'rotate.text': 'Obróć urządzenie poziomo, żeby grać!',
  'level.1': 'Wieś',
  'level.2': 'Berlin',
  'level.3': 'Finał konkursu piosenki',
  'debug.fontSample': 'Zażółć gęślą jaźń — ĄĆĘŁŃÓŚŹŻ',
} as const;

export type StringKey = keyof typeof pl;
export type Strings = Record<StringKey, string>;
