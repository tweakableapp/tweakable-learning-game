//==============================================================================
// Unit test for the player's progress (progressService), against a THROWAWAY
// SQLite database: TWEAKABLE_APP_DIR points at a temp folder, so db.ts
// creates + migrates a fresh data.db there.
//==============================================================================

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { ContextServer } from '../context';
import { closeDb } from '../db';
import { getProgress, resetProgress, saveProgress } from './progressService';

let tmpDir: string;

beforeAll(() => {
  tmpDir = mkdtempSync(join(tmpdir(), 'tweakable-app-unit-'));
  process.env.TWEAKABLE_APP_DIR = tmpDir;
});

afterAll(() => {
  closeDb(); // Windows cannot delete the folder while data.db is still open
  rmSync(tmpDir, { recursive: true, force: true });
});

describe('progressService', () => {
  const context = ContextServer.createBasic('en');

  it('has no progress before the first game', async () => {
    expect(await getProgress(context)).toBeNull();
  });

  it('saves the room, and each room finished once', async () => {
    await saveProgress(context, 'wake-up');
    await saveProgress(context, 'stone-guardian', { finished: 'wake-up' });
    await saveProgress(context, 'wake-up');
    const progress = await saveProgress(context, 'stone-guardian', { finished: 'wake-up' });
    expect(progress.room).toBe('stone-guardian');
    expect(progress.finished).toEqual(['wake-up']);
    expect(progress.startedAt).toBeGreaterThan(0);
  });

  it('keeps how the hero looked when she came into the room', async () => {
    const look = { rows: ['.ab.', 'abba'], colors: ['#2b2233', '#ff6fae'], trail: [] };
    await saveProgress(context, 'mirror-guard', { look });
    expect((await getProgress(context))?.entryLook).toEqual(look);
    // A save without a look keeps it; a look of the wrong shape is refused.
    expect((await saveProgress(context, 'mirror-guard'))?.entryLook).toEqual(look);
    await expect(saveProgress(context, 'mirror-guard', { look: { rows: 'no' } })).rejects.toThrow();
  });

  it('keeps the rooms where the Assistant worked on a change, once each', async () => {
    await saveProgress(context, 'mirror-guard', { asked: true });
    await saveProgress(context, 'mirror-guard', { asked: true });
    expect((await saveProgress(context, 'mirror-guard')).askedIn).toEqual(['mirror-guard']);
  });

  it('keeps the room whose mark the hero reached, until told to forget it', async () => {
    expect((await saveProgress(context, 'lighting-rig')).mark).toBeNull();
    expect((await saveProgress(context, 'lighting-rig', { mark: true })).mark).toBe('lighting-rig');
    // A reload saves the room again without a word about the mark: kept.
    expect((await saveProgress(context, 'lighting-rig')).mark).toBe('lighting-rig');
    // Coming into a room by a door or the picker forgets it.
    expect((await saveProgress(context, 'wake-up', { mark: false })).mark).toBeNull();
    await saveProgress(context, 'lighting-rig', { mark: true });
  });

  it('keeps where the hero stands, until told to forget it', async () => {
    expect((await saveProgress(context, 'chasm')).spot).toBeNull();
    const spot = { x: 120.5, y: 96, facing: -1 };
    expect((await saveProgress(context, 'chasm', { spot })).spot).toEqual({
      room: 'chasm',
      ...spot,
    });
    // A save without a word about the spot keeps it.
    expect((await saveProgress(context, 'chasm')).spot).toEqual({ room: 'chasm', ...spot });
    // Coming into a room by a door or the picker forgets it.
    expect((await saveProgress(context, 'wake-up', { spot: null })).spot).toBeNull();
    await saveProgress(context, 'chasm', { spot });
  });

  it('refuses a spot of the wrong shape', async () => {
    await expect(saveProgress(context, 'chasm', { spot: { x: 1, y: 2 } })).rejects.toThrow();
    await expect(
      saveProgress(context, 'chasm', { spot: { x: 'a', y: 2, facing: 1 } }),
    ).rejects.toThrow();
    await expect(
      saveProgress(context, 'chasm', { spot: { x: Infinity, y: 2, facing: 1 } }),
    ).rejects.toThrow();
  });

  it('keeps each apply in its room, and takes back an apply that failed', async () => {
    await saveProgress(context, 'restless-platform', { applied: true });
    await saveProgress(context, 'restless-platform', { applied: true });
    expect((await saveProgress(context, 'chasm', { applied: true })).appliedIn).toEqual([
      'restless-platform',
      'restless-platform',
      'chasm',
    ]);
    // The last apply in that room failed: taken back.
    expect(
      (await saveProgress(context, 'restless-platform', { applied: false })).appliedIn,
    ).toEqual(['restless-platform', 'chasm']);
  });

  it('refuses a room id of the wrong shape', async () => {
    await expect(saveProgress(context, 'Not a room!')).rejects.toThrow();
    await expect(saveProgress(context, 'wake-up', { finished: 42 })).rejects.toThrow();
  });

  it('forgets everything on a new game', async () => {
    await resetProgress(context);
    expect(await getProgress(context)).toBeNull();
    const fresh = await saveProgress(context, 'wake-up');
    expect(fresh.entryLook).toBeNull();
    expect(fresh.askedIn).toEqual([]);
    expect(fresh.mark).toBeNull();
    expect(fresh.spot).toBeNull();
    expect(fresh.appliedIn).toEqual([]);
  });
});
