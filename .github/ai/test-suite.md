# geoview-test-suite authoring guide

GeoView uses a custom **in-browser** framework, not Jest/Vitest/Mocha. Public documentation is canonical.
Load the matching section rather than copying a stale AI template.

Read only the linked section of each doc: search for its heading and read to the next heading of the same level; expand only if needed (`AGENTS.md` → Reading linked docs).

| Task                                                   | Canonical section                                                                                                                                                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hierarchy, file roles, lifecycle                       | [Class hierarchy](../../docs/app/testing/test-architecture.md#class-hierarchy), [Lifecycle](../../docs/app/testing/test-architecture.md#test-lifecycle)                                                            |
| Configure/run/interpret suites                         | [Configuration](../../docs/app/testing/using-test-suite.md#configuration), [Results](../../docs/app/testing/using-test-suite.md#understanding-results)                                                             |
| Tester creation and strict execution/assertion/cleanup | [Create a tester](../../docs/app/testing/creating-tests.md#step-1-create-a-tester)                                                                                                                                 |
| Helpers and constants                                  | [Helpers](../../docs/app/testing/creating-tests.md#helper-methods), [Constants](../../docs/app/testing/creating-tests.md#shared-constants)                                                                         |
| Suite creation, counts, conditional guards, sequencing | [Create a suite](../../docs/app/testing/creating-tests.md#step-2-create-a-test-suite)                                                                                                                              |
| Register suite + HTML map                              | [Registration](../../docs/app/testing/creating-tests.md#step-3-register-the-suite), [HTML](../../docs/app/testing/creating-tests.md#step-4-add-to-html-test-page)                                                  |
| Utility test                                           | [Template A](../../docs/app/testing/test-templates.md#template-a--utility--pure-function-test)                                                                                                                     |
| Config validation test                                 | [Template B](../../docs/app/testing/test-templates.md#template-b--config-validation-test)                                                                                                                          |
| Layer lifecycle and true-negative bad URL              | [Template C](../../docs/app/testing/test-templates.md#template-c--layer-lifecycle-test-happy-path), [Template D](../../docs/app/testing/test-templates.md#template-d--layer-lifecycle-test-bad-url--true-negative) |
| Layer query                                            | [Template E](../../docs/app/testing/test-templates.md#template-e--layer-query-test)                                                                                                                                |
| Map interaction                                        | [Template F](../../docs/app/testing/test-templates.md#template-f--map-interaction-test)                                                                                                                            |
| Map config recreation and cascading helpers            | [Test isolation](../../docs/app/testing/creating-tests.md#test-isolation)                                                                                                                                          |
| UI panels and guarded plugins                          | [Template G](../../docs/app/testing/test-templates.md#template-g--component-panel-test), [Template H](../../docs/app/testing/test-templates.md#template-h--guarded-plugin-test)                                    |
| Assertions                                             | [Assertion API](../../docs/app/testing/test-templates.md#assertion-api-quick-reference)                                                                                                                            |
| Manual plan synchronization                            | [Maintaining the plan](../../docs/programming/release-testing/README.md#maintaining-the-plan)                                                                                                                      |

## Enforcement reminders

- A Test Suite owns exactly one MapViewer. Its testers inspect and mutate only their assigned viewer
  through `getMapViewer()`, `getMapId()` and their controller registry; never jump to another map via
  `getApi()` or a supplied map ID. Register other-viewer coverage with that viewer's own suite
  ([accessor contract](../../docs/app/testing/creating-tests.md#accessor-methods)).
- Put `Test.assert*` calls in `callbackAssert`, never in the execution `callback`; return observations for assertion, use `callbackFinalize` for cleanup, and match `Test<T>` to the result.
- Use `test.addStep`, generated IDs, shared constants, instance helpers and `testError` for expected errors.
- **Comment the test logic** in all three callbacks; `test.addStep()` does not count as a comment. Every setup
  block and every group of assertions needs a `//` comment saying what it proves and why the expected value is
  correct ([Comment the Test Logic](../../docs/app/testing/creating-tests.md#comment-the-test-logic)).
  Before finishing, reread each new or changed test and fill gaps; reviewers have repeatedly flagged this.
- Tester-class test functions need generous explanatory line comments across setup, execution, assertions and cleanup,
  not just JSDoc or `test.addStep()` messages. Explain meaningful blocks, synchronization, synthetic-input limitations
  and restoration rationale without narrating trivial statements; see the [scoped authoring rules](../instructions/test-suite.instructions.md).
- Shared readonly test constants live in `TestConstants` in `testers/constants.ts`; tester-specific constants stay with their tester.
- Map-state-changing tests run sequentially after independent parallel tests.
- Registration lifecycle regressions use the map's existing layer controllers and shared domain, not a separate
  `LayerDomain`. Run them after parallel work settles and remove test-owned configurations in `callbackFinalize`.
- Page-level mutations require `await this.lockPageExclusivityForSuiteExecution()` after settling all
  parallel work in that suite. The FIFO shared/exclusive coordinator gates every suite's launch hooks,
  relinquishes shared admission during upgrades, and unlocks only after finalization (including failures).
  Never replace this ownership with a point-in-time active-suite count. Direct tester calls bypass admission.
  See the [suite execution contract](../../docs/app/testing/creating-tests.md#step-2-create-a-test-suite).
- When `onLaunchTestSuite()` calls change, review and update `getDescriptionAsHtml()` to reflect the
  current coverage in source call order. Group only adjacent related tests; split nonadjacent topics.
  Parallel calls follow launch order, not completion order
  ([suite authoring](../../docs/app/testing/creating-tests.md#step-2-create-a-test-suite)).
- Keep each changed suite's `getTestsTotalFinal()` aligned with its full-pipeline calls; include heavy-gated
  tests and exclude debug/commented calls. The catalog is unnumbered and the release checklist has no test
  totals, so test changes do not require documentation count reconciliation.
- Do not modify framework `tests/core/` merely to implement a feature test.
- Tester files declare every `type`/`interface` in a `// #region TYPES AND INTERFACES` at the bottom, after the class
  (see [Step 1](../../docs/app/testing/creating-tests.md#step-1-create-a-tester)); never above the class.
- Successful fixture setup lives in specific `GVAbstractTester.addLayer...` helpers
  ([helper contract](../../docs/app/testing/creating-tests.md#helper-methods)). Preserve source options,
  legend acceptance flags, sibling waits, and metadata-derived paths when extracting setup. Keep
  subsequent queries/reloads/visibility changes in the test; a readiness wait after a reload is not fixture addition.
- Fixture helpers return a single layer promise. Capture the assigned root and selected config paths in
  `onLayerPath(rootLayerPath, configLayerPath)` and await
  optional `onConfig` before the load/legend wait. Preserve distinct config and layer wait paths and
  legend flags. Use the provided root for fixture cleanup; never use the unsuffixed UUID to clean up
  a duplicate GeoCore fixture.
- Pass callbacks to `addLayerOnMap` or `addLayerOnMapFromUUID`; these helpers invoke them.
  GeoPackage reports both paths before reading the file, then passes only
  `onConfig` to `addLayerOnMap` to avoid reporting the path twice.

### Gotchas & Pitfalls

- Synthetic map gestures (`simulateMapDrag/Wheel/Pinch/PointerClicks` in `GVAbstractTester`) go on the OpenLayers
  viewport. OpenLayers swallows the first drag move, so the drag helper sends a 2px nudge first; wheel zoom only
  works on a focused map target (page lock); the navbar +/- buttons zoom by half a level from the store zoom (wait
  for React idle after `setZoom`); click markers appear after a debounced singleclick (~1s), so wait before a new
  click and measure against a fresh viewport rect because the page may scroll. A static map needs
  `updateSize()` + `waitForRender()`, not `waitForMapReadyZoomed()`.

- Synthetic crosshair keyboard tests must focus the assigned map target immediately before each key dispatch,
  after asynchronous React/layout waits. `dispatchEvent` does not transfer focus, and the production handler
  intentionally ignores keys while any input/contenteditable owns document focus. Other suites may change
  focus during those waits; do not bypass the production typing guard or treat missing points as coordinate drift.
- Map-section scrolling uses the assigned viewer, not a second map. Add temporary sibling spacers without
  moving its root; resize through `UIController.resizeMapHeight` and restore layout/panels/view/page scroll.
  Constrain host min/max height during setup too: host resize synchronization otherwise measures the test
  page's fixed CSS height and overwrites the requested controller height. Keep the page lock and verify
  actual section bounds for fitting/oversized cases. See [scroll coverage](../../docs/programming/release-testing/01-global.md#map-section-scrolling).
- Projection rendering tests use the real selector on the assigned viewer and subscribe to GeoJSON loaded
  events before clicking; the store EPSG value updates before asynchronous reinjection finishes.
  Transform geographic fixture extents into map units before `zoomToExtent`. Verify a completed frame with
  layer-filtered feature hit detection at the independently projected pixel, not only canvas presence or
  loaded status. Restore the current View after switching back (projection changes replace the View object).
  See the [projection coverage and limits](../../docs/programming/release-testing/02-map.md#projections).
- North indicator tests must distinguish the pole marker's CSS visibility from clipping by the map viewport:
  the LCC overlay can be CSS-visible but off-screen. Compare the rendered arrow transform with the projected
  pole direction in screen pixels, and restore the current View after projection changes.
  See [north indicator coverage](../../docs/programming/release-testing/02-map.md#north-pole--north-arrow)
  and `MapTester.testNorthPoleAndArrow`.
- Rotation tests compare LCC's rendered arrow and Fix North correction against the projected pole in
  screen pixels. Fix North uses a geographic bearing, so the BC case allows six degrees rather than
  requiring exact screen alignment. Reset focuses its slider; keep these control tests under the page lock
  and restore the incoming panel and focus. See [rotation coverage](../../docs/programming/release-testing/02-map.md#map-rotation).
- Notification tests must stay on the assigned viewer. The badge sums repetition counts, not just errors,
  and opening the panel acknowledges that displayed count. Check the badge before opening when testing delivery.
  Panel rows use `li`, severity SVGs and repetition spans; the popover is in the viewer shell.
  Preserve copied history entries, incoming focus/panel state and unrelated
  new warnings. Let the real snackbar queue drain instead of truncating it or mocking timers; notification-only
  absence checks use the existing snackbar event plus queue and DOM observations.
  See the [Notifications Panel scenarios](../../docs/programming/release-testing/01-global.md#notifications-panel).
  Duplicate delivery must replace the updated notification object, not mutate it: `NotificationItem` is memoized
  and otherwise keeps a stale repetition badge while the bell and store counts update. The stacking scenario
  exercises repeats with the panel already open to catch that identity regression.
  Read the latest app state after awaiting store availability; capturing it inside a preceding promise callback
  lets rapid duplicate deliveries overwrite one another when notification updates are immutable.
  Do not manually replay stranded startup queues as browser setup: the shell must resume its queue when
  its listener connects. Such a workaround masks a runtime defect and makes focused tests pass while normal
  runs time out in preparation. See the [shell lifecycle notes](ui-style-a11y-i18n.md#source-navigation-and-translation-workflow).
  Keep the browser document focused and the pointer off snackbars when checking MUI's own auto-hide behavior;
  its timer pauses on window blur and snackbar hover, while the shell also owns a delivery-scoped fallback timer.
- Language-switch tests must check rendered text, not just the store flag. GeoCore name checks use
  `setLanguage(language, true)` and wait for replacement config identity plus loading before reading names.
  Button tooltips portal to the document body: use `DomHelper.waitForButtonTooltip` with exclusive page access
  and always end the synthetic hover in cleanup.

- `GeoJSON.createGeoviewLayerConfig` currently copies only entry IDs and names from shell entries.
  Fixture-specific initial settings must be assigned to the returned configuration before layer addition.

- GeoChart auto-selects a queried layer when its selection is empty. Shortcut selection tests need a
  different real chart selected beforehand; clearing selection alone can hide a broken shortcut callback.
- Details feature actions may remain in the hidden right pane after a query-only setup. Use the existing
  map-click helper when the test needs the rendered Details shortcut, then select the fixture layer.

- Layer-add panel checks for configuration-based fixtures can await
  `LayerTester.#waitForLayerBoxInPanels` in `onConfig` before awaiting the helper's layer promise.
  Preserve the fixture's empty-legend option and any preceding sibling waits. The panel wait does not expand
  groups or switch tabs; a child hidden beneath a collapsed group cannot have a rendered legend box.
  Use the path-based `DomHelper` getters, not names that can repeat across fixtures
  ([coverage contract](../../docs/app/testing/test-catalog.md#21-layers-epsg-3978--3857)).
- For raster initial-visibility tests, wait for the first load before reading OpenLayers visibility:
  `AbstractGVLayer` applies the configured value on that transition. Inspect the store directly when
  testing initial collapsed state, without expanding groups or requiring hidden child boxes to render.
- The [annotation fixture](../../docs/app/testing/test-catalog.md#211-esri-dynamic--lifecycle) resolves service
  layer `1` as a `GVGroupLayer` containing annotation sublayers, not a `GVEsriDynamic` leaf; toggle the group
  when testing visibility of the configured entry. Its registration callback receives an
  `EsriDynamicLayerEntryConfig` before the loaded entry is replaced by a group.

- Data-table global-filter UI checks must edit the search input: `useGlobalFilter` initializes local state
  from the store and subsequently writes local changes back, but does not consume later programmatic store changes.
  Target `.data-table-filter-map input` for the map-filter switch rather than any disabled switch in the map.

Read the canonical [gotchas](../../docs/app/testing/test-templates.md#gotchas--pitfalls).
Source boundaries most likely to produce misleading tests:

- `setMapZoomLevel` returns void; await controller zoom when completion matters.
- Fullscreen view-restoration tests use `map.renderSync()` to process view changes and `moveend`; do not await
  `waitForRender()` there, since its `rendercomplete` event also depends on map sources finishing loading.
  Simulated resizes and cleanup must pair `View.setViewportSize()` with `Map.setSize()`: the latter alone
  does not update the View's fit viewport. A stale fullscreen viewport can make later Geolocator fits zoom
  too tightly even when `map.getSize()` reports the restored size.
- Share URL tests use enabled Map 4 in the map-functions suite and disabled Map 6 in its own map-config suite.
  Share dialogs are body portals with a
  shared title ID, so modal tests run after page exclusivity and retain their dialog for Cancel/exit cleanup.
  The multiline URL field has an aria-hidden sizing textarea; exclude it when reading the URL.
  Clipboard copying and new-tab restoration remain manual in the [Share URL checklist](../../docs/programming/release-testing/01-global.md#share-url).
- Before testing focus/blur behavior, verify `document.hasFocus()`; if false, bring the browser document to the foreground.
  A background document can update `activeElement` without firing the focus/blur events being tested.
- Keep the real pointer off the test maps during multi-viewer focus runs: when a viewer is not in keyboard mode,
  `MapViewer` focuses its map target on `mouseenter`, or on the first genuine `mousemove` after it while keyboard-placed
  focus (`:focus-visible`) is held elsewhere, so moving the mouse over a map mid-run steals focus.
- App-bar panels autofocus Close after the opening transition unless a new competing focus owner has taken over.
  Wait for Close focus when a test needs settled panel entry; React idle and CSS transition completion do not
  signal completion of the delayed autofocus job.
- In overlay tests, retain the dialog and close-control references for finalization before awaiting initial focus.
  A focus-settlement timeout must not prevent cleanup from closing an already mounted overlay.
- Query visibility is parent visibility plus current OL resolution limits; a hidden/out-of-range result is empty, not an error.
- GeoChart starts hidden without configured charts. Tests registering charts dynamically must use `geoChartController.addChart`
  and call `uiController.showTabButton('geochart')`, matching layer-creator registration; changing the chart store alone does not show the tab.
- Layer visibility DOM checks must pass the Layers panel's `containerType` to `DomHelper.getVisibleButton` and
  `getVisibleButtonVisibility`; suffix-only row matching can select another panel's entry.
- Cross-panel visibility tests must distinguish cached feature data from rendered content: hidden Data Table
  and Details entries are non-interactive, selection/content clears, and showing restores availability rather
  than automatically selecting the layer. Use `DomHelper.getPanelLayerListButton` with a scoped container,
  and a positive rendered-map hit baseline. See [the release scenarios](../../docs/programming/release-testing/01-global.md#cross-panel-layer-visibility).
  A direct Details query does not guarantee selection: wait for an available row without requiring
  `selected: true`, click it, then wait for selection. Compact app-bar Details suppresses hidden rows
  while its right pane is open; assert row absence there rather than waiting for the footer's
  non-interactive hidden entry.
- MUI's automatic icon `data-testid` attributes are development-only. The Layers visibility toggle explicitly supplies
  its icon IDs so `getVisibleButtonVisibility` also works in production; keep those props when changing the icons.
- Prefer `waitForLayerToGetRegistered`; polling is fallback only when no event exists.
- Geolocator live tests must finish the hook's mount/language-driven request before starting a debounced
  input request; a loading indicator by itself does not identify which request completed. Clear and restore
  the incoming input, filters, language and panel state. See [the release scenarios](../../docs/programming/release-testing/01-global.md#geolocator--search).
  For language refreshes, wait for changed result labels: a cached response can finish its progress-bar
  transition before `setLanguage()` returns. Restore language while results remain displayed, then restore input.
  Result Tab-order tests must enable keyboard mode first, then restore it: the initial viewer entry guard
  otherwise redirects Tab to skip links. Synthetic Tab does not execute native focus movement; validate
  tab-stop ordering and allowed events in the suite, and use real browser Tab/Shift+Tab for integration checks.
- MUI Select menus remain mounted during their exit transition. Resolve the requested Geolocator filter
  through its combobox's `aria-controls`, and wait for menu removal after selecting an option before
  opening the next filter; otherwise the exiting province menu can be mistaken for the type menu.
- Live postal searches can return nearby place labels without repeating the postal code, and service coverage
  varies. Check shared `cleanPostalCode` normalization separately from location labels; use a verified service
  query and reject service errors instead of accepting them as empty results.
- Map recreation must reassign both viewer and controllers. GeoView suites bind the API's current map to themselves
  and their testers at launch, before eligibility checks. `replaceMap()` emits a replacement event that synchronizes
  the owning suite and its testers immediately. Do not retain controller locals across replacement.
  See [test isolation](../../docs/app/testing/creating-tests.md#test-isolation). Overrides use `null` to remove keys.
- Guard async result-set handlers when removal can delete the entry before settlement.
- Instance cleanup/helpers differ from LayerTester static assertions requiring mapId.

### Coverage Review — Mapping Changed Code to Tests

AI-specific workflow for TestCreator Mode 2. Classifications/templates are canonical in
[Test Classification](../../docs/app/testing/test-templates.md#test-classification).

| Changed source                                       | Review destination                                                                  |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Exported utilities / validation / API return values  | Group 1: CoreTester, Utilities*Tester, ConfigTester                                 |
| Layer class/config/rendering/legend/query/layer sets | Group 2: ConfigTester + LayerTester lifecycle/query/legend as applicable            |
| MapController / shared zoom/projection/center        | Group 3: MapTester (sequential)                                                     |
| Dedicated Details/Data Table panel behavior         | Group 4: matching panel tester                                                     |
| Map-scoped guide/app-bar/footer-bar/UIController    | Group 3: MapTester                                                                 |
| Geochart/swiper/time-slider/drawer/other plugin      | Group 5: guarded plugin tester; confirm an existing suite before inventing a tester |
| Keyboard focus and cross-panel accessibility/UX     | Group 6: A11yUxTester (`suite-a11y-ux`)                                              |
| LayerController methods                              | Classify by behavior: lifecycle (2), map state (3), panel state (4)                 |
| Bug fix                                              | Reproduce the smallest failing behavior in its corresponding group                  |

Read changed source and existing tests before proposing coverage. Inspect observable state/DOM/controller
effects, not just new method names. Include happy path, boundary, failure and cleanup where meaningful.
Prefer deterministic utility/config coverage before service-dependent lifecycle tests; do not misclassify
all controller methods as map interactions.

Report **Missing Test Coverage Report** with branch/base and files analyzed. Group findings 1–6;
for each include source path/symbol, changed behavior, existing coverage gap, proposed tester/test cases,
and priority (determinism, risk, service/plugin prerequisites). Ask which proposals to implement when
the request is review-only; keep manual gaps in [release-testing.md](release-testing.md#mode-3-workflow--manual-release-testing-review).
