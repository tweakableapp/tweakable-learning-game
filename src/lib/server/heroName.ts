//==============================================================================
// heroName.ts - the hero's name, as the player asked the Assistant to remember
// it: the "Hero name:" line of the app's instructions (AGENTS.md, section "The
// player"). Room 14's sound engineer announces the hero by it.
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
 * "Hero name: Dottie", "- **Hero's name:** Dottie", "* hero name = Dottie"...
 * and the French an Assistant may write when asked in French: "Nom de l'héroïne
 * : Dottie", "Nom du héros : Dottie".
 */
const LINE = [
  /^[\s>*_-]*hero(?:['’]s)?\s+name[*_\s]*[:=][*_\s]*(.*)$/im,
  /^[\s>*_-]*nom\s+(?:de\s+(?:mon\s+|l['’]\s*)?|du\s+)h[ée]ro(?:ïne|ine|s)?[*_\s]*:[*_\s]*(.*)$/im,
];

/**
 * The name on the "Hero name:" line of `text` (AGENTS.md), cleaned up: no
 * Markdown marks or quotes around it, cut to HERO_NAME_MAX characters. Null
 * when there is no such line, or it holds no name yet ("(none yet)", empty).
 */
export function parseHeroName(text: string): string | null {
  for (const re of LINE) {
    const m = re.exec(text);
    if (!m) continue;
    let name = (m[1] ?? '')
      .replace(/[*_`]/g, '')
      .trim()
      .replace(/^["'“”«»‘’\s]+|["'“”«»‘’\s.]+$/g, '')
      .replace(/\s+/g, ' ');
    if (!name || /^\(.*\)$/.test(name) || /^(none|aucun|rien)\b/i.test(name)) return null;
    name = [...name].slice(0, HERO_NAME_MAX).join('').trim();
    return name || null;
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
