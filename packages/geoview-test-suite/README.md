# geoview-test-suite

## Overview

The Test Suite package runs GeoView's automated tests in the browser, against a live map with real OpenLayers rendering. It uses GeoView's own test framework (not Jest, Vitest or Mocha). The package has no user interface: a test page creates maps that load it, launches the configured test suites and displays the results.

The test page is `public/templates/tests/tests.html` in `geoview-core`. With `rush serve`, open it at http://localhost:8080/tests.html; the deployed version is at https://canadian-geospatial-platform.github.io/geoview/public/tests.html.

## Loading

The package id is `test-suite`. See [Loading Packages](../../docs/guide/packages/README.md#loading-packages) for where to add it in the map configuration. Suites that test another package, such as `suite-swiper`, also need that package on the same map.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "test-suite": { ... } }]` in the map configuration.
2. **File fallback:** Without a `test-suite` entry, a map loaded with `data-config-url` checks for `<map-config-name>-test-suite.json` beside the map configuration.

The package has no `schema.json` and no default configuration file: its schema and default configuration are empty objects, so validation accepts any object. When no configuration provides at least one suite, the package throws an error when it is added to the map. See [Package Configuration](../../docs/guide/config/configuration-reference.md#package-configuration) for general details.

## Properties

| Property              | Type     | Default | Description                                                                                                                                                                                                                                                                                           |
| --------------------- | -------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `suites` **required** | string[] | —       | Ids of the test suites to run, in order. At least one id is required; an unknown id throws an error. The suite ids are listed in [Available Suites](../../docs/testing/automated/README.md#available-suites) and in the [Test Catalog summary](../../docs/testing/automated/test-catalog.md#summary). |

## Examples

### Minimal

Run the core utility tests:

```json
{
  "corePackagesConfig": [
    {
      "test-suite": {
        "suites": ["suite-core"]
      }
    }
  ]
}
```

### Complete

Run several suites in sequence on the same map:

```json
{
  "corePackagesConfig": [
    {
      "test-suite": {
        "suites": ["suite-config", "suite-layer", "suite-map"]
      }
    }
  ]
}
```

## API

Get the plugin from the map viewer with `cgpv.api.getMapViewer('<mapId>').plugins['test-suite']`. Its main members are:

- `launchTestSuites()`: runs the configured suites one after the other and resolves when all of them are done. It throws an error when a run is already in progress.
- `resetTestSuites()` and `getIsLaunching()`: reset the results before a new run and check whether a run is in progress.
- Progress getters, such as `getSuitesCompleted()`, `getTestsDone()`, `getTestsDoneFailed()` and `getDurationAllSuites()`, and `getDescriptionAsHtml()` for a description of the configured suites.
- `setIsRunningOnVPN()` and `setIsRunningHeavyTests()`: adjust the tests that depend on network (VPN) access or that are slow to run.
- Events: `onSuiteUpdated`, `onTestStarted`, `onTestUpdated`, `onSuccess`, `onFailure`, `onSkipped` and `onTestSuitesCompleted`, each with a matching `off` method.

See [Plugin Event Methods](../../docs/testing/automated/api-reference.md#plugin-event-methods) for event details.

## Notes

The test suite documentation is maintained in [docs/testing/automated](../../docs/testing/automated/README.md):

- [Using the Test Suite](../../docs/testing/automated/using-test-suite.md): configure maps, run tests and read the results
- [Creating Custom Tests](../../docs/testing/automated/creating-tests.md): add testers and suites
- [API Reference](../../docs/testing/automated/api-reference.md): assertions, helpers and configuration types
- [Test Catalog](../../docs/testing/automated/test-catalog.md): every test, by group, suite and tester
