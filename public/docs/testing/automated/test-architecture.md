# Test Architecture

This document explains the design of the GeoView Test Suite framework.

## Class Hierarchy

```text
packages/geoview-test-suite/src/
├── index.tsx                            # Plugin entry — registers suites from config
└── tests/
    ├── core/                            # Framework base classes
    │   ├── abstract-test-suite.ts       # Base suite — addTester(), launchTestSuite()
    │   ├── abstract-tester.ts           # Base tester — test(), testError(), assertions
    │   ├── test.ts                      # Test<T> — lifecycle, static assertions
    │   ├── test-step.ts                 # TestStep — message, level, color
    │   └── exceptions.ts                # Test, suite and assertion error types
    ├── suites/                          # GeoView-specific suites
    │   ├── abstract-gv-test-suite.ts    # GV base — holds API, MapViewer and controller registry refs
    │   ├── suite-core.ts                # URL, service metadata, legend-style and registration tests
    │   ├── suite-config.ts              # Layer config validation
    │   ├── suite-layer.ts               # Layer add/remove/legend/query
    │   ├── suite-layer-functions.ts     # Runtime layer operations, legend-store sync, feature queries
    │   ├── suite-map-functions.ts       # Map interactions and map-scoped UI checks
    │   ├── suite-a11y-ux.ts             # Keyboard accessibility and cross-panel UX
    │   ├── suite-map-config.ts          # Map config creation/destruction
    │   ├── suite-geochart.ts            # Geochart plugin tests
    │   ├── suite-details.ts             # Details panel tests
    │   ├── suite-data-table.ts          # Data Table tests
    │   ├── suite-utilities.ts           # Utility function tests
    │   ├── suite-swiper.ts              # Swiper plugin tests
    │   └── suite-time-slider.ts         # Time Slider plugin tests
    └── testers/                         # GeoView-specific testers
        ├── abstract-gv-tester.ts        # GV base — fixture layers and shared helpers
        ├── constants.ts                 # TestConstants — shared URLs, coordinates and timeouts
        ├── core-tester.ts
        ├── config-tester.ts
        ├── layer-tester.ts
        ├── map-tester.ts
        ├── a11y-ux-tester.ts
        ├── a11y-entry-tester.ts
        ├── map-config-tester.ts
        ├── geochart-tester.ts
        ├── details-tester.ts
        ├── data-table-tester.ts
        ├── swiper-tester.ts
        ├── time-slider-tester.ts
        ├── utilities-core-tester.ts
        ├── utilities-date-tester.ts
        ├── utilities-geo-tester.ts
        └── utilities-projection-tester.ts
```

## Test Lifecycle

Each test follows this lifecycle:

```text
┌─────────┐
│   new   │  Test instance created
└────┬────┘
     │ test() called
     ▼
┌──────────┐
│ running  │  Executing callback (test logic)
└────┬─────┘
     │ callback returns result
     ▼
┌───────────┐
│ verifying │  Running callbackAssert (assertions)
└────┬──────┘
     │
     ├── assertions pass ──> ┌─────────┐
     │                       │ success │
     │                       └─────────┘
     │
     ├── test or assertion ─> ┌────────┐
     │   fails                │ failed │
     │                        └────────┘
     │
     └── TestSkippedError ──> ┌─────────┐
         thrown               │ skipped │
                              └─────────┘
```

The assertion callback receives `(test, result)` and is awaited. **callbackFinalize** (cleanup) receives
`(test, result)` and always runs after the test, whether it succeeded, failed or was skipped. If the
finalize callback throws, the test is marked `failed`; an earlier failure error is kept.

## Execution Flow

The base suite's `launchTestSuite()` rejects launches while the suite is running before invoking
`onInitializeLaunchTestSuite()`. This hook initializes context before `onCanExecuteTestSuite()` checks
eligibility. GeoView suites use it to bind the current map and controllers to the suite and its testers.
If `onCanExecuteTestSuite()` resolves to `false`, `launchTestSuite()` throws `TestSuiteCannotExecuteError`.
The registered GeoView suites throw that error themselves, with a message that names the missing requirement.

