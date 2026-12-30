//==============================================================================
// Unit tests for the game's text data: every drawing and every room map must be
// well formed, so a hand edit (by the player's Assistant or anyone) that breaks
// a row is caught here rather than drawn crooked.
//==============================================================================

import { describe, expect, it } from 'vitest';
import { ALL_SPRITES, HERO_ID, HEROES } from './sprites';
import { COLS, ROOMS, ROWS, terrainRows, type Room, type StepCheck, type Text } from './rooms';
import { LOOK } from './looks';
import { asHeroPicture, heroPicture, sameLook } from './hero-look';
import { LANGS } from '../common/i18n';

const COLOR_KEYS = new Set(Object.keys(LOOK.palette));

/**
 * The app's languages (LANGS), as the keys of a text.
 */
const TEXT_LANGS = LANGS as readonly (keyof Text)[];

/**
 * `text` is written in every language of the app, none empty.
 */
function expectWritten(text: Text | undefined, what: string) {
  for (const lang of TEXT_LANGS) expect(text?.[lang]?.trim(), `${what} (${lang})`).toBeTruthy();
}

/**
 * The bold words of `text` come in pairs of ** in every language (an odd count
 * would leave the rest of the line in bold).
 */
function expectBoldPairs(text: Text) {
  for (const lang of TEXT_LANGS) expect(text[lang].split('**').length % 2, text[lang]).toBe(1);
}

describe('sprites', () => {
  for (const [name, grid] of Object.entries(ALL_SPRITES)) {
    it(`${name} has rows of one width and only palette keys`, () => {
      const width = grid[0].length;
      grid.forEach((row) => expect(row.length).toBe(width));
      for (const c of grid.join('')) {
        if (c !== '.') expect(COLOR_KEYS.has(c), `unknown color key "${c}"`).toBe(true);
      }
    });
  }
});

describe('heroes', () => {
  it('the hero the player plays is one of the outfits', () => {
    expect(HEROES.map((h) => h.id)).toContain(HERO_ID);
  });

  it('have unique ids, a 12-row head and color keys from the palette', () => {
    expect(new Set(HEROES.map((h) => h.id)).size).toBe(HEROES.length);
    for (const hero of HEROES) {
      expect(hero.head.length).toBe(12);
      for (const key of [hero.shade, hero.eye, hero.blinkTo, ...(hero.tail?.keys ?? [])]) {
        expect(COLOR_KEYS.has(key), `${hero.id}: unknown color key "${key}"`).toBe(true);
      }
      expect(hero.head[hero.eyeRow], `${hero.id}: no eyes on row ${hero.eyeRow}`).toContain(
        hero.eye,
      );
    }
  });
});

