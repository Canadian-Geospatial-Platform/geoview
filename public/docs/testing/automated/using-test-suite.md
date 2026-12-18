# Using the Test Suite

## Configuration

Add the test-suite package to your GeoView map configuration:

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
        "suites": ["suite-config", "suite-layer"]
      }
    }
  ]
}
```

### Available Suites

The canonical suite list, with the map configuration each suite needs, is in [Available Suites](testing/automated/README.md#available-suites). Commonly used IDs:

- `suite-config`, `suite-layer`, `suite-layer-functions` — layer configuration, addition and runtime layer operations
- `suite-map`, `suite-map-config` — map functions and isolated map configuration
- `suite-details` — needs `details` in `appBar.tabs.core`
- `suite-data-table`, `suite-geochart`, `suite-time-slider` — need their tab in `footerBar.tabs.core`

If a requirement is not met, the suite throws `TestSuiteCannotExecuteError`, with the missing requirement in its message, and its tests do not run.

### HTML Configuration

The test page's **6 - A11Y and UX** section uses a dedicated map with the local polygon fixture.
Keep the browser page in the foreground when running keyboard-focus tests.
Run Group 6 on its own with the page in front, the pointer off the maps, and a real click on Launch to cover navBar fullscreen.
The reverse-Enable test is skipped in tall windows; to include it, make the window shorter or zoom in, then run Group 6 again.

Tests are triggered from HTML pages. Each map div specifies which suites to run:

```html
<div
  id="mapTest"
  class="geoview-map"
  data-lang="en"
  data-config="{
    'map': { 'viewSettings': { 'projection': 3978 } },
    'corePackages': ['test-suite'],
    'corePackagesConfig': [{ 'test-suite': { 'suites': ['suite-layer'] } }]
  }"
></div>
```

## Understanding Results

### Test Status

Each test transitions through these statuses:

| Status      | Meaning                                                             |
| ----------- | ------------------------------------------------------------------- |
| `new`       | Test created but not yet started                                    |
| `running`   | Test callback is executing                                          |
| `verifying` | Assertions are running                                              |
| `success`   | All assertions passed                                               |
| `failed`    | An error was thrown or assertion failed                             |
| `skipped`   | The test threw `TestSkippedError` because a precondition is not met |

### Test Output

Tests log granular steps during execution:

```text
Test Adding Esri Dynamic layer on map...
  ✓ Creating the GeoView Layer Configuration...
  ✓ Adding layer to the map...
  ✓ Waiting for layer to be ready...
  ✓ Verifying layer exists at path...
  ✓ Removing layer from map...
  ✓ Test completed successfully
```

### Regular Tests vs Error Tests

**Regular tests** (true positives) verify expected behavior:

```text
Test Adding Esri Dynamic layer  →  ✓ success
```

**Error tests** (true negatives) verify that errors are properly thrown:

```text
Test Adding Esri Dynamic with bad url  →  ✓ success (expected error was thrown)
```

An error test **fails** if the expected error is NOT thrown — meaning the system failed to detect an invalid state.

### Common Assertion Errors

| Error Type                    | Meaning                                   |
| ----------------------------- | ----------------------------------------- |
| `AssertionValueError`         | Actual value doesn't match expected       |
| `AssertionUndefinedError`     | Expected a value but got `undefined`      |
| `AssertionWrongInstanceError` | Object is wrong type/class                |
| `AssertionJSONObjectError`    | Object structure mismatch                 |
| `AssertionNoErrorThrownError` | Error test: expected error was not thrown |

## Monitoring with Events

The plugin emits events you can subscribe to:

```javascript
// Events: onTestStarted, onTestUpdated, onSuccess, onFailure, onSkipped, onSuiteUpdated, onTestSuitesCompleted
testSuitePlugin.onSuccess((sender, event) => {
  console.log('Test passed:', event.test.getTitle());
});

testSuitePlugin.onFailure((sender, event) => {
  console.error('Test failed:', event.test.getTitle(), event.error);
});

testSuitePlugin.onSkipped((sender, event) => {
  console.warn('Test skipped:', event.test.getTitle(), event.reason);
});
```

## Troubleshooting

### Tests Not Running

**Issue**: Tests don't execute after configuration

- Verify `corePackages` includes `"test-suite"`
- Check `corePackagesConfig` has correct suite names
- Ensure suite names are valid (see [Available Suites](testing/automated/README.md#available-suites))

### Tests Failing Unexpectedly

**Issue**: Tests that previously passed are now failing

- Check network connectivity (many tests use external services)
- Verify service URLs are still accessible
- Review test output for specific error messages
- Check if layer services have changed (metadata, structure)

### Slow Test Execution

**Issue**: Tests take too long to complete

- Normal behavior - comprehensive tests involve network requests
- Consider running specific suites instead of all suites
- Check network speed and service response times

### Debugging a Failed Test

1. Find the step that failed in the test output; the steps before it passed, so start there.
2. Read the error details: an `Assertion...Error` names what did not match, and a layer status error carries the service response, such as a 404.
3. Check the preconditions: the service URL is still valid, no credentials are required, and the service structure has not changed.
4. Reproduce the steps manually in the viewer: load the same configuration, add the same layer, and observe.
5. Check what changed recently: the code, the service, or the configuration schema.

Typical causes: several tests failing with "Failed to fetch" point to an unreachable service; "Property not found" points to a schema change; "Method not found" points to an API signature change; an intermittent timeout points to a race condition or a slow service. When every test in one suite fails, suspect the code under test. When only the tests of one service fail, suspect the service.

## Example Configurations

### Minimal Configuration

Run only config validation tests:

```json
{
  "corePackages": ["test-suite"],
  "corePackagesConfig": [
    {
      "test-suite": {
        "suites": ["suite-config"]
      }
    }
  ]
}
```

### Full Test Coverage

Run several suites on the same map, in order. To run every suite, use the IDs in [Available Suites](testing/automated/README.md#available-suites) and configure the packages and tabs that the guarded suites need. This example adds the Geochart footer tab that `suite-geochart` requires:

```json
{
  "footerBar": {
    "tabs": { "core": ["legend", "layers", "geochart"] }
  },
  "corePackages": ["test-suite"],
  "corePackagesConfig": [
    {
      "test-suite": {
        "suites": ["suite-config", "suite-map", "suite-layer", "suite-geochart"]
      }
    }
  ]
}
```

### With Other Packages

Combine test suite with other core packages:

```json
{
  "corePackages": ["test-suite", "swiper"],
  "corePackagesConfig": [
    {
      "test-suite": {
        "suites": ["suite-map", "suite-layer"]
      }
    }
  ]
}
```

## Next Steps

- Learn about [Available Suites](testing/automated/README.md#available-suites)
- Understand [Test Results](#understanding-results)
- Create [Custom Tests](testing/automated/creating-tests.md) for your use cases
