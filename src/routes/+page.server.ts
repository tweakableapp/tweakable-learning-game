//==============================================================================
// +page.server.ts - server-side load for the home page (the game).
//
// Reads the player's progress on the SERVER, so the title screen knows right
// away whether to offer Continue.
//==============================================================================

import { ContextServer } from '$lib/server/context';
import { getProgress } from '$lib/server/progress/progressService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  return { progress: await getProgress(ContextServer.createBasic()) };
};
