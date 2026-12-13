import type Phaser from 'phaser';
import type { AssetManifest } from '../assets/manifest';
import { AudioManager } from '../audio/AudioManager';
import { I18n, type Params, type StringKey } from '../i18n/i18n';
import { HighScores } from '../game/highScores';
import { Settings } from './settings';
import { SafeStorage } from './storage';

/** Game-wide services. Storage, settings and i18n exist from module load; audio after Boot. */
export const storage = new SafeStorage();
export const settings = new Settings(storage);
export const i18n = new I18n(settings.get().language);
export const highScores = new HighScores(storage);

// Keep i18n and settings in step: switching language anywhere saves it.
settings.events.on('change', ({ data }) => i18n.setLanguage(data.language));
i18n.events.on('change', (language) => settings.update({ language }));

export const t = (key: StringKey, params?: Params): string => i18n.t(key, params);

let audioManager: AudioManager | null = null;

export function initAudio(game: Phaser.Game, manifest: AssetManifest): AudioManager {
  audioManager ??= new AudioManager(game, settings, manifest);
  return audioManager;
}

export function audio(): AudioManager {
  if (!audioManager) throw new Error('Audio is not initialised yet (Preload must run first)');
  return audioManager;
}
