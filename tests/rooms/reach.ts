//==============================================================================
// reach.ts - can the hero get from a room's start to its door by playing? A
// check on the tile maps, for the room tests (rooms.test.ts) - not used by the
// game.
//
// The model works in whole tiles and is GENEROUS: a jump climbs as many whole
// tiles as the rules' highest jump allows and drifts sideways as far as a full
// jump carries, in any order, and a fall drifts one tile sideways per tile it
// drops. So when it says "out of reach", no real play gets there - which is
// what proves a lesson room cannot be finished as shipped.
//
// A lift that travels at a speed the hero can ride (LIFT_SAFE_SPEED or slower)
// lets her stand in its two columns at any row of its run; a jammed lift, or
// one too fast, is just its platform at the bottom.
//
// Hot spotlights (room 11): a tile where her head would be in their heat
// (LIGHTS_HEAT) is a dead end. With a very weak gravity (moon gravity) the
// model is too generous to prove anything - a jump drifts as far as a full jump
// carries, at any height - so rooms.test.ts checks room 11 with the real
// numbers too (jumpRise, below).
//
// Under a ceiling (stone, or a stack of speakers, right above the tile she
// stands in) a jump is only a hop: she rises the few pixels between her head
// and the ceiling, so it carries her only as far as such a hop plus her grace
// time after leaving a ledge (COYOTE_TIME) - room 12's bridge, under the Wall
// of Sound. A bridge's planks (room 12) are solid where engine.ts makes them
// solid (`bridgeFloor`), or all of them with `{ bridge: 'every plank' }` (the
// bug fixed); rooms.test.ts checks that bridge with the real numbers too
// (`runRight`, below).
//==============================================================================

import { bridgeFloor, bridgePlanks, type Rect } from '../../src/lib/game/engine';
import { COLS, ROWS, terrainRows, TILE, type Room, type Thing } from '../../src/lib/game/rooms';
import { HERO_BOX } from '../../src/lib/game/sprites';
import * as RULES from '../../src/lib/game/rules';

export interface Rules {
  GRAVITY: number;
  JUMP_SPEED: number;
  RUN_SPEED: number;
  LIFT_SAFE_SPEED: number;
  JUMP_CUT: number;
  LIGHTS_HEAT: number;
  COYOTE_TIME: number;
  JUMP_BUFFER: number;
  MAX_FALL: number;
  GROUND_ACCEL: number;
  AIR_ACCEL: number;
}

/**
 * How a bridge's planks are solid: as engine.ts makes them (`bridgeFloor`), or
 * every plank (the bug fixed).
 */
export interface ReachOptions {
  bridge?: 'as coded' | 'every plank';
}

/**
 * The solid planks of a bridge.
 */
const floorOf = (t: Thing, opts: ReachOptions) =>
  opts.bridge === 'every plank' ? bridgePlanks(t) : bridgeFloor(t);

/**
 * A stack of speakers' first row: just under the ceiling above it (the first
 * solid tile up).
 */
function speakersTop(t: Thing, solid: boolean[][]): number {
  let row = t.y;
  while (row >= 0 && !solid[row][t.x]) row--;
  return row + 1;
}

/**
 * A room's solid cells: ground and stone, plus what stands in the way (the
 * stone guardian, two tiles high; a stack of speakers, from the ceiling down)
 * and a bridge's solid planks (the row under the one she walks in).
 */
function solidCells(room: Room, opts: ReachOptions = {}): boolean[][] {
  const terrain = terrainRows(room).map((row) =>
    [...row].map((c) => c === '#' || c === '=' || c === '%'),
  );
  const solid = terrain.map((row) => [...row]);
  for (const t of room.things) {
    if (t.is === 'guardian') {
      solid[t.y][t.x] = true;
      if (t.y > 0) solid[t.y - 1][t.x] = true;
    }
    if (t.is === 'speakers') {
      for (let row = speakersTop(t, terrain); row <= t.y; row++) {
        for (const col of [t.x, t.x + 1]) solid[row][col] = true;
      }
    }
    if (t.is === 'bridge' && t.y + 1 < ROWS) {
      for (const plank of floorOf(t, opts)) {
        for (let col = plank.x / TILE; col < (plank.x + plank.w) / TILE; col++) {
          solid[t.y + 1][col] = true;
        }
      }
    }
  }
  return solid;
}

/**
 * The tiles where the hero's head (she is 13 px high, standing on the tile's
 * bottom) would be in a spotlight's heat.
 */
function hotCells(room: Room, rules: Rules): Set<string> {
  const hot = new Set<string>();
  if (rules.LIGHTS_HEAT <= 0) return hot;
  for (const t of room.things) {
    if (t.is !== 'spotlight') continue;
    const heatBottom = (t.y + 1) * TILE + rules.LIGHTS_HEAT;
    for (let row = t.y; row < ROWS && row * TILE + (TILE - 13) < heatBottom; row++) {
      for (const col of [t.x, t.x + 1]) hot.add(`${col},${row}`);
    }
  }
  return hot;
}

