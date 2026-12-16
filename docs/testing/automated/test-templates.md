# Test Templates

This document provides copy-paste templates for every test category in the GeoView test framework. Each template follows the exact patterns used in the existing codebase.

For the general guide on creating tests (tester class, suite class, registration, HTML config), see [Creating Custom Tests](testing/automated/creating-tests.md).

> **Comments are required.** The templates show structure only and keep comments minimal. A real test must add
> `//` comments that explain each setup block and each group of assertions. `test.addStep()` messages do not
> count as comments. See [Comment the Test Logic](testing/automated/creating-tests.md#comment-the-test-logic).

## Test Classification

Before writing a test, classify it into one of these groups. Rows marked **(proposed)** have no tester or
suite yet; create them following [Creating Custom Tests](testing/automated/creating-tests.md). Registered suite IDs
are listed in [Available Suites](testing/automated/README.md#available-suites).

### Group 1 — Core / Utility (no map interaction needed)

| Category                    | Tester Class                                                                                                     | Suite Class                       | Execution Pattern                |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------------------------- |
| **Utility / Pure Function** | `UtilitiesCoreTester`, `UtilitiesDateTester`, `UtilitiesGeoTester`, `UtilitiesProjectionTester`, or `CoreTester` | `suite-utilities` or `suite-core` | `Promise.all()` (fully parallel) |
| **Config Validation**       | `ConfigTester`                                                                                                   | `suite-config`                    | `Promise.all()` (fully parallel) |

### Group 2 — Layers (layer lifecycle, rendering, queries)

| Category            | Tester Class                  | Suite Class                   | Execution Pattern               |
| ------------------- | ----------------------------- | ----------------------------- | ------------------------------- |
| **Layer Lifecycle** | `LayerTester`                 | `suite-layer`                 | Parallel                        |
| **Layer Functions** | `LayerTester`                 | `suite-layer-functions`       | Sequential                      |
| **Layer Query**     | `LayerTester`                 | `suite-layer-functions`       | Sequential (changes zoom)       |
| **Legend**          | `LegendTester` **(proposed)** | `suite-legend` **(proposed)** | Guarded (`legend` tab required) |

### Group 3 — Map (state, projection, interaction)

| Category                 | Tester Class      | Suite Class        | Execution Pattern             |
| ------------------------ | ----------------- | ------------------ | ----------------------------- |
| **Map Interaction / UI** | `MapTester`       | `suite-map`        | Complex mixed; UI checks last |
| **Map Config**           | `MapConfigTester` | `suite-map-config` | Sequential `await`            |

### Group 4 — Component Panels (footer bar tabs, app bar features)

| Category          | Tester Class      | Suite Class        | Execution Pattern                                            |
| ----------------- | ----------------- | ------------------ | ------------------------------------------------------------ |
| **Details Panel** | `DetailsTester`   | `suite-details`    | Guarded (`details` tab required in `appBar.tabs.core`)       |
| **Data Table**    | `DataTableTester` | `suite-data-table` | Guarded (`data-table` tab required in `footerBar.tabs.core`) |

### Group 5 — Plugins (external packages)

| Category        | Tester Class                  | Suite Class                   | Execution Pattern                                                       |
| --------------- | ----------------------------- | ----------------------------- | ----------------------------------------------------------------------- |
| **Geochart**    | `GeochartTester`              | `suite-geochart`              | Guarded (`geochart` tab required in `footerBar.tabs.core`)              |
| **Swiper**      | `SwiperTester`                | `suite-swiper`                | Guarded (`swiper` in `corePackages` and its controller)                 |
| **Time Slider** | `TimeSliderTester`            | `suite-time-slider`           | Guarded (`time-slider` tab in `footerBar.tabs.core` and its controller) |
| **Drawer**      | `DrawerTester` **(proposed)** | `suite-drawer` **(proposed)** | Guarded (`drawer` plugin required)                                      |

### Group 6 — A11Y and UX (keyboard accessibility and cross-panel interactions)

| Category             | Tester Class                      | Suite Class     | Execution Pattern                     |
| -------------------- | --------------------------------- | --------------- | ------------------------------------- |
| **Keyboard / Focus** | `A11yUxTester`, `A11yEntryTester` | `suite-a11y-ux` | Sequential on the dedicated suite map |

> **Choosing the right group:** Pure function with no side effects → Group 1. Adds/removes/queries a layer → Group 2. Changes map state or tests map-scoped UI → Group 3. Tests a dedicated Details or Data Table panel suite → Group 4. Tests a plugin package → Group 5. Tests keyboard focus or cross-panel accessibility/UX → Group 6.

---

## Template A — Utility / Pure Function Test

**Group 1** — For testing standalone functions from `cgpv.api.utilities.core`, `.geo`, `.projection`, `.date`, or any exported utility.

```typescript
// In the tester file (e.g., utilities-core-tester.ts or core-tester.ts)

import { myFunction } from 'geoview-core/core/utils/utilities';

/**
 * Tests [functionName] with [scenario description].
 *
 * @returns A promise that resolves when the test completes
 */
testFunctionNameScenario(): Promise<Test<ResultType>> {
  return this.test(
    'Test functionName() with [scenario]...',
    (test) => {
      test.addStep('Calling functionName with [input description]...');
      const result = myFunction(input);
      return result;
    },
    (test, result) => {
      test.addStep('Verifying [expected outcome]...');
      Test.assertIsEqual(result, expectedValue);
    }
  );
}
```

### Key Rules

- No `async` callback unless the function is async
- No `callbackFinalize` (no cleanup needed for pure functions)
- Import functions directly from geoview-core: `import { fn } from 'geoview-core/core/utils/utilities'`
- Shared test-data constants go in `TestConstants` in `src/tests/testers/constants.ts`; tester-specific constants stay on their tester class.
- All tests run in parallel via `Promise.all()`

### Example — Testing `range()`

```typescript
testRange(): Promise<Test<number[]>> {
  return this.test(
    'Test range() generates correct sequences...',
    (test) => {
      test.addStep('Calling range(0, 5)...');
      return range(0, 5);
    },
    (test, result) => {
      Test.assertIsArrayEqual(result, [0, 1, 2, 3, 4]);
    }
  );
}
```

---

## Template B — Config Validation Test

**Group 1** — For testing that a layer config is correctly created and validated (without adding it to the map).

`TestConstants.MY_LAYER_*` entries in these templates are placeholders for constants you define.

```typescript
/**
 * Tests [LayerType] config validation.
 *
 * @returns A promise that resolves when the test completes
 */
testMyLayerConfigValidation(): Promise<Test<TypeGeoviewLayerConfig>> {
  const gvLayerId = generateId();
  const layerUrl = TestConstants.MY_LAYER_URL;
  const gvLayerName = 'My Layer Config Test';

  return this.test(
    'Test My Layer Config Validation...',
    (test) => {
      test.addStep('Creating the GeoView Layer Configuration...');
      const gvConfig = MyLayerClass.createGeoviewLayerConfig(
        gvLayerId, gvLayerName, layerUrl, false,
        [{ id: TestConstants.MY_LAYER_ID }]
      );
      return gvConfig;
    },
    (test, result) => {
      test.addStep('Verifying config properties...');
      Test.assertIsDefined('geoviewLayerConfig', result);
      Test.assertIsEqual(result.geoviewLayerId, gvLayerId);
      Test.assertIsEqual(result.geoviewLayerName, gvLayerName);
      Test.assertIsEqual(result.geoviewLayerType, 'myLayerType');
      Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);
    }
  );
}
```

### Key Rules

- Use `generateId()` for layer IDs
- Import layer classes directly (e.g., `EsriDynamic`, `WMS`, `GeoJSON`)
- No cleanup needed (config is not added to map)
- All tests run in parallel via `Promise.all()`

---

## Template C — Layer Lifecycle Test (Happy Path)

**Group 2** — For testing that a layer type loads correctly, validates legend/icons, and cleans up.

```typescript
/**
 * Tests adding [LayerType] layer to the map.
 *
 * @returns A promise that resolves when the test completes
 */
testAddMyLayer(): Promise<Test<AbstractBaseGVLayer>> {
  const gvLayerId = generateId();
  const layerUrl = TestConstants.MY_LAYER_URL;
  const layerPath = `${gvLayerId}/${TestConstants.MY_LAYER_ID}`;
  const gvLayerName = 'My Layer';

  return this.test(
    'Test Adding My Layer on map...',
    async (test) => {
      test.addStep('Creating the GeoView Layer Configuration...');
      const gvConfig = MyLayerClass.createGeoviewLayerConfig(
        gvLayerId, gvLayerName, layerUrl, false,
        [{ id: TestConstants.MY_LAYER_ID }]
      );
      await this.addLayerOnMap(test, gvConfig, layerPath);
      return this.waitLayerAtLayerPath(test, layerPath);
    },
    (test, result) => {
      test.addStep('Verifying the layer is in the legend store...');
      Test.assertIsEqual(result.getLayerPath(), layerPath);
      Test.assertIsDefined('legendLayer', getStoreLayerLegendLayerByPath(this.getMapId(), layerPath));
    },
    (test) => {
      this.removeLayerConfigAndAssert(test, gvLayerId);
    }
  );
}
```

### Key Rules

- Prefer an existing `addLayer...` fixture helper on `GVAbstractTester`; it generates the ID and waits for the layer. When you build the configuration yourself, use `generateId()` to avoid ID conflicts in parallel tests
- Always use `callbackFinalize` to remove the layer from the map
- Use `this.addLayerOnMap()` and `this.waitLayerAtLayerPath()`
- Assert against the store with `getStoreLayerLegendLayerByPath()` (from `geoview-core/core/stores/states/layer-state`). Inside `LayerTester`, reuse its private static assertions such as `LayerTester.#assertCheckLayerExistsInStore()`

---

## Template D — Layer Lifecycle Test (Bad URL / True-Negative)

**Group 2** — For testing that a layer with an invalid URL fails with the expected error.

```typescript
/**
 * Tests adding [LayerType] layer with a bad URL.
 *
 * @returns A promise that resolves when the test completes
 */
testAddMyLayerBadUrl(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
  const gvLayerId = generateId();
  const layerUrl = TestConstants.BAD_URL;
  const layerPath = `${gvLayerId}/${TestConstants.MY_LAYER_ID}`;
  const gvLayerName = 'My Layer';

  return this.testError(
    'Test Adding My Layer with bad url...',
    LayerServiceMetadataUnableToFetchError,
    async (test) => {
      test.addStep('Creating the GeoView Layer Configuration...');
      const gvConfig = MyLayerClass.createGeoviewLayerConfig(
        gvLayerId, gvLayerName, layerUrl, false,
        [{ id: TestConstants.MY_LAYER_ID }]
      );
      await this.addLayerOnMap(test, gvConfig, layerPath);
    },
    undefined,
    (test) => {
      this.removeLayerConfigAndAssert(test, gvLayerId);
    }
  );
}
```

### Key Rules

- Use `this.testError()` instead of `this.test()`
- Pass the expected error class as the second argument
- Use `this.removeLayerConfigAndAssert()` for cleanup; it removes the configuration even when the layer never loaded

---

## Template E — Layer Query Test

**Group 2** — For testing that querying a layer's features returns correct results.

```typescript
/**
 * Tests querying features from [LayerType] layer.
 *
 * @returns A promise that resolves when the test completes
 */
testMyLayerQuery(): Promise<Test<TypeFeatureInfoResult>> {
  const gvLayerId = generateId();
  const layerUrl = TestConstants.MY_LAYER_URL;
  const layerPath = `${gvLayerId}/${TestConstants.MY_LAYER_ID}`;
  const gvLayerName = 'My Layer Query';

  return this.test(
    'Test My Layer query...',
    async (test) => {
      test.addStep('Creating the GeoView Layer Configuration...');
      const gvConfig = MyLayerClass.createGeoviewLayerConfig(gvLayerId, gvLayerName, layerUrl, false, [
        { id: TestConstants.MY_LAYER_ID },
      ]);

      await this.addLayerOnMap(test, gvConfig, layerPath);
      await this.waitLayerAtLayerPath(test, layerPath);

      test.addStep('Waiting for allFeatureInfoLayerSet registration...');
      await this.getControllersRegistry().layerSetController.allFeatureInfoLayerSet.waitForLayerToGetRegistered(layerPath);

      test.addStep('Setting zoom level...');
      await this.getControllersRegistry().mapController.zoomMap(REQUIRED_ZOOM, TestConstants.USE_ZOOM_ANIMATION);

      test.addStep('Triggering getAllFeatureInfo query...');
      return this.getControllersRegistry().layerSetController.triggerGetAllFeatureInfo(layerPath);
    },
    (test, result) => {
      test.addStep('Verifying query returned results...');
      Test.assertIsDefined('result', result);
      Test.assertIsArrayLengthMinimal(result.results, 1);
    },
    (test) => {
      this.removeLayerConfigAndAssert(test, gvLayerId);
    }
  );
}
```

### Key Rules

- Await `mapController.zoomMap()` when querying depends on zoom completion; `setMapZoomLevel()` returns void
- Wait for `allFeatureInfoLayerSet` registration using `waitForLayerToGetRegistered()` before querying
- Run sequentially AFTER parallel tests (they change zoom level)
- The layer and its ancestors must be visible, and current resolution must be within its OL limits

---

## Template F — Map Interaction Test

**Group 3** — For testing map state changes (zoom, projection, basemap, language, tabs).

### Architecture Note: Controllers vs MapViewer

**Controllers** are the preferred public API for map operations. They provide business logic, validation, animation support, and cross-controller coordination.

**MapViewer** provides low-level OpenLayers access. Some methods manipulate OL directly (e.g., `setMapZoomLevel`), while some controller methods delegate to MapViewer (e.g., `mapController.zoomToExtent` → `mapViewer.zoomToExtent`). The delegation pattern is currently inconsistent — this is a **transitional architecture**. In the future, MapViewer will become an internal domain class and controllers will be the sole public API.

**In tests**, prefer controllers for map operations. Use MapViewer low-level methods only when you need immediate (non-animated) OL manipulation, such as setting zoom before a feature query.

| Operation            | Controller (preferred)                                                                       | MapViewer (low-level)                                                              |
| -------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Zoom (animated)**  | `mapController.zoomMap(zoom, useAnimation = true, duration?)` — returns `Promise`            |                                                                                    |
| **Zoom (immediate)** |                                                                                              | `mapViewer.setMapZoomLevel(zoom)` — direct OL, no animation                        |
| **Zoom to extent**   | `mapController.zoomToExtent(extent, useAnimation = true, options?)` — delegates to MapViewer | `mapViewer.zoomToExtent(extent, useAnimation = true, options)` — validates extent  |
| **Zoom to initial**  | `mapController.zoomToInitialExtent(useAnimation = true)`                                     | _(none)_                                                                           |
| **Projection**       | `mapController.setProjection(code)` — returns `Promise`                                      | `mapViewer.setProjection(code)` — returns `boolean`                                |
| **Basemap**          | `mapController.setBasemap(options)` — high-level                                             | `mapViewer.basemap.createCoreBasemap()` — creation API                             |
| **Rotation**         | `mapController.rotate(rotation, animate = true)` — rotation in radians                       | `mapViewer.rotate(rotation)` — radians, direct OL animate                          |
| **Language**         | _(none)_                                                                                     | `await mapViewer.setLanguage(lang, reloadLayers?)` — async; used by existing tests |

### Template F1 — Controller Pattern (Preferred)

```typescript
/**
 * Tests [operation] via MapController.
 *
 * @returns A promise that resolves when the test completes
 */
testControllerZoom(): Promise<Test<number>> {
  return this.test(
    'Test MapController zoomMap with animation...',
    async (test) => {
      test.addStep('Zooming via controller with animation...');
      await this.getControllersRegistry().mapController.zoomMap(5, true, 500);

      test.addStep('Reading current zoom...');
      return this.getMapViewer().getView().getZoom()!;
    },
    (test, result) => {
      Test.assertIsEqual(result, 5);
    },
    async (test) => {
      await this.getControllersRegistry().mapController.zoomToInitialExtent();
    }
  );
}
```

### Template F2 — MapViewer Low-Level Pattern (When Needed)

Use MapViewer directly only when you need immediate OL manipulation without animation — for example, setting zoom before querying features:

```typescript
/**
 * Tests immediate zoom via MapViewer for feature query setup.
 *
 * @returns A promise that resolves when the test completes
 */
testMapViewerZoom(): Promise<Test<number>> {
  return this.test(
    'Test MapViewer setMapZoomLevel...',
    async (test) => {
      test.addStep('Setting zoom via MapViewer (immediate, no animation)...');
      this.getMapViewer().setMapZoomLevel(8);

      test.addStep('Reading current zoom...');
      return this.getMapViewer().getView().getZoom()!;
    },
    (test, result) => {
      Test.assertIsEqual(result, 8);
    },
    async (test) => {
      await this.getControllersRegistry().mapController.zoomToInitialExtent();
    }
  );
}
```

### Key Rules

- Run sequentially via `await` (shared map state)
- Always reset state in `callbackFinalize`
- Tests that modify shared map state (zoom, projection) must not run in parallel with other map-state tests
- **Prefer controllers** — use MapViewer low-level access only when immediate (non-animated) OL manipulation is required

---

## Template G — Component Panel Test

**Group 4** — For testing footer bar tab components (Details, Data Table, Legend, Guide, etc.). These tests interact with the component via controllers, store getters, and DOM queries.

```typescript
/**
 * Tests [panel name] panel [behavior description].
 *
 * @returns A promise that resolves when the test completes
 */
testMyPanelBehavior(): Promise<Test<ResultType>> {
  return this.test(
    'Test [panel] panel [behavior]...',
    async (test) => {
      // Step 1: Activate the panel tab
      test.addStep('Selecting [panel] tab...');
      this.getControllersRegistry().uiController.setActiveFooterBarTab('panel-id');

      // Wait for UI to update
      await delay(500);

      // Step 2: Perform the interaction (query, filter, select, etc.)
      test.addStep('Performing [interaction]...');
      const result = await someInteraction();

      return result;
    },
    (test, result) => {
      // Step 3: Assert on store state or DOM
      test.addStep('Verifying [expected outcome]...');
      Test.assertIsDefined('result', result);

      // Verify active tab
      Test.assertIsEqual(getStoreUIActiveFooterBarTab(this.getMapId()).tabId, 'panel-id');
    },
    (test) => {
      // Cleanup: reset tab, remove layers, etc.
    }
  );
}
```

### Key Rules

- Use `onCanExecuteTestSuite()` guard to ensure the tab is configured (`footerBar.tabs.core` for footer tabs; `this.getMapViewer().hasAppbarTab(tabId)` for app-bar tabs such as Details)
- Use `this.getControllersRegistry().uiController.setActiveFooterBarTab()` to activate tabs
- Use `delay()` after tab switches to allow UI to update (minimum 500ms, some panels need 2000ms)
- Access store state via `getStore*` getters for assertions (e.g., `getStoreUIActiveFooterBarTab`, `getStoreDetailsFeatures`)
- Access DOM in a **map-scoped** way: for the map root use `DomHelper.getGVRootElement(mapId)`; for a specific descendant prefer `DomHelper.getGVElementById(mapId, suffix)` / `DomHelper.queryGVSelector(mapId, selector)` from `geoview-core/core/utils/dom-helper`. Never use `document.getElementById` / `document.querySelector` directly (see [Best Practices §18 — Map-scoped DOM access](development/conventions/best-practices.md#dom-access))

### Suite Guard Pattern

Footer-bar tab (from `suite-data-table.ts`):

```typescript
protected override onCanExecuteTestSuite(): Promise<boolean> {
  const plugins = this.getMapViewer().mapFeaturesConfig.footerBar?.tabs?.core || [];
  if (!plugins.includes('data-table'))
    throw new TestSuiteCannotExecuteError(
      'To run this Test Suite, the data-table tab has to be loaded in the footerBar tabs core array.'
    );
  return Promise.resolve(true);
}
```

App-bar tab (from `suite-details.ts`):

```typescript
protected override onCanExecuteTestSuite(): Promise<boolean> {
  if (!this.getMapViewer().hasAppbarTab('details'))
    throw new TestSuiteCannotExecuteError('To run this Test Suite, the details tab has to be loaded in the appBar tabs core array.');
  return Promise.resolve(true);
}
```

---

## Template H — Guarded Plugin Test

**Group 5** — For testing external plugin packages (Geochart, Swiper, Time Slider, and a proposed Drawer suite). Each plugin suite guards execution so tests only run when the plugin is loaded.

### Suite Guard Pattern

```typescript
protected override onCanExecuteTestSuite(): Promise<boolean> {
  const plugins = this.getMapViewer().mapFeaturesConfig.corePackages || [];
  if (!plugins.includes('my-plugin'))
    throw new TestSuiteCannotExecuteError(
      'To run this Test Suite, the my-plugin package must be loaded.'
    );
  return Promise.resolve(true);
}
```

### Test Method Pattern

```typescript
/**
 * Tests [plugin] [behavior description].
 *
 * @returns A promise that resolves when the test completes
 */
testMyPluginBehavior(): Promise<Test<ResultType>> {
  return this.test(
    'Test [plugin] [behavior]...',
    async (test) => {
      test.addStep('Setting up [plugin] state...');
      // Access plugin via controller registry or plugin API
      const pluginController = this.getControllersRegistry().pluginController;
      // Interact with the plugin...
      return result;
    },
    (test, result) => {
      Test.assertIsDefined('result', result);
    }
  );
}
```

### Key Rules

- Always use `onCanExecuteTestSuite()` guard — check `corePackages` or `footerBar.tabs.core`, and the plugin controller when the tests use it (as `suite-swiper` and `suite-time-slider` do)
- Access plugins via `this.getControllersRegistry().pluginController`, or via the plugin's own controller on the registry (`swiperController`, `timeSliderController`, `geoChartController`, `drawerController`), which is `undefined` when the plugin is not loaded
- Plugin config goes in `corePackagesConfig` in the HTML map div
- Each plugin gets its own HTML map div with the plugin loaded

---

## Gotchas & Pitfalls

### Controllers vs MapViewer for Zoom

Controllers are the preferred path for map operations. MapViewer provides low-level OL access for cases where immediate (non-animated) manipulation is needed:

- **`await this.getControllersRegistry().mapController.zoomMap(zoom, useAnimation, duration)`** — Preferred. Animated by default (`useAnimation = true`). Returns a Promise that resolves when the zoom completes
- **`this.getMapViewer().setMapZoomLevel(zoom)`** — Low-level. Sets the OL view zoom directly and returns void (no completion signal)

Use `setMapZoomLevel()` only for an immediate non-awaited change.
When the next step depends on zoom completion, await `mapController.zoomMap`.

An instant fit (`duration: 0` or no animation) completes synchronously, so it cannot be interrupted. To test an interrupted zoom, start it with a long explicit `duration`, wait for `view.getAnimating()` with `whenThisThen`, then call `view.cancelAnimations()`. Do not cancel from `movestart`: map rendering needs `requestAnimationFrame`, which hidden tabs pause. Omit `duration` to keep the default animation; an explicit `duration: undefined` overrides the default and makes the fit instant.

### Waiting for Attribute Changes

`DomHelper.waitForDomElement` only re-checks when nodes are added or removed, so a selector that depends on an attribute changing on an existing element (e.g. `button[aria-disabled="true"]`) never resolves and, without a timeout, freezes the suite. Poll with `whenThisThen(() => root.querySelector(selector), TestConstants.UI_STATE_TIMEOUT_MS, 50)` instead (it rejects once the timeout is exceeded), or use `waitForClass` for `class` changes.

Vector queries are pixel-based, so their results depend on the current view: the result count varies with zoom (pixel hit tolerance), and a coordinate outside the view returns no result. Reset the view (e.g. `mapController.zoomToInitialExtent`) before a query that depends on it when earlier tests moved the map.

### `queryLayerFeatures()` Visibility Guards

Before querying, `queryLayerFeatures()` checks:

1. `geoviewLayer.getVisibleIncludingParents()` — layer and all parents must be visible
2. `geoviewLayer.isInVisibleRange(currentResolution)` — current resolution must be within the layer's OL resolution limits

If either check fails, it returns `{ results: [] }` silently (no error thrown). **Set the zoom to a level within the layer's visible range** before calling `triggerGetAllFeatureInfo()`.

### `whenThisThen()` for Async Conditions

Prefer the existing event-driven `allFeatureInfoLayerSet.waitForLayerToGetRegistered(layerPath)`
before querying. A layer config must reach `processed` before its GV layer can be registered; the
wait rejects if the config enters an error state first. Use `whenThisThen` only for conditions with no suitable event; the polling example
below remains a fallback, not the default registration pattern.

```typescript
import { whenThisThen } from 'geoview-core/core/utils/utilities';

// Wait for a layer to be registered before querying
// prettier-ignore
await whenThisThen(
  () => this.getMapViewer().layer.allFeatureInfoLayerSet.getRegisteredLayerPaths().includes(layerPath),
  10000
);
```

### Sequential vs Parallel Execution

- Tests that modify shared map state (zoom, projection, center) → run **sequentially** via `await`
- Pure function tests and config validation → run in **parallel** via `Promise.all()`
- Query tests → run **after** all parallel tests (they change zoom)
- Tests that mutate page-level state shared by every map (e.g. window scroll) → settle this suite's parallel work, then `await this.lockPageExclusivityForSuiteExecution()`. Multiple suites can request the lock; new launches wait, and ownership is automatically released after suite finalization, including on failure.

### Race Conditions with Layer Removal

When a layer is removed while an async operation (like `queryLayer()`) is still running, handlers may try to access deleted state. Always add guard checks in `.then()`, `.catch()`, and `.finally()` handlers.

---

## Assertion API Quick Reference

```typescript
// Primitives
Test.assertIsEqual(actual, expected, roundToPrecision?)
Test.assertIsEqualWithinTolerance(actual, expected, tolerance)
Test.assertIsNotEqual(actual, expected, roundToPrecision?)
Test.assertIsDefined('propertyName', value)
Test.assertIsUndefined('propertyName', value)
Test.assertIsInstance(value, ExpectedClass)
Test.assertIsErrorInstance(error, ExpectedErrorClass)
Test.assertFail('reason')

// Arrays
Test.assertIsArray(value)
Test.assertIsArrayLengthEqual(array, expectedLength)
Test.assertIsArrayLengthMinimal(array, minLength)
Test.assertArrayIncludes(array, expectedValue)
Test.assertArrayExcludes(array, excludedValue)
Test.assertIsArrayEqual(actual, expected, roundToPrecision?)
Test.assertIsArrayEqualWithinTolerance(actual, expected, tolerance)
Test.assertIsArrayEqualJsons(actual, expected)

// Objects
Test.assertJsonObject(actual, expected)
```
