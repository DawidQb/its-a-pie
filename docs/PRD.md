# It's a Pie! — Product Requirements Document

**Version:** 1.0 (v1 scope) · **Date:** 2026-12-13 · **Status:** Agreed, ready for implementation

## 1. Overview

**It's a Pie!** is a cheerful side-scrolling shooter played in the browser. The heroine **Żelka** is a pink-haired supergirl who flies left to right. She fires cotton-candy puffs from a cotton candy she holds in her hand at waves of hostile pies. Żelka stays on screen and the background scrolls to create the sense of flight.

The look and feel recall Flash games from around 2010: bright vector art, bouncy animation and silly humour. Pixel art is out of scope.

### 1.1 Audience and purpose

- Two adult players, the author and their sister, playing for nostalgia.
- Shared as a link on GitHub Pages.
- The players are demanding about **polish and charm**, not difficulty. The game is a relaxed **story mode**: easy, generous and always finishable.
- They compete by sending each other screenshots of local high scores.

### 1.2 Goals

- A complete, polished playthrough of 3 levels and 3 bosses in about 6–8 minutes.
- Works well on desktop with a keyboard and on phones and tablets with touch.
- Polish and English, with Polish as the default.
- All art, music and sound effects are made for the project and can be swapped later without code changes.
- Deploys automatically to GitHub Pages on every push to `main`.

### 1.3 Non-goals (v1)

- Online leaderboard, accounts or any backend.
- Upgrade shop, unlocks, outfits or other meta-progression.
- Outro comic or comics between levels (planned for later; see §14).
- Multiplayer.
- Pixel-art style.
- Official Eurovision logos or branding (the level uses a generic "song contest" look).

## 2. Platform and technology

| Area | Decision |
|---|---|
| Engine | Phaser 3 |
| Language | TypeScript |
| Build | Vite, output is static files |
| Hosting | GitHub Pages (Vite `base` set to `/its-a-pie/`) |
| CI/CD | GitHub Actions workflow builds and deploys on push to `main` |
| Persistence | `localStorage` only (settings and high scores) |
| Rendering | 1280×720 logical resolution, scaled to fit (letterboxed) |
| Browsers | Latest Chrome, Firefox, Safari and Edge on desktop; Safari on iOS; Chrome on Android |

## 3. Controls

### 3.1 Desktop (keyboard)

| Action | Keys |
|---|---|
| Move | Arrow keys / WASD (8 directions) |
| Shoot | Hold Space (auto-repeat) |
| Sprinkle Bomb | B / X |
| Pause | P / Esc |
| Skip comic panel | Space / Enter / click |

### 3.2 Touch

- **Move:** drag anywhere on the left ~⅔ of the screen. Żelka follows the finger's movement relative to where the drag started, so the finger never covers her.
- **Shoot:** fires automatically all the time.
- **Bomb:** on-screen button in the bottom-right corner, showing how many bombs are stored.
- **Pause:** on-screen button in the top-right corner.
- **Portrait orientation:** show a friendly "rotate your device" overlay. The game is landscape only.

The game pauses automatically when the tab loses focus or visibility.

## 4. Game structure and flow

```
Boot/Preload → Main Menu → Intro Comic (skippable) → Level 1 → Level 2 → Level 3 → Victory → Results + Name Entry → High Scores → Main Menu
```

### 4.1 Main menu

- Title logo "It's a Pie!" and an animated Żelka.
- Buttons: **Play**, **Watch intro**, **High scores**, **Settings**.
- Language switch with PL and EN flags, always visible.

### 4.2 Settings

- Music volume or on/off, and sound-effect volume or on/off, as separate controls.
- Language (PL / EN).
- All settings are saved in `localStorage`.
- On mobile, audio starts after the first tap (browser autoplay rules).

### 4.3 Level shape

- Each level has scripted waves (70–90 seconds until the boss appears), then a boss fight.
- A title card at the start of each level, e.g. "Level 2 — Berlin".
- Defeating the boss leads to a short "level cleared" tally (score, hits taken, bonus), then the next level.

## 5. Story

**Premise:** Pies have invaded the Candy Kingdom and stolen all the sugar. Żelka grabs her trusty cotton candy and flies out to get it back.

### 5.1 Intro comic (v1)

Four illustrated panels with one or two lines of text each, in PL or EN:

1. The peaceful, colourful Candy Kingdom.
2. A storm of flying pies darkens the sky and carries off the sugar.
3. Żelka grabs her cotton candy, determined.
4. "It's a pie!" She takes off toward the camera.

Players can skip panel by panel or skip the whole comic. It plays before Level 1 on a new game and can be replayed from the menu.

### 5.2 Ending (v1)

After Diva Pie is defeated, a victory screen says "The sugar is back!" with confetti and Żelka celebrating. It leads to the results screen.

## 6. Heroine: Żelka

