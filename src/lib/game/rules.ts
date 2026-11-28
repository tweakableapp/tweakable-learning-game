//==============================================================================
// rules.ts - how the hero moves: the rules of the world, in one place (pixels
// and seconds; a tile is 16 px).
//
// Change a number here to change it everywhere - in every room: "jump higher" =
// a bigger JUMP_SPEED, "moon gravity" = a smaller GRAVITY (the moon pulls about
// a sixth as hard as the Earth). The engine (engine.ts) reads them every step.
//==============================================================================

export const GRAVITY = 900;
export const RUN_SPEED = 92;
export const GROUND_ACCEL = 900;
export const AIR_ACCEL = 650;
export const FRICTION = 1100;
/**
 * The speed a jump starts with: the highest jump climbs JUMP_SPEED² / (2 x
 * GRAVITY) pixels (about 53).
 */
export const JUMP_SPEED = 310;
/**
 * Letting go of jump early makes a shorter jump: the speed up is cut to this
 * part of itself. So even the shortest hop climbs (JUMP_SPEED x JUMP_CUT)² / (2
 * x GRAVITY) pixels - about 11 here, about 65 with moon gravity.
 */
export const JUMP_CUT = 0.45;
export const MAX_FALL = 360;
/**
 * A jump still works this long after walking off a ledge.
 */
export const COYOTE_TIME = 0.09;
/**
 * A jump pressed this long before landing still happens.
 */
export const JUMP_BUFFER = 0.12;

// --- Lifts: platforms that travel up and down (a room's 'lift' things,
//     rooms.ts)
// A lift moves at its own `speed` (pixels per second). Faster than
// LIFT_SAFE_SPEED, it shakes the hero off: she cannot ride it.

export const LIFT_SAFE_SPEED = 100;

// --- Hot lights: the stage spotlights (a room's 'spotlight' things, rooms.ts)
// The heat reaches LIGHTS_HEAT pixels below a spotlight's tile: the hero's head
// in it, and she is scorched - back to her mark (or to the start). 0 = the
// lights give no heat.

export const LIGHTS_HEAT = 8;
