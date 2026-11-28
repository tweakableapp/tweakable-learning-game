//==============================================================================
// The rooms AS SHIPPED, checked on their maps (a developers' check: `npm run
// test:rooms`). Every room is listed below with what it must be:
// - 'playable': the door can be reached by playing;
// - a lesson room: the door is out of reach as shipped (only asking the
//   Assistant gets the player through), and in reach once its REFERENCE CHANGE
//   is made (the change the lesson's "Ask for me" request should lead to) - a
//   change to the room, or to the rules of the world (`rules`: room 9, moon
//   gravity);
// - 'interface': a lesson room whose obstacle is the interface, not the map -
//   its world is open here, and a browser check proves the rest
//   (tests/rooms/*.ui.ts, `npm run test:rooms:ui`);
// - 'gatekeepers': a lesson room closed by people who follow the Assistant or
//   the Changes history, not by the map (room 6: the stylist, then the bouncer;
//   room 8: the tour manager, until a version is bookmarked; room 12: the dress
//   check at the stage door, until the hero has a new look; room 14: the stage
//   curtain, until the sound engineer has the hero's name, in the Assistant's
//   instructions) - its world is open here; a browser check proves it is
//   closed as shipped (tests/rooms/*.ui.ts), and hero-look.test.ts checks the
//   hero's look;
// - 'locked' (room 13): a lesson room whose door opens only with tonight's
//   code, typed in its keypad - its world is open here; the keypad as shipped
//   holds no code, and the game holds only the code's fingerprint
//   (src/lib/client/door-code.ts): the Assistant must fetch it from the band's
//   web page;
// - 'finale' (room 15): the last room, no door - the game ends with the show;
//   the hero can reach her mark;
// - a 'restore' room (room 10): out of reach as shipped; a change (`restore`:
//   moon gravity) gets the hero onto her mark but NOT to the door (the hot
//   lights - proved with the real numbers below: the tile model is too generous
//   with so weak a gravity); taking that change back (a History "Restore": the
//   room as shipped, the hero starting on her mark) gets her to the door;
// - a 'bug' room (room 11): out of reach as shipped because of a real bug in
//   the game's code (engine.ts: a plank of the bridge is drawn but not solid);
//   fixing the bug (every plank solid) gets her to the door - the tile model
//   reads the planks from engine.ts, and the real numbers below prove that no
//   jump crosses the hole.
//
// These checks are NOT part of `npm test` (the tests the Assistant's "Run
// tests" hands back to fix): once a player has changed a room, its check here
// is EXPECTED to fail - that is the game working.
//==============================================================================

import { describe, expect, it } from 'vitest';
import { ROOMS, terrainRows, TILE, type Room, type ThingKind } from '../../src/lib/game/rooms';
import * as RULES from '../../src/lib/game/rules';
import { INTERFACE_ROOMS, GATEKEEPER_ROOMS, LOCKED_ROOMS } from './interface-rooms';
import {
  canReachDoor,
  canReachMark,
  fromMark,
  jumpRise,
  runRight,
  type JumpPlan,
  type Rules,
} from './reach';
import { bridgeFloor, bridgePlanks } from '../../src/lib/game/engine';
import { isDoorCode } from '../../src/lib/client/door-code';

type Expect =
  | 'playable'
  | 'interface'
  | 'gatekeepers'
  | 'locked'
  | 'finale'
  | 'not built yet'
  | { restore: Partial<Rules> }
  | 'bug'
  | { reference: (room: Room) => Room; rules?: Partial<Rules> };

/**
 * The room without its things of one kind.
 */
const withoutThing = (room: Room, kind: ThingKind): Room => ({
  ...room,
  things: room.things.filter((t) => t.is !== kind),
});