- **Look:** a supergirl in the Flash-cartoon style, with long hot-pink hair streaming in the wind and a flowing cape.
- **Palette:** mostly pink in several shades (hot-pink hair, pastel-pink suit, magenta cape, rose-gold gummy-bear chest emblem and boots), plus accents of **purple, blue and teal**. White and dark plum are used for outlines and contrast so she reads clearly on every background.
- **Weapon:** a pink-and-white cotton candy on a stick, held forward. The shots are fluffy cotton-candy puffs.
- **Animations:** idle hover bob, hair and cape flutter, a recoil while shooting, a flash when hurt with brief invincibility, and a victory pose.
- **Hitbox:** smaller than the sprite (the core of her body), to keep the game forgiving.

## 7. Core mechanics

### 7.1 Health and continues

- Żelka has **5 hearts**. Each hit removes 1 heart and gives about 1.5 s of invincibility, shown by blinking.
- Losing all hearts shows "Try again!" and offers a **free, unlimited continue**. The current level restarts from its beginning with full hearts.
- On a continue, the score resets to what it was at the **start of that level**, and power-ups are lost.
- Result: every player can reach the ending, and a clean run scores better.

### 7.2 Shooting

- The base shot is a single cotton-candy puff that travels straight right, at about 6 shots per second.
- Shots disappear when they leave the screen.

### 7.3 Power-ups

Defeated pies sometimes drop a power-up (about 8% base chance, with guaranteed drops from certain scripted enemies). Pickups drift left and bob gently.

| Power-up | Effect | Duration |
|---|---|---|
| **Triple Swirl** | 3-way spread shot | 12 s |
| **Sugar Rush** | Fire rate ×2 | 12 s |
| **Candy Shield** | Bubble that absorbs one hit | Until hit |
| **Heart** | +1 heart (max 5; at full health gives +500 points) | Instant |
| **Sprinkle Bomb** | +1 stored bomb (max 3). Using one clears all enemy bullets and damages every enemy on screen | Stored |

- Triple Swirl and Sugar Rush stack with each other. Picking up the same one again resets its timer.
- The HUD shows the active power-ups with their remaining time.

### 7.4 Difficulty

The game is easy and generous:
- Enemy bullets are slow and few.
- Bullet patterns are telegraphed (a short flash or wind-up before firing).
- Bosses have clear phase changes.
- Waves get slightly denser over each level and across levels, but never reach bullet-hell density.

## 8. Levels

### Level 1 — Countryside

- **Setting:** sunny rolling hills, orchards, a windmill, a farmhouse with pies cooling on windowsills, fluffy clouds. 3–4 parallax layers.
- **Music:** bouncy, cheerful, upbeat.
- **Enemies:** introduces the basic roster one type at a time (see §9).
- **Boss — Giant Apple Pie:**
  - Phase 1: bobs up and down and fires slow spreads of apple slices.
  - Phase 2: its lattice crust opens and releases small apple-chunk minions.
  - Phase 3: a slow charge across the screen, telegraphed by steam puffing out.

### Level 2 — Berlin

- **Setting:** at sunset, the Fernsehturm, Brandenburg Gate, Oberbaumbrücke, the Spree, and the U-Bahn on elevated tracks. Small touches include Späti signs and flying pretzel crumbs. Parallax layers.
- **Music:** cheerful techno/electro beat.
- **Enemies:** the full basic roster, in denser and mixed waves.
- **Boss — Currywurst Pie:** a huge pie with currywurst filling sticking out, sitting in a paper tray.
  - Phase 1: lobs curry-sauce blobs in arcs.
  - Phase 2: sends out sausage slices that slowly home in on Żelka.
  - Phase 3 ("mit Pommes"): a spray of fries.

### Level 3 — Eurovision Finale (generic song contest)

- **Setting:** a giant song-contest arena with sweeping stage lights, disco balls, a crowd waving glowsticks, and confetti in flag-like made-up colours. A scoreboard in the background fills with points as pies are defeated.
- **Flavour:** clearing a wave pops up "12 points!" (EN) / "12 punktów!" (PL), alternating with "douze points!". Pies wear sequins.
- **Music:** euro-pop that changes key during the boss fight.
- **Enemies:** the full roster in sequins, plus the Level-3-only types (see §9).
- **Boss — Diva Pie** (PL: "Primadonna"): a giant glittering pie on a rising stage.
  - Phase 1: fires music-note bullet patterns.
  - Phase 2 ("Key change!"): the music shifts up a key and her attacks speed up.
  - Phase 3 ("Wind machine"): a gust pushes Żelka backward (left) while Diva Pie keeps attacking. The player must fly against the wind.

## 9. Enemy roster

| Enemy | Behaviour | HP | Points | Appears in |
|---|---|---|---|---|
| **Apple Pie** | Flies straight left | 1 | 100 | L1–L3 |
| **Blueberry Pie** | Sine-wave path | 1 | 150 | L1–L3 |
| **Pumpkin Pie** | Slow, sturdy | 5 | 300 | L1–L3 |
| **Cream Pie** | Stops and throws cream splats at Żelka (telegraphed) | 2 | 250 | L1–L3 |
| **Mini Tarts** | Swarms in formations of 5–8 | 1 | 50 each, +500 for the whole swarm | L1–L3 |
| **Meringue Pie** | Splits into 2 small meringues when hit | 3 → 1+1 | 200 + 100 each | L3 |
| **Shielded Pie** | A metal pie-tin shield blocks hits from the front; vulnerable from above, from below or to bombs | 3 | 350 | L3 |

