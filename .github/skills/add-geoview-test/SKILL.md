---
name: add-geoview-test
description: "Use when adding a test to geoview-test-suite (layer, config, map, utility, query). Guides the three-callback pattern, suite registration and count syncing."
---

# Add a geoview-test-suite test

1. Read `.github/ai/test-suite.md` for the matching algorithm (layer, utility, query, config, map, map-config, new suite).
2. Add constants to `GVAbstractTester`; write the test in the right tester with three separated callbacks (execute and return result / assert only / cleanup).
3. Comment the test: add a `//` comment before each setup block and above each assertion group explaining what it proves and why. `test.addStep()` is not a comment. See `docs/testing/automated/creating-tests.md` → **Comment the Test Logic**.
4. Register the call in the suite's `onLaunchTestSuite()` (parallel unless it changes zoom/projection/center, then sequential at the end).
5. Review and update `getDescriptionAsHtml()` for coverage in `onLaunchTestSuite()` source call order, grouping only adjacent related tests; update `getTestsTotalFinal()` and the test's entry in `docs/testing/automated/test-catalog.md`. Update `00-automated-suite.md` only when adding a suite or execution variant; it tracks pass status, not test counts.
6. Run the `/sync-test-counts` skill to re-audit all suites.