/**
 * Every tile the hero can get to from the start ("col,row"): `passed` = in the
 * air or standing, `stood` = standing on a floor (the hero is 1 tile high: 8 x
 * 13 px).
 */
function explore(
  room: Room,
  rules: Rules,
  opts: ReachOptions = {},
): { passed: Set<string>; stood: Set<string> } {
  const solid = solidCells(room, opts);
  const hot = hotCells(room, rules);
  // The sides are walls; below the room is a fall back to the start (never a
  // way through); a hot tile scorches.
  const free = (col: number, row: number) =>
    col >= 0 &&
    col < COLS &&
    row >= 0 &&
    row < ROWS &&
    !solid[row][col] &&
    !hot.has(`${col},${row}`);
  // Where a ridable lift holds her: its two columns, every row of its run.
  const riding = new Set<string>();
  for (const t of room.things) {
    if (t.is !== 'lift' || !t.moving || !t.speed || t.speed > rules.LIFT_SAFE_SPEED) continue;
    const top = Math.min(t.top ?? t.y, t.y);
    for (let row = top; row <= t.y; row++) {
      for (const col of [t.x, t.x + 1]) {
        if (free(col, row)) riding.add(`${col},${row}`);
      }
    }
  }
  const floorUnder = (col: number, row: number) =>
    riding.has(`${col},${row}`) || (row + 1 < ROWS && solid[row + 1][col]);

  const rise = (rules.JUMP_SPEED * rules.JUMP_SPEED) / (2 * rules.GRAVITY);
  const jumpUp = Math.floor(rise / TILE);
  const airTime = (2 * rules.JUMP_SPEED) / rules.GRAVITY;
  const jumpSide = Math.ceil((rules.RUN_SPEED * airTime) / TILE);
  // Under a ceiling: a hop up the pixels between her head and the tile above,
  // and back down, after her grace time.
  const hopTime = 2 * Math.sqrt((2 * (TILE - HERO_BOX.h)) / rules.GRAVITY) + rules.COYOTE_TIME;
  const hopSide = Math.min(jumpSide, Math.ceil((rules.RUN_SPEED * hopTime) / TILE));

  // In the air: where the hero is, and how much climb and sideways drift are
  // left.
  type Air = { col: number; row: number; up: number; side: number };
  const passed = new Set<string>();
  const stood = new Set<string>();
  const seenAir = new Set<string>();
  const stands: { col: number; row: number }[] = [];
  const airs: Air[] = [];

  const fly = (a: Air) => {
    const key = `${a.col},${a.row},${a.up},${a.side}`;
    if (seenAir.has(key)) return;
    seenAir.add(key);
    airs.push(a);
  };
  const stand = (col: number, row: number) => {
    const key = `${col},${row}`;
    if (stood.has(key)) return;
    stood.add(key);
    stands.push({ col, row });
  };

  fly({ col: room.start.x, row: room.start.y, up: 0, side: 0 });
  while (airs.length || stands.length) {
    const a = airs.pop();
    if (a) {
      passed.add(`${a.col},${a.row}`);
      if (floorUnder(a.col, a.row)) stand(a.col, a.row);
      if (a.up > 0 && free(a.col, a.row - 1)) fly({ ...a, row: a.row - 1, up: a.up - 1 });
      if (free(a.col, a.row + 1)) {
        fly({ col: a.col, row: a.row + 1, up: 0, side: Math.max(a.side, 1) });
      }
      for (const dir of [-1, 1]) {
        if (a.side > 0 && free(a.col + dir, a.row)) {
          fly({ ...a, col: a.col + dir, side: a.side - 1 });
        }
      }
      continue;
    }
    const s = stands.pop()!;
    passed.add(`${s.col},${s.row}`);
    // Walk (a step off a ledge becomes a fall), or jump.
    for (const dir of [-1, 1]) {
      if (free(s.col + dir, s.row)) fly({ col: s.col + dir, row: s.row, up: 0, side: 0 });
    }
    const ceiling = s.row > 0 && solid[s.row - 1][s.col];
    fly({ col: s.col, row: s.row, up: ceiling ? 0 : jumpUp, side: ceiling ? hopSide : jumpSide });
  }
  return { passed, stood };
}

/**
 * How high a jump climbs, in pixels, stepped exactly as engine.ts does (60
 * steps a second, gravity added before each move): the highest jump (jump
 * held), or the shortest hop (`short`: jump let go after the first step - the
 * earliest a key can be released - which cuts the speed up to JUMP_CUT of
 * itself).
 */
export function jumpRise(rules: Rules, short = false): number {
  const step = 1 / 60;
  let vy = -rules.JUMP_SPEED;
  let y = 0;
  let first = true;
  while (vy < 0) {
    vy += rules.GRAVITY * step;
    y += vy * step;
    if (first && short && vy < 0) vy *= rules.JUMP_CUT;
    first = false;
  }
  return -y;
}

