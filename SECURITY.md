# Security Policy

## Supported versions

Only the latest repository version is currently supported. This is an early-alpha project and does not yet have a formal release-support schedule.

## Reporting a vulnerability

Please do not publish exploitable security details in a public issue. Use GitHub's private vulnerability reporting feature if it is enabled for this repository. Otherwise, contact the repository maintainer privately through the public GitHub profile and ask for a secure reporting route.

Do not include passwords, API keys, access tokens, personal data, or real account credentials in reports.

## Current security boundaries

- The application stores local workspace and content data in SQLite.
- It does not request or store social-media passwords or access tokens.
- It does not make network requests or publish content.
- The local database is excluded from version control by `.gitignore`.

These boundaries reduce the prototype's exposure but are not a security audit or a guarantee that the software is free of vulnerabilities.