const EXPECTED: Record<string, Expect> = {
  'wake-up': 'playable',
  'stone-guardian': { reference: (room) => withoutThing(room, 'guardian') },
  /**
   * Stairs up the ledge's face, one tile per step.
   */
  'high-ledge': {
    reference: (room) => ({
      ...room,
      terrain: room.terrain.map(
        (row, y) =>
          ({
            6: '..... ..... ...## #####',
            7: '..... ..... ..### #####',
            8: '..... ..... .#### #####',
            9: '..... ..... ##### #####',
          })[y] ?? row,
      ),
      things: room.things.filter((t) => t.y !== 9 || t.x < 10),
    }),
  },
  /**
   * Stone blocks filling the gap (its door opens only in Edit-mode - the
   * game's page decides that, not the map).
   */
  'against-the-clock': {
    reference: (room) => ({
      ...room,
      terrain: room.terrain.map((row, y) => ({ 9: '##### ===== ===== #####' })[y] ?? row),
    }),
  },
  /**
   * A concert poster covers the game (GiantBanner.svelte):
   * tests/rooms/giant-banner.ui.ts.
   */
  'giant-banner': 'interface',
  /**
   * The stylist + the bouncer (mirror-guard.ui.ts, hero-look.test.ts).
   */
  'mirror-guard': 'gatekeepers',
  /**
   * The lift moving, at a speed she can ride.
   */
  'restless-platform': {
    reference: (room) => ({
      ...room,
      things: room.things.map((t) => (t.is === 'lift' ? { ...t, moving: true, speed: 60 } : t)),
    }),
  },
  /**
   * The tour manager waits for a bookmark in the Changes history
   * (shrine.ui.ts).
   */
  shrine: 'gatekeepers',
  /**
   * Moon gravity: a sixth of the world's (the room itself unchanged).
   */
  chasm: { reference: (room) => room, rules: { GRAVITY: RULES.GRAVITY / 6 } },
  /**
   * Moon gravity gets her onto the stage (her mark), where the hot lights
   * scorch her; Restore takes it back.
   */
  'lighting-rig': { restore: { GRAVITY: RULES.GRAVITY / 6 } },
  /**
   * A plank of the bridge is drawn but not solid (engine.ts): fixed, every
   * plank holds her.
   */
  'broken-bridge': 'bug',
  /**
   * The dress check at the stage door waits for a new look
   * (paint-yourself.ui.ts).
   */
  'paint-yourself': 'gatekeepers',
  /**
   * The stage door's keypad waits for tonight's code, only on the band's web
   * page.
   */
  'stage-door': 'locked',
  /**
   * The stage curtain rises once the sound engineer has a name to announce
   * (remember-my-name.ui.ts).
   */
  'remember-my-name': 'gatekeepers',
  /**
   * The show: no door, the game ends here.
   */
  'the-show': 'finale',
};

