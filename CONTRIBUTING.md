# Contributing

Thanks for considering a contribution. This repository is an early-alpha, deliberately small project. Please keep changes focused and avoid adding integrations that are not documented and tested.

## Before opening an issue

- Search existing issues to avoid duplicates.
- Include reproducible steps and the Node.js version.
- Remove private data, credentials, and personal information from logs and screenshots.

## Before opening a pull request

1. Explain the problem and the smallest proposed fix.
2. Add or update tests for behavior changes.
3. Run `npm test` and `npm run check`.
4. Update the README or docs if the supported behavior changes.
5. Never include local SQLite databases, `.env` files, tokens, or account data.

## Design constraints

- Keep the project niche-neutral.
- Preserve workspace-scoped reads and writes.
- Keep publication as a manual handoff until an official, permissioned integration is designed and tested.
- Do not add a paid service as a required dependency without prior discussion.
- Do not describe planned functionality as available functionality.

## Review and releases

Contributions are reviewed by the repository maintainer as availability allows. A pull request is not merged until checks pass and the maintainer has reviewed it. Releases should include a version, concise changelog, and a tested commit reference.
