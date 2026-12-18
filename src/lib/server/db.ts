//==============================================================================
// db.ts - the app's own SQLite database (data.db), on node:sqlite.
//
// The app's database, owned by the app and reshaped with the assistant -
// distinct from the core's own core.db. node:sqlite is built into the bundled
// node, so there is no native module to rebuild.
//
// data.db lives in the app's data folder: the app's main process
// (electron/main.cjs) starts this server with TWEAKABLE_APP_DIR, which the core
// sets to a folder it keeps for this copy of the app - outside the app folder
// since Tweakable 1.7, so the assistant that reshapes the code never reaches
// the data. Without it (`vite preview`, a bare `node build`, a run without the
// core), the working directory is used.
//
// getDbClient(context) is the single choke point every query goes through: the
// transaction's connection inside runInTransaction, the shared one otherwise
// (dbUtils.ts takes care of the turns).
//==============================================================================

import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import type { ContextServer } from './context';
import { migrationsFromFiles, runMigrations } from './migrate';

let db: DatabaseSync | null = null;

/**
 * The migrations written since version 1.0.213, one file each in migrations/
 * (`<id>_<name>.sql`), read at build time. To change the database's shape, add
 * a file there: migrate.ts tells how it is named and when it runs.
 */
const MIGRATION_FILES = migrationsFromFiles(
  import.meta.glob<string>('./migrations/*.sql', { query: '?raw', import: 'default', eager: true }),
);

/**
 * The migrations written before that, as a list. It is closed: a new migration
 * is a file in migrations/, never an entry here.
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
 * The folder that holds data.db: TWEAKABLE_APP_DIR (set by the core), else the
 * working directory (a run without the core starts the server from the app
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
  runMigrations(database, [...MIGRATIONS, ...MIGRATION_FILES]);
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