describe('the rooms as shipped', () => {
  it('every room says what it must be', () => {
    expect(Object.keys(EXPECTED).sort()).toEqual(ROOMS.map((r) => r.id).sort());
    const iface = Object.keys(EXPECTED).filter((id) => EXPECTED[id] === 'interface');
    expect(iface.sort()).toEqual([...INTERFACE_ROOMS].sort());
    const gated = Object.keys(EXPECTED).filter((id) => EXPECTED[id] === 'gatekeepers');
    expect(gated.sort()).toEqual([...GATEKEEPER_ROOMS].sort());
    const locked = Object.keys(EXPECTED).filter((id) => EXPECTED[id] === 'locked');
    expect(locked.sort()).toEqual([...LOCKED_ROOMS].sort());
  });

  for (const room of ROOMS) {
    const expected = EXPECTED[room.id];
    if (expected === 'playable') {
      it(`${room.id}: the door can be reached by playing`, () => {
        expect(room.lesson).toBeUndefined();
        expect(canReachDoor(room)).toBe(true);
      });
    } else if (expected === 'interface') {
      it(`${room.id}: a lesson whose obstacle is the interface - its world is open`, () => {
        expect(room.lesson, 'an interface lesson has its lesson').toBeDefined();
        expect(canReachDoor(room)).toBe(true);
      });
    } else if (expected === 'gatekeepers') {
      it(`${room.id}: a lesson closed by people, not by the map - with the words that get the player past them`, () => {
        // Room 6: how to take a change back; room 8: what to do in the Changes
        // history; room 12: the picture; room 14: how to write in the
        // Assistant's instructions.
        expect(
          room.lesson?.undo ??
            room.lesson?.history ??
            room.lesson?.picture ??
            room.lesson?.instructions,
          'it says how to get past them',
        ).toBeDefined();
        expect(
          room.things.some((t) =>
            ['stylist', 'bouncer', 'manager', 'turnstile', 'curtain'].includes(t.is),
          ),
        ).toBe(true);
        expect(canReachDoor(room)).toBe(true);
      });
    } else if (expected === 'locked') {
      it(`${room.id}: a lesson closed by a keypad, not by the map - tonight's code is not in the game`, async () => {
        expect(room.lesson?.ask, 'the lesson says what to ask for').toBeDefined();
        const keypad = room.things.find((t) => t.is === 'keypad');
        expect(keypad, 'the door has its keypad').toBeDefined();
        expect(await isDoorCode(keypad!.code), 'as shipped, the keypad holds no code').toBe(false);
        expect(canReachDoor(room)).toBe(true);
      });
    } else if (expected === 'finale') {
      it(`${room.id}: the last room, no door - the hero can reach her mark`, () => {
        expect(room).toBe(ROOMS[ROOMS.length - 1]);
        expect(room.doorTo).toBeUndefined();
        expect(room.things.some((t) => t.is === 'door')).toBe(false);
        expect(canReachMark(room)).toBe(true);
      });
    } else if (expected === 'bug') {
      it(`${room.id}: a bug in the game's code keeps the door out of reach; fixed, the door is in reach`, () => {
        expect(room.lesson?.ask, 'the lesson says what to report').toBeDefined();
        expect(canReachDoor(room)).toBe(false);
        expect(canReachDoor(room, RULES, { bridge: 'every plank' })).toBe(true);
      });
    } else if (expected && expected !== 'not built yet' && 'restore' in expected) {
      it(`${room.id}: out of reach as shipped; a change gets her on her mark but not through; taking it back does`, () => {
        expect(room.lesson?.history, 'it says how to take the change back').toBeDefined();
        expect(room.lesson?.undo, 'and what to do once the change is in the way').toBeDefined();
        const changed = { ...RULES, ...expected.restore };
        expect(canReachMark(room)).toBe(false);
        expect(canReachDoor(room)).toBe(false);
        expect(canReachMark(room, changed)).toBe(true);
        expect(canReachDoor(fromMark(room))).toBe(true);
      });
    } else if (expected && expected !== 'not built yet') {
      it(`${room.id}: a lesson, out of reach as shipped, in reach after its reference change`, () => {
        expect(room.lesson, 'a room out of reach needs its lesson').toBeDefined();
        expect(canReachDoor(room)).toBe(false);
        expect(canReachDoor(expected.reference(room), { ...RULES, ...expected.rules })).toBe(true);
      });
    }
  }
});

