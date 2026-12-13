# Clone, run, and contribute

This repository is already published at:

https://github.com/Simabendkule/independent-creator-os-mini-flash

## Clone the project

```bash
git clone https://github.com/Simabendkule/independent-creator-os-mini-flash.git
cd independent-creator-os-mini-flash
```

## Check your environment

Use Node.js 22.13 or newer. The project uses Node.js's built-in SQLite module and has no third-party runtime dependencies.

```bash
node --version
npm ci
npm run check
npm test
```

## Contribute a change

1. Create a feature branch.
2. Keep the change small and focused on the Mini Flash scope.
3. Add or update tests.
4. Run `npm run check` and `npm test` locally.
5. Push your branch and open a pull request.
6. Describe the behavior change and its validation honestly.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before contributing. Never commit `.env` files, credentials, access tokens, or local `.creator-os` database files.

## Current project status

This is an early-alpha prototype. The public repository and automated checks do not imply broad adoption, production readiness, or a security audit. See [README.md](README.md) for implemented functionality and [docs/ROADMAP.md](docs/ROADMAP.md) for possible future work.
