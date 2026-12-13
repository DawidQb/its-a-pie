# Assets

Every image and sound the game uses is listed in `manifest.json` under a stable key. Code refers
to keys only, so you can **replace any file with a better one of the same name and format** and it
shows up in game with no code changes.

- `images`: SVG files, rendered to textures at load time at `width` × `height` logical pixels
  (the game is 1280×720). Change the size in the manifest if new art needs a different size.
- `audio`: MP3 files. `loop: true` marks music that loops. An entry with `variants` is one sound
  with several random versions (e.g. pie splats).

## Żelka

Żelka is a rig of three parts animated in code: `zelka/cape.svg` and `zelka/hair.svg` are drawn
behind `zelka/body.svg`. Keep the canvas sizes so the parts line up. `zelka/victory.svg` is the
victory pose.

## How the art is made

The art is drawn in code as SVG (Flash-era cartoon style: thick dark-plum outlines, flat colours,
one shade tone, white highlights). `scripts/art/` holds one module per group (Żelka, pies, bosses,
effects, UI, backgrounds, comic) and `scripts/gen-art.mjs` writes every file and the image part of
the manifest:

```sh
node scripts/gen-art.mjs                # SVGs
node scripts/gen-audio.mjs              # MP3s (needs ffmpeg)
```

Re-running a script overwrites its files, so if you've replaced a file by hand, don't re-run it
(or remove that file's `write(...)` call first).

Music and sound effects are synthesized in code too (`scripts/audio/`): a small offline synth
(band-limited oscillators, a resonant filter, synthesized drums, delay, sidechain pumping). Songs
render a whole number of bars and wrap their tail to the start, so loops are seamless.
`music-l3-keychange` is the Level 3 song a whole tone up, with the same length and tempo, so the
game can switch to it mid-song.

Splat, crumb, drop and confetti are drawn near-white because the game tints them per pie.
Background layers tile horizontally, so their left and right edges must match.