describe('room 10, the lighting rig, in real numbers (moon gravity is too weak for the tile model)', () => {
  const rig = ROOMS.find((r) => r.id === 'lighting-rig')!;
  const moon = { ...RULES, GRAVITY: RULES.GRAVITY / 6 };
  const HERO_H = 13;
  const HERO_W = 8;
  // The stage floor (its top), its front edge, the first trapdoor's far side,
  // the door's platform (rooms/10-...).
  const stageY = 7 * TILE;
  const stageFront = 7 * TILE;
  const pastFirstTrapdoor = 13 * TILE;
  const doorPlatform = 18 * TILE;
  const rigLeft =
    Math.min(...rig.things.filter((t) => t.is === 'spotlight').map((t) => t.x)) * TILE;
  const spot = rig.things.find((t) => t.is === 'spotlight')!;
  const heatBottom = (spot.y + 1) * TILE + RULES.LIGHTS_HEAT;
  /**
   * How long a fall of `dy` pixels takes from standing still in the air (the
   * longest float).
   */
  const fallTime = (dy: number, g: number) => Math.sqrt((2 * dy) / g);

  it('the layout these numbers read is the room’s', () => {
    const rows = terrainRows(rig);
    expect(rows[7].slice(7, 10)).toBe('===');
    expect(rows[7].slice(10, 13)).toBe(':::');
    expect(rows[7].slice(13, 15)).toBe('==');
    expect(rows[7].slice(15, 18)).toBe(':::');
    expect(rows[7].slice(18, 20)).toBe('==');
    expect(rig.things.find((t) => t.is === 'door')?.x).toBe(18);
    expect(rigLeft).toBeLessThanOrEqual(stageFront);
  });

  it('normal gravity: her highest jump on the stage stays under the heat, and carries her over a trapdoor', () => {
    expect(stageY - HERO_H - jumpRise(RULES)).toBeGreaterThan(heatBottom);
    const airTime = (2 * RULES.JUMP_SPEED) / RULES.GRAVITY;
    expect(RULES.RUN_SPEED * airTime).toBeGreaterThan(3 * TILE + HERO_W);
  });

  it('moon gravity: even her shortest hop on the stage floats her into the heat', () => {
    expect(stageY - HERO_H - jumpRise(moon, true)).toBeLessThan(heatBottom);
  });

  it('moon gravity: no float under the heat, from the wings, reaches the door’s platform', () => {
    // Under the rig her head must stay below the heat: an arc there tops out
    // with her feet at heatBottom + her height, so it spends at most twice the
    // fall from there to the stage floor above the floor's level - and she must
    // be above that level when she passes the stage's front edge.
    const span = 2 * fallTime(stageY - HERO_H - heatBottom, moon.GRAVITY) * RULES.RUN_SPEED;
    expect(stageFront + span).toBeLessThan(doorPlatform);
  });

  it('moon gravity: walking off into a trapdoor, she drops below the floor before the far side', () => {
    // From the moment she leaves the edge to her front reaching the far side
    // (the trapdoor is 3 tiles wide).
    const t = (3 * TILE - HERO_W) / RULES.RUN_SPEED;
    expect(0.5 * moon.GRAVITY * t * t).toBeGreaterThan(1);
    expect(pastFirstTrapdoor - stageFront).toBeGreaterThan(0);
  });
});

describe('room 11, the broken bridge, in real numbers (the run stepped as engine.ts does)', () => {
  const bridgeRoom = ROOMS.find((r) => r.id === 'broken-bridge')!;
  const bridge = bridgeRoom.things.find((t) => t.is === 'bridge')!;
  const planks = bridgePlanks(bridge);
  const third = planks[2];
  const bridgeTop = planks[0].y;
  const door = bridgeRoom.things.find((t) => t.is === 'door')!;
  const STEPS = 420;
  // Every jump she can make running right: the key down at any step until she
  // has passed the hole, then up after a few steps, or held.
  const plans: JumpPlan[] = [];
  for (let at = 0; at < 160; at++) {
    for (const release of [1, 2, 3, 4, 6, 10, 20, null]) plans.push({ at, release });
  }
  /**
   * Whether a run ever has her standing on the bridge past the hole (on the
   * fourth plank or further).
   */
  const pastTheHole = (stood: ReturnType<typeof runRight>) =>
    stood.some((s) => s && Math.abs(s.feet - bridgeTop) < 0.5 && s.x + 8 > third.x + third.w);
  /**
   * Whether a run gets her to the door (its middle, where the engine opens it).
   */
  const atTheDoor = (stood: ReturnType<typeof runRight>) =>
    stood.some((s) => s && Math.abs(s.x + 4 - (door.x * TILE + TILE / 2)) < 6);

  it('the bug is in the code: the third plank is drawn, but is not solid', () => {
    expect(planks).toHaveLength(5);
    expect(bridgeFloor(bridge)).toHaveLength(4);
    expect(bridgeFloor(bridge)).not.toContainEqual(third);
    expect(third.x).toBe(9 * TILE);
  });

  it('as shipped, running right, she falls through the third plank into the crowd', () => {
    const stood = runRight(bridgeRoom, null, STEPS);
    expect(stood.some((s) => s && s.feet === 11 * TILE)).toBe(true);
    expect(pastTheHole(stood)).toBe(false);
  });

  it('as shipped, no jump at any moment, held or let go, gets her across the hole', () => {
    for (const plan of plans) {
      expect(pastTheHole(runRight(bridgeRoom, plan, STEPS)), JSON.stringify(plan)).toBe(false);
    }
  });

  it('with the bug fixed, she just walks across to the door', () => {
    expect(atTheDoor(runRight(bridgeRoom, null, STEPS, RULES, { bridge: 'every plank' }))).toBe(
      true,
    );
  });

  it('without the Wall of Sound, a jump clears the hole: the speakers are what keeps her from jumping', () => {
    const open: Room = {
      ...bridgeRoom,
      things: bridgeRoom.things.filter((t) => t.is !== 'speakers'),
    };
    expect(plans.some((plan) => pastTheHole(runRight(open, plan, STEPS)))).toBe(true);
    expect(canReachDoor(open)).toBe(true);
  });
});

