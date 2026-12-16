---
description: Link rules for published docs, package READMEs and issue templates (Docsify routing and heading IDs)
applyTo: 'docs/**/*.md,packages/*/README.md,.github/ISSUE_TEMPLATE/**'
---

Canonical section (search the named heading and read only that section):
[README.md](../../docs/README.md) → **Linking Rules**.

Before writing or moving a link, apply the rule for the file you edit: pages in `docs/` use docs-root paths and Docsify heading IDs,
package READMEs use relative GitHub links and GitHub heading IDs, and issue templates use absolute URLs.
Run `npm run docs:check` from `packages/` after editing links.
Maintenance notes: [documentation.md](../ai/documentation.md) → **Linking behavior and implementation**.
