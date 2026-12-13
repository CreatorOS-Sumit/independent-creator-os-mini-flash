import { randomUUID } from 'node:crypto';

const CONTENT_STATUSES = new Set([
  'idea',
  'drafted',
  'in_review',
  'approved',
  'published',
  'archived'
]);

const TRANSITIONS = {
  idea: new Set(['drafted', 'archived']),
  drafted: new Set(['idea', 'in_review', 'archived']),
  in_review: new Set(['drafted', 'approved', 'archived']),
  approved: new Set(['in_review', 'published', 'archived']),
  published: new Set(['archived']),
  archived: new Set()
};

function requiredText(value, field, maxLength = 160) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${field} is required.`);
  }
  const clean = value.trim();
  if (clean.length > maxLength) {
    throw new Error(`${field} must be ${maxLength} characters or fewer.`);
  }
  return clean;
}

function optionalText(value, field, maxLength = 5000) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') throw new Error(`${field} must be text.`);
  const clean = value.trim();
  if (clean.length > maxLength) {
    throw new Error(`${field} must be ${maxLength} characters or fewer.`);
  }
  return clean;
}

export function createWorkspace(db, input) {
  const workspace = {
    id: randomUUID(),
    name: requiredText(input.name, 'Workspace name'),
    niche: requiredText(input.niche, 'Niche'),
    audience: requiredText(input.audience, 'Target audience'),
    platform: requiredText(input.platform ?? 'Instagram', 'Platform', 60),
    created_at: new Date().toISOString()
  };

  db.prepare(`
    INSERT INTO workspaces (id, name, niche, audience, platform, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    workspace.id,
    workspace.name,
    workspace.niche,
    workspace.audience,
    workspace.platform,
    workspace.created_at
  );

  return workspace;
}

export function listWorkspaces(db) {
  return db.prepare(`
    SELECT id, name, niche, audience, platform, created_at
    FROM workspaces
    ORDER BY created_at DESC
  `).all();
}

export function getWorkspace(db, workspaceId) {
  const id = requiredText(workspaceId, 'Workspace ID', 64);
  const workspace = db.prepare(`
    SELECT id, name, niche, audience, platform, created_at
    FROM workspaces WHERE id = ?
  `).get(id);
  if (!workspace) throw new Error(`Workspace not found: ${id}`);
  return workspace;
}

export function addContentItem(db, input) {
  const workspace = getWorkspace(db, input.workspaceId);
  const now = new Date().toISOString();
  const item = {
    id: randomUUID(),
    workspace_id: workspace.id,
    title: requiredText(input.title, 'Content title'),
    hook: optionalText(input.hook, 'Hook', 500),
    draft: optionalText(input.draft, 'Draft', 12000),
    status: 'idea',
    created_at: now,
    updated_at: now
  };

  db.prepare(`
    INSERT INTO content_items
      (id, workspace_id, title, hook, draft, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    item.id,
    item.workspace_id,
    item.title,
    item.hook,
    item.draft,
    item.status,
    item.created_at,
    item.updated_at
  );

  return item;
}

export function listContentItems(db, workspaceId) {
  const workspace = getWorkspace(db, workspaceId);
  return db.prepare(`
    SELECT id, workspace_id, title, hook, draft, status, created_at, updated_at
    FROM content_items
    WHERE workspace_id = ?
    ORDER BY updated_at DESC
  `).all(workspace.id);
}

export function getContentItem(db, workspaceId, itemId) {
  const workspace = getWorkspace(db, workspaceId);
  const id = requiredText(itemId, 'Content ID', 64);
  const item = db.prepare(`
    SELECT id, workspace_id, title, hook, draft, status, created_at, updated_at
    FROM content_items
    WHERE id = ? AND workspace_id = ?
  `).get(id, workspace.id);
  if (!item) throw new Error('Content item not found in this workspace.');
  return item;
}

export function moveContentItem(db, input) {
  const item = getContentItem(db, input.workspaceId, input.itemId);
  const nextStatus = requiredText(input.status, 'New status', 30);
  if (!CONTENT_STATUSES.has(nextStatus)) {
    throw new Error(`Unknown status: ${nextStatus}.`);
  }
  if (!TRANSITIONS[item.status].has(nextStatus)) {
    throw new Error(`Cannot move content from '${item.status}' to '${nextStatus}'.`);
  }

  const updatedAt = new Date().toISOString();
  db.prepare(`
    UPDATE content_items
    SET status = ?, updated_at = ?
    WHERE id = ? AND workspace_id = ?
  `).run(nextStatus, updatedAt, item.id, item.workspace_id);

  return getContentItem(db, item.workspace_id, item.id);
}

export const supportedStatuses = [...CONTENT_STATUSES];
