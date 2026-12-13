# Architecture

The mini app has three small layers:

1. `src/cli.mjs` parses terminal commands and prints results.
2. `src/creator-os.mjs` validates inputs and implements workspace/content operations and workflow transitions.
3. `src/database.mjs` opens SQLite and creates the schema and indexes.

The database has two tables:

- `workspaces`: creator name, niche, target audience, platform, and creation time.
- `content_items`: workspace ID, title, optional hook and draft, status, and timestamps.

Every content read or state change includes the workspace ID. SQLite foreign keys prevent content from referencing a missing workspace. Status changes are validated in application code and constrained by a small transition map.

There are no network clients, model calls, social-platform credentials, background workers, or publishing adapters in this mini version.
