import Phaser from 'phaser';
import { ASSETS_DIR, MANIFEST_KEY } from '../assets/manifest';
import { BUILD_ID, SceneKeys } from '../config';
import { FONT_FAMILY } from '../ui/text';

const FONT_SAMPLE = 'AaĄąĆćĘęŁłŃńÓóŚśŹźŻż';

/** Loads the asset manifest and the display font, then hands over to Preload. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.Boot);
  }

  preload(): void {
    this.load.json(MANIFEST_KEY, `${ASSETS_DIR}manifest.json?v=${BUILD_ID}`);
  }

  async create(): Promise<void> {
    // Phaser draws text to a canvas, so the font must be ready before any text is created.
    // Load both subsets (Polish letters live in latin-ext) and both weights.
    try {
      await Promise.all(
        ['600', '800'].map((w) => document.fonts.load(`${w} 32px ${FONT_FAMILY}`, FONT_SAMPLE)),
      );
    } catch (e) {
      console.warn('[boot] font failed to load, using fallback', e);
    }
    this.scene.start(SceneKeys.Preload);
  }
}
