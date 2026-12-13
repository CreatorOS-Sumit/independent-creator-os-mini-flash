# Independent Creator OS Mini Flash

A tiny, local-first starter for creators who want one place to define a creator workspace and track content ideas through a simple review workflow.

**Status:** early alpha / experimental. The project is intentionally small and does not claim production readiness.

## What works today

- Create multiple creator workspaces with a niche, audience, and platform.
- Save content ideas, hooks, and draft text in a local SQLite database.
- Move an idea through a guarded workflow: `idea → drafted → in_review → approved → published`.
- Keep content scoped to its workspace.
- Run the core logic and tests without external services or paid API keys.

## What is deliberately out of scope

This mini version does **not** connect to Instagram, log in to social accounts, publish or schedule posts, fetch analytics, generate AI content, render videos, send messages, or process payments. `published` is a manual status label only. These features must not be assumed to exist.

## Requirements

- Node.js 22.13 or newer (uses the built-in `node:sqlite` module).
- npm (bundled with Node.js).

No third-party runtime packages are required.

## Quick start

```bash
npm test
npm run check
```

Create a workspace:

```bash
npm start -- setup --name "My Creator Space" --niche "Education" --audience "College students"
```

The command prints a workspace ID. Use that ID to add an idea:

```bash
npm start -- idea add --workspace YOUR_WORKSPACE_ID --title "Three useful study habits" --hook "Try this before your next study session."
```

List workspaces and content:

```bash
npm start -- workspace list
npm start -- content list --workspace YOUR_WORKSPACE_ID
```

Move content through review:

```bash
npm start -- content move --workspace YOUR_WORKSPACE_ID --id YOUR_CONTENT_ID --to drafted
npm start -- content move --workspace YOUR_WORKSPACE_ID --id YOUR_CONTENT_ID --to in_review
npm start -- content move --workspace YOUR_WORKSPACE_ID --id YOUR_CONTENT_ID --to approved
```

Run `npm start -- help` for all commands.

## Local data and privacy

The SQLite database is created at `.creator-os/creator-os.sqlite` in the current working directory. The folder is ignored by Git. Set `CREATOR_OS_DATA_DIR` to select another local directory.

Do not put passwords, API keys, access tokens, private customer information, or account recovery details into workspace descriptions, issue reports, or committed files. This prototype does not implement credential storage.

## Project principles

1. **Niche-neutral:** the user supplies the niche and audience when creating a workspace.
2. **Workspace boundaries:** content operations require a workspace ID and query within that workspace.
3. **Human approval:** status transitions are explicit; nothing is published automatically.
4. **Small and inspectable:** core behavior uses Node.js built-ins and SQLite.
5. **Honest capability claims:** integrations are listed as future work until implemented and tested.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [docs/ROADMAP.md](docs/ROADMAP.md) before opening a pull request.

## License

MIT. See [LICENSE](LICENSE).

## Publish to GitHub

See [PUBLISH_TO_GITHUB.md](PUBLISH_TO_GITHUB.md) for the safe, manual steps to create a public GitHub repository and push this project.