- Each type has a distinct silhouette and colour. Level 2 and 3 variants get costume overlays (sequins in L3). Behaviour stays the same.
- Defeated pies burst into a **splat** with crumbs and filling particles, plus a small score popup.

## 10. Scoring and high scores

### 10.1 Scoring

- Enemy points as listed in §9.
- Boss defeat: 5,000 (L1), 7,500 (L2), 10,000 (L3).
- **No-hit level bonus:** +3,000 per level cleared without taking a hit.
- **Wave clear bonus:** +250 for destroying every enemy in a scripted wave.
- Heart pickup at full health: +500.
- Unused bombs at level end: +250 each.

### 10.2 Results screen

- Designed to be screenshot-friendly: large final score, Żelka's victory pose, the game title, and a breakdown (score per level, hits taken, continues used, play time, date).
- It is also shown when a player quits mid-run from the pause menu ("Give up"). The run is recorded with how far the player got (e.g. "Level 2").

### 10.3 High-score table

- The **top 10** is stored per browser in `localStorage`.
- Name entry (up to 12 characters, including Polish letters) appears when a score makes the top 10. The last name used is pre-filled.
- Each entry has name, score, date, progress reached ("Finished" / "Level N"), and continues used.
- Viewable from the main menu, with a new entry highlighted.

## 11. HUD

- Top-left: hearts (5) and stored bombs.
- Top-centre: score.
- Top-right: pause button (on touch devices), active power-ups with timers.
- Boss health bar with the boss's name during boss fights.
- Font: a rounded, bubbly display font with full Polish character support (ą, ć, ę, ł, ń, ó, ś, ź, ż). It is self-hosted, not loaded from a CDN.

## 12. Localisation

- Two languages: **Polish (default)** and **English**.
- All player-facing text lives in a single strings file per language. There are no hard-coded strings in scenes.
- The language can be switched from the main menu and pause menu, takes effect immediately and is saved.
- Comic panel text is overlaid as live text, not baked into images, so it can be translated.

## 13. Art and audio

### 13.1 Art

- Vector style (SVG), rendered to textures at load time: bright, saturated, with thick outlines in the Flash-cartoon style.
- All assets are generated for the project and stored under a clear asset directory with stable file names and a manifest. **Replacing any asset file with a better version must not require code changes.**
- Required assets:
  - Żelka (animation frames or a rig)
  - 7 enemy types plus costume variants
  - 3 bosses with their phase states
  - projectiles and enemy bullets
  - power-up icons
  - splat particles
  - 3 parallax backgrounds (3–4 layers each)
  - 4 comic panels
  - logo, UI buttons, flags, HUD icons

### 13.2 Audio

- All music and sound effects are made for the project (synthesized or generated), with no licensing concerns.
- **Music tracks (looping):** main menu, Level 1 (bouncy, cheerful), Level 2 (cheerful techno/electro), Level 3 (euro-pop, with a key change in the boss fight), boss-fight stingers or variations, victory jingle.
- **Sound effects:** cotton-candy shot, pie splat (a few variations), Żelka hurt, power-up pickup, bomb, shield pop, boss hit, boss phase change, boss defeat, "12 points!" fanfare, UI click, name-entry confirm.
- Music and sound effects have independent volume controls. Audio files are also swappable through the manifest.

## 14. Future work (post-v1)

- Comic panels between levels and an outro comic.
- More levels.
- An optional shared online leaderboard (would need a backend such as Supabase).
- Harder difficulty mode.
- Higher-quality hand-made or commissioned art and music replacing the generated assets.

## 15. Non-functional requirements

- **Performance:** steady 60 fps on a mid-range laptop and a recent phone. Object pooling for bullets, enemies and particles.
- **Load time:** under 5 s on a typical broadband connection. A loading screen with progress bar.
- **Resilience:** the game keeps working if `localStorage` is unavailable (settings and scores just aren't saved).
- **Accessibility:** no rapid full-screen flashing (stage lights in L3 stay gentle), and clear, readable bullets that contrast with backgrounds.

## 16. Acceptance criteria (v1 done when…)

1. Pushing to `main` deploys the game, and it is playable at the repository's GitHub Pages URL.
2. A player can go from the menu through the intro comic, Level 1, Level 2 and Level 3 (each with its boss) to the victory and results screens, on desktop with a keyboard and on a phone with touch.
3. All 7 enemy types, 3 bosses (with their phases) and 5 power-ups behave as specified.
4. Losing all hearts offers an unlimited continue that restarts the level and resets the score as specified.
5. The top-10 high scores persist across page reloads, and name entry supports Polish characters.
6. The game starts in Polish, the switch to English changes every player-facing string, and the choice persists.
7. Every level has its own music, all listed sound effects are present, and music and sound-effect volumes can be controlled separately.
8. Replacing an art or audio file with another file of the same name and format changes it in game without code changes.
