//==============================================================================
// heroName.ts - the hero's name, as the player asked the Assistant to remember
// it: the "Hero name:" line of the app's instructions (AGENTS.md, section "The
// player"), or the same line in the player's language if the Assistant wrote
// it so. Room 14's sound engineer announces the hero by it.
//
// AGENTS.md is read in the app folder - the folder the Assistant edits and the
// Assistant's Settings > Instructions save to: TWEAKABLE_APP_SOURCE_DIR, set by
// Tweakable 1.7 and later (TWEAKABLE_APP_DIR is then the data folder, kept
// apart); TWEAKABLE_APP_DIR on an older core (the app folder then); else the
// working directory (a run without the core starts the server from the app
// folder). It is read again at every call: the player (or the Assistant) may
// change it at any moment, with no reload.
//==============================================================================

import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The longest name the game shows (longer ones are cut there).
 */
export const HERO_NAME_MAX = 20;

/**
 * The app folder: where AGENTS.md is.
 */
function appDir(): string {
  return process.env.TWEAKABLE_APP_SOURCE_DIR || process.env.TWEAKABLE_APP_DIR || process.cwd();
}

/**
 * The words a "Hero name:" line starts with, as an Assistant may write them in
 * the player's language: "Hero name", "Hero's name"; "Nom de l'héroïne", "Nom
 * du héros"; "Name der Heldin", "Name des Helden", "Heldenname"; "Nombre de la
 * heroína", "Nombre del héroe"; "主人公の名前", "ヒロインの名前".
 */
const LABELS = [
  String.raw`hero(?:['’]s)?\s+name`,
  String.raw`nom\s+(?:de\s+(?:mon\s+|l['’]\s*)?|du\s+)h[ée]ro(?:ïne|ine|s)?`,
  String.raw`name\s+(?:der|des|meiner|meines)\s+held(?:in|en)?|held(?:en|innen)name`,
  String.raw`nombre\s+(?:de\s+(?:la\s+|mi\s+)?|del\s+)h[ée]ro(?:e|[íi]na)`,
  String.raw`(?:主人公|ヒーロー|ヒロイン)(?:の名前|名)`,
];

/**
 * A "Hero name:" line, the name after its colon or equals sign, ASCII or
 * full-width: "- **Hero's name:** Dottie", "Nom du héros : Léo",
 * "主人公の名前：ドッティ"...
 */
const LINE = new RegExp(
  String.raw`^[\s>*_-]*(?:${LABELS.join('|')})[*_ \t\u3000]*[:=：＝][*_ \t\u3000]*(.*)$`,
  'gim',
);

/**
 * What a line with no name yet holds instead: "(none yet)", "none", "aucun",
 * "keiner", "noch keiner", "ninguno", "todavía no", "なし", "未定", "まだ"...
 */
const NO_NAME =
  /^(?:[(（].*[)）]$|(?:none|not\s+yet|aucune?|rien|pas\s+encore|(?:noch\s+)?kein(?:e|er)?|ninguno|ninguna|todavía|aún)\b|なし|無し|未定|まだ)/i;

/**
 * The name on the "Hero name:" line of `text` (AGENTS.md), cleaned up: no
 * Markdown marks or quotes around it, cut to HERO_NAME_MAX characters. Null
 * when there is no such line, or none holds a name yet ("(none yet)", empty).
 */
export function parseHeroName(text: string): string | null {
  for (const m of text.matchAll(LINE)) {
    const name = m[1]
      .replace(/[*_`]/g, '')
      .trim()
      .replace(/^["'“”„«»‘’「『\s]+|["'“”„«»‘’」』\s.。]+$/g, '')
      .replace(/\s+/g, ' ');
    if (!name || NO_NAME.test(name)) continue;
    return [...name].slice(0, HERO_NAME_MAX).join('').trim();
  }
  return null;
}

/**
 * The hero's name in the app's AGENTS.md now (null = none yet, or no
 * AGENTS.md).
 */
export function readHeroName(): string | null {
  try {
    return parseHeroName(readFileSync(path.join(appDir(), 'AGENTS.md'), 'utf8'));
  } catch {
    return null;
  }
}
