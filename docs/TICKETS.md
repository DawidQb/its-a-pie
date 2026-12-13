# It's a Pie! — v1 ticket split

This splits the [PRD](PRD.md) into 13 tickets. Each one ends in something playable or visible. Tickets are tracked as GitHub issues, and each issue has the full scope checklist.

The split is deliberately coarse because this is a small project. If a ticket turns out too big when work starts (most likely #4 or #7), split it then.

## Tickets

| # | Issue | Covers | PRD | Depends on |
|---|---|---|---|---|
| 01 | [#2 Scaffold + deploy](https://github.com/DawidQb/its-a-pie/issues/2) | Vite/TS/Phaser, 1280×720 scaling, GitHub Pages workflow | §2 | — |
| 02 | [#3 Core services](https://github.com/DawidQb/its-a-pie/issues/3) | Asset manifest + preload, storage, settings, i18n + font, audio manager | §4.2, §11–13, §15 | #2 |
| 03 | [#4 Playable core loop](https://github.com/DawidQb/its-a-pie/issues/4) | Input, Żelka movement and shooting, parallax, enemy and wave framework, 5 basic enemies, damage, hearts, splats, scoring | §3.1, §6, §7.1–7.2, §9, §10.1 | #3 |
| 04 | [#5 Power-ups + HUD](https://github.com/DawidQb/its-a-pie/issues/5) | All 5 power-ups, bomb, HUD | §7.3, §11 | #4 |
| 05 | [#6 Continue, pause, touch](https://github.com/DawidQb/its-a-pie/issues/6) | Try again/continue, pause menu with Give up, touch controls, rotate overlay | §3.2, §7.1, §10.2 | #5 |
| 06 | [#7 Bosses + Level 1](https://github.com/DawidQb/its-a-pie/issues/7) | Boss framework, level flow and tally, Countryside waves, Giant Apple Pie | §4.3, §8, §10.1 | #6 |
| 07 | [#8 Level 2: Berlin](https://github.com/DawidQb/its-a-pie/issues/8) | Waves, costume overlays, Currywurst Pie | §8, §9 | #7 |
| 08 | [#9 Level 3: Song contest](https://github.com/DawidQb/its-a-pie/issues/9) | Meringue and Shielded enemies, scoreboard, "12 points", Diva Pie | §8, §9 | #8 |
| 09 | [#10 Menus + intro comic](https://github.com/DawidQb/its-a-pie/issues/10) | Main menu, settings screen, intro comic | §4.1–4.2, §5.1 | #3 |
| 10 | [#11 Victory, results, high scores](https://github.com/DawidQb/its-a-pie/issues/11) | Victory screen, results screen, top 10, name entry | §5.2, §10.2–10.3 | #7 |
| 11 | [#12 Art](https://github.com/DawidQb/its-a-pie/issues/12) | All visual assets, through the manifest | §6, §13.1 | #3 |
| 12 | [#13 Audio](https://github.com/DawidQb/its-a-pie/issues/13) | All music and SFX, through the manifest | §13.2 | #3 |
| 13 | [#14 Polish + QA](https://github.com/DawidQb/its-a-pie/issues/14) | Performance, accessibility, tuning, device pass against PRD §16 | §15, §16 | #9, #11, #12, #13 |

## Order

- **Main line:** #2 → #3 → #4 → #5 → #6 → #7 → #8 → #9. After #7 the whole game loop (one level with a boss) is playable with placeholder art.
- **After #7:** results and high scores (#11).
- **After #3, in parallel with gameplay:** menus (#10), art (#12) and audio (#13). Art and audio need only the asset manifest.
- **Last:** Polish + QA (#14), once levels, results, art and audio are in.
- Gameplay tickets use placeholder assets, so they never wait on art or audio.

## Open questions

Settle these in the ticket where they come up.

| Question | Proposed answer | Ticket |
|---|---|---|
| Name entry on mobile: DOM input or in-game keyboard? | Hidden DOM `<input>`: native keyboard and Polish letters for free | #11 |
| Żelka's animation: frames or a rig of SVG parts? | **Decided (#3):** rig of SVG parts (cape, hair, body) animated in code, plus a separate victory pose | #3, #12 |
| L3 key change: pitch shift or separate track? | **Decided (#13):** separate track a whole tone up, same length and tempo, switched at the same position | #13 |
| Does an enemy leaving the screen break the wave-clear bonus? | **Decided (#4):** yes | #4 |
| Does play time include pauses and time before a continue? | **Decided (#4):** active play only | #4 |
| How are art and audio produced (procedural, AI tools, hand-made SVG)? | **Decided (#12):** art is SVG drawn in code (`scripts/art/`, `node scripts/gen-art.mjs`); any file can still be swapped by hand. Audio is synthesized in code too (`scripts/audio/`, `node scripts/gen-audio.mjs`, needs ffmpeg) | #12, #13 |
