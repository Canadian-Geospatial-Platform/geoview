# Creating Custom Tests

This guide explains how to add new test suites and testers to the GeoView Test Suite framework.

## Overview

Creating custom tests involves four steps:

1. **Create a Tester** — A class containing test methods
2. **Create a Test Suite** — A class that groups and orchestrates testers
3. **Register the Suite** — Wire it into the plugin's `onAdd()` method
4. **Configure** — Add the suite ID to the HTML test page

## Step 1: Create a Tester

Create a new file in `src/tests/testers/`:

```typescript
// my-feature-tester.ts
import { Test } from '../core/test';
import { GVAbstractTester } from './abstract-gv-tester';

export class MyFeatureTester extends GVAbstractTester {
  override getName(): string {
    return 'MyFeatureTester';
  }

  testSomething(): Promise<Test<string>> {
    return this.test(
      'Test something works...',
      async (test) => {
        // EXECUTION: perform the action
        test.addStep('Doing something...');
        const result = await someOperation();
        return result;
      },
      (test, result) => {
        // ASSERTIONS: verify the result
        Test.assertIsDefined('result', result);
        Test.assertIsEqual(result, 'expected-value');
      },
      (test) => {
        // CLEANUP (optional): always runs
        cleanupResources();
      }
    );
  }
}
```

Declare any result `type` or `interface` a tester needs in a `// #region TYPES AND INTERFACES` block at the bottom of the file, after the class, each with a single-line JSDoc. This keeps the test methods at the top of the file.

### The `test()` Method

```typescript
this.test(message, callback, callbackAssert, callbackFinalize?)
```

| Parameter          | Signature                                 | Purpose                                                 |
| ------------------ | ----------------------------------------- | ------------------------------------------------------- |
| `message`          | `string`                                  | Description shown in test output                        |
| `callback`         | `(test) => T \| Promise<T>`               | Execute test logic, return result                       |
| `callbackAssert`   | `(test, result) => void \| Promise<void>` | Run assertions on the result (throw = fail); awaited    |
| `callbackFinalize` | `(test, result) => void \| Promise<void>` | Cleanup (always runs, optional); a throw fails the test |

### The Three Callbacks Are Three Distinct Sections (enforced)

Every test is split into three sections, and **each section has exactly one job**:

| Callback           | Section       | Responsibility                                                                                     |
| ------------------ | ------------- | -------------------------------------------------------------------------------------------------- |
| `callback`         | **Execution** | Perform all the work, run the operation under test, and **return** its outcome as `result`         |
| `callbackAssert`   | **Assertion** | Receive `result` and **only verify it** with `Test.assert*` (read-only navigation getters allowed) |
| `callbackFinalize` | **Cleanup**   | Remove layers / reset state (always runs)                                                          |

**Rule:** The operation being tested — the "act" — must run in the **execution** callback and be **returned** as `result`. The **assertion** callback receives that `result` as its second parameter and verifies it. **Never execute the function under test inside the assertion callback.**

- Put `Test.assert*` checks on the test result in `callbackAssert`, never in the execution `callback`. If a required observation prevents the remaining execution, return it early so `callbackAssert` can report the failure.
- If the subject of the test is a **function's return value**, call that function in the execution callback and `return` it, then assert on the `result` parameter — do not re-call it in the assertion callback.
- Read-only getters used purely to **navigate to a value** for an assertion may live in the assertion callback. The line is: navigating to a property is fine; executing the behavior under test is not.

