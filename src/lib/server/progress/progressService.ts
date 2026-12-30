//==============================================================================
// progressService.ts - the player's progress: the room they are in, the rooms
// they finished, how the hero looked when she came into the room she is in (the
// backstage bouncer of room 6 compares it with her look now), and the rooms
// where the Assistant worked on a change while the player was there (room 6's
// stylist steps aside then), and the room whose mark the hero reached (room 10:
// she starts again from there after the page's reload), where the hero last
// stood in the room she is in (her spot: the page's reload after a change, or
// the next launch, puts her back there), and the rooms where a change made
// there was applied (the room guide's "Press Apply" step - an apply reloads the
// page on a fresh port, so the browser's own storage cannot keep it).
//
// Rooms are saved by id (rooms.ts). An id is only checked for its shape, never
// against today's rooms: the game is malleable, so a saved room may have been
// renamed or removed since - the page then starts in the first room instead
// (GameView.svelte). Every write goes through runInTransaction. The hero's look
// and the rooms where the Assistant worked, her mark, her spot and the applies
// are kept in the settings store (ENTRY_LOOK_KEY, ASKED_IN_KEY, MARK_KEY,
// SPOT_KEY, APPLIED_IN_KEY), so the progress table needed no new column.
//==============================================================================

import { runInTransaction } from '../dbUtils';
import type { ContextServer } from '../context';
import { deleteProgressRow, getProgressRow, upsertProgressRow } from './progressRepository';
import { deleteSetting, getSetting, upsertSetting } from '../settings/settingsRepository';
import { asHeroPicture, type HeroPicture } from '../../game/hero-look';

/**
 * Where the hero last stood on the ground in a room: the top-left corner of her
 * box, in the game's pixels, and the way she faced (1 = right, -1 = left).
 */
export interface HeroSpot {
  /**
   * The room she stood in.
   */
  room: string;
  x: number;
  y: number;
  facing: 1 | -1;
}

export interface Progress {
  /**
   * The room the player is in.
   */
  room: string;
  /**
   * The rooms the player finished (left through their door), in the order they
   * were finished.
   */
  finished: string[];
  startedAt: number;
  /**
   * How the hero looked when she came into `room` (null = not known).
   */
  entryLook: HeroPicture | null;
  /**
   * The rooms where the Assistant worked on a change while the player was in
   * them.
   */
  askedIn: string[];
  /**
   * The room whose mark the hero reached (she starts again from there), null =
   * none.
   */
  mark: string | null;
  /**
   * Where the hero last stood (the page puts her back there when it starts in
   * that room), null = nowhere saved.
   */
  spot: HeroSpot | null;
  /**
   * The room of each change applied while the player was in it, in order (a
   * room twice = two applies).
   */
  appliedIn: string[];
}

/**
 * What saveProgress records with the room the player is in.
 */
export interface ProgressUpdate {
  /**
   * The room just left through its door (it is finished).
   */
  finished?: unknown;
  /**
   * How the hero looks as she comes into the room.
   */
  look?: unknown;
  /**
   * True: the Assistant worked on a change while the player was in the room.
   */
  asked?: unknown;
  /**
   * True: the hero reached her mark in the room; false: forget her mark (she
   * came in by a door or the picker).
   */
  mark?: unknown;
  /**
   * Where the hero stands now in the room ({ x, y, facing }); null: forget it
   * (she came in by a door or the picker).
   */
  spot?: unknown;
  /**
   * True: a change made in the room is being applied; false: that apply failed
   * (take it back).
   */
  applied?: unknown;
}

const ENTRY_LOOK_KEY = 'entry-look';
const ASKED_IN_KEY = 'asked-in';
const MARK_KEY = 'mark';
const SPOT_KEY = 'spot';
const APPLIED_IN_KEY = 'applied-in';
const ROOM_ID = /^[a-z0-9][a-z0-9-]{0,59}$/;

function isRoomId(value: unknown): value is string {
  return typeof value === 'string' && ROOM_ID.test(value);
}

function asRoomId(value: unknown): string | null {
  return isRoomId(value) ? value : null;
}

/**
 * A hero spot from untrusted JSON, or null when it is not one. A coordinate
 * stays within a generous box around the room, so a bad value never travels.
 */
function asSpot(value: unknown, room: unknown): HeroSpot | null {
  if (!value || typeof value !== 'object' || !isRoomId(room)) return null;
  const { x, y, facing } = value as Record<string, unknown>;
  const inRange = (n: unknown) =>
    typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 10_000;
  if (!inRange(x) || !inRange(y) || (facing !== 1 && facing !== -1)) return null;
  return { room, x: x as number, y: y as number, facing };
}

function parseSpot(raw: string | null): HeroSpot | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return asSpot(value, value?.room);
  } catch {
    return null;
  }
}

function parseFinished(raw: string): string[] {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter(isRoomId) : [];
  } catch {
    return [];
  }
}

