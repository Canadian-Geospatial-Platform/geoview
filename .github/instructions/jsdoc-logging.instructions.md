---
description: JSDoc, comment and logger trace conventions
applyTo: "packages/**/*.{ts,tsx}"
---

Canonical sections (search the named heading and read only that section):
[best-practices.md](../../docs/development/conventions/best-practices.md) → **Documentation conventions**;
[logging.md](../../docs/development/architecture/logging.md) → **Characteristics to know when using `logger`** and **Where to log — controllers, not store state files**.
Audit workflow: [jsdoc-logging.md](../ai/jsdoc-logging.md) → **JSDoc Audit Checklist**.

- Check every function/hook/property, not just exports; explicit return annotations and semantic JSDoc.
- Make intent explicit with concise line comments where clarification is needed: explain non-obvious prerequisites, state transitions, synchronization, and cleanup rationale. Prefer these explanations over leaving readers to infer them; avoid comments that merely restate obvious code.
- Blank line before a `//` comment unless it opens a block/list or continues a comment ([Line comments](../../docs/development/conventions/best-practices.md#line-comments)).
- Render trace at component entry, effect/memo trace first; `memoSxClasses` is the documented exception.
- Use logger, not console. Preserve TODO/NOTE/FIXME/WCAG/TO.DOCONT, `// GV` and eslint-disable notes.
