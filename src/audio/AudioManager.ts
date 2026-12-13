import Phaser from 'phaser';
import type { AssetManifest } from '../assets/manifest';
import { variantKey } from '../assets/manifest';
import type { Settings } from '../core/settings';

type Playable = Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound;

interface Fade {
  sound: Playable;
  from: number;
  to: number;
  elapsed: number;
  duration: number;
  stopAtEnd: boolean;
}

export interface MusicOptions {
  /** Crossfade length in ms. */
  fade?: number;
  /** Defaults to the manifest's "loop" flag. */
  loop?: boolean;
  /** Keep playback position when switching from a track (e.g. a key-change stem). */
  syncPosition?: boolean;
}

/**
 * Music and SFX on separate "buses": every sound's volume is its own volume times the bus
 * level from settings. Handles mobile unlock (music requested before the first tap starts
 * once audio unlocks), crossfades and pause/resume.
 */
export class AudioManager {
  private music: Playable | null = null;
  private musicKey: string | null = null;
  private pendingMusic: { key: string; opts: MusicOptions } | null = null;
  private fades: Fade[] = [];
  private musicPaused = false;

  constructor(
    private readonly game: Phaser.Game,
    private readonly settings: Settings,
    private readonly manifest: AssetManifest,
  ) {
    game.events.on(Phaser.Core.Events.STEP, (_t: number, delta: number) => this.step(delta));
    settings.events.on('change', () => this.applyVolumes());
    this.sound.once(Phaser.Sound.Events.UNLOCKED, () => {
      if (this.pendingMusic) {
        const { key, opts } = this.pendingMusic;
        this.pendingMusic = null;
        this.playMusic(key, opts);
      }
    });
  }

  private get sound(): Phaser.Sound.BaseSoundManager {
    return this.game.sound;
  }

  get locked(): boolean {
    return this.sound.locked;
  }

  get currentMusic(): string | null {
    return this.musicKey;
  }

  playMusic(key: string, opts: MusicOptions = {}): void {
    if (this.musicKey === key && this.music?.isPlaying) return;
    if (this.sound.locked) {
      this.pendingMusic = { key, opts };
      this.musicKey = key;
      return;
    }
    if (!this.game.cache.audio.exists(key)) {
      console.warn(`[audio] missing music "${key}"`);
      return;
    }
    const fade = opts.fade ?? 800;
    const entry = this.manifest.audio[key];
    const loop = opts.loop ?? (entry && 'file' in entry ? (entry.loop ?? false) : false);
    const previous = this.music;
    const seek = opts.syncPosition && previous ? previous.seek : 0;
    if (previous) this.fadeTo(previous, 0, fade, true);

    const next = this.sound.add(key, { loop, volume: 0 }) as Playable;
    next.play({ seek });
    this.music = next;
    this.musicKey = key;
    this.musicPaused = false;
    this.fadeTo(next, this.settings.musicLevel, fade, false);
  }

  stopMusic(fade = 600): void {
    this.pendingMusic = null;
    this.musicKey = null;
    if (this.music) this.fadeTo(this.music, 0, fade, true);
    this.music = null;
  }

  pauseMusic(): void {
    if (this.music?.isPlaying) {
      this.music.pause();
      this.musicPaused = true;
    }
  }

  resumeMusic(): void {
    if (this.music && this.musicPaused) {
      this.music.resume();
      this.musicPaused = false;
    }
  }

  /** Plays a sound effect. Entries with variants pick one at random. */
  playSfx(key: string, opts: { volume?: number; detune?: number; rate?: number } = {}): void {
    const level = this.settings.sfxLevel * (opts.volume ?? 1);
    if (level <= 0 || this.sound.locked) return;
    const entry = this.manifest.audio[key];
    const loaderKey =
      entry && 'variants' in entry
        ? variantKey(key, Math.floor(Math.random() * entry.variants.length))
        : key;
    if (!this.game.cache.audio.exists(loaderKey)) return;
    this.sound.play(loaderKey, { volume: level, detune: opts.detune ?? 0, rate: opts.rate ?? 1 });
  }

  private applyVolumes(): void {
    if (!this.music) return;
    const target = this.settings.musicLevel;
    const fade = this.fades.find((f) => f.sound === this.music);
    if (fade) fade.to = target;
    else this.music.setVolume(target);
  }

  private fadeTo(sound: Playable, to: number, duration: number, stopAtEnd: boolean): void {
    this.fades = this.fades.filter((f) => f.sound !== sound);
    if (duration <= 0) {
      this.finishFade({ sound, from: to, to, elapsed: 0, duration: 0, stopAtEnd });
      return;
    }
    this.fades.push({ sound, from: sound.volume, to, elapsed: 0, duration, stopAtEnd });
  }

  private finishFade(f: Fade): void {
    f.sound.setVolume(f.to);
    if (f.stopAtEnd) {
      f.sound.stop();
      f.sound.destroy();
    }
  }

  private step(delta: number): void {
    if (this.fades.length === 0) return;
    const done: Fade[] = [];
    for (const f of this.fades) {
      f.elapsed += delta;
      const p = Math.min(1, f.elapsed / f.duration);
      f.sound.setVolume(f.from + (f.to - f.from) * p);
      if (p >= 1) done.push(f);
    }
    this.fades = this.fades.filter((f) => !done.includes(f));
    done.forEach((f) => this.finishFade(f));
  }
}
