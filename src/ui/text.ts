import Phaser from 'phaser';
import { i18n, t } from '../core/services';
import type { Params, StringKey } from '../i18n/i18n';

/** Self-hosted display font (Baloo 2, latin + latin-ext for Polish letters). */
export const FONT_FAMILY = '"Baloo 2", "Arial Rounded MT Bold", sans-serif';

export const TextStyles = {
  title: {
    fontFamily: FONT_FAMILY,
    fontStyle: '800',
    fontSize: '72px',
    color: '#ff5fb4',
    stroke: '#3b1033',
    strokeThickness: 10,
  },
  body: {
    fontFamily: FONT_FAMILY,
    fontStyle: '600',
    fontSize: '32px',
    color: '#ffffff',
    stroke: '#3b1033',
    strokeThickness: 6,
  },
  hud: {
    fontFamily: FONT_FAMILY,
    fontStyle: '800',
    fontSize: '40px',
    color: '#ffffff',
    stroke: '#3b1033',
    strokeThickness: 8,
  },
} satisfies Record<string, Phaser.Types.GameObjects.Text.TextStyle>;

/**
 * Text bound to a string key: it re-renders when the language changes and unsubscribes when
 * destroyed. Use this instead of hard-coded strings in scenes (PRD §12).
 */
export function i18nText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  key: StringKey,
  style: Phaser.Types.GameObjects.Text.TextStyle = TextStyles.body,
  params?: Params | (() => Params),
): Phaser.GameObjects.Text {
  const resolve = () => t(key, typeof params === 'function' ? params() : params);
  const text = scene.add.text(x, y, resolve(), style);
  const off = i18n.events.on('change', () => text.setText(resolve()));
  text.once(Phaser.GameObjects.Events.DESTROY, off);
  return text;
}
