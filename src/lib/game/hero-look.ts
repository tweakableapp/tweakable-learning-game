//==============================================================================
// hero-look.ts - how the hero looks, as a small picture with its real colors:
// what the backstage bouncer (room
// 6) compares with the copy of the poster he holds. The game saves the hero's
//    look each time she comes into a
// room (GameView.svelte -> /api/progress), so the bouncer's poster shows her as
// she was when she came in.
//
// The picture is her standing frame (sprites.ts) with each palette key turned
// into its color (looks.ts), plus the colors of what trails behind her (her
// hair, a scarf end): a new outfit, an edited row or a new color in the palette
// all make another picture.
//==============================================================================

import { LOOK, type Palette } from './looks';
import { HERO_ID, HEROES, heroFrames, type HeroVariant } from './sprites';

export interface HeroPicture {
  /**
   * The standing frame, one letter per pixel: '.' = clear, another letter =
   * that color in `colors`.
   */
  rows: string[];
  /**
   * The colors of the picture, in the order they first show.
   */
  colors: string[];
  /**
   * The colors of what trails behind her (none: an empty list).
   */
  trail: string[];
}

const CODES = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * The outfit the player plays (HERO_ID), or the first one when HERO_ID names
 * none.
 */
export function currentHero(): HeroVariant {
  return HEROES.find((h) => h.id === HERO_ID) ?? HEROES[0];
}

/**
 * How a hero looks with a palette (by default: the hero the player plays, in
 * the game's look).
 */
export function heroPicture(
  hero: HeroVariant = currentHero(),
  palette: Palette = LOOK.palette,
): HeroPicture {
  const byKey = palette as unknown as Record<string, string | undefined>;
  const colors: string[] = [];
  const code = (hex: string) => {
    let i = colors.indexOf(hex);
    if (i < 0) {
      colors.push(hex);
      i = colors.length - 1;
    }
    return CODES[i] ?? '.';
  };
  const rows = heroFrames(hero).idle.map((row) =>
    [...row]
      .map((key) => {
        const hex = byKey[key]?.toLowerCase();
        return hex ? code(hex) : '.';
      })
      .join(''),
  );
  const trail = (hero.tail?.keys ?? []).map((key) => byKey[key]?.toLowerCase() ?? '');
  return { rows, colors, trail };
}

/**
 * The color of one letter of a picture's rows (null = clear).
 */
export function pictureColor(picture: HeroPicture, code: string): string | null {
  return code === '.' ? null : (picture.colors[CODES.indexOf(code)] ?? null);
}

/**
 * Whether two pictures are the same look.
 */
export function sameLook(a: HeroPicture, b: HeroPicture): boolean {
  return (
    a.rows.join('/') === b.rows.join('/') &&
    a.colors.join() === b.colors.join() &&
    a.trail.join() === b.trail.join()
  );
}

/**
 * A saved picture (from the database) checked for its shape - null when it is
 * not one.
 */
export function asHeroPicture(value: unknown): HeroPicture | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const strings = (list: unknown, max: number) =>
    Array.isArray(list) &&
    list.length <= max &&
    list.every((s) => typeof s === 'string' && s.length <= 64);
  if (!strings(v.rows, 64) || !strings(v.colors, CODES.length) || !strings(v.trail, 8)) return null;
  return { rows: v.rows as string[], colors: v.colors as string[], trail: v.trail as string[] };
}
