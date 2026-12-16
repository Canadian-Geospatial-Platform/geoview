# 19b — Store Verification

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: none. Each section names its configuration (load navigator configs in the [Demos Navigator](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html)) or demo page.

Consolidated Zustand store state assertions. All tests in this file verify specific store property values in the browser's React Developer Tools and are **automation candidates** — they should eventually be fully covered by the automated test suite (`geoview-test-suite`).

## How to Inspect the Store

Each map's store is mounted for inspection by `simple-zustand-devtools` under the name `getViewStore-<mapId>`. This is automatic on `localhost`; on other hosts it needs the local storage key below.

1. Set `GEOVIEW_DEVTOOLS = 1` in localStorage (Application → Local Storage), then reload the page
2. Open browser DevTools → React Developer Tools → **Components** tab
3. Select the `getViewStore-<mapId>` component (e.g., `getViewStore-mapWM`)
4. Navigate to the store path listed in the "Store Path" column below

Layer state is a tree: `layerState.legendLayers` holds the root layers, and each entry has a `layerPath` and a `children` array. "Legend layer for the path" below means the entry whose `layerPath` matches.

---

## Layer State

Config: `configs/navigator/layers/all-layers.json`, except where a row names another configuration.

> The opacity restore after a layer highlight is owned by [19 — Highlight & Opacity Restore](programming/release-testing/19-integration-flows.md#highlight-amp-opacity-restore); check `opacity` on the same legend layers while running it.

| Test                          | Description                               | Steps                                                                                                                                                            | Store Path                                                                 | Expected Value                                                                                                                                                                                                                                                                                                               | Auto |
| ----------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| controls.table disabled       | Table control propagates to store         | 1. Load `demos/24b-initial-settings-states-controls.json` and find **OGC WMS - Controls opacity/table/visibility off** (`initialSettings.controls.table: false`) | `layerState.legendLayers` → legend layer for the path → `controls.table`   | `false`. Automated in `testConfigDisabledDataTableShortcut` (suite-data-table)                                                                                                                                                                                                                                               | A    |
| inVisibleRange updates        | Zoom range reflected in store             | 1. Zoom outside a layer's visible range<br>2. Zoom back inside                                                                                                   | `layerState.legendLayers` → legend layer for the path → `inVisibleRange`   | `false` when out of range, `true` when in range                                                                                                                                                                                                                                                                              | C    |
| layerFilterClass after toggle | Class filter updates on visibility toggle | 1. Toggle style classes on/off in Legend or Layers panel                                                                                                         | `layerState.legendLayers` → legend layer for the path → `layerFilterClass` | SQL filter string matching visible classes (e.g., `"status" = 'active' OR "status" = 'pending'`). The store value after a controller toggle is checked by `testAddEsriDynamicClassFilterCheck`, `testAddEsriFeatureClassFilterCheck` and `testAddWMSCitiesClassFilterCheck` (suite-layer-functions); the UI toggle is manual | C    |

## Data Table State

Config: `configs/navigator/layers/all-layers.json`

| Test                           | Description                  | Steps                                                            | Store Path                                                            | Expected Value                                                      | Auto |
| ------------------------------ | ---------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- | ---- |
| allFeaturesDataArray populated | Store has feature data       | 1. Open data table for a layer                                   | `dataTableState.allFeaturesDataArray`                                 | Array contains entries for each layer with feature data             | C    |
| rowsFilteredRecord count       | Filtered count matches UI    | 1. Apply a column filter in data table                           | `dataTableState.layersDataTableSetting[layerPath].rowsFilteredRecord` | Value matches the filtered row count displayed in the table toolbar | C    |
| mapFilteredRecord boolean      | Filter map state stored      | 1. Turn the **Filter map** switch ON                             | `dataTableState.layersDataTableSetting[layerPath].mapFilteredRecord`  | `true`                                                              | C    |
| tableFilters populated         | Map filter expression stored | 1. Apply a column filter<br>2. Turn the **Filter map** switch ON | `dataTableState.tableFilters[layerPath]`                              | Contains the filter expression string for that layer path           | C    |

## Time Slider State

Config: `configs/navigator/demos/11-package-time-slider.json`

| Test                    | Description                | Steps                                          | Store Path                                            | Expected Value                                         | Auto |
| ----------------------- | -------------------------- | ---------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------ | ---- |
| sliderFilters populated | Filter string in store     | 1. Move the time slider to a specific time     | `timeSliderState.sliderFilters`                       | Contains the time filter string for the active layer   | C    |
| timeSliderLayers config | Layer time config in store | 1. Load a time-aware layer                     | `timeSliderState.timeSliderLayers`                    | Range, type, min/max, and current values are correct   | C    |
| Values update on drag   | Store updates with slider  | 1. Move the slider<br>2. Re-check store values | `timeSliderState.timeSliderLayers.[layerPath].values` | Store values update to reflect the new slider position | C    |

## UI State

Page: [add-layers.html](https://canadian-geospatial-platform.github.io/geoview/public/add-layers.html) (no layers at start; use the GeoCore layers listed in [19 — Dynamic Footer Tab Lifecycle](programming/release-testing/19-integration-flows.md#dynamic-footer-tab-lifecycle)). Footer tabs exist from the configuration; a tab is shown or hidden through `uiState.hiddenTabs`, which starts as `["data-table", "time-slider", "geochart"]`.

| Test                        | Description                  | Steps                                      | Store Path           | Expected Value                                 | Auto |
| --------------------------- | ---------------------------- | ------------------------------------------ | -------------------- | ---------------------------------------------- | ---- |
| Footer tabs after add layer | Tabs reflect loaded plugins  | 1. Add a geochart + time-aware layer       | `uiState.hiddenTabs` | No longer contains `geochart` or `time-slider` | C    |
| Footer tabs after remove    | Tabs update on layer removal | 1. Remove all geochart + time-aware layers | `uiState.hiddenTabs` | Contains `geochart` and `time-slider` again    | C    |
