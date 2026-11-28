//==============================================================================
// /api/progress - the player's progress: GET it (null before the first game),
// PUT the room the player is in ({ room, finished?, look?, asked? } -
// `finished` = the room just left through its door, `look` = how the hero looks
// as she comes in, `asked: true` = the Assistant worked on a change in that
// room, `mark: true` = the hero reached her mark there, `mark: false` = forget
// it, `spot: { x, y, facing }` = where the hero stands now, `spot: null` =
// forget it, `applied: true` = a change made in that room is being applied,
// `applied: false` = that apply failed), DELETE it (a new game).
//==============================================================================

import { error, json } from '@sveltejs/kit';
import { ContextServer } from '$lib/server/context';
import { getProgress, resetProgress, saveProgress } from '$lib/server/progress/progressService';
import type { RequestHandler } from './$types';

function contextFrom(url: URL) {
  return ContextServer.createBasic(url.searchParams.get('lang') ?? 'en');
}

export const GET: RequestHandler = async ({ url }) => {
  return json(await getProgress(contextFrom(url)));
};

export const PUT: RequestHandler = async ({ url, request }) => {
  const context = contextFrom(url);
  const body = await request.json().catch(() => null);
  try {
    return json(
      await saveProgress(context, body?.room, {
        finished: body?.finished,
        look: body?.look,
        asked: body?.asked,
        mark: body?.mark,
        spot: body?.spot,
        applied: body?.applied,
      }),
    );
  } catch (err) {
    throw error(400, err instanceof Error ? err.message : 'Bad request');
  }
};

export const DELETE: RequestHandler = async ({ url }) => {
  await resetProgress(contextFrom(url));
  return json({ ok: true });
};
