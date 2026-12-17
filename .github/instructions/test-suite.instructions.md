---
description: geoview-test-suite authoring rules
applyTo: 'packages/geoview-test-suite/**'
---

Canonical sections (search the named heading and read only that section):
[creating-tests.md](../../docs/testing/automated/creating-tests.md) → **Step 1: Create a Tester** and **Step 2: Create a Test Suite**;
[test-templates.md](../../docs/testing/automated/test-templates.md) → **Gotchas & Pitfalls**.
Task routing: [test-suite.md](../ai/test-suite.md) → **Enforcement reminders**.

- Custom in-browser framework, not Jest; do not change tests/core for ordinary feature tests.
- **Comment every test (required, often missed):** `test.addStep()` is a UI progress label, NOT a code comment. Add `//` comments before each setup/trigger block in `callback`, above each group of related assertions in `callbackAssert` (state the expected behavior and why), and for cleanup order in `callbackFinalize`. Explain non-obvious inputs and magic values. See [Comment the Test Logic](../../docs/testing/automated/creating-tests.md#comment-the-test-logic).
- Each Test Suite is associated with exactly one MapViewer. Tester functions must use their assigned
  `getMapViewer()`, `getMapId()` and controller registry; never use `getApi()` to jump to another viewer,
  or accept another map ID to inspect its state/UI. Put other-viewer coverage in that viewer's own suite
  ([accessor contract](../../docs/testing/automated/creating-tests.md#accessor-methods)).
- Execute the subject in `callback` (return observations for `test()`, throw the expected error for `testError()`); put `Test.assert*` calls in `callbackAssert`, never in `callback`.
- Use `callbackFinalize` for cleanup and use shared helpers/constants.
- In tester-class test functions, include generous explanatory line comments throughout setup, execution, assertions and cleanup.
  Explain each meaningful block's purpose, prerequisites, waits, expected behavior and restoration rationale, especially UI/event
  synchronization and synthetic-input limitations. `test.addStep()` messages and JSDoc do not replace these comments; avoid
  narrating trivial individual statements. Reread each new or changed test and fill gaps before finishing.
- Never replace or monkey-patch shared methods, module singletons, prototypes, or globals just to observe test behavior. Prefer existing read-only instrumentation or observable behavior; if a patch is genuinely unavoidable, document why, isolate it from concurrent tests, and restore the original in `callbackFinalize`.
- Shared map changes run sequentially after independent parallel tests; prefer event registration waits and await controller zoom.
- Tester files keep every `type`/`interface` in a `// #region TYPES AND INTERFACES` at the bottom, after the class.
- Any test change requires all-suite count reconciliation.
- When `onLaunchTestSuite()` calls change, review and update `getDescriptionAsHtml()` to reflect coverage in source call order (including parallel launch order); group only adjacent related tests. Keep `getTestsTotalFinal()` aligned with the calls. See [suite authoring](../../docs/testing/automated/creating-tests.md#step-2-create-a-test-suite).
- Update the unnumbered catalog inventory when test methods change; the automated checklist has no test totals and only needs edits when suite execution rows change.