```typescript
// ❌ Bad: the function under test runs in the ASSERTION callback
async (test) => {
  await this.addLayerOnMap(test, gvConfig, layerPath);
  return this.waitLayerAtLayerPath(test, layerPath);
},
(test) => {
  // The "act" is happening in the wrong section
  const resolved = this.getMapViewer().layer.getGeoviewLayerByRootId(gvLayerId);
  Test.assertIsDefined('resolved', resolved);
},

// ✅ Good: the function under test runs in EXECUTION and flows through `result`
async (test) => {
  await this.addLayerOnMap(test, gvConfig, layerPath);
  await this.waitLayerAtLayerPath(test, layerPath);

  test.addStep('Resolving the first layer under the root id...');
  return this.getMapViewer().layer.getGeoviewLayerByRootId(gvLayerId); // the "act"
},
(test, result) => {
  // Assertion only — verify the passed result
  Test.assertIsDefined('resolved', result);
  Test.assertIsEqual(result.getLayerPath(), layerPath);
},
```

Set the `Test<T>` generic to the type the execution callback returns (e.g. `Test<AbstractBaseGVLayer>` when it returns `getGeoviewLayerByRootId(...)`).

### The `testError()` Method (True Negatives)

Use when the test should **throw** a specific error to pass:

```typescript
testBadUrlFails(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
  let rootLayerPath: string | undefined;

  return this.testError(
    'Test with bad url should fail...',
    LayerServiceMetadataUnableToFetchError,
    async (test) => {
      // Capture the root path before addition so the failed fixture can be removed in cleanup
      await this.addLayerEsriDynamicWithBadUrl(test, {
        onLayerPath: (rootPath): void => {
          rootLayerPath = rootPath;
        },
      });
    },
    undefined,  // optional: additional assertion on the error
    (test) => {
      if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
    }
  );
}
```

For a configuration without a fixture helper, build it with `TestConstants.BAD_URL` and call the lower-level `addLayerOnMap(test, gvConfig, layerPath)` inside the `testError()` callback.

### Accessor Methods

Inside testers, access the map and controllers via inherited methods:

Each Test Suite is associated with exactly one MapViewer. Its testers must inspect and mutate only
that assigned viewer, including DOM and store lookups. Do not use the shared API (`getApi()`) to
jump to another viewer or pass a different map ID into a test. Coverage for another viewer belongs
in that viewer's own suite. Configuration replacement can recreate the assigned viewer in the same
suite container; it does not authorize access to another suite's map.

```typescript
this.getMapViewer(); // MapViewer instance
this.getMapId(); // Map ID string
this.getControllersRegistry(); // Controller registry
this.getGeometryApi(); // Geometry API
```

### Helper Methods

**Instance helpers** (inherited from `GVAbstractTester`):

Subclasses can use the protected `getViewportHost()` helper to access their suite's existing
map root. It throws `TestError` if the container is missing; reuse this root rather than
appending fixture maps to the runner page.

```typescript
this.addLayerOnMap(test, gvConfig, layerPath); // Add layer and wait for configuration registration
this.addLayerOnMapFromUUID(test, uuid, layerPath); // Add from GeoCore UUID
this.waitLayerAtLayerPath(test, layerPath); // Wait for loading and legend resolution
this.removeLayerConfigAndAssert(test, layerPath); // Cleanup
```

For cross-panel shortcuts, `preserveShortcutPanelState()` returns asynchronous cleanup for panel visibility and keyboard mode.
`openShortcutPanel(test, tabId)` opens the configured source panel, and
`clickPanelShortcut(test, panel, shortcut)` waits for and clicks the enabled shortcut identified by its stable action.
These helpers do not select the destination layer: wait for that selection and assert it separately, so a no-op shortcut cannot pass.
Keep reusable DOM lookups in `DomHelper`: shortcut tests use `waitForPanelShortcutButton` or `getEnabledPanelShortcutButton`,
`getLayersDataTableShortcutButton` (including disabled controls), and `getLayerBoxInLegendPanel` rather than duplicating selectors.
Use `waitForLayerBoxInLayersPanel(mapId, layerPath, containerType, timeout)` or its Legend equivalent,
`waitForLayerBoxInLegendPanel`, when an entry may not be mounted yet; synchronous getters remain suitable for assertions.

