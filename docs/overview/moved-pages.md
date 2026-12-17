# Where did this page go?

The documentation was reorganized by what you want to do instead of who wrote the page. The old `app/` and `programming/` folders no longer exist. Find the old path in the tables below and use the new page. Paths are relative to `docs/`.

See the [Documentation index](README.md) for the new structure.

## Testing and Maintainers

| Old path                                           | New location                                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `app/testing/*`                                    | [Automated testing](testing/automated/README.md)                                     |
| `app/testing/available-suites.md`                  | [Available Suites](testing/automated/README.md#available-suites)                     |
| `app/testing/understanding-results.md`             | [Understanding Results](testing/automated/using-test-suite.md#understanding-results) |
| `app/wcag-review-explanations.md`                  | [A11Y Review Notes](testing/accessibility-review.md)                                 |
| `programming/release-testing/*`                    | [Release testing plan](testing/release/README.md)                                    |
| `programming/release-testing/RELEASE-CANDIDATE.md` | [Release Candidate](maintainers/RELEASE-CANDIDATE.md)                                |
| `programming/ci-workflows.md`                      | [CI Workflows](maintainers/ci-workflows.md)                                          |
| `programming/dependency-management.md`             | [Dependency Management](maintainers/dependency-management.md)                        |
| `programming/release-workflow.md`                  | [Release Workflow](maintainers/release-workflow.md)                                  |
| `programming/dependency-reports/*`                 | `maintainers/dependency-reports/*`                                                   |

## Development and Extending

| Old path                                 | New location                                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `programming/controller-architecture.md` | [Controller Architecture](development/architecture/controller-architecture.md)                            |
| `programming/event-helper.md`            | [Event Helper](development/architecture/event-helper.md)                                                  |
| `programming/layer-filters.md`           | [Layer Filters](development/architecture/layer-filters.md)                                                |
| `programming/layerset-architecture.md`   | [Layer Set Architecture](development/architecture/layerset-architecture.md)                               |
| `programming/logging.md`                 | [Logging](development/architecture/logging.md)                                                            |
| `programming/notifications.md`           | [Notifications](development/architecture/notifications.md)                                                |
| `programming/time-dimension.md`          | [Time Dimension](development/architecture/time-dimension.md)                                              |
| `programming/using-store.md`             | [Using Zustand Store](development/architecture/using-store.md)                                            |
| `programming/best-practices.md`          | [Best Practices](development/conventions/best-practices.md)                                               |
| `programming/styling-best-practices.md`  | [Styling Best Practices](development/conventions/styling-best-practices.md)                               |
| `programming/object-oriented.md`         | [Object-Oriented Patterns](development/conventions/object-oriented.md)                                    |
| `app/ui/theming.md`                      | [Theming](development/conventions/theming.md)                                                             |
| `app/ui/README.md`                       | Retired: see [Theming](development/conventions/theming.md) and [Accessibility](overview/accessibility.md) |
| `programming/adding-layer-types.md`      | [Adding Layer Types](development/how-to/adding-layer-types.md)                                            |
| `app/events/event-creation.md`           | [Event Creation](development/how-to/event-creation.md)                                                    |
| `programming/troubleshooting.md`         | [Developer Troubleshooting](development/troubleshooting.md)                                               |
| `programming/using-ai.md`                | [Using AI Assistants](development/using-ai.md)                                                            |
| `app/packages/core-packages.md`          | [Core Package Development](extending/core-packages.md)                                                    |
| `app/packages/javascript-packages.md`    | [JavaScript Packages](extending/javascript-packages.md)                                                   |

## Overview, Guide and Reference

| Old path                      | New location                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/accessibility.md`        | [Accessibility](overview/accessibility.md)                                                                                                                         |
| `app/geoview-capabilities.md` | [GeoView Capabilities](overview/geoview-capabilities.md)                                                                                                           |
| `app/geoview-comparison.md`   | [Where GeoView fits](overview/geoview-comparison.md)                                                                                                               |
| `programming/terminology.md`  | [GeoView Terminology](overview/terminology.md)                                                                                                                     |
| `app/config/*`                | [Configuration guide](guide/config/README.md)                                                                                                                      |
| `app/layers/*`                | [Layers guide](guide/layers/README.md)                                                                                                                             |
| `app/packages/README.md`      | [Packages Overview](guide/packages/README.md)                                                                                                                      |
| `app/ui/troubleshooting.md`   | [Troubleshooting](guide/troubleshooting.md)                                                                                                                        |
| `app/api/*`                   | [API Reference](reference/api/README.md)                                                                                                                           |
| `app/accessing-types.md`      | [Accessing Types](reference/api/accessing-types.md)                                                                                                                |
| `app/events/*`                | [Events](reference/events/README.md)                                                                                                                               |
| `app/events/controllers.md`   | Retired: see [Choose a Public API](reference/api/README.md#choose-a-public-api) and [Controller Architecture](development/architecture/controller-architecture.md) |

A new page goes in the folder that matches its reader goal; see [Where a new page goes](README.md#where-a-new-page-goes).
