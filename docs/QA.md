# QA report (v1, ticket #14)

Run on 2026-12-13 against the production build (`npm run build`, served by `vite preview`), with
scripted Playwright sessions. The real-device checks at the end are still to do by hand.

## Acceptance criteria (PRD §16)

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Push to `main` deploys; playable on GitHub Pages | ✅ | Every merge ran `build` + `deploy` successfully; https://dawidqb.github.io/its-a-pie/ |
| 2 | Menu → intro → L1 → L2 → L3 (with bosses) → victory → results, keyboard and touch | ✅ keyboard, ✅ touch (partial) | Full unassisted keyboard run reached Victory → Results (below). Touch: Play, intro, Level 1 with drag and auto-fire, pause, give up and name entry on emulated Android and iPhone; a full touch run was not scripted |
| 3 | 7 enemy types, 3 bosses (phases), 5 power-ups behave as specified | ✅ | Unit tests (roster, waves, power-ups) + browser tests in PRs #21–#25 (every power-up, every boss phase and attack) |
| 4 | Unlimited continue restarts the level and resets the score | ✅ | PR #22, #23 tests (score back to level start, continues counted, during the boss too) |
| 5 | Top 10 persists across reloads; Polish names | ✅ | PR #28 tests; this pass: "Żółć Gęś" typed and saved in Chrome, Firefox, WebKit, Android and iPhone emulation |
| 6 | Starts in Polish; English switches every string; choice persists | ✅ | Default `pl`; `en.ts` must define every key of `pl.ts` (type-checked); switch persisted after reload in every browser. Not translated on purpose: the title and the made-up country names on the L3 scoreboard |
| 7 | Own music per level, all SFX, separate music/SFX volume | ✅ | PR #29: L1/L2/L3/boss/key-change/victory tracks playing where expected; all 12 SFX fired; volume rows in Settings and Pause |
| 8 | Replacing an art/audio file of the same name changes it without code changes | ✅ | All assets load through `manifest.json` by key; swap checked in PR #19 |

## Non-functional checks (PRD §15)

- **Length and difficulty**: _(update: levels were later shortened to 70–90 s of waves each; the bot reaches the bosses after 75.6 s, 77.2 s and 78.9 s, so a whole run is now about 6–8 min)_. Originally: a bot that aims and dodges played the whole game unassisted in
  **12.5 min** (L1 4:02, L2 4:06, L3 4:18 including bosses and tallies), **0 deaths, 4 hits**,
  129,100 points. That's inside the 12–15 min target and easy and generous, so I left the tuning as it is.
- **Performance**: steady **60 fps** (p95 frame 16.8 ms) in the busiest boss phases of all three
  bosses; **57–60 fps** with the CPU throttled 4× (Chrome on an Apple M1, with the test bot also
  running). Shots, bullets, enemies, pickups, splats and popups are pooled with caps; particle
  emitters are created once. The only per-event allocations are rare: the bomb ring and the
  telegraph markers.
- **Load time**: **2.0 s** from navigation to the menu on 20 Mbit/s with 30 ms latency and a
  cold cache (2.97 MB transferred).
- **Accessibility**: no rapid full-screen flashing (the bomb has one soft 35 % veil that fades;
  boss hits are a soft tint at most ~5×/s; the L3 stage lights sweep slowly). Enemy bullets all
  have dark outlines and bright cores, and backgrounds use soft outlines and mid-tones.
- **No `localStorage`** (access throws): the game boots, the language switch works, a run can be
  finished and the score shows in the table for the session; after a reload everything is back to
  defaults. No errors.

## Browsers and devices

| Target | How | Result |
|---|---|---|
| Chrome (desktop) | system Chrome | ✅ all flows |
| Firefox (desktop) | Playwright Firefox | ✅ boot, font, language, audio, play, pause, results, Polish name entry |
| Safari (desktop) | Playwright WebKit | ✅ same flow |
| Edge | — | Not run separately (same Chromium engine as Chrome) |
| Android Chrome | Chrome with Pixel 7 emulation, real touch events | ✅ drag, auto-fire, pause button, results, name entry |
| iOS Safari | WebKit with iPhone 15 emulation, touch taps | ✅ after a fix (below) |

**Fixed in this pass:** touch controls switched on only if `navigator.maxTouchPoints > 0` or on a
touch during play. The iPhone emulation reports 0, so the first level started without auto-fire
or the pause button until the player touched the game. Now any touch, including tapping Play
in the menu, switches to touch controls.

**Still to check by hand on real hardware:** an iPhone (Safari) and an Android phone (Chrome),
for audio unlock on the first tap, the rotate overlay, frame rate, and the on-screen keyboard
during name entry; plus Edge on Windows.