describe('the reach model', () => {
  const pit = ROOMS.find((r) => r.id === 'chasm')!;

  it('follows gravity: the orchestra pit opens at half of it already - and the rule opens other rooms', () => {
    expect(canReachDoor(pit)).toBe(false);
    expect(canReachDoor(pit, { ...RULES, GRAVITY: RULES.GRAVITY / 2 })).toBe(true);
    // A rule of the world is for every room: moon gravity also gets the hero up
    // the high ledge (room 3).
    const ledgeRoom = ROOMS.find((r) => r.id === 'high-ledge')!;
    expect(canReachDoor(ledgeRoom, { ...RULES, GRAVITY: RULES.GRAVITY / 6 })).toBe(true);
  });

  const ledge = ROOMS.find((r) => r.id === 'high-ledge')!;

  it('follows the jump rule: the high ledge is out of reach, until the hero jumps much higher', () => {
    expect(canReachDoor(ledge)).toBe(false);
    expect(canReachDoor(ledge, { ...RULES, JUMP_SPEED: RULES.JUMP_SPEED * 2 })).toBe(true);
  });

  const lift = ROOMS.find((r) => r.id === 'restless-platform')!;

  it('follows the lift rule: a lift carries her only when it moves at a speed she can ride', () => {
    const withLift = (moving: boolean, speed: number): Room => ({
      ...lift,
      things: lift.things.map((t) => (t.is === 'lift' ? { ...t, moving, speed } : t)),
    });
    expect(canReachDoor(lift)).toBe(false);
    expect(canReachDoor(withLift(true, RULES.LIFT_SAFE_SPEED * 4))).toBe(false);
    expect(canReachDoor(withLift(true, RULES.LIFT_SAFE_SPEED))).toBe(true);
    expect(canReachDoor(withLift(false, 60))).toBe(false);
  });

  const rig = ROOMS.find((r) => r.id === 'lighting-rig')!;

  it('follows the hot lights: a tile in their heat is a dead end', () => {
    // From her mark, as shipped: her jumps stay under the heat.
    expect(canReachDoor(fromMark(rig))).toBe(true);
    // A heat reaching down to the stage floor closes the stage; lights giving
    // no heat close nothing.
    expect(canReachDoor(fromMark(rig), { ...RULES, LIGHTS_HEAT: 100 })).toBe(false);
    expect(canReachDoor(fromMark(rig), { ...RULES, LIGHTS_HEAT: 0 })).toBe(true);
  });

  it('a wall the hero cannot jump over closes the way', () => {
    const walled: Room = {
      ...ROOMS[0],
      terrain: ROOMS[0].terrain.map((row, r) =>
        r >= 5 && r <= 9 ? '..... ....=' + row.slice(11) : row,
      ),
    };
    expect(canReachDoor(walled)).toBe(false);
  });
});
