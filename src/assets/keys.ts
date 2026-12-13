/**
 * Asset keys used by code. Each must exist in public/assets/manifest.json (checked by a test).
 *
 * Żelka is a rig of SVG parts (decision for the open question in docs/TICKETS.md): cape and
 * hair sit behind the body and are animated in code (flutter, bob, recoil), so better art can
 * replace each part independently. The victory pose is a separate single image.
 */
export const Img = {
  ZelkaBody: 'zelka-body',
  ZelkaHair: 'zelka-hair',
  ZelkaCape: 'zelka-cape',
  ZelkaVictory: 'zelka-victory',
  ShotPuff: 'shot-puff',
  BulletCream: 'bullet-cream',
  BulletRound: 'bullet-round',
  Telegraph: 'fx-telegraph',
  EnemyApple: 'enemy-apple',
  EnemyBlueberry: 'enemy-blueberry',
  EnemyPumpkin: 'enemy-pumpkin',
  EnemyCream: 'enemy-cream',
  EnemyTart: 'enemy-tart',
  Splat: 'fx-splat',
  Crumb: 'fx-crumb',
  Drop: 'fx-drop',
  Sparkle: 'fx-sparkle',
  HudHeart: 'hud-heart',
  HudHeartEmpty: 'hud-heart-empty',
  HudBomb: 'hud-bomb',
  PuTriple: 'pu-triple',
  PuRush: 'pu-rush',
  PuShield: 'pu-shield',
  PuHeart: 'pu-heart',
  PuBomb: 'pu-bomb',
  ShieldBubble: 'fx-shield-bubble',
  FlagPl: 'flag-pl',
  FlagEn: 'flag-en',
  Logo: 'logo',
  LogoPie: 'logo-pie',
  Confetti: 'fx-confetti',
} as const;

export const Sfx = {
  Shot: 'sfx-shot',
  Splat: 'sfx-splat',
  Hurt: 'sfx-hurt',
  Pickup: 'sfx-pickup',
  Bomb: 'sfx-bomb',
  ShieldPop: 'sfx-shield-pop',
  BossHit: 'sfx-boss-hit',
  BossPhase: 'sfx-boss-phase',
  BossDefeat: 'sfx-boss-defeat',
  TwelvePoints: 'sfx-twelve-points',
  Click: 'sfx-click',
  Confirm: 'sfx-confirm',
} as const;

export const Music = {
  Menu: 'music-menu',
  Level1: 'music-l1',
  Level2: 'music-l2',
  Level3: 'music-l3',
  Level3KeyChange: 'music-l3-keychange',
  Boss: 'music-boss',
  Victory: 'music-victory',
} as const;

/** Parallax layer keys per level, back to front. */
export const levelBackground = (level: 1 | 2 | 3): string[] =>
  ['sky', 'far', 'mid', 'near'].map((layer) => `bg-l${level}-${layer}`);

/** The four intro comic panels, in order (PRD §5.1). */
export const COMIC_PANELS = ['comic-1', 'comic-2', 'comic-3', 'comic-4'] as const;
