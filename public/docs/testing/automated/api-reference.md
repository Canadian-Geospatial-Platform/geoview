# Test Suite API Reference

Quick reference for the assertion API and helper methods.

## Assertion Methods (Static on `Test`)

All assertions throw on failure. Use inside `callbackAssert`.

### Value Assertions

```typescript
Test.assertIsDefined('propertyName', value); // Throws if undefined or null
Test.assertIsUndefined('propertyName', value); // Throws if defined
Test.assertIsEqual(actual, expected, roundToPrecision?); // Strict equality (===); optional rounding for numbers
Test.assertIsNotEqual(actual, expected, roundToPrecision?); // Strict inequality (!==)
Test.assertIsEqualWithinTolerance(actual, expected, tolerance); // Numbers differ by at most tolerance
Test.assertIsInstance(value, ExpectedClass); // instanceof check
Test.assertIsErrorInstance(error, ExpectedClass); // Error type check
Test.assertFail('reason'); // Force failure
```

### Array Assertions

```typescript
Test.assertIsArray(value); // Checks Array.isArray()
Test.assertIsArrayLengthEqual(array, expectedLen); // Exact length
Test.assertIsArrayLengthMinimal(array, minLen); // Minimum length
Test.assertArrayIncludes(array, expectedValue); // Contains value
Test.assertArrayExcludes(array, excludedValue); // Does not contain value
Test.assertIsArrayEqual(actual, expected, roundToPrecision?); // Element-wise equality
Test.assertIsArrayEqualWithinTolerance(actual, expected, tolerance); // Element-wise numeric tolerance
Test.assertIsArrayEqualJsons(actual, expected); // Deep JSON comparison
```

### Object Assertions

```typescript
Test.assertJsonObject(actual, expected);
```

Verifies `actual` contains **at least** all properties and values from `expected`. Extra properties in `actual` are allowed. Deep recursive comparison.

## Test Instance Methods

```typescript
test.addStep(message, level?, color?)   // Log progress ('regular'|'major', CSS color)
test.getResult(): T | undefined         // Get test result (set by callback return)
test.getError(): Error | undefined      // Get error if test failed
test.getSkippedReason(): string | undefined // Get the reason if the test was skipped
test.getStatus(): TestStatus            // 'new'|'running'|'verifying'|'success'|'failed'|'skipped'
test.getTitle(): string                 // Test description
test.getSteps(): TestStep[]             // All logged steps
```

## Instance Helper Methods (on `this`)

Inherited from `GVAbstractTester`. These use `this.getMapViewer()` and `this.getControllersRegistry()` internally — no need to pass map references.

```typescript
// Add a layer configuration and wait until the selected layer path is registered and the layer is on the map.
// Returns the registered layer entry configuration.
const config = await this.addLayerOnMap(test, gvConfig, layerPath, callbacks?);

// Same, from a GeoCore UUID (layerPath must be the UUID or a path under it)
const config = await this.addLayerOnMapFromUUID(test, uuid, layerPath, layerEntryConfig?, callbacks?);

// Wait until the layer has loaded once and its legend has been queried. Returns the layer.
const layer = await this.waitLayerAtLayerPath(test, layerPath, acceptNoIconsOrNoData?);

// Remove a layer (or every entry under a root ID) and assert removal (cleanup, synchronous)
this.removeLayerConfigAndAssert(test, layerPath);
```

`callbacks` is an optional `LayerAdditionCallbacks` object: `onLayerPath(rootLayerPath, configLayerPath)` receives the generated paths, and `onConfig(config)` runs once the configuration is registered.

`GVAbstractTester` also has one `addLayer...` fixture helper per test layer (for example `addLayerEsriDynamicHistoFloodEvents(test, callbacks?)` and `addLayerEsriDynamicWithBadUrl(test, callbacks?)`). Each one builds the configuration with a generated ID and calls `addLayerOnMap` (GeoCore fixtures call `addLayerOnMapFromUUID` instead), then returns the loaded layer from `waitLayerAtLayerPath`. Reuse them before writing a new configuration.

## LayerTester Assertion Helpers

`LayerTester` checks panel entries, legend-store entries and applied styles with private static helpers such as `#assertCheckLayerExistsInStore` and `#assertStyleApplied`. They are not callable from other testers. In another tester, assert against the store directly, for example with `getStoreLayerLegendLayerByPath(mapId, layerPath)`.

## Accessor Methods (on `this`)

```typescript
this.getMapViewer(); // MapViewer instance
this.getMapId(); // Map ID string
this.getControllersRegistry(); // Access controllers
this.getGeometryApi(); // Geometry API
```

## Type Definitions

```typescript
type TestStatus = 'new' | 'running' | 'verifying' | 'success' | 'failed' | 'skipped';
type TestType = 'regular' | 'true-negative';
type TestStepLevel = 'major' | 'regular';
type SuiteStatus = 'new' | 'running' | 'success' | 'failed';
```

## Plugin Event Methods

The `TestSuitePlugin` re-emits test events from all its suites through the delegate pattern. Every callback receives `(sender, event)`, where `sender` is the plugin.

```typescript
plugin.onTestStarted(callback); // Test begins execution
plugin.onTestUpdated(callback); // Test adds a step
plugin.onSuccess(callback); // Test passes
plugin.onFailure(callback); // Test fails
plugin.onSkipped(callback); // Test is skipped
plugin.onSuiteUpdated(callback); // Suite starts, finishes or adds a suite-level step
plugin.onTestSuitesCompleted(callback); // All configured suites have finished
```

