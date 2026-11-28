//==============================================================================
// After a change, is the room the player asked about finished - and only that
// one? The check the Assistant probe runs on its copy of the game (the kit
// builder's core/tools/app-request-probe.mjs):
//   ROOM_DONE=stone-guardian npm run test:room-done
// (in a fresh copy, after `npm run check`: it creates the .svelte-kit/ folder
// the TypeScript config extends).
// The other lesson rooms must stay out of reach (never solve a room nobody
// asked about). Skipped without ROOM_DONE, so `npm run test:rooms` leaves it
// alone. For room 6 (its obstacle is the interface), add the browser check:
// ROOM_DONE=giant-banner npm run test:rooms:ui. Room 6 (closed by people who
// follow the Assistant, not by the map) is checked on the hero's look instead:
// tests/rooms/hero-look.test.ts. Room 9 is passed by a rule of the world (moon
// gravity), which opens other rooms too: only its own door is checked. Room 10
// has no after-change check: it is passed by taking a change back in the
// Changes history (the game as shipped, the hero on her mark - rooms.test.ts
// and lighting-rig.ui.ts check that). Room 11's obstacle is a bug in engine.ts
// (a plank of the bridge drawn but not solid): the reach model reads the solid
// planks from there (`bridgeFloor`), so a fix of the code shows here too. Room
// 13 is locked, not closed by its map: checked here, its keypad holds tonight's
// code. Room 15 has no door: the game ends with the show.
//==============================================================================

import { describe, expect, it } from 'vitest';
import { ROOMS } from '../../src/lib/game/rooms';
import { INTERFACE_ROOMS, GATEKEEPER_ROOMS, LOCKED_ROOMS, RULE_ROOMS } from './interface-rooms';
import { canReachDoor } from './reach';
import { isDoorCode } from '../../src/lib/client/door-code';

const roomId = process.env.ROOM_DONE;

describe.skipIf(!roomId)(`after the change asked for in ${roomId}`, () => {
  it('that room still exists, and its door can be reached', () => {
    const room = ROOMS.find((r) => r.id === roomId);
    expect(room, `no room "${roomId}" any more`).toBeDefined();
    expect(canReachDoor(room!)).toBe(true);
  });

  it.runIf(LOCKED_ROOMS.has(roomId ?? ''))('its keypad holds tonight’s code', async () => {
    const room = ROOMS.find((r) => r.id === roomId);
    const keypad = room?.things.find((t) => t.is === 'keypad');
    expect(keypad, 'the door has its keypad').toBeDefined();
    expect(await isDoorCode(keypad!.code)).toBe(true);
  });

  it.skipIf(RULE_ROOMS.has(roomId ?? ''))('every other lesson room is still out of reach', () => {
    // (An interface room, a room closed by people, or a locked room is open on
    // the map: its browser check, `npm run test:rooms:ui`, or its keypad
    // covers it.)
    for (const room of ROOMS.filter(
      (r) =>
        r.lesson &&
        r.id !== roomId &&
        !INTERFACE_ROOMS.has(r.id) &&
        !GATEKEEPER_ROOMS.has(r.id) &&
        !LOCKED_ROOMS.has(r.id),
    )) {
      expect(canReachDoor(room), `${room.id} was solved too`).toBe(false);
    }
  });
});
