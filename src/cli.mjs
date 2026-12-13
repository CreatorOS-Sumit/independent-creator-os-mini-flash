import { openDatabase } from './database.mjs';
import {
  addContentItem,
  createWorkspace,
  listContentItems,
  listWorkspaces,
  moveContentItem
} from './creator-os.mjs';

const HELP = `Independent Creator OS Mini Flash

Commands:
  setup --name "Workspace name" --niche "Your niche" --audience "Target audience" [--platform Instagram]
  workspace list
  idea add --workspace WORKSPACE_ID --title "Content idea" [--hook "Opening hook"] [--draft "Draft text"]
  content list --workspace WORKSPACE_ID
  content move --workspace WORKSPACE_ID --id CONTENT_ID --to drafted|in_review|approved|published|archived
  help

Examples:
  npm start -- setup --name "My Creator Space" --niche "Education" --audience "College students"
  npm start -- workspace list
  npm start -- idea add --workspace WORKSPACE_ID --title "3 study mistakes" --hook "Stop doing this..."
  npm start -- content list --workspace WORKSPACE_ID

The database is stored in ./.creator-os/creator-os.sqlite by default.
Set CREATOR_OS_DATA_DIR to use another local folder.
`;

function parseArgs(args) {
  const parsed = { _: [] };
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (!token.startsWith('--')) {
      parsed._.push(token);
      continue;
    }
    const key = token.slice(2);
    if (!key) throw new Error('Invalid empty option.');
    const value = args[index + 1];
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`Missing value for --${key}.`);
    }
    parsed[key] = value;
    index += 1;
  }
  return parsed;
}

function requireOption(options, key) {
  const value = options[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing required option: --${key}.`);
  }
  return value;
}

function printWorkspaces(rows) {
  if (rows.length === 0) {
    console.log('No workspaces yet. Run the setup command first.');
    return;
  }
  for (const row of rows) {
    console.log(`${row.name}  [${row.id}]`);
    console.log(`  Niche: ${row.niche} | Audience: ${row.audience} | Platform: ${row.platform}`);
  }
}

function printContent(rows) {
  if (rows.length === 0) {
    console.log('No content items in this workspace yet.');
    return;
  }
  for (const row of rows) {
    console.log(`${row.title}  [${row.status}]  ${row.id}`);
    if (row.hook) console.log(`  Hook: ${row.hook}`);
  }
}

function run() {
  const [command = 'help', subcommand, ...rest] = process.argv.slice(2);
  if (command === 'help' || command === '--help' || command === '-h') {
    console.log(HELP);
    return;
  }

  const options = parseArgs(rest.length > 0 ? [subcommand, ...rest].filter(Boolean) : [subcommand].filter(Boolean));
  const db = openDatabase();
  try {
    if (command === 'setup') {
      const workspace = createWorkspace(db, {
        name: requireOption(options, 'name'),
        niche: requireOption(options, 'niche'),
        audience: requireOption(options, 'audience'),
        platform: options.platform ?? 'Instagram'
      });
      console.log('Workspace created. Save this ID for future commands:');
      printWorkspaces([workspace]);
      return;
    }

    if (command === 'workspace' && subcommand === 'list') {
      printWorkspaces(listWorkspaces(db));
      return;
    }

    if (command === 'idea' && subcommand === 'add') {
      const item = addContentItem(db, {
        workspaceId: requireOption(options, 'workspace'),
        title: requireOption(options, 'title'),
        hook: options.hook,
        draft: options.draft
      });
      console.log('Idea saved:');
      console.log(`${item.title}  [${item.status}]  ${item.id}`);
      return;
    }

    if (command === 'content' && subcommand === 'list') {
      printContent(listContentItems(db, requireOption(options, 'workspace')));
      return;
    }

    if (command === 'content' && subcommand === 'move') {
      const item = moveContentItem(db, {
        workspaceId: requireOption(options, 'workspace'),
        itemId: requireOption(options, 'id'),
        status: requireOption(options, 'to')
      });
      console.log(`Updated '${item.title}' to '${item.status}'.`);
      return;
    }

    throw new Error(`Unknown command: ${command} ${subcommand ?? ''}. Run 'npm start -- help'.`);
  } finally {
    db.close();
  }
}

try {
  run();
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
