//==============================================================================
// progressRepository.ts - db access for the player's progress (the single
// `progress` row).
//
// SQL only (context first, as always); progressService.ts validates and
// decides.
//==============================================================================

import { execute, getRow } from '../dbUtils';
import type { ContextServer } from '../context';

export interface ProgressRow {
  room: string;
  finished: string;
  started_at: number;
  updated_at: number;
}

/**
 * The progress row, or null before the first game.
 */
export function getProgressRow(context: ContextServer): Promise<ProgressRow | null> {
  return getRow<ProgressRow>(
    context,
    'SELECT room, finished, started_at, updated_at FROM progress WHERE id = 1',
  );
}

/**
 * Write the progress row (created on the first save).
 */
export async function upsertProgressRow(
  context: ContextServer,
  room: string,
  finished: string,
  now: number,
): Promise<void> {
  await execute(
    context,
    `INSERT INTO progress (id, room, finished, started_at, updated_at) VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET room = excluded.room, finished = excluded.finished,
       updated_at = excluded.updated_at`,
    [room, finished, now, now],
  );
}

/**
 * Forget the progress (a new game).
 */
export async function deleteProgressRow(context: ContextServer): Promise<void> {
  await execute(context, 'DELETE FROM progress WHERE id = 1');
}
