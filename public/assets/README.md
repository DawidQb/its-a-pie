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

## Placeholders

The current files are generated placeholders:

```sh
node scripts/gen-placeholder-art.mjs    # SVGs
node scripts/gen-placeholder-audio.mjs  # MP3s (needs ffmpeg)
```

Re-running these overwrites the files, so don't run them after real art or audio has replaced them.
