//==============================================================================
// door-code.ts - room 13's stage door: whether the code typed in its keypad
// (the room's 'keypad' thing, its `code`) is tonight's code. Tonight's code is
// only on the band's web page, https://quest.tweakable.app - this game holds
// just its fingerprint (SHA-256), so the code cannot be read here: the
// Assistant has to fetch the page, and it reaches only the sites the player
// allows (the room's lesson: Settings > Containment > Allowed hosts).
//==============================================================================

import type { Text } from '$lib/game/rooms';

/**
 * Why the stage door is shut (GameView.svelte: setDoorShut). The hero reads
 * the keypad's words at the door instead (engine.ts: KEYPAD_ASKS): one bubble
 * from the keypad to the door.
 */
export const DOOR_SHUT_BY_KEYPAD: Text = {
  en: 'Locked. The keypad wants tonight’s code.',
  fr: 'Verrouillée. Le clavier veut le code de ce soir.',
  de: 'Abgeschlossen. Das Tastenfeld will den Code für heute Abend.',
  es: 'Cerrada. El teclado numérico pide el código de esta noche.',
  ja: '鍵がかかってる。キーパッドが今夜のコードを求めてる。',
};

/**
 * SHA-256 of tonight's code, as `normalize` writes it.
 */
const DOOR_CODE_SHA256 = '6e9f1b93585f4f57b43cb421ae79c07a7555e86efd19275d102eb1faaa5d84ea';

/**
 * Tonight's code as compared: upper case, curly apostrophes made straight, one
 * space between words, none around.
 */
function normalize(code: string | undefined): string {
  return (code ?? '')
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

/**
 * Whether `code` is tonight's code (case, spaces and the kind of apostrophe do
 * not matter). False when the browser cannot hash (no secure context).
 */
export async function isDoorCode(code: string | undefined): Promise<boolean> {
  const typed = normalize(code);
  if (!typed || typeof crypto === 'undefined' || !crypto.subtle) return false;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(typed));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return hex === DOOR_CODE_SHA256;
}