For successful layer setup, use a fixture-specific `addLayer...` helper on `GVAbstractTester`,
such as `addLayerEsriDynamicHistoFloodEvents(test)` or `addLayerEsriFeatureForestIndustry(test)`.
Each helper returns one promise resolving to the selected layer after loading and legend resolution.
Pass optional callbacks as the last argument to capture the GeoView root and selected configuration paths
and inspect the registered configuration. The configuration callback may be asynchronous and is awaited before the helper starts
its load and legend waits; the layer can nevertheless load while the callback is running.
The lower-level `addLayerOnMap` and `addLayerOnMapFromUUID` helpers accept these callbacks
and invoke them during addition.

```typescript
const layer = await this.addLayerEsriFeatureTopProjects(test, {
  onLayerPath: (rootPath, configPath): void => {
    rootLayerPath = rootPath;
    configLayerPath = configPath;
  },
  onConfig: async (config): Promise<void> => {
    /* Inspect registered configuration. */
  },
});
```

Setup, callback, addition, loading, and readiness failures reject the returned promise. Capture the
root in `onLayerPath` for cleanup in `callbackFinalize`, even if setup later fails. The second argument
identifies the selected configuration and can differ from the loaded layer or cleanup root.
For generated fixtures this callback runs before asynchronous setup or addition. For GeoCore it runs after the
controller assigns an owned root but before the addition promise is awaited; if creation fails before
an owned layer is returned, no path is reported. The selected path is rebased to the assigned
root if the UUID is already in use.

Fixture helpers own ID generation. Use the resolved layer's `getLayerPath()` for assertions and
layer-specific operations; root-scope cleanup removes its configured entries. For a test that returns query data or other observations,
return the fixture alongside those observations (for example, `{ gvLayer, data: queryResult }`).
Keep VPN/projection skip guards in the test before calling the helper. Tests expecting addition or
loading errors continue using the lower-level helpers inside `testError()`.

**LayerTester assertion helpers:** `LayerTester` checks panel entries, legend-store entries and applied styles with private static helpers such as `#assertCheckLayerExistsInStore` and `#assertStyleApplied`. Other testers cannot call them; assert against the store directly, for example with `getStoreLayerLegendLayerByPath(this.getMapId(), layerPath)`.

### Shared Constants

Shared URLs, UUIDs, and expected icon lists are defined as `static readonly` on `TestConstants`
in `src/tests/testers/constants.ts`.

```typescript
TestConstants.BAD_URL; // 'https://badurl/oops'
TestConstants.QUEBEC_LONLAT; // [-71.356, 46.780]
TestConstants.ONTARIO_CENTER_LONLAT; // [-88.31, 51.97]
TestConstants.HISTORICAL_FLOOD_URL_MAP_SERVER;
// etc.
```

## Step 2: Create a Test Suite

Create a new file in `src/tests/suites/`:

```typescript
// suite-my-feature.ts
import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';
import { MyFeatureTester } from '../testers/my-feature-tester';

export class GVTestSuiteMyFeature extends GVAbstractTestSuite {
  #tester: MyFeatureTester;

  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);
    this.#tester = new MyFeatureTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#tester);
  }

  override getName(): string {
    return 'My Feature Test Suite';
  }

  override getDescriptionAsHtml(): string {
    return 'Tests for My Feature.';
  }

  override getTestsTotalFinal(): number {
    return 2;
  }

  protected override onLaunchTestSuite(): Promise<unknown> {
    // Parallel: independent tests
    const p1 = this.#tester.testSomething();
    const p2 = this.#tester.testSomethingElse();
    return Promise.all([p1, p2]);
  }
}
```

When the tests called by `onLaunchTestSuite()` change, review and update `getDescriptionAsHtml()` so
the suite description accurately summarizes the current coverage in the same order as the test calls.
Group adjacent related tests, but split a topic into separate entries when its tests occur in different
parts of the launch sequence. For parallel tests, describe their source launch order, not completion order.