Test events carry `event.test` (use `event.test.getTitle()`), `event.tester` and `event.suite`. `onSuccess` adds `event.result`, `onFailure` adds `event.error`, and `onSkipped` adds `event.reason`. `onSuiteUpdated` carries `event.suite`, and `onTestSuitesCompleted` carries `event.testSuites`. Each method has a matching `off...` method.

### TestChangedDelegate

This delegate handles change events from an individual `Test`, not from the plugin.

```typescript
type TestChangedDelegate = EventDelegateBase<Test, BaseTestChangedEvent, void>;
```

---

## Error Classes

Errors are defined in `src/tests/core/exceptions.ts`. Assertion errors extend the abstract `AssertionError`, which extends `Error` and carries optional `actual` and `expected` values. The test-execution and suite errors extend `Error` directly.

### Test and Suite Errors

| Class                         | Thrown when                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------- |
| `TestError`                   | A test execution (not an assertion) fails                                                         |
| `TestSkippedError`            | Thrown inside a test callback to skip the test; the message becomes the skipped reason            |
| `TestSuiteRunningError`       | A suite is launched or reset while it is already running                                          |
| `TestSuiteCannotExecuteError` | A suite's preconditions are not met (for example a required tab or package is missing on the map) |

### AssertionError

Abstract base class for all assertion errors.

**Properties**:

- `actual?: unknown`
- `expected?: unknown`

### AssertionUndefinedError

Thrown when value should be defined but is undefined.

### AssertionDefinedError

Thrown when value should be undefined but is defined.

### AssertionValueError

Thrown when value doesn't match expected (`assertIsEqual`, `assertIsEqualWithinTolerance`). The values are in the inherited `actual` and `expected` properties.

### AssertionValueDifferentError

Thrown by `assertIsNotEqual` when the value equals the one it should differ from.

### AssertionValueNotAnArrayError

Thrown by `assertIsArray` when the value is not an array.

### AssertionManualFailError

Thrown by `assertFail`.

### AssertionWrongInstanceError

Thrown when value is not instance of expected class.

### AssertionArrayLengthError

Thrown when array length doesn't match expected.

### AssertionArrayLengthMinimalError

Thrown when array length is less than minimum.

### AssertionArrayIncludingError

Thrown when array doesn't include expected value.

### AssertionArrayExcludingError

Thrown when array includes unexpected value.

### AssertionArraysNotEqualError

Thrown when two arrays differ at a specific position.

### AssertionJSONObjectError

Thrown when object structure doesn't match expected. The mismatched property paths are appended to the error `message`; there is no separate mismatches property.

### AssertionWrongErrorInstanceError

Thrown when caught error is not expected type.

### AssertionNoErrorThrownError

Thrown when error test doesn't throw expected error.

---

## Configuration Types

### TestSuitePluginConfig

```typescript
type TestSuitePluginConfig = {
  suites: string[]; // Suite IDs to execute, in order
};
```

**Example**:

```json
{
  "test-suite": {
    "suites": ["suite-config", "suite-map", "suite-layer"]
  }
}
```

---

## Usage Examples

### Creating a Custom Tester

```typescript
import { GVAbstractTester } from './abstract-gv-tester';
import { Test } from '../core/test';

export class MyTester extends GVAbstractTester {
  override getName(): string {
    return 'MyTester';
  }

  testFeature(): Promise<Test<boolean>> {
    return this.test(
      'Test my feature',
      async (test) => {
        test.addStep('Step 1...');
        const result = await doSomething();
        test.addStep('Step 2...');
        return result;
      },
      (test, result) => {
        // The callback returned a value and it is the expected one
        Test.assertIsDefined('result', result);
        Test.assertIsEqual(result, true);
      }
    );
  }
}
```

### Creating a Custom Test Suite

```typescript
import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';
import { MyTester } from '../testers/my-tester';

export class MyTestSuite extends GVAbstractTestSuite {
  #myTester: MyTester;

  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);
    this.#myTester = new MyTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#myTester);
  }

  override getName(): string {
    return 'My Test Suite';
  }

  override getDescriptionAsHtml(): string {
    return 'Tests for my custom functionality.';
  }

  override getTestsTotalFinal(): number {
    // Number of tester calls in onLaunchTestSuite
    return 1;
  }

  protected override onLaunchTestSuite(): Promise<unknown> {
    return Promise.all([this.#myTester.testFeature()]);
  }
}
```

### Using Events

```typescript
const plugin = cgpv.api.getMapViewer('mapId').plugins['test-suite'];

plugin.onTestStarted((sender, event) => {
  console.log(`Started: ${event.test.getTitle()}`);
});

plugin.onSuccess((sender, event) => {
  console.log(`Passed: ${event.test.getTitle()}`);
});

plugin.onFailure((sender, event) => {
  console.error(`Failed: ${event.test.getTitle()}`, event.error);
});

await plugin.launchTestSuites();
```

---

## Related Documentation

- [Creating Custom Tests](testing/automated/creating-tests.md) - Development guide
- [Test Architecture](testing/automated/test-architecture.md) - Architecture overview
- [Using the Test Suite](testing/automated/using-test-suite.md) - User guide