```text
1. Plugin reads config: "suites": ["suite-layer", "suite-config"]
2. Plugin creates suite instances via if/else-if chain in onAdd() (unknown IDs throw TestSuiteInitializationError)
3. Each suite creates its testers in the constructor
4. launchTestSuites() launches the suites one after another
5. Suite.onLaunchTestSuite() orchestrates test execution:
   ├── Independent tests → Promise.all([...])
   └── State-dependent tests → sequential await
6. Each tester.test() call:
   ├── Creates Test<T> instance
   ├── Executes callback (returns result)
   ├── Awaits callbackAssert(test, result) (throws on failure)
   ├── Emits success, failure or skipped event
   ├── Awaits callbackFinalize(test, result) (cleanup)
   └── Emits done event
```

## Event Propagation

Events bubble up through the hierarchy:

```text
Test instance
  └─ emits onStatusChanged / onStepChanged
       └─ AbstractTester re-emits step changes as onStepUpdated and emits lifecycle events:
            ├─ onStarted
            ├─ onStepUpdated
            ├─ onSuccess
            ├─ onFailure
            ├─ onSkipped
            └─ onDone
                 └─ AbstractTestSuite listens (except onDone), re-emits with the tester:
                      onTestStarted, onTestUpdated, onSuccess, onFailure, onSkipped (plus onSuiteUpdated)
                      └─ TestSuitePlugin listens, re-emits with the suite and adds onTestSuitesCompleted
```

