import type Phaser from 'phaser';

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

const isIOS = (): boolean =>
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  // iPadOS reports itself as a Mac.
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** A tiny silent WAV (0.1 s, 8 kHz, 8-bit mono) as a data URI. */
function silentWav(): string {
  const samples = 800;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => (bytes[at + i] = c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  bytes.fill(128, 44); // 8-bit silence
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

/**
 * iPhone/iPad fixes for Web Audio:
 * - The ring/silent switch mutes Web Audio entirely. Declaring the page's audio as media
 *   playback (`navigator.audioSession`, Safari 17+) makes it play like a video does; older iOS
 *   gets the same effect from a looping silent `<audio>` element started on the first tap.
 * - iOS can leave the AudioContext "suspended" or "interrupted" (screen lock, a call, another
 *   app's audio); any tap or key resumes it.
 * Call right after the game is created (before anything can play).
 */
export function setupMobileAudio(game: Phaser.Game): void {
  const nav = navigator as AudioSessionNavigator;
  const hasSession = !!nav.audioSession;
  if (hasSession) {
    try {
      nav.audioSession!.type = 'playback';
    } catch {
      // Not allowed here; the silent-switch fix just won't apply.
    }
  }
  const needsSilentTrack = isIOS() && !hasSession;
  let silent: HTMLAudioElement | null = null;

  const kick = (): void => {
    const ctx = (game.sound as Partial<Phaser.Sound.WebAudioSoundManager>).context;
    if (ctx && ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => {});
    if (needsSilentTrack) {
      if (!silent) {
        silent = new Audio(silentWav());
        silent.loop = true;
        silent.setAttribute('playsinline', '');
      }
      if (silent.paused) void silent.play().catch(() => {});
    }
  };
  for (const type of ['touchend', 'mouseup', 'keydown'])
    window.addEventListener(type, kick, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silent?.pause();
    else kick();
  });
}
