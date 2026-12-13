import { i18n, t } from '../core/services';

/** Matches phones and tablets held upright: the game is landscape only (PRD §3.2). */
export const PORTRAIT_QUERY = '(orientation: portrait) and (pointer: coarse)';

/** Fills the DOM "rotate your device" overlay with live-translated text. */
export function initRotateOverlay(): MediaQueryList {
  const text = document.getElementById('rotate-text');
  const render = () => {
    if (text) text.textContent = t('rotate.text');
  };
  render();
  i18n.events.on('change', render);
  return window.matchMedia(PORTRAIT_QUERY);
}