See [Plugin Event Methods](testing/automated/api-reference.md#plugin-event-methods) for the public events.

## Execution Patterns

| Pattern                         | When to Use                                  | Example                                                                                                     |
| ------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Promise.all()` (parallel)      | Independent tests, no shared state           | `suite-config`                                                                                              |
| Mixed parallel + sequential     | Some tests modify map state                  | `suite-layer`, `suite-map`                                                                                  |
| Sequential `await`              | All tests modify shared state                | `suite-map-config`                                                                                          |
| `onCanExecuteTestSuite()` guard | Suite requires a UI tab, plugin or companion | `suite-geochart`, `suite-details`, `suite-data-table`, `suite-time-slider`, `suite-swiper`, `suite-a11y-ux` |

## Key Design Decisions

- **In-browser execution**: Tests run in the actual viewer with real OpenLayers rendering — not in a headless test runner
- **Custom framework**: No dependency on Jest/Vitest/Mocha — the `Test` class provides its own assertion API
- **`generateId()` for layer IDs**: The fixture `addLayer...` helpers in `GVAbstractTester` generate layer IDs, which prevents conflicts between parallel tests adding layers
- **Instance helpers vs private static assertions**: Instance helpers on `GVAbstractTester` (e.g., `this.addLayerOnMap()`, `this.waitLayerAtLayerPath()`) use the tester's map viewer and controller registry. `LayerTester` keeps its reusable assertions as private static methods (e.g., `#assertCheckLayerExistsInStore`) that take an explicit `mapId`

## Test Execution Patterns

The following blocks are simplified from the private `#testPerformTest()` and `#testPerformTestError()`
methods in `abstract-tester.ts`. Timing, event-loop monitoring and step logging are omitted.

### Regular Test Pattern

```typescript
test<T>(
  title: string,
  callback: BaseTestDelegate<T, T>, // (test) => T | Promise<T>
  callbackAssert: BaseAssertionDelegate<T>, // (test, result) => void | Promise<void>
  callbackFinalize?: BaseFinalizeDelegate<T> // (test, result) => void | Promise<void>
): Promise<Test<T>> {
  // 1. Create test instance (type 'regular' by default)
  const test = this.onCreatingTest<T>(title);

  try {
    // 2. Status 'running', emit started event
    this.onPerformingTest(test);

    // 3. Run callback and store the result
    const result = await callback(test);
    test.setResult(result);

    // 4. Status 'verifying', run assertions
    this.onPerformingTestAssertions(test);
    await callbackAssert(test, result);

    // 5. Status 'success', emit success event
    this.onPerformingTestSuccess(test, result);
  } catch (error) {
    if (error instanceof TestSkippedError) {
      // Status 'skipped', emit skipped event with error.message as the reason
      this.onPerformingTestSkipped(test, error.message);
    } else {
      // Status 'failed', emit failure event
      this.onPerformingTestFailure(test, error, false);
    }
  }

  try {
    // 6. Always run cleanup
    await callbackFinalize?.(test, test.getResult()!);
  } catch (error) {
    // A cleanup failure marks the test as failed (an earlier failure error is kept)
    this.onPerformingTestFailure(test, error, true);
  }

  // 7. Move the test to the done list, emit done event
  this.onPerformingTestDone(test);
  return test;
}
```

### Error Test Pattern

```typescript
testError<T extends Error>(
  title: string,
  errorClass: ClassType<T>,
  callback: BaseTestDelegate<T, void>, // (test) => void | Promise<void>, should throw
  callbackAssert?: BaseAssertionDelegate<T>, // (test, error) => void | Promise<void>
  callbackFinalize?: BaseFinalizeDelegate<T> // (test, error) => void | Promise<void>
): Promise<Test<T>> {
  const test = this.onCreatingTest<T>(title);
  test.setType('true-negative');

  try {
    this.onPerformingTest(test);

    // Run callback (should throw); the caught error becomes the test result
    let result: Error | undefined = undefined;
    try {
      await callback(test);
    } catch (error) {
      result = formatError(error);
      test.setResult(result as T);
    }

    // Status 'verifying'. Throws AssertionNoErrorThrownError when nothing was thrown,
    // or AssertionWrongErrorInstanceError when the error is not an instance of errorClass
    this.onPerformingTestAssertions(test);
    Test.assertIsErrorInstance(result as T, errorClass);

    // Run assertions on the error
    await callbackAssert?.(test, result as T);

    // Correct error thrown: status 'success'
    this.onPerformingTestSuccess(test, result);
  } catch (error) {
    // Status 'failed', emit failure event
    this.onPerformingTestFailure(test, error, false);
  }

  try {
    await callbackFinalize?.(test, test.getResult()!);
  } catch (error) {
    this.onPerformingTestFailure(test, error, true);
  }

  this.onPerformingTestDone(test);
  return test;
}
```

## Assertion Architecture

### Assertion Method Design

All assertion methods are **static** on the `Test` class (simplified from `test.ts`):

```typescript
class Test<T> {
  static assertIsDefined<T = unknown>(propertyPath: string, actualValue: T | undefined | null): asserts actualValue is NonNullable<T> {
    if (actualValue !== undefined && actualValue !== null) return;
    throw new AssertionUndefinedError(propertyPath);
  }

  static assertIsEqual<T = unknown>(actualValue: T, expectedValue: T, roundToPrecision?: number): asserts actualValue is T {
    const equalResult = this.#checkValuesEqual(actualValue, expectedValue, roundToPrecision);
    if (equalResult.equal) return;
    throw new AssertionValueError(equalResult.actualValue, equalResult.expectedValue);
  }

  // ... more assertions
}
```

**Why Static?**

- No test instance needed
- Can be called from any context
- Clear namespace (`Test.assert...`)
- Throws errors that tests catch

### Assertion Error Design

Assertion errors extend the abstract `AssertionError`, which keeps the `actual` and `expected` values.
`TestError` is a separate class for test-execution failures that are not assertions.

```typescript
abstract class AssertionError extends Error {
  protected constructor(
    message = 'Assertion failed',
    public actual?: unknown,
    public expected?: unknown
  ) {
    super(message);
    this.name = 'AssertionError';
  }
}

class AssertionValueError extends AssertionError {
  constructor(actual: unknown, expected: unknown) {
    super(`Value is '${actual}', expected was '${expected}'.`, actual, expected);
    this.name = 'AssertionValueError';
  }
}
```

**Design Benefits**:

- Structured error information
- Type-safe error handling
- Clear error messages
- Easy to catch specific error types

## Helper Pattern

### Reusable Helper Methods

Shared helpers live on `GVAbstractTester` so every GeoView tester can use them. This is simplified
from `addLayerOnMap()` in `testers/abstract-gv-tester.ts`:

```typescript
abstract class GVAbstractTester extends AbstractTester {
  async addLayerOnMap<T extends ConfigBaseClass>(
    test: Test,
    gvConfig: TypeGeoviewLayerConfig,
    layerPath: string,
    callbacks?: LayerAdditionCallbacks<T>
  ): Promise<T> {
    callbacks?.onLayerPath?.(gvConfig.geoviewLayerId, layerPath);

    test.addStep('Adding the layer on the map...');
    const layerAddition = this.getControllersRegistry().layerCreatorController.addGeoviewLayer(gvConfig);

    // Wait for the layer config to get registered
    const config = (await this.getControllersRegistry().layerController.waitForLayerConfigRegistered(layerPath)) as T;
    await callbacks?.onConfig?.(config);

    // Wait for the layer to be added on the map
    await layerAddition.promiseLayerOnMap;
    return config;
  }
}
```

**Benefits**:

- Code reuse across tests
- Consistent behavior
- Centralized logic
- Easy to maintain

## Configuration System

### Configuration Schema

```typescript
type TestSuitePluginConfig = {
  suites: string[];
};
```

### Configuration Processing

Simplified from `TestSuitePlugin.onAdd()` in `index.tsx`. Each configured ID maps to one suite class
through an if/else-if chain; an empty list throws `PluginConfigNotFoundError` and an unknown ID throws
`TestSuiteInitializationError`. See [Available Suites](testing/automated/README.md#available-suites) for the IDs.

```typescript
override onAdd(): void {
  if (!this.getConfig().suites || this.getConfig().suites.length === 0)
    throw new PluginConfigNotFoundError(this.pluginId, this.mapViewer.mapId, 'corePackagesConfig');

  this.getConfig().suites.forEach((suite) => {
    if (suite === 'suite-core') {
      this.addTestSuite(new GVTestSuiteCore(window.cgpv.api, this.mapViewer, this.controllerRegistry));
    } else if (suite === 'suite-config') {
      this.addTestSuite(new GVTestSuiteConfig(window.cgpv.api, this.mapViewer, this.controllerRegistry));
    }
    // ... one branch per registered suite
    else {
      throw new TestSuiteInitializationError(suite, this.mapViewer.mapId);
    }
  });
}
```

`addTestSuite()` stores the suite and re-emits its events with the suite attached.

## Extension Points

### Creating Custom Suites

```typescript
// 1. Create Tester
class MyTester extends GVAbstractTester {
  override getName() { return 'MyTester'; }

  testMyFeature(): Promise<Test<Result>> {
    return this.test(...);
  }
}

// 2. Create Suite
class MySuite extends GVAbstractTestSuite {
  #myTester: MyTester;

  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);
    this.#myTester = new MyTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#myTester);
  }

  override getName() { return 'My Suite'; }
  override getDescriptionAsHtml() { return 'My custom suite'; }
  override getTestsTotalFinal() { return 1; }

  protected override onLaunchTestSuite() {
    return Promise.all([
      this.#myTester.testMyFeature()
    ]);
  }
}

// 3. Register
// In TestSuitePlugin.onAdd() (index.tsx), add a branch before the final else:
} else if (suite === 'suite-my-custom') {
  this.addTestSuite(new MySuite(window.cgpv.api, this.mapViewer, this.controllerRegistry));
}
```

See [Step 3: Register the Suite](testing/automated/creating-tests.md#step-3-register-the-suite) for the full steps.

### Custom Assertions

```typescript
// Extend Test class with custom assertion
class Test {
  // ... existing assertions

  static assertIsValidUrl(url: string): void {
    try {
      new URL(url);
    } catch {
      Test.assertFail(`Invalid URL: ${url}`);
    }
  }

  static assertArrayNotEmpty<T>(array: T[]): void {
    if (array.length === 0) {
      Test.assertFail('Array is empty');
    }
  }
}
```

`Test.assertFail()` throws `AssertionManualFailError`. For a structured error, add a subclass of the
abstract `AssertionError` in `core/exceptions.ts`; keep `TestError` for failures that are not assertions.

## Performance Considerations

### Sequential vs Parallel

**Current Design: Sequential**

```typescript
async launchTestSuites() {
  for (const suite of this.testSuites) {
    await suite.launchTestSuite();  // Wait for each
  }
}
```

A suite that throws from `launchTestSuite()` (for example `TestSuiteCannotExecuteError` from its guard)
stops the loop, so the remaining suites do not run and `onTestSuitesCompleted` is not emitted.

**Why Not Parallel?**

- Tests may modify shared map state
- Layer operations can conflict
- Harder to debug concurrent failures
- Clearer progress tracking

**Trade-off**: Longer execution time for predictability

### Memory Management

Tests clean up resources in the finalize callback, which runs even when the test fails:

```typescript
testMyLayer() {
  let layerPath: string | undefined;

  return this.test(
    'Test',
    async (test) => {
      const layer = await this.addLayerEsriDynamicHistoFloodEvents(test, {
        onLayerPath: (rootLayerPath) => {
          layerPath = rootLayerPath;
        },
      });
      // ... test logic
      return layer;
    },
    (test, result) => {
      // assertions
    },
    (test) => {
      // Always runs, even on failure
      if (layerPath) this.removeLayerConfigAndAssert(test, layerPath);
    }
  );
}
```

## Debugging Architecture

### Debug Mode Pattern

Each suite can override `onLaunchTestSuiteDEBUG()` with a small subset of tests. `launchTestSuite()` runs that
subset instead of `onLaunchTestSuite()` when the suite's `DEBUG_RUN_ONLY_DEBUG_FUNCTION` field
(in `core/abstract-test-suite.ts`, `false` by default) is set to `true`.

```typescript
protected override async onLaunchTestSuiteDEBUG(): Promise<unknown> {
  await this.#tester.testSpecificIssue();
  return;
}

protected override onLaunchTestSuite(): Promise<unknown> {
  // Full test suite
  return Promise.all([
    this.#tester.test1(),
    this.#tester.test2(),
    // ... all tests
  ]);
}
```

### Console API

```typescript
// Access from browser console
const plugin = cgpv.api.getMapViewer('mapId').plugins['test-suite'];

console.log('Total:', plugin.getTestsTotal());
console.log('Failed:', plugin.getTestsDoneFailed());
```

## Design Patterns Used

### 1. Template Method Pattern

`AbstractTestSuite` defines the skeleton (simplified; admission, timing and status handling omitted):

```typescript
async launchTestSuite() {
  this.onInitializeLaunchTestSuite();
  if (!(await this.onCanExecuteTestSuite())) throw new TestSuiteCannotExecuteError();
  try {
    await this.onPrepareLaunchTestSuite();
    return await this.onLaunchTestSuite(); // Subclass implements
  } finally {
    await this.onFinalizeLaunchTestSuite();
  }
}
```

### 2. Observer Pattern

Event system for state changes:

`AbstractTestSuite<TTester>` preserves its tester type in the five tester event families it re-emits:
started, updated, success, failure, and skipped. Their event payloads expose `tester: TTester`,
and delegates receive `AbstractTestSuite<TTester>` as the sender. The type parameter defaults
to `AbstractTester`; `GVAbstractTestSuite` specializes it to `GVAbstractTester`.
Tester event callbacks likewise receive the concrete tester instance as their sender,
so a suite can subscribe with a bound handler without narrowing the tester event contract.

```typescript
test.onStatusChanged((sender, event) => {
  // React to status changes; sender is the Test
});
```

### 3. Strategy Pattern

Different test execution strategies:

- `test()` - Regular test
- `testError()` - Error test

### 4. Factory Pattern

Test creation:

```typescript
protected onCreatingTest<T>(title: string): Test<T> {
  const test = new Test<T>(title);
  test.onStepChanged(this.#handleTestStepChanged.bind(this));
  return test;
}
```

## Architecture Benefits

### 1. Maintainability

- Clear component boundaries
- Single responsibility per class
- Easy to locate functionality

### 2. Extensibility

- New suites easy to add
- Custom assertions straightforward
- Plugin architecture supports growth

### 3. Testability

- Components independently testable
- Mock-friendly design
- Clear dependencies

### 4. Debuggability

- Sequential execution
- Detailed step tracking
- Comprehensive events

### 5. Reusability

- Helper methods shared across tests
- Abstract base classes provide common logic
- Consistent patterns across codebase

## Related Documentation

- [Creating Custom Tests](testing/automated/creating-tests.md) - Practical development guide
- [API Reference](testing/automated/api-reference.md) - Complete API documentation
- [Using the Test Suite](testing/automated/using-test-suite.md) - User guide
