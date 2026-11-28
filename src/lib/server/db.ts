//==============================================================================
// db.ts - the app's own SQLite database (data.db), on node:sqlite.
//
// The app's database, owned by the app and reshaped with the assistant -
// distinct from the core's own core.db. node:sqlite is built into the bundled
// node, so there is no native module to rebuild.
//
// data.db lives in the app folder, so the whole app - code + data - stays one
// movable folder. The app's main process (electron/main.cjs) starts this server
// with TWEAKABLE_APP_DIR, which the core sets to the app folder. Without it
// (`vite preview`, a bare `node build`, a run without the core), the working
// directory is used.
//
// getDbClient(context) is the single choke point every query goes through: the
// transaction's connection inside runInTransaction, the shared one otherwise
// (dbUtils.ts takes care of the turns).
//==============================================================================

import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import type { ContextServer } from './context';

let db: DatabaseSync | null = null;

/**
 * Numbered, forward-only migrations, each run once in order and recorded in
 * _migrations. A new migration takes the next id.
 */
const MIGRATIONS = [
  {
    id: 1,
    name: 'initial_schema',
    sql: `
      -- Small app state as key -> text value: the UI layout (JSON), the language, and the state of the room
      -- being played (progressService.ts: the hero's look as she came in, her mark, where a change was asked /
      -- applied, the finale's fingerprint). Kept here rather than in localStorage, which is keyed by origin and
      -- the app gets a fresh loopback port at each launch.
      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `,
  },
  {
    id: 2,
    name: 'progress',
    sql: `
      -- The player's progress: ONE row (id 1) once a game has started, none before. room = the id of the
      -- room the player is in (rooms.ts), finished = a JSON array of the ids of the rooms finished. Room ids,
      -- not positions, so the progress survives rooms being added, moved or removed. Times are epoch ms.
      CREATE TABLE progress (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        room TEXT NOT NULL,
        finished TEXT NOT NULL DEFAULT '[]',
        started_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `,
  },
];

/**
 * The app folder that holds data.db: TWEAKABLE_APP_DIR (set by the core), else
 * the working directory (a run without the core starts the server from the app
 * folder).
 */
function appDataDir(): string {
  return process.env.TWEAKABLE_APP_DIR || process.cwd();
}

/**
 * Open the database and run pending migrations. Lazily called on first query.
 */
function open(): DatabaseSync {
  const file = path.join(appDataDir(), 'data.db');
  const database = new DatabaseSync(file);
  // busy_timeout: another process may hold the file's write lock for a moment
  // (a second copy of the app, a backup tool): wait up to 5 s for it instead of
  // failing at once with "database is locked" (node:sqlite's default timeout is
  // 0). It is what lets BEGIN IMMEDIATE wait its turn (dbUtils.ts).
  database.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  runMigrations(database);
  return database;
}

/**
 * The db connection to use for a query: the transaction's inside
 * runInTransaction(), otherwise the shared one (opened, and migrated, on first
 * use).
 */
export function getDbClient(context: ContextServer): DatabaseSync {
  const tx = context.getTransactionalDbClient();
  if (tx) return tx;
  if (!db) db = open();
  return db;
}

/**
 * Close the shared connection (the next query opens it again). For tests that
 * delete their throwaway database folder afterwards: Windows refuses to delete
 * a file that is still open.
 */
export function closeDb(): void {
  db?.close();
  db = null;
}

/**
 * Apply any migrations whose id is newer than the last one recorded.
 */
function runMigrations(database: DatabaseSync): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at INTEGER NOT NULL
    );
  `);
  const row = database.prepare('SELECT MAX(id) AS max FROM _migrations').get() as {
    max: number | null;
  } | null;
  const current = row?.max ?? 0;
  for (const migration of MIGRATIONS) {
    if (migration.id <= current) continue;
    database.exec('BEGIN');
    try {
      database.exec(migration.sql);
      database
        .prepare('INSERT INTO _migrations (id, name, applied_at) VALUES (?, ?, ?)')
        .run(migration.id, migration.name, Date.now());
      database.exec('COMMIT');
    } catch (err) {
      try {
        database.exec('ROLLBACK');
      } catch {
        // Nothing to roll back - surface the original error.
      }
      throw err;
    }
  }
}