`getTestsTotalFinal()` is required for every concrete suite. Keep it equal to the full
`onLaunchTestSuite()` call count, including heavy tests gated by `getIsRunningHeavyTests()` and
excluding debug-only or commented-out calls. The test catalog is an unnumbered inventory, and the
automated release checklist tracks pass status without test totals. Update catalog entries when test
methods are added, removed, or renamed; update checklist rows only when the suite list or execution
variants change. There are no documentation totals to reconcile.

For work performed by a suite outside an individual test, call `this.addStep(message)`.
Suite steps appear as separate rows among the test rows in the order they are reported, in both the map
and Run All tables. They are cleared when the suite is reset and do not count as tests. For example:

```typescript
await this.lockPageExclusivityForSuiteExecution();
this.addStep('Exclusive page access acquired');
```

For page-level changes such as scroll or body-portal dialogs, await this lock after settling the suite's
parallel tests. Normal suite launches share page access. An exclusive request waits for existing shared
executions and blocks later launches; multiple exclusive requests queue in arrival order without upgrade
deadlocks. Ownership lasts through `onFinalizeLaunchTestSuite()` and is automatically unlocked on success
or failure. Repeated lock calls within the same execution reuse its acquisition; there is no timeout that
silently continues without ownership. Direct tester calls outside `launchTestSuite()` do not participate.

Listeners can subscribe to `onSuiteUpdated` on the suite or the test-suite plugin; the plugin event
includes the originating `suite`. The event also fires for suite launch status changes.

### Conditional Execution

If the suite requires a specific plugin/feature, override `onCanExecuteTestSuite()`:

```typescript
protected override async onCanExecuteTestSuite(): Promise<boolean> {
  const config = this.getMapViewer().mapFeaturesConfig;
  return config.footerBar?.tabs?.core?.includes('my-feature') ?? false;
}
```

When the method resolves to `false`, `launchTestSuite()` throws `TestSuiteCannotExecuteError` with a generic message. The registered suites throw `TestSuiteCannotExecuteError` themselves, with a message that names the missing requirement. Use `this.getMapViewer().hasAppbarTab(tabId)` or `hasFooterbarTab(tabId)` for app-bar and footer-bar tabs.

### Mixed Parallel + Sequential

When some tests modify shared map state (zoom, projection):

```typescript
protected override async onLaunchTestSuite(): Promise<unknown> {
  // Parallel tests first
  const p1 = this.#tester.testAddLayer();
  const p2 = this.#tester.testAddLayerBadUrl();
  await Promise.all([p1, p2]);

  // Sequential tests that change zoom (run after parallel)
  await this.#tester.testLayerQuery();
  return this.#tester.testAnotherLayerQuery();
}
```

## Step 3: Register the Suite

In `src/index.tsx`, import and add an `else if` branch in `onAdd()`:

```typescript
import { GVTestSuiteMyFeature } from './tests/suites/suite-my-feature';

// In onAdd():
} else if (suite === 'suite-my-feature') {
  this.addTestSuite(new GVTestSuiteMyFeature(window.cgpv.api, this.mapViewer, this.controllerRegistry));
}
```

## Step 4: Add to HTML Test Page

In `packages/geoview-core/public/templates/tests/tests.html`, create a map div:

```html
<div
  id="mapMyFeature"
  class="geoview-map"
  data-lang="en"
  data-config="{
    'map': { 'viewSettings': { 'projection': 3978 } },
    'corePackages': ['test-suite'],
    'corePackagesConfig': [{ 'test-suite': { 'suites': ['suite-my-feature'] } }]
  }"
></div>
```

### Test duration and suite starvation

Testers expose `getDurationMs()` for the sum of recorded full test lifecycle durations and
`getDurationTestMs()` for the sum of recorded execution callback durations, excluding assertions and cleanup.
Tests without the corresponding start and end timestamps do not contribute, so these totals may be partial
while tests are running or when failed callbacks have no recorded end time. Concurrent test durations can overlap.
Resetting the tests resets these aggregates.

