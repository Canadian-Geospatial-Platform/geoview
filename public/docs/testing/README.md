# Testing

How GeoView is tested. Two complementary approaches cover the viewer:

| Approach                                            | What it is                                                                         | Use it to                                                         |
| --------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [Automated test suite](testing/automated/README.md) | In-browser tests run by the `geoview-test-suite` package against a live map        | Verify layers, config, map behavior and utilities on every change |
| [Release testing plan](testing/release/README.md)   | Manual checklist, one page per feature area, validated before publishing a release | Validate features, interactions and edge cases before a release   |

Run the automated suite first, then walk through the manual plan. Notes from the accessibility review are in [A11Y Review Notes](testing/accessibility-review.md).

## Automated Test Suite

- **[Test Suite Guide](testing/automated/README.md)** - Overview, available suites, architecture
- **[Using the Test Suite](testing/automated/using-test-suite.md)** - Configure, run tests and read the results
- **[Test Catalog](testing/automated/test-catalog.md)** - Every test by group, suite and tester
- **[Creating Custom Tests](testing/automated/creating-tests.md)** - Add new suites and testers

## Release Testing

- **[Release Testing Plan](testing/release/README.md)** - How to use the plan, process and automation flags
- **[Automated Suite](testing/release/00-automated-suite.md)** - The automated step that comes first
- **[Release Candidate Tracker](maintainers/RELEASE-CANDIDATE.md)** - Verified changes recorded for the next release notes

## Related Documentation

- [Release Workflow](maintainers/release-workflow.md) - Where testing fits in a release
- [Accessibility](overview/accessibility.md) - Accessibility features and documented limitations
