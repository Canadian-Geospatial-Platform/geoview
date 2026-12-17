# GeoView Test Suite

GeoView uses its own custom test framework (NOT Jest/Vitest/Mocha). The `geoview-test-suite` package is a GeoView plugin that runs in-browser tests against a live map instance with real OpenLayers rendering.

## Documentation

- **[Using the Test Suite](testing/automated/using-test-suite.md)** — How to configure, run tests, and interpret results
- **[Test Architecture](testing/automated/test-architecture.md)** — Framework design and execution model
- **[Creating Custom Tests](testing/automated/creating-tests.md)** — Developer guide for adding new test suites and testers
- **[Test Templates](testing/automated/test-templates.md)** — Copy-paste templates for every test category (A–H)
- **[API Reference](testing/automated/api-reference.md)** — Assertion methods and helper utilities

## Quick Start

Add `test-suite` to your map configuration:

```json
{
  "map": {
    "interaction": "dynamic",
    "viewSettings": { "projection": 3978 }
  },
  "corePackages": ["test-suite"],
  "corePackagesConfig": [
    {
      "test-suite": {
        "suites": ["suite-layer", "suite-config"]
      }
    }
  ]
}
```

## Available Suites

This table is the canonical list of suite IDs registered by the `test-suite` plugin. Other pages link here instead of repeating it. For every test in each suite, see the [Test Catalog](testing/automated/test-catalog.md).

| Suite ID                | Description                                                                         | Requirement (otherwise the suite cannot run)                                                         |
| ----------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `suite-core`            | URL reachability, service metadata, legend/style regressions, layer registration    | —                                                                                                    |
| `suite-config`          | Layer configuration initialization, metadata processing and validation              | —                                                                                                    |
| `suite-map`             | Map navigation, projection, basemap and map-scoped UI controller operations         | —                                                                                                    |
| `suite-layer`           | Layer addition, rendered Legend and Layers entries, load failures, config overrides | —                                                                                                    |
| `suite-layer-functions` | Runtime layer API/controller operations, legend-store sync and feature queries      | —                                                                                                    |
| `suite-map-config`      | Isolated map configuration overrides, viewport calculations, feature-info display   | —                                                                                                    |
| `suite-geochart`        | Geochart configuration and selection in the footer panel                            | `geochart` in `footerBar.tabs.core`                                                                  |
| `suite-details`         | Details panel highlighting, selection, zoom and feature navigation                  | `details` in `appBar.tabs.core`                                                                      |
| `suite-data-table`      | Data Table population, store settings and filtering in the footer panel             | `data-table` in `footerBar.tabs.core`                                                                |
| `suite-utilities`       | Core, date, geographic and projection utility functions                             | —                                                                                                    |
| `suite-swiper`          | Swiper layer selection, rendering isolation and settings                            | `swiper` in `corePackages`                                                                           |
| `suite-time-slider`     | Time Slider controller values and WMS group-dimension registration                  | `time-slider` in `footerBar.tabs.core`                                                               |
| `suite-a11y-ux`         | Keyboard accessibility, focus ownership and cross-panel UX                          | `details` in `appBar.tabs.core`, and the companion map `map14` on the same page has finished loading |

An unknown suite ID throws an error when the plugin is added to the map.

## Architecture Overview

```text
TestSuitePlugin (AbstractPlugin)
  └── GVAbstractTestSuite (extends AbstractTestSuite)
        └── *Tester (extends GVAbstractTester → AbstractTester)
              └── Test<T> — individual test with lifecycle and assertions
                    └── TestStep — sub-step logging within a test
```

- **Plugin** — Manages multiple test suites, aggregates events
- **Suite** — Groups related testers, orchestrates execution order
- **Tester** — Contains test methods and shared helper methods
- **Test** — Single test with lifecycle: `new` → `running` → `verifying` → `success`/`failed`/`skipped`
- **Step** — Granular progress indicator within a test

## Test Types

- **Regular tests** (`this.test(...)`) — Verify expected behavior (true positives)
- **Error tests** (`this.testError(...)`) — Verify expected failures (true negatives). Test passes when the expected error is thrown

## Execution Patterns

Suites control whether their tests run in parallel or sequentially:

- **Parallel**: Independent tests grouped in `Promise.all()` (e.g., config validation, layer add)
- **Sequential**: Tests that modify shared map state (zoom, projection) run with `await`
- **Mixed**: Parallel first, then sequential for state-dependent tests

## Test Lifecycle

1. **Configuration**: Define which suites to run in config
2. **Initialization**: Plugin creates and registers test suites
3. **Launch**: User triggers test execution
4. **Execution**: Suites run one after another because they share the map viewer; each suite decides whether its own tests run in parallel or sequentially
5. **Reporting**: Results displayed in viewer with visual feedback
6. **Cleanup**: Tests clean up resources (remove layers, reset state)

## Author

Created by Alexandre Roy for the GeoView project.

## Next Steps

- **Users**: Start with [Using the Test Suite](testing/automated/using-test-suite.md)
- **Developers**: Read [Creating Custom Tests](testing/automated/creating-tests.md)
