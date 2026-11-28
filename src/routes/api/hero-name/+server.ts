//==============================================================================
// /api/hero-name - the hero's name, as the player asked the Assistant to
// remember it (the "Hero name:" line of the app's AGENTS.md -
// src/lib/server/heroName.ts): GET { name } (null = none yet). Room 14's sound
// engineer announces the hero by it.
//==============================================================================

import { json } from '@sveltejs/kit';
import { readHeroName } from '$lib/server/heroName';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
  return json({ name: readHeroName() }, { headers: { 'cache-control': 'no-store' } });
};
