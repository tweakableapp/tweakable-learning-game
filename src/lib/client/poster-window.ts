//==============================================================================
// poster-window.ts - how room 5's concert poster opens: in its OWN window, a
// real window of the operating system, over the game (GiantBanner.svelte asks
// the app's main process for it: electron/game.cjs; the window shows the page
// src/routes/poster). Without a real window (a plain browser: the tests), the
// poster shows over the game picture instead - with the same rules.
//
// `closable: false` = the poster's × close button is OUT OF ORDER, on purpose:
// room 5's lesson - the interface of a Tweakable application can be changed
// too, not only its world. As shipped, nothing closes the poster, and the
// room's door stays shut while it is open.
//==============================================================================

import type { Text } from '$lib/game/rooms';

/**
 * What the hero reads at the room's door while the poster is open.
 */
export const DOOR_SHUT_BY_POSTER: Text = {
  en: 'Shut. It will not open as long as the poster’s window is open.',
  fr: 'Fermée. Elle ne s’ouvrira pas tant que la fenêtre de l’affiche est ouverte.',
  de: 'Zu. Sie geht nicht auf, solange das Fenster des Plakats offen ist.',
  es: 'Cerrada. No se abrirá mientras la ventana del póster esté abierta.',
  ja: '閉まっています。ポスターのウィンドウが開いている間は開きません。',
};

export const POSTER_WINDOW = {
  /**
   * Whether its × close button works (false = out of order: the window's ×
   * is disabled, and a close is refused).
   */
  closable: false,
  /**
   * Its size, in pixels (the window's inside).
   */
  width: 560,
  height: 460,
};