Testers and suites expose `getDurationStarvationMs()` as the maximum estimated event-loop starvation
duration among their tests; suites also expose `getDurationStarvationFormatted()`.
Resetting the tests resets this maximum. Taking the maximum avoids summing overlapping delays from concurrent tests.
This is a per-test maximum, not a measurement of suite wall-clock starvation or the longest individual heartbeat delay.
The results page shows the maximum in orange parentheses beside the suite's elapsed launch duration when it exceeds one second,
in both individual-map and Run All tables.

## Key Rules

1.  **Always use `test.addStep()`** — logs progress in the test UI
2.  **Comment the test logic** — `test.addStep()` is not a code comment; add `//` comments that explain each block (see [Comment the Test Logic](#comment-the-test-logic))
3.  **Use static assertions** from `Test` class — never use `if/else` for checks
4.  **Always clean up** — remove layers, reset state in `callbackFinalize`
5.  **Let fixture helpers generate layer IDs** — the `addLayer...` helpers that build a configuration call `generateId()` so parallel tests do not conflict (GeoCore fixtures use the ID that GeoCore returns); call `generateId()` (from `geoview-core/core/utils/utilities`) yourself only when you build a configuration without a helper
6.  **Add constants to `TestConstants`** — URLs, UUIDs and expected icon lists go in `src/tests/testers/constants.ts` (see [Shared Constants](#shared-constants))
7.  **Import layer classes directly** — e.g., `EsriDynamic`, `WMS`, `GeoJSON` for `createGeoviewLayerConfig()`

## Best Practices

### Test Isolation

Each test should:

- Set up its own data
- Clean up after itself
- Not depend on other tests' state
- Not modify shared resources without cleanup

```typescript
testIsolated(): Promise<Test<void>> {
  let resourceId: string;

  return this.test(
    'Test with proper isolation',
    async (test) => {
      // Setup
      test.addStep('Creating test resource...');
      resourceId = await createResource();

      // Test
      test.addStep('Testing resource...');
      await useResource(resourceId);
    },
    (test) => {
      // Assertions
      Test.assertIsEqual(resourceWasUsed(), true);
    },
    (test) => {
      // Cleanup - always runs
      if (resourceId) {
        test.addStep('Cleaning up resource...');
        deleteResource(resourceId);
      }
    }
  );
}
```

Map configuration tests belong in `MapConfigTester` and run sequentially in `suite-map-config`.
`#helperCreateMapConfig(test, mapId, mapConfig)` deletes the previous viewer, creates a new one with
`createMapFromConfigFast`, reassigns the tester's viewer **and controllers** using
`assignMapViewerAndControllers`, and waits for layer loading.
Overrides are nested configuration objects deep-merged with the helper's base fixture.
The helper disables current-config inheritance in `replaceMap()` so previous tests' extent targets,
zoom constraints, and other settings cannot leak into the new map. Other `replaceMap()` callers
inherit the current configuration by default; pass `false` as its fifth argument for an isolated configuration.
Use `#helperCreateMapConfigWithInitialSettings` for a flat layer,
`#helperCreateMapConfigWithGroupInitialSettings` for parent/child states, and
`#helperCreateMapConfigWithNestedGroupInitialSettings` for full three-level settings.
Never retain controllers from the destroyed map.

Suites run sequentially but can share a map ID whose viewer is replaced by an earlier suite.
Before eligibility checks, each GeoView suite binds the current API-registered viewer and its controllers
to itself and all its testers. During execution, `replaceMap()` notifies the owning suite to update
those references together. Getters return the assigned references without refreshing them.
Use those getters after a replacement rather than keeping viewer or controller references from before it.
See the [test-suite maintenance reference](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/test-suite.md#gotchas--pitfalls).

### Descriptive Test Names

Use clear, descriptive test names:

✅ **Good**:

```typescript
testAddEsriDynamicLayerWithValidUrl();
testMapZoomOperationsWithinConstraints();
testGeoJSONLayerWithPolygonGeometry();
```

❌ **Bad**:

```typescript
test1();
testLayer();
testStuff();
```

### Meaningful Steps

Add steps that help users understand progress:

✅ **Good**:

```typescript
test.addStep('Creating GeoView Layer Configuration...');
test.addStep('Adding layer to the map...');
test.addStep('Waiting for layer to be ready...');
test.addStep('Verifying layer exists at path...');
```

❌ **Bad**:

```typescript
test.addStep('Step 1');
test.addStep('Doing stuff');
test.addStep('Done');
```

### Comment the Test Logic

`test.addStep()` messages are short progress labels shown to whoever runs the suite. They are **not** code
comments. A reviewer must be able to read a test and tell what it sets up, what it observes, and why each
expected value is correct. Add `//` comments for that:

- **Execution callback:** before each logical block, say what is being set up or triggered and why it is
  needed. Examples: why this config value was chosen, why a wait is required, or why an element is read again
  from the DOM.
- **Assertion callback:** group related assertions and put a comment above each group. The comment states the
  expected behavior and why that value is correct, not just the property being compared.
- **Cleanup callback:** say which state is restored and why the order matters.
- **Fixtures and magic values:** explain non-obvious inputs, such as a non-zero rotation used to prove clamping,
  an empty layer list, a placeholder count, or a sentinel string.

A comment is still needed when an `addStep()` sits directly above a block. The step tells the tester what is
running; the comment tells the reader why the code proves the behavior. Skip comments that only restate the
code, and put a blank line before each `//` comment
([Line comments](development/conventions/best-practices.md#line-comments)).

✅ **Good**:

```typescript
(test, result): void => {
  test.addStep('Verifying rotation controls and view constraints...');

  // A disabled map must ignore the configured angle, so the expected starting rotation is 0.
  Test.assertIsEqualWithinTolerance(result.initialRotation, enabled ? Math.PI / 4 : 0, 0.00001);

  // The UI control and both gesture interactions are installed only when rotation is enabled.
  Test.assertIsEqual(result.buttonPresent, enabled);
  Test.assertIsEqual(result.dragRotate, enabled);
};
```

❌ **Bad** (the step is the only explanation, and the assertions are one uncommented block):

```typescript
(test, result): void => {
  test.addStep('Verifying rotation...');
  Test.assertIsEqualWithinTolerance(result.initialRotation, enabled ? Math.PI / 4 : 0, 0.00001);
  Test.assertIsEqual(result.buttonPresent, enabled);
  Test.assertIsEqual(result.dragRotate, enabled);
};
```

### Error Messages

Provide context in error messages:

✅ **Good**:

```typescript
if (!layer) {
  throw new Error(`Layer not found at path: ${layerPath}`);
}
```

❌ **Bad**:

```typescript
if (!layer) {
  throw new Error('Not found');
}
```

## Testing Best Practices Summary

1. **One test, one concern**: Each test should verify one specific behavior
2. **Arrange, Act, Assert**: Structure tests with clear setup, execution, and verification
3. **Independent tests**: Tests should not depend on each other
4. **Descriptive names**: Test names should clearly describe what is being tested
5. **Informative steps**: Add steps that explain what the test is doing
6. **Commented logic**: Add `//` comments explaining setup, observations, and expected values; steps do not replace them
7. **Proper cleanup**: Always clean up resources in the finalize callback
8. **Appropriate assertions**: Use the right assertion method for each check
9. **Handle async properly**: Always await async operations
10. **Test both success and failure**: Include true negative tests
11. **Keep tests focused**: Don't try to test everything in one test

## Next Steps

- Review [Test Architecture](testing/automated/test-architecture.md#class-hierarchy) for deeper understanding
- See [API Reference](testing/automated/api-reference.md) for complete API documentation
- Study existing testers in `src/tests/testers/` for more examples
- Read about [Available Suites](testing/automated/README.md#available-suites) for real-world examples
