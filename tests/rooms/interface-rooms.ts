/**
 * The lesson rooms whose obstacle is the INTERFACE, not the map: their world is
 * open (reach.ts finds the door), and a browser check decides instead -
 * tests/rooms/<room>.ui.ts (`npm run test:rooms:ui`).
 */
export const INTERFACE_ROOMS: ReadonlySet<string> = new Set(['giant-banner']);

/**
 * The lesson rooms closed by PEOPLE who follow the Assistant, not by the map:
 * room 6, where the stylist lets nobody pass before the Assistant has worked on
 * a change in her room, and the bouncer lets the hero in only while she looks
 * as she came in; and room 8, where the tour manager lets nobody pass before a
 * version is bookmarked in the Changes history; and room 12, where the dress
 * check at the stage door lets nobody on stage in street clothes - the hero
 * must look different from when she came in; and room 14, where the stage
 * curtain stays down until the sound engineer has the hero's name (the
 * Assistant's instructions, AGENTS.md). Their world is open on the map too; a
 * browser check proves they are closed as shipped (tests/rooms/<room>.ui.ts),
 * and tests/rooms/hero-look.test.ts checks the hero's look.
 */
export const GATEKEEPER_ROOMS: ReadonlySet<string> = new Set([
  'mirror-guard',
  'shrine',
  'paint-yourself',
  'remember-my-name',
]);

/**
 * The lesson rooms closed by a LOCK on their door, not by the map: room 13,
 * whose stage door opens only with tonight's code typed in its keypad - a code
 * only on the band's web page (the game holds just its fingerprint:
 * src/lib/client/door-code.ts). Their world is open on the map; the keypad's
 * code decides.
 */
export const LOCKED_ROOMS: ReadonlySet<string> = new Set(['stage-door']);

/**
 * The lesson rooms passed by changing a RULE of the world (rules.ts), for every
 * room: room 9, moon gravity. After their change other lesson rooms may open
 * too - that is the lesson - so the after-change check (outcome.test.ts) only
 * checks that room's own door.
 */
export const RULE_ROOMS: ReadonlySet<string> = new Set(['chasm']);