describe('rooms', () => {
  for (const room of ROOMS) {
    it(`${room.id}: terrain of ${ROWS} rows of 4 groups of 5 tiles, things inside the room`, () => {
      expect(room.terrain.length).toBe(ROWS);
      room.terrain.forEach((row, y) =>
        expect(row, `terrain row ${y} must be 4 groups of 5 tiles`).toMatch(
          /^[.#=%:]{5} [.#=%:]{5} [.#=%:]{5} [.#=%:]{5}$/,
        ),
      );
      const tiles = terrainRows(room);
      const inside = (p: { x: number; y: number }) =>
        Number.isInteger(p.x) &&
        Number.isInteger(p.y) &&
        p.x >= 0 &&
        p.x < COLS &&
        p.y >= 0 &&
        p.y < ROWS;
      expect(inside(room.start), 'the start is inside the room').toBe(true);
      for (const t of room.things) {
        expect(inside(t), `${t.is} at ${t.x},${t.y} is inside the room`).toBe(true);
        // A crest hangs on a wall: it may sit on stone.
        if (t.is !== 'crest') {
          expect(
            ['#', '='],
            `${t.is} at ${t.x},${t.y} is not inside ground or stone`,
          ).not.toContain(tiles[t.y][t.x]);
        }
        if (t.is === 'sign') expectWritten(t.text, 'a sign has its text');
      }
      // One way on: a door. It leads to a room of ROOMS - or, right after the
      // last one (no room there yet), to the "To be continued" card. The
      // finale (`show`) has none: the game ends there.
      const doors = room.things.filter((t) => t.is === 'door').length;
      if (room.show) {
        expect(doors, 'no door in the finale').toBe(0);
        expect(room.doorTo).toBeUndefined();
      } else {
        expect(doors, 'one door').toBe(1);
        expect(room.doorTo).toBeGreaterThanOrEqual(0);
        expect(room.doorTo).toBeLessThanOrEqual(ROOMS.length);
      }
    });
  }
});

describe('lessons', () => {
  for (const room of ROOMS.filter((r) => r.lesson)) {
    it(`${room.id} has steps (its own, or its hints), a request (or its Changes history step) and its finished card, in every language`, () => {
      const lesson = room.lesson!;
      expect((lesson.hints?.length ?? 0) + (room.steps?.length ?? 0)).toBeGreaterThan(0);
      // A step that asks: the request it puts in the Assistant.
      if (room.steps?.some((s) => s.action === 'ask')) expect(lesson.ask).toBeDefined();
      // Its last step: a request for the Assistant, what to do in the Changes
      // history, or both (room 10).
      expect(!!lesson.ask || !!lesson.history).toBe(true);
      const optional = [
        lesson.ask,
        ...(lesson.otherAsks ?? []),
        lesson.history,
        lesson.review,
        lesson.undo,
        lesson.followUp?.text,
        lesson.followUp?.ask,
        lesson.tip?.text,
        lesson.tip?.button,
      ].filter((t) => t !== undefined);
      if (lesson.tip) {
        // A button goes with the section it opens.
        expect(!!lesson.tip.button).toBe(!!lesson.tip.section);
        if (lesson.tip.section) expect(lesson.tip.section).toMatch(/^[a-z]{1,32}$/);
        expectBoldPairs(lesson.tip.text);
      }
      for (const text of [...(lesson.hints ?? []), lesson.learned, lesson.otherWays, ...optional]) {
        expectWritten(text, text.en);
      }
    });
  }

  it('the French requests to the Assistant say "tu", never "vous" ("Ajoute", not "Ajoutez")', () => {
    // The game talks to the player with "vous"; what the player says to the
    // Assistant uses "tu", in every request the game writes for them.
    const requests = ROOMS.flatMap((r) => [
      r.lesson?.ask,
      ...(r.lesson?.otherAsks ?? []),
      r.lesson?.followUp?.ask,
    ]).filter((t) => t !== undefined);
    expect(requests.length).toBeGreaterThan(10);
    for (const { fr } of requests) {
      expect(fr, fr).not.toMatch(/\b(vous|votre|vos)\b/i);
      // A verb in -ez (the "vous" imperative): "Ajoutez", "Corrigez-le".
      expect(fr, fr).not.toMatch(/\p{L}+ez\b/u);
    }
  });
});

describe('the room guide', () => {
  // What each check needs in the room: the thing the hero meets (any of them),
  // or a lesson part.
  const NEEDS: Record<StepCheck, (room: Room) => boolean> = {
    walk: () => true,
    jump: () => true,
    door: () => true,
    sign: (r) => r.things.some((t) => t.is === 'sign'),
    music: (r) => r.things.some((t) => t.is === 'mushroom'),
    blocked: (r) =>
      r.things.some((t) =>
        ['guardian', 'stylist', 'bouncer', 'manager', 'turnstile', 'curtain'].includes(t.is),
      ),
    lift: (r) => r.things.some((t) => t.is === 'lift'),
    fell: (r) => r.things.some((t) => t.is === 'crowd'),
    mark: (r) => r.things.some((t) => t.is === 'mark'),
    scorched: (r) => r.things.some((t) => t.is === 'spotlight'),
    safe: (r) =>
      r.things.some((t) => t.is === 'mark') && r.things.some((t) => t.is === 'spotlight'),
    tried: (r) => r.id === 'giant-banner',
    drawing: (r) => r.things.some((t) => t.is === 'designer'),
    saved: (r) => r.things.some((t) => t.is === 'designer'),
    keypad: (r) => r.things.some((t) => t.is === 'keypad'),
    engineer: (r) => r.things.some((t) => t.is === 'soundengineer'),
    ai: (r) => !!r.lesson,
    asked: (r) => !!r.lesson,
    review: (r) => !!r.lesson,
    applied: (r) => !!r.lesson,
    'applied-again': (r) => !!r.lesson?.followUp,
    discarded: (r) => !!r.lesson,
    bookmarked: (r) => !!r.lesson?.history,
    'edit-mode': () => true,
    'stable-mode': () => true,
  };
  for (const room of ROOMS) {
    it(`${room.id} says what the player learns there, and its steps are well formed`, () => {
      expectWritten(room.learn, 'what the player learns');
      expectBoldPairs(room.learn);
      for (const step of room.steps ?? []) {
        expectWritten(step.text, step.text.en);
        if (step.note) expectWritten(step.note, step.note.en);
        if (step.check) {
          expect(Object.keys(NEEDS)).toContain(step.check);
          expect(NEEDS[step.check](room), `${step.check}: nothing in the room for it`).toBe(true);
        }
        if (step.action === 'ask') expect(room.lesson?.ask).toBeDefined();
        if (step.action === 'followUp') expect(room.lesson?.followUp).toBeDefined();
        if (step.action === 'history') expect(room.lesson?.history).toBeDefined();
      }
    });
  }
});

describe('the hero’s look (what room 6’s bouncer compares)', () => {
  const [first, second] = HEROES;

  it('is the same for the same outfit and colors', () => {
    expect(sameLook(heroPicture(first, LOOK.palette), heroPicture(first, LOOK.palette))).toBe(true);
  });

  it('changes with another outfit, or another color', () => {
    expect(sameLook(heroPicture(first, LOOK.palette), heroPicture(second, LOOK.palette))).toBe(
      false,
    );
    const key = first.head.join('').replace(/[.k]/g, '')[0];
    const recolored = { ...LOOK.palette, [key]: '#123456' };
    expect(sameLook(heroPicture(first, LOOK.palette), heroPicture(first, recolored))).toBe(false);
  });

  it('reads back a saved picture, and refuses anything else', () => {
    const picture = heroPicture(first, LOOK.palette);
    expect(asHeroPicture(JSON.parse(JSON.stringify(picture)))).toEqual(picture);
    expect(asHeroPicture({ rows: 'nope' })).toBeNull();
    expect(asHeroPicture(null)).toBeNull();
  });
});
