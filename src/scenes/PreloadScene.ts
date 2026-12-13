import Phaser from 'phaser';
import {
  ASSETS_DIR,
  MANIFEST_KEY,
  audioLoaderKeys,
  validateManifest,
  type AssetManifest,
} from '../assets/manifest';
import { BUILD_ID, GAME_HEIGHT, GAME_WIDTH, SceneKeys } from '../config';
import { initAudio } from '../core/services';
import { TextStyles, i18nText } from '../ui/text';

const url = (file: string) => `${ASSETS_DIR}${file}?v=${BUILD_ID}`;

/** Loads every asset listed in the manifest, with a progress bar. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Preload);
  }

  preload(): void {
    const manifest = this.cache.json.get(MANIFEST_KEY) as AssetManifest;
    const problems = validateManifest(manifest);
    if (problems.length) console.error('[preload] manifest problems:', problems);

    this.drawProgress();

    for (const [key, img] of Object.entries(manifest.images ?? {})) {
      this.load.svg(key, url(img.file), { width: img.width, height: img.height });
    }
    for (const [key, entry] of Object.entries(manifest.audio ?? {})) {
      const files = 'variants' in entry ? entry.variants : [entry.file];
      audioLoaderKeys(key, entry).forEach((k, i) => this.load.audio(k, url(files[i])));
    }
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: Phaser.Loader.File) =>
      console.warn(`[preload] failed to load ${file.key} (${file.url})`),
    );
  }

  create(): void {
    initAudio(this.game, this.cache.json.get(MANIFEST_KEY) as AssetManifest);
    this.scene.start(SceneKeys.Menu);
  }

  private drawProgress(): void {
    const w = 560;
    const h = 36;
    const x = (GAME_WIDTH - w) / 2;
    const y = GAME_HEIGHT / 2 + 20;
    i18nText(this, GAME_WIDTH / 2, y - 50, 'loading.title', TextStyles.body).setOrigin(0.5);
    const frame = this.add.graphics();
    frame
      .lineStyle(6, 0x3b1033)
      .fillStyle(0xffd1ea)
      .fillRoundedRect(x, y, w, h, h / 2);
    frame.strokeRoundedRect(x, y, w, h, h / 2);
    const bar = this.add.graphics();
    this.load.on(Phaser.Loader.Events.PROGRESS, (p: number) => {
      bar.clear();
      if (p <= 0) return;
      bar
        .fillStyle(0xff5fb4)
        .fillRoundedRect(x + 6, y + 6, Math.max(h - 12, (w - 12) * p), h - 12, (h - 12) / 2);
    });
  }
}
