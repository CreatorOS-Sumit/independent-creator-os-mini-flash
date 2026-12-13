import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../src/database.mjs';
import {
  addContentItem,
  createWorkspace,
  getContentItem,
  listContentItems,
  listWorkspaces,
  moveContentItem
} from '../src/creator-os.mjs';

function withDatabase(runTest) {
  const dir = mkdtempSync(join(tmpdir(), 'creator-os-mini-'));
  const db = openDatabase(join(dir, 'test.sqlite'));
  try {
    runTest(db);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

test('creates and lists independent workspaces', () => {
  withDatabase((db) => {
    const first = createWorkspace(db, {
      name: 'Design Lab', niche: 'Design', audience: 'Beginners'
    });
    const second = createWorkspace(db, {
      name: 'Study Lab', niche: 'Education', audience: 'Students'
    });

    assert.equal(first.platform, 'Instagram');
    assert.equal(listWorkspaces(db).length, 2);
    assert.notEqual(first.id, second.id);
  });
});

test('stores content inside its selected workspace only', () => {
  withDatabase((db) => {
    const first = createWorkspace(db, {
      name: 'Workspace A', niche: 'Art', audience: 'New artists'
    });
    const second = createWorkspace(db, {
      name: 'Workspace B', niche: 'Learning', audience: 'Learners'
    });
    const idea = addContentItem(db, {
      workspaceId: first.id,
      title: 'A simple sketch exercise',
      hook: 'Try this in five minutes.'
    });

    assert.equal(listContentItems(db, first.id).length, 1);
    assert.equal(listContentItems(db, second.id).length, 0);
    assert.equal(idea.status, 'idea');
    assert.throws(
      () => getContentItem(db, second.id, idea.id),
      /not found in this workspace/
    );
  });
});

test('enforces the content review workflow', () => {
  withDatabase((db) => {
    const workspace = createWorkspace(db, {
      name: 'Creator Space', niche: 'Technology', audience: 'New developers'
    });
    const idea = addContentItem(db, {
      workspaceId: workspace.id,
      title: 'Explain one useful command'
    });

    assert.equal(moveContentItem(db, {
      workspaceId: workspace.id, itemId: idea.id, status: 'drafted'
    }).status, 'drafted');
    assert.equal(moveContentItem(db, {
      workspaceId: workspace.id, itemId: idea.id, status: 'in_review'
    }).status, 'in_review');
    assert.equal(moveContentItem(db, {
      workspaceId: workspace.id, itemId: idea.id, status: 'approved'
    }).status, 'approved');
    assert.equal(moveContentItem(db, {
      workspaceId: workspace.id, itemId: idea.id, status: 'published'
    }).status, 'published');
  });
});

test('rejects invalid status changes and unknown status values', () => {
  withDatabase((db) => {
    const workspace = createWorkspace(db, {
      name: 'Creator Space', niche: 'Food', audience: 'Home cooks'
    });
    const idea = addContentItem(db, {
      workspaceId: workspace.id,
      title: 'A basic recipe idea'
    });

    assert.throws(() => moveContentItem(db, {
      workspaceId: workspace.id, itemId: idea.id, status: 'approved'
    }), /Cannot move content/);
    assert.throws(() => moveContentItem(db, {
      workspaceId: workspace.id, itemId: idea.id, status: 'scheduled'
    }), /Unknown status/);
  });
});

test('validates required input and missing workspace IDs', () => {
  withDatabase((db) => {
    assert.throws(() => createWorkspace(db, {
      name: ' ', niche: 'Design', audience: 'Beginners'
    }), /Workspace name is required/);
    assert.throws(() => addContentItem(db, {
      workspaceId: 'missing', title: 'An idea'
    }), /Workspace not found/);
  });
});
