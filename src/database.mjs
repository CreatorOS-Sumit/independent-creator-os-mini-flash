import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function getDatabasePath(env = process.env, cwd = process.cwd()) {
  const dataDir = env.CREATOR_OS_DATA_DIR
    ? resolve(cwd, env.CREATOR_OS_DATA_DIR)
    : resolve(cwd, '.creator-os');
  return join(dataDir, 'creator-os.sqlite');
}

export function openDatabase(databasePath = getDatabasePath()) {
  mkdirSync(dirname(databasePath), { recursive: true });

  const db = new DatabaseSync(databasePath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      niche TEXT NOT NULL,
      audience TEXT NOT NULL,
      platform TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      title TEXT NOT NULL,
      hook TEXT NOT NULL DEFAULT '',
      draft TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'idea'
        CHECK (status IN ('idea', 'drafted', 'in_review', 'approved', 'published', 'archived')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_content_workspace_updated
      ON content_items(workspace_id, updated_at DESC);
  `);

  return db;
}
