//==============================================================================
// Room 6 "The mirror guard": the bouncer lets the hero in while she looks as
// she came in. Its lesson is about a NEW look (green hair, asked for, then
// discarded or taken back), so this check is about the hero's look, compared
// with the look the game shipped with (hero-look.shipped.json):
//   npm run test:rooms
//     - as shipped: she looks as shipped
//   HERO_LOOK=changed npx vitest run --config vitest.rooms.config.ts hero-look
//     - after "green hair": she looks different
// (The probe of "Undo just this" runs the first one: the look must be back
// exactly.) A player who changed how the hero looks makes the first one fail -
// by design, like every check in tests/rooms/.
//
// After a deliberate change to the hero's drawing or colors by the game's
// makers, write the new fixture:
//   UPDATE_HERO_LOOK=1 npx vitest run --config vitest.rooms.config.ts hero-look
//==============================================================================

import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { heroPicture, sameLook, type HeroPicture } from '../../src/lib/game/hero-look';

const FIXTURE = new URL('./hero-look.shipped.json', import.meta.url);
const changed = process.env.HERO_LOOK === 'changed';

describe('the hero’s look (room 6)', () => {
  if (process.env.UPDATE_HERO_LOOK) {
    writeFileSync(FIXTURE, JSON.stringify(heroPicture(), null, 2) + '\n');
  }
  const shipped = JSON.parse(readFileSync(FIXTURE, 'utf8')) as HeroPicture;

  it(changed ? 'she looks different from the game as shipped' : 'she looks as shipped', () => {
    expect(sameLook(heroPicture(), shipped)).toBe(!changed);
  });
});