/**
 * Whether the hero can stand on her mark (a 'mark' thing), or within a tile of
 * it.
 */
export function canReachMark(room: Room, rules: Rules = RULES): boolean {
  const mark = room.things.find((t) => t.is === 'mark');
  if (!mark) return false;
  const { stood } = explore(room, rules);
  return [-1, 0, 1].some((dx) => stood.has(`${mark.x + dx},${mark.y}`));
}

/**
 * The room with the hero starting on her mark (as after the page's reload once
 * she has stood on it).
 */
export function fromMark(room: Room): Room {
  const mark = room.things.find((t) => t.is === 'mark');
  return mark ? { ...room, start: { x: mark.x, y: mark.y } } : room;
}

/**
 * Whether the door can be reached from the start.
 */
export function canReachDoor(room: Room, rules: Rules = RULES, opts: ReachOptions = {}): boolean {
  const door = room.things.find((t) => t.is === 'door');
  if (!door) return false;
  const { passed } = explore(room, rules, opts);
  return passed.has(`${door.x},${door.y}`);
}

/**
 * When the jump key goes down (a step number, from the start) and how many
 * steps later it comes up (null = held).
 */
export interface JumpPlan {
  at: number;
  release: number | null;
}

/**
 * The hero running right from the start with Right held all along, and jumping
 * as `jump` says - stepped exactly as engine.ts does (60 steps a second;
 * running, the jump with its grace times, gravity, then one axis at a time
 * against the solid tiles, a stack of speakers and a bridge's solid planks).
 * Returns where she stood, step by step (`null` = in the air): her left edge
 * and her feet.
 */
export function runRight(
  room: Room,
  jump: JumpPlan | null,
  steps: number,
  rules: Rules = RULES,
  opts: ReachOptions = {},
): ({ x: number; feet: number } | null)[] {
  const dt = 1 / 60;
  const tiles = terrainRows(room);
  const solids: Rect[] = [];
  const terrain = tiles.map((row) => [...row].map((c) => c === '#' || c === '=' || c === '%'));
  terrain.forEach((row, y) =>
    row.forEach((on, x) => on && solids.push({ x: x * TILE, y: y * TILE, w: TILE, h: TILE })),
  );
  for (const t of room.things) {
    if (t.is === 'bridge') solids.push(...floorOf(t, opts));
    if (t.is === 'speakers') {
      const top = speakersTop(t, terrain) * TILE;
      solids.push({ x: t.x * TILE, y: top, w: TILE * 2, h: (t.y + 1) * TILE - top });
    }
  }
  const h = {
    x: room.start.x * TILE + TILE / 2 - HERO_BOX.w / 2,
    y: (room.start.y + 1) * TILE - HERO_BOX.h,
    w: HERO_BOX.w,
    h: HERO_BOX.h,
    vx: 0,
    vy: 0,
    onGround: false,
    coyote: 0,
    buffer: 0,
  };
  const overlaps = (r: Rect) =>
    h.x < r.x + r.w && h.x + h.w > r.x && h.y < r.y + r.h && h.y + h.h > r.y;
  const stood: ({ x: number; feet: number } | null)[] = [];
  for (let step = 0; step < steps; step++) {
    // The keys, between two steps.
    if (jump && step === jump.at) h.buffer = rules.JUMP_BUFFER;
    if (jump && jump.release !== null && step === jump.at + jump.release && h.vy < 0) {
      h.vy *= rules.JUMP_CUT;
    }
    const accel = h.onGround ? rules.GROUND_ACCEL : rules.AIR_ACCEL;
    h.vx = Math.min(rules.RUN_SPEED, h.vx + accel * dt);
    h.coyote = h.onGround ? rules.COYOTE_TIME : Math.max(0, h.coyote - dt);
    h.buffer = Math.max(0, h.buffer - dt);
    if (h.buffer > 0 && h.coyote > 0) {
      h.vy = -rules.JUMP_SPEED;
      h.buffer = 0;
      h.coyote = 0;
    }
    h.vy = Math.min(rules.MAX_FALL, h.vy + rules.GRAVITY * dt);
    h.x += h.vx * dt;
    for (const r of solids) {
      if (!overlaps(r)) continue;
      if (h.vx > 0) h.x = r.x - h.w;
      else if (h.vx < 0) h.x = r.x + r.w;
      h.vx = 0;
    }
    h.x = Math.max(0, Math.min(COLS * TILE - h.w, h.x));
    h.onGround = false;
    h.y += h.vy * dt;
    for (const r of solids) {
      if (!overlaps(r)) continue;
      if (h.vy > 0) {
        h.y = r.y - h.h;
        h.onGround = true;
      } else if (h.vy < 0) {
        h.y = r.y + r.h;
      }
      h.vy = 0;
    }
    stood.push(h.onGround ? { x: h.x, feet: h.y + h.h } : null);
  }
  return stood;
}