/**
 * The saved progress, or null before the first game.
 */
export async function getProgress(context: ContextServer): Promise<Progress | null> {
  const row = await getProgressRow(context);
  if (!row) return null;
  return {
    room: row.room,
    finished: parseFinished(row.finished),
    startedAt: row.started_at,
    entryLook: parseLook(await getSetting(context, ENTRY_LOOK_KEY)),
    askedIn: parseFinished((await getSetting(context, ASKED_IN_KEY)) ?? '[]'),
    mark: asRoomId(await getSetting(context, MARK_KEY)),
    spot: parseSpot(await getSetting(context, SPOT_KEY)),
    appliedIn: parseFinished((await getSetting(context, APPLIED_IN_KEY)) ?? '[]'),
  };
}

function parseLook(raw: string | null): HeroPicture | null {
  if (!raw) return null;
  try {
    return asHeroPicture(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * Save the room the player is in, and with it (ProgressUpdate): the room just
 * left through its door (finished), how the hero looks as she comes in, whether
 * the Assistant worked on a change in that room, whether she reached her mark
 * there (or must forget it), and where she stands now (or forget it). Starts
 * the progress on the first save.
 */
export async function saveProgress(
  context: ContextServer,
  room: unknown,
  update: ProgressUpdate = {},
): Promise<Progress> {
  const { finished: finishedRoom, look: entryLook } = update;
  if (!isRoomId(room)) {
    throw new Error(
      context.t(
        'Unknown room.',
        'Salle inconnue.',
        'Unbekannter Raum.',
        'Sala desconocida.',
        '不明な部屋です。',
      ),
    );
  }
  if (finishedRoom !== undefined && finishedRoom !== null && !isRoomId(finishedRoom)) {
    throw new Error(
      context.t(
        'Unknown finished room.',
        'Salle terminée inconnue.',
        'Unbekannter geschaffter Raum.',
        'Sala superada desconocida.',
        '不明なクリア済みの部屋です。',
      ),
    );
  }
  const look = entryLook === undefined || entryLook === null ? null : asHeroPicture(entryLook);
  if (entryLook !== undefined && entryLook !== null && !look) {
    throw new Error(
      context.t(
        'Unknown look.',
        'Apparence inconnue.',
        'Unbekannter Look.',
        'Look desconocido.',
        '不明な見た目です。',
      ),
    );
  }
  const spot = update.spot === undefined || update.spot === null ? null : asSpot(update.spot, room);
  if (update.spot !== undefined && update.spot !== null && !spot) {
    throw new Error(
      context.t(
        'Unknown spot.',
        'Position inconnue.',
        'Unbekannte Stelle.',
        'Lugar desconocido.',
        '不明な位置です。',
      ),
    );
  }
  return runInTransaction(context, async (ctx) => {
    if (look) await upsertSetting(ctx, ENTRY_LOOK_KEY, JSON.stringify(look));
    if (update.mark === true) await upsertSetting(ctx, MARK_KEY, room);
    if (update.mark === false) await deleteSetting(ctx, MARK_KEY);
    if (spot) await upsertSetting(ctx, SPOT_KEY, JSON.stringify(spot));
    if (update.spot === null) await deleteSetting(ctx, SPOT_KEY);
    if (update.asked === true) {
      const askedIn = (await getProgress(ctx))?.askedIn ?? [];
      if (!askedIn.includes(room)) {
        await upsertSetting(ctx, ASKED_IN_KEY, JSON.stringify([...askedIn, room]));
      }
    }
    if (update.applied === true || update.applied === false) {
      const appliedIn = (await getProgress(ctx))?.appliedIn ?? [];
      if (update.applied) appliedIn.push(room);
      else if (appliedIn.lastIndexOf(room) >= 0) appliedIn.splice(appliedIn.lastIndexOf(room), 1);
      await upsertSetting(ctx, APPLIED_IN_KEY, JSON.stringify(appliedIn));
    }
    const saved = await getProgress(ctx);
    const finished = saved?.finished ?? [];
    if (isRoomId(finishedRoom) && !finished.includes(finishedRoom)) finished.push(finishedRoom);
    await upsertProgressRow(ctx, room, JSON.stringify(finished), Date.now());
    return (await getProgress(ctx)) as Progress;
  });
}

/**
 * Forget the progress: the next game starts from the first room.
 */
export async function resetProgress(context: ContextServer): Promise<void> {
  await runInTransaction(context, async (ctx) => {
    await deleteProgressRow(ctx);
    await deleteSetting(ctx, ENTRY_LOOK_KEY);
    await deleteSetting(ctx, ASKED_IN_KEY);
    await deleteSetting(ctx, MARK_KEY);
    await deleteSetting(ctx, SPOT_KEY);
    await deleteSetting(ctx, APPLIED_IN_KEY);
  });
}
