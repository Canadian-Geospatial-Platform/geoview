# 27 — Automation Candidates

Tests from this release plan that are good candidates to add to the automated `geoview-test-suite`. These are tests that can be verified programmatically without visual inspection.

[Test Catalog](testing/automated/test-catalog.md) is the inventory of automated tests. This page only maps release-plan checks to that coverage and tracks what is still open.

Use the **TestCreator** agent to generate the actual test code.

## Priority Legend

| Priority | Meaning                                                           |
| -------- | ----------------------------------------------------------------- |
| **P1**   | High — deterministic, no visual check needed, catches regressions |
| **P2**   | Medium — some setup needed, but automatable                       |
| **P3**   | Low — possible to automate but complex or low regression risk     |

## Status Legend

| Status                      | Meaning                                                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| ~~Struck through~~, ✅ Done | A registered test checks the behaviour. The Notes column names the tester method and suite ID.                          |
| Open                        | No registered test checks the behaviour yet. When Notes say **Partly covered**, they name the test and what is missing. |
| Not recommended             | Keep as a manual check. See [Not Recommended for Automation](#not-recommended-for-automation).                          |

---

## Already Automated (No Action Needed)

These tests from the release plan are already covered by the existing test suite. Suite names are the IDs used in the test-suite plugin configuration:

| Release Plan Item                  | Existing Test                                                          |
| ---------------------------------- | ---------------------------------------------------------------------- |
| North arrow rotation (LCC)         | `suite-map` → `testMapRotation('lcc-bearing')`                         |
| Map pan/zoom/click marker gestures | `suite-map` → `testMapInteraction(...)`                                |
| Projection switch                  | `suite-map` → `testSwitchProjectionAndExtent`                          |
| Map zoom                           | `suite-map` → `testMapZoom`                                            |
| Zoom to extent                     | `suite-map` → `testZoomToExtent`                                       |
| Basemap create/switch              | `suite-map` → `testCreateAndSetBasemap`                                |
| Language switch                    | `suite-map` → `testSetLanguage`                                        |
| Footer/app bar tabs                | `suite-map` → `testFooterBarSelectTab`, `testAppBarSelectTab`          |
| Non-queryable layer not in details | `suite-layer-functions` → `testNonQueryableLayerNotInDetails`          |
| Hoverable state                    | `suite-layer-functions` → `testLayerHoverableState`                    |
| Static map no interaction          | `suite-map-config` → `testStaticMapBlocksInput`                        |
| Overview map show/hide on zoom     | `suite-map-config` → `testOverviewMapHideOnZoom`                       |
| Overview map + projection          | `suite-map-config` → `testOverviewMapHideOnZoomWithReprojection`       |
| Overview map present/absent        | `suite-map-config` → `testOverviewMapPresent`, `testOverviewMapAbsent` |
| Initial settings states            | `suite-map-config` → `testInitialSettingsState*`                       |
| Initial settings controls          | `suite-map-config` → `testInitialSettingsControlsAllFalse`             |
| Opacity cascading                  | `suite-map-config` → `testInitialSettingsOpacityCascading*`            |
| View settings zoom constraints     | `suite-map-config` → `testViewSettingsZoomConstraints`                 |
| Initial view layerIds set extent   | `suite-map-config` → `testInitialViewLayerIdsSetExtent`                |
| Config defaults (footer/app/nav)   | `suite-map-config` → `testNoFooterBar*`, `testEmptyNavBar*`            |
| Data table appBar/footerBar tab    | `suite-map-config` → `testDataTableSelectedTab*`                       |
| Error layer loading                | `suite-layer` → bad-URL and GeoCore error tests                        |
| Settings cascade to sublayers      | `suite-config` → `testSettingsCascadeToSublayers`                      |
| Swiper lifecycle                   | `suite-swiper` → `testSwiperLifecycle`                                 |
| Representative layer additions     | Existing `suite-layer` coverage                                        |
| Utility functions                  | Existing `suite-utilities` coverage                                    |

---

## Recommended New Automated Tests

### Map & Projection (suite-map / suite-map-config)

| #   | Test                                                                                            | Priority | Notes                                                                                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | ~~**North pole visibility by projection** — Check the pole in EPSG:3978, 3857, and 3573~~       | P1       | ✅ Done — `suite-map` → `testNorthPoleAndArrow`                                                                                                                                                                |
| 2   | ~~**North arrow direction after rotation** — Check arrow direction after rotation~~             | P1       | ✅ Done — `suite-map` → `testMapRotation`                                                                                                                                                                      |
| 3   | **Zoom constraints enforcement** — Set zoom beyond min/max, verify clamping                     | P1       | Already partially covered; add explicit clamp verification                                                                                                                                                     |
| 4   | **Max extent override** — Load unrestricted config, verify extent is larger than default        | P2       | Compare `mapViewer.getExtent()` with default                                                                                                                                                                   |
| 5   | **Zoom to layer extent** — Trigger zoom-to-layer, verify resulting extent contains layer bounds | P2       | **Partly covered** — `LayerTester.testZoomExtentWithOneFeature` (`suite-layer-functions`) calls `layerController.zoomToLayerExtent()` but checks only the layer bounds; still compare the map extent with them |

### Config Validation (suite-config)

| #   | Test                                                                                                       | Priority | Notes                                                                                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7   | ~~**Duplicate geocore UUID** — Load config with duplicate UUID, verify `orderedLayers` has suffix~~        | P1       | ✅ Done — `ConfigTester.testDuplicateGeoCoreLayerIdsAreSuffixed` in `suite-config` (checks the suffixed IDs after config prevalidation, not the store)                                                |
| 8   | **Invalid `geoviewLayerType`** — Load config with wrong type, verify error reported, basemap still renders | P1       | **Partly covered** — `ConfigTester.testInvalidGeoviewLayerTypeIsFiltered` (`suite-config`) checks `LayerInvalidGeoviewLayerTypeError` and that a valid entry is kept; the basemap check is still open |
| 9   | ~~**Partial layer loading** — Load config with bad sublayer, verify valid sublayers load~~                 | P1       | ✅ Done — `LayerTester.testAddEsriDynamicMissingSublayerKeepsValidSibling` in `suite-layer` (valid sibling `loaded`, missing sublayer `error`)                                                        |
| 10  | **Empty `listOfLayerEntryConfig`** — Load config with empty array, verify no crash                         | P2       | Config creation + validation                                                                                                                                                                          |
| 11  | **Non-supported geocore format** — Add UUID that resolves to unsupported format, verify error              | P2       | Error handling check                                                                                                                                                                                  |

### Layers (suite-layer)

| #   | Test                                                                                                         | Priority | Notes                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------- |
| 12  | **Layer reorder** — Reorder layers, verify `orderedLayers` store updates                                     | P1       | Call reorder API, check store                                                          |
| 13  | ~~**Group opacity cascading** — Set group to 50%, verify children capped~~                                   | P1       | ✅ Done — `LayerTester.testSetLayerOpacity` in `suite-layer-functions`                 |
| 14  | **Toggle all visibility with error sublayers** — Toggle all on group with error child, verify no crash       | P1       | Catch errors during toggle                                                             |
| 15  | ~~**Parent visible false, child visible true** — Verify child `getVisibleIncludingParents()` returns false~~ | P1       | ✅ Done — `LayerTester.testSetLayerVisibleIncludingParents` in `suite-layer-functions` |
| 16  | **Style class filter after toggle** — Toggle style items, verify `layerFilterClass` in store                 | P1       | Store check after visibility toggle                                                    |
| 17  | **Layer `inVisibleRange` at zoom boundaries** — Zoom in/out of range, verify flag                            | P2       | Check `isInVisibleRange()` after zoom                                                  |
| 18  | **Add duplicate layer rejected** — Add same UUID twice, verify rejection                                     | P2       | Check for error/rejection response                                                     |
| 19  | **Layer name resolution** — Verify `getLayerNameCascade()` returns non-empty for all layers                  | P2       | Iterate loaded layers, check name                                                      |

### Data Table (suite-data-table)

| #   | Test                                                                                         | Priority | Notes                                                                       |
| --- | -------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------- |
| 20  | **Data table filter by map extent** — Enable map filter, verify store `tableFilters` updates | P2       | Store-based verification                                                    |
| 21  | ~~**Data table column filter** — Apply filter, verify `rowsFilteredRecord` count~~           | P2       | ✅ Done — `DataTableTester.testCitiesNameFilterCount` in `suite-data-table` |
| 22  | **Table reflects class filter** — Toggle classes, verify table row count changes             | P2       | Combine layer visibility + table check                                      |

### Time Slider (suite-time-slider)

| #   | Test                                                                                                | Priority | Notes                             |
| --- | --------------------------------------------------------------------------------------------------- | -------- | --------------------------------- |
| 23  | **Time slider auto-creation from geocore** — Load geocore with time metadata, verify slider creates | P1       | Check `timeSliderLayers` in store |
| 24  | **Time filter store update** — Move slider, verify `sliderFilters` in store updates                 | P2       | Programmatic slider value change  |

### Highlight & Opacity (suite-map)

| #   | Test                                                                                            | Priority | Notes                               |
| --- | ----------------------------------------------------------------------------------------------- | -------- | ----------------------------------- |
| 25  | **Highlight + opacity restore** — Set opacities, highlight, unhighlight, verify restored values | P1       | Snapshot/restore pattern validation |

### Error Recovery (suite-layer)

| #   | Test                                                                                     | Priority | Notes                             |
| --- | ---------------------------------------------------------------------------------------- | -------- | --------------------------------- |
| 26  | **Reload error layer stays in error** — Load bad URL, attempt reload, verify still error | P2       | Status check after reload attempt |

### New Layer Types (suite-layer)

| #   | Test                                                                                         | Priority | Notes                                                                                                    |
| --- | -------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| 27  | **Vector Tiles layer load** — Add vector tile layer, verify renders with Mapbox GL style     | P1       | Addition is covered; rendered style still needs verification                                             |
| 28  | **WMTS layer load** — Add WMTS layer, verify GetCapabilities parsed and tiles render         | P1       | Addition is covered; rendered tiles still need verification                                              |
| 29  | **GeoPackage layer load** — Add GeoPackage layer, verify features render with nested groups  | P2       | Local file format, nested group testing                                                                  |
| 30  | **Static Image layer load** — Add static image layer, verify image renders at correct extent | P2       | Simple layer, easy to automate                                                                           |
| 31  | **XYZ Tiles layer load (success)** — Add XYZ tile layer, verify tiles render                 | P2       | `LayerTester.testAddXYZTilesOSM` (`suite-layer`) covers addition; rendered tiles still need verification |
| 32  | **Shapefile layer load** — Add zipped shapefile, verify features render                      | P2       | ZIP-based unique load path                                                                               |

### Share & Notifications (suite-map or new suite)

| #   | Test                                                                                                         | Priority | Notes                                                                                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 33  | ~~**Share URL encode/decode** — Generate share URL, verify parameters (p, z, c, b, keys) are correct~~       | P1       | ✅ Done — `MapTester.testShareUrl('state')` and `testShareUrl('layers')` in `suite-map` (checks the generated URL; loading it is not checked)                                                   |
| 34  | ~~**Notification stacking** — Generate same error multiple times, verify count increments (not duplicated)~~ | P2       | ✅ Done — `MapTester.testNotificationPanel('stacking')` in `suite-map`                                                                                                                          |
| 35  | **Data table column visibility toggle** — Hide/show columns, verify store `columnVisibility` updates         | P2       | **Partly covered** — `DataTableTester.testAddGeoJsonCheckDataTablePopulated` (`suite-data-table`) checks that hiding columns updates `columnVisibilityRecord`; showing them again is still open |
| 36  | ~~**Geolocator search + zoom** — Search for location, verify map zooms to result extent~~                    | P2       | ✅ Done — `MapTester.testGeolocatorResultZoom` in `suite-map`                                                                                                                                   |

### Fullscreen & DOM State (suite-map or suite-map-config)

| #   | Test                                                                                                | Priority | Notes                                                          |
| --- | --------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------- |
| 37  | **Panel fullscreen DOM** — Open panel, trigger fullscreen, check DOM element dimensions vs viewport | P2       | DOM size check: `element.offsetHeight` vs `window.innerHeight` |
| 38  | **Viewer fullscreen DOM** — Trigger viewer fullscreen, check `document.fullscreenElement` is set    | P2       | Browser fullscreen API check                                   |

### Basemap Store State (suite-map-config)

| #   | Test                                                                                                                  | Priority | Notes                                              |
| --- | --------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------- |
| 39  | **Basemap labeled/shaded config** — Create map with `labeled: false`, verify store basemap state has `labeled: false` | P1       | Store check via `getStoreMapBasemapOptions(mapId)` |
| 40  | **Basemap persists across projection** — Switch projection, verify store `basemapId` unchanged                        | P1       | Store check after `mapController.setProjection()`  |
| 41  | **TLS/SL config basemap state** — Load TLS/SL configs, verify store has correct labeled/shaded values                 | P1       | `createMapFromConfigFast` + store assertion        |

### Navbar DOM Checks (suite-map-config or suite-map)

| #   | Test                                                                                                              | Priority | Notes                                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 42  | **Navbar button presence** — Load config, check DOM for each expected button element                              | P1       | Query `queryGVSelector(mapId, …)` / `getGVElementById(mapId, …)` for button class/id per button type                                                           |
| 43  | ~~**Zoom via API** — Call `mapController.zoomMap()`, verify store zoom changes~~                                  | P1       | ✅ Done — `MapTester.testMapZoom` in `suite-map`                                                                                                               |
| 44  | ~~**Home button zoom/center** — Pan/zoom away, call `zoomToInitialExtent()`, verify store matches initial~~       | P1       | ✅ Done — duplicate of #95 (`MapConfigTester.testViewSettingsHomeButtonNavigatesToHomeView` in `suite-map-config`)                                             |
| 45  | ~~**Rotation via API** — Call `mapController.rotate()` with an angle in radians, verify the rotation is applied~~ | P1       | ✅ Done — `MapTester.testMapRotation('polar-rotation')` in `suite-map` (checks the rendered map transform; the store `rotation` value is not checked)          |
| 46  | ~~**Projection via API** — Call `mapController.setProjection(3857)`, verify store projection = 3857~~             | P1       | ✅ Done — `MapTester.testSwitchProjectionAndExtent` (calls `setProjection()`) and `testProjectionRendering(3857)` (checks the store projection) in `suite-map` |

### Projection & Rotation Store Checks (suite-map)

| #   | Test                                                                                               | Priority | Notes                                                                                                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 47  | **3 projections load** — Create maps in 3978, 3857, 3573, verify store projection matches for each | P1       | **Partly covered** — `MapTester.testProjectionRendering(3978 / 3857 / 3573)` (`suite-map`) switches one map between the projections and checks the store; creating a map in each projection is still open |
| 48  | ~~**Rotation reset to 0** — Rotate, reset, verify store rotation = 0~~                             | P1       | ✅ Done — `MapTester.testMapRotation('reset')` in `suite-map` (clicks Reset and checks the view rotation, not the store)                                                                                  |

### Legend Controls (suite-map or new suite)

| #   | Test                                                                                                              | Priority | Notes                                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------- |
| 49  | **Collapse all legend entries** — Call `layerController.setAllLayerCollapsed(true)`, verify store collapsed state | P1       | Store check via `getStoreLayerLegendCollapsedSet(mapId)`                          |
| 50  | **Expand all legend entries** — Call `layerController.setAllLayerCollapsed(false)`, verify store collapsed state  | P1       | Store check via `getStoreLayerLegendCollapsedSet(mapId)`                          |
| 51  | **Toggle all layer visibility off** — Toggle all visibility off, verify store visibility for each layer is false  | P1       | Store check per layer path                                                        |
| 52  | **Toggle all layer visibility on** — Toggle all visibility on, verify store visibility for each layer is true     | P1       | Store check per layer path                                                        |
| 53  | ~~**Toggle single layer visibility** — Call `setOrToggleLayerVisibility()`, verify store updates~~                | P1       | ✅ Done — `LayerTester.testSetOrToggleLayerVisibility` in `suite-layer-functions` |
| 54  | **Zoom to layer extent from legend** — Call `mapController.zoomToExtent()` with layer bounds, verify map extent   | P2       | Overlaps with #5; legend-specific entry point                                     |
| 55  | **Class count DOM text** — Load layer with style classes, verify DOM text shows "y of x classes"                  | P1       | DOM `textContent` check on subtitle element                                       |
| 56  | **Toggle style class off updates filter** — Toggle one class off, verify `layerFilterClass` store updates         | P1       | Overlaps with #16; call `toggleItemVisibility()` + store check                    |
| 57  | **Toggle all style classes off** — Toggle all classes off, verify filter excludes all and count shows "0 of x"    | P1       | Store filter check + DOM count text                                               |
| 58  | **Toggle all style classes on** — Toggle all back on, verify filter is cleared and count shows "x of x"           | P1       | Store filter check + DOM count text                                               |

### Layers Panel (suite-layer or suite-map)

| #   | Test                                                                                                                               | Priority | Notes                                                                                                                       |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| 59  | **Reorder layer store check** — Call `layerController.reorderLayer()`, verify store `orderedLayers` updates                        | P1       | Store check pre/post reorder                                                                                                |
| 60  | **Reorder with groups** — Reorder a group layer, verify child paths remain under parent in `orderedLayers`                         | P1       | Store `orderedLayers` hierarchy check                                                                                       |
| 61  | **Collapse/Expand all layers panel** — Call `setAllLayerCollapsed()`, verify store collapsed state                                 | P1       | Same API as legend #49-50; layers panel shares ToggleAll                                                                    |
| 62  | ~~**Toggle layer visibility** — Call `setOrToggleLayerVisibility()`, verify store visibility updates~~                             | P1       | ✅ Done — duplicate of #53; `LayerTester.testSetOrToggleLayerVisibility` also checks the Layers panel visibility control    |
| 63  | **Toggle all on group** — Toggle all children visibility on a group, verify store per child                                        | P1       | Store visibility check per child path                                                                                       |
| 64  | **Toggle all with error sublayers** — Toggle all on group with error child, verify no crash, valid children toggle                 | P1       | Error child skipped, valid children store check                                                                             |
| 65  | **Add duplicate geocore UUID** — Call `addGeoviewLayerByGeoCoreUUID()` twice with same UUID, verify rejection                      | P1       | Overlaps with config #7; add-layer entry point                                                                              |
| 66  | **Type dropdown count** — Check DOM for layer type dropdown options, verify 16+ types listed                                       | P1       | DOM option count check                                                                                                      |
| 67  | ~~**Data Table shortcut (footer tab)** — Click shortcut with `data-table` in footerBar, verify active tab switches to data-table~~ | P1       | ✅ Done — `DataTableTester.testLayersToDataTableShortcut` in `suite-data-table`                                             |
| 78  | **Data Table shortcut button presence** — Verify button DOM exists for layer registered in `datatableSettings` store               | P1       | DOM `getElementById(mapId-footerBar-table-details)` + store `datatableSettings`                                             |
| 68  | **Zoom to layer extent** — Call `mapController.zoomToExtent()` for a layer, verify store extent                                    | P2       | Overlaps with #5 and legend #54                                                                                             |
| 69  | **Remove layer** — Call `layerController.deleteLayer()`, verify layer path removed from store                                      | P1       | Store `orderedLayers` no longer contains path                                                                               |
| 70  | ~~**Group opacity capping** — Set group opacity to 50%, verify children `getOpacity()` ≤ 0.5~~                                     | P1       | ✅ Done — duplicate of #13 (`LayerTester.testSetLayerOpacity` in `suite-layer-functions`)                                   |
| 71  | **Nested group opacity** — Set parent 50%, child group 80%, verify child effective = 50%                                           | P1       | `Math.min(parent, child)` capping verification; `testSetLayerOpacity` uses only one group level                             |
| 72  | ~~**Toggle child visibility from right panel** — Call `setOrToggleLayerVisibility()` on child, verify store~~                      | P1       | ✅ Done — `LayerTester.testSetOrToggleLayerVisibility` in `suite-layer-functions` (the fixture layer is a child of a group) |
| 73  | **Toggle style class from layers panel** — Toggle style item, verify `layerFilterClass` store                                      | P1       | Overlaps with legend #56; layers panel entry point                                                                          |
| 74  | **Style class count from layers panel** — Verify DOM subtitle shows "y of x classes"                                               | P1       | Overlaps with legend #55; layers panel DOM check                                                                            |
| 75  | **inVisibleRange store check** — Zoom in/out of layer's range, verify `isInVisibleRange()` returns correct boolean                 | P1       | `setMapZoomLevel()` + `isInVisibleRange()` check                                                                            |
| 76  | ~~**Vector tile projection warning** — Switch projection with vector tile layer loaded, verify notification emitted~~              | P1       | ✅ Done — duplicate of #98 (`MapTester.testVectorTileProjectionWarning` in `suite-map`)                                     |

### Details Panel (suite-details or suite-map)

| #   | Test                                                                                                                                       | Priority | Notes                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------- |
| 79  | ~~**Clear all highlights** — Call `clearHighlightsUnchecked()`, verify no highlighted features remain on the map~~                         | P1       | ✅ Done — `testClearAllHighlights` in `suite-details`                                              |
| 80  | ~~**Non-queryable layer excluded** — Load config with `queryable: false`, query map, verify layer not in results~~                         | P1       | ✅ Done — `testNonQueryableLayerNotInDetails` in `suite-layer-functions`                           |
| 81  | ~~**Zoom to feature** — Trigger zoom-to-feature on a query result, verify map extent changes~~                                             | P2       | ✅ Done — `testZoomToFeatureBoundAndPan` and `testZoomToFeatureWithPanelOffset` in `suite-details` |
| 82  | ~~**nameField as label** — Query a layer with configured `nameField`, verify feature label matches the field value~~                       | P2       | ✅ Done — `testNameFieldAsLabel` in `suite-map-config`                                             |
| 117 | ~~**Summary false hides field** — Query a layer with `outfields[].summary: false`, verify field excluded from result features' fieldInfo~~ | P1       | ✅ Done — `testSummaryFalseHidesField` in `suite-map-config`                                       |
| 118 | ~~**Field alias renames field** — Query a layer with `outfields[].alias`, verify field label uses alias instead of raw name~~              | P1       | ✅ Done — `testFieldAliasRenamesField` in `suite-map-config`                                       |

### Data Table (suite-data-table)

| #   | Test                                                                                                                               | Priority | Notes                                                                                                                                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 83  | ~~**Row count matches store** — Open data table, verify displayed row count matches `allFeaturesDataArray` length for that layer~~ | P1       | ✅ Done — `DataTableTester.testAddCommemorativeCheckDataTablePopulated()` (600 features in the store and in the rendered summary)                                                 |
| 84  | ~~**geoviewID column hidden by default** — Check store `columnVisibilityRecord.geoviewID === false`~~                              | P1       | ✅ Done — `DataTableTester.testAddGeoJsonCheckDataTablePopulated()`                                                                                                               |
| 85  | ~~**Filter by extent unavailable for Esri Dynamic** — Select Esri Dynamic layer, verify filter toggle absent/disabled~~            | P1       | ✅ Done — `DataTableTester.testFilterByExtentUnavailableForEsriDynamic()`                                                                                                         |
| 86  | **Clear filters resets state** — Apply column filter, click Clear, verify store `columnFiltersRecord` is empty                     | P1       | **Partly covered** — `DataTableTester.testAddCommemorativeCheckDataTablePopulated()` sets and clears `columnFiltersRecord` through the controller; the Clear button is still open |
| 87  | **tableFilters store on apply** — Turn the **Filter map** switch ON, verify `tableFilters[layerPath]` store contains filter string | P1       | Store check after `dataTableController.applyMapFilters()`                                                                                                                         |
| 88  | ~~**Apply-to-map disabled during global search** — Set global search text, verify `mapFilteredRecord` toggle disabled~~            | P1       | ✅ Done — `DataTableTester.testAddGeoJsonCheckDataTablePopulated()` (DOM disabled check)                                                                                          |
| 89  | **layerFilterClass reflected in table** — Toggle style classes off, verify store `layerFilterClass` affects table                  | P1       | Overlaps with legend #56; table perspective                                                                                                                                       |
| 90  | ~~**allFeaturesDataArray populated** — Open data table, verify store array has entries~~                                           | P1       | ✅ Done — `DataTableTester.testAddGeoJsonCheckDataTablePopulated()` and `testAddCommemorativeCheckDataTablePopulated()`                                                           |
| 91  | ~~**rowsFilteredRecord count** — Apply filter, verify `layersDataTableSetting[layerPath].rowsFilteredRecord` matches count~~       | P1       | ✅ Done — `DataTableTester.testCitiesNameFilterCount()`                                                                                                                           |
| 92  | **mapFilteredRecord boolean** — Turn the **Filter map** switch ON, verify store `mapFilteredRecord === true`                       | P1       | **Partly covered** — `DataTableTester.testAddGeoJsonCheckDataTablePopulated()` checks the `true` default and `setMapFilteredRecord(false)`; toggling the switch is still open     |

### View Settings (suite-map-config)

| #   | Test                                                                                                                                                                                  | Priority | Notes                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------- |
| 94  | ~~**Initial view vs home view** — Load the 28-view-settings-rotation-home config, verify initial zoom = 7 (Ottawa), call `zoomToInitialExtent()`, verify zoom changes to 4 (Canada)~~ | ✅ Done  | Automated: `MapConfigTester.testViewSettingsInitialViewVsHomeView()`         |
| 95  | ~~**Home button navigates to homeView** — After `zoomToInitialExtent()`, verify store center ≈ `[-95, 60]` (homeView coordinates)~~                                                   | ✅ Done  | Automated: `MapConfigTester.testViewSettingsHomeButtonNavigatesToHomeView()` |

### Projection Interactions (suite-map)

| #   | Test                                                                                                                           | Priority | Notes                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------- |
| 98  | ~~**Vector tile projection warning** — Switch projection with VT layer loaded, verify notification emitted and layer removed~~ | ✅ Done  | Automated: `MapTester.testVectorTileProjectionWarning()` |

### Initial Settings (suite-map-config)

| #   | Test                                                                                                                                              | Priority | Notes                                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| 99  | ~~**Remove control enabled** — Load 24b config, verify esriFeature layer has `controls.remove === true` in store~~                                | ✅ Done  | Already covered: `MapConfigTester.testInitialSettingsControlRemoveCascadingToDescendants()`    |
| 100 | ~~**Legend collapsed initial state** — Load 24b config, verify GeoJSON group store `legendCollapsed === true`~~                                   | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsLegendCollapsed()`                              |
| 101 | ~~**Custom opacity 0.7** — Load 24b config, verify esriImage layer `getOpacity() === 0.7`~~                                                       | ✅ Done  | Already covered: `MapConfigTester.testInitialSettingsStateOpacity()` (tests 0.5, same pattern) |
| 102 | ~~**Parent controls cascade to children** — Load 24c config, verify children of geojsonLYR1 inherit `highlight: false, zoom: false` from root~~   | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsControlsCascadeToChildren()`                    |
| 103 | ~~**Group-level override** — Load 24c config, verify each geojsonLYR2 group has different controls inherited by children~~                        | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsControlsGroupOverride()`                        |
| 104 | ~~**OGC Feature initial filter** — Load config with OGC Feature layer, verify `layerFilter` is stored and accessible via `getInitialFilter()`~~   | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsFiltersOgcFeature()`                            |
| 105 | ~~**WFS initial filter** — Load config with WFS layer, verify `layerFilter` is stored and accessible via `getInitialFilter()`~~                   | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsFiltersWfs()`                                   |
| 106 | ~~**Esri Dynamic initial filter** — Load config with Esri Dynamic layer, verify `layerFilter` is stored and accessible via `getInitialFilter()`~~ | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsFiltersEsriDynamic()`                           |
| 107 | ~~**Esri Feature initial filter** — Load config with Esri Feature layer, verify `layerFilter` is stored and accessible via `getInitialFilter()`~~ | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsFiltersEsriFeature()`                           |
| 108 | ~~**GeoJSON initial filter** — Load 24a config, verify filter = `Province = 'Quebec'` in store~~                                                  | ✅ Done  | Automated: `MapConfigTester.testInitialSettingsFilters()`                                      |
| 109 | **Filter reflected in data table** — Load 24a config, open data table, verify row count matches filtered feature count                            | P1       | Store `allFeaturesDataArray` count check against expected                                      |

### Swiper Plugin (suite-swiper)

| #   | Test                                                                                                                               | Priority | Notes                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------- |
| 110 | ~~**Add layer to swiper** — Call `activateForLayer`, verify store `swiperLayerPaths` contains the layer path~~                     | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (activate)      |
| 111 | ~~**Remove layer from swiper** — Call `deActivateForLayer`, verify store `swiperLayerPaths` no longer contains path~~              | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (deactivate)    |
| 112 | ~~**Remove all swiper layers** — Call `deActivateAll`, verify store `swiperLayerPaths` is empty~~                                  | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (deactivateAll) |
| 113 | ~~**Add layer after remove all** — Call `deActivateAll` then `activateForLayer`, verify store has new path~~                       | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (recovery)      |
| 114 | ~~**Set vertical orientation** — Call `setOrientation('vertical')`, verify store `swiperOrientation === 'vertical'`~~              | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (orientation)   |
| 115 | ~~**Set horizontal orientation** — Call `setOrientation('horizontal')`, verify store `swiperOrientation === 'horizontal'`~~        | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (orientation)   |
| 116 | ~~**Switch orientation** — Call `setOrientation('vertical')` then `setOrientation('horizontal')`, verify store updates each time~~ | ✅ Done  | Already covered: `SwiperTester.testSwiperLifecycle()` (sequential)    |

---

## Not Recommended for Automation

These tests require visual inspection, user interaction, or external services that make automation unreliable:

| Test                           | Reason                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------------------- |
| Full screen panel appearance   | Visual check; the DOM size check is candidate #37                                                  |
| Guide content search           | Text search in rendered HTML, fragile                                                              |
| Basemap tile rendering         | Visual check — tiles loaded but appearance subjective                                              |
| Map export image content       | Requires image comparison (pixel-level)                                                            |
| Lightbox images (animated GIF) | Requires visual animation verification                                                             |
| Screen reader output           | Requires assistive technology; keyboard focus and shortcut checks are automated in `suite-a11y-ux` |
| Attribution scroll behavior    | CSS scroll behavior, hard to assert programmatically                                               |
| Drag-and-drop reorder (UI)     | Requires simulating DnD events, fragile                                                            |
| Geochart rendering             | Canvas/SVG chart rendering, visual check                                                           |
| Swiper drag position           | Pixel-level clip verification                                                                      |

---

## How to Create These Tests

Use the **TestCreator** agent:

```text
@TestCreator Create test #10 from the automation candidates list:
"Empty listOfLayerEntryConfig — Load config with empty array, verify no crash"
```

Or for batch creation:

```text
@TestCreator Review the automation candidates in docs/testing/release/27-automation-candidates.md
and create open P2 tests for suite-config
```

Refer to [creating-tests.md](testing/automated/creating-tests.md) for the framework patterns and [test-catalog.md](testing/automated/test-catalog.md) for the existing test inventory.
