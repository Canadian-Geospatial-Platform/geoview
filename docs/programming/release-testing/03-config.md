# 03 — Config Validation

Config parsing, duplicate handling, and error layer behavior.

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-03-config.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-03-config.html) — Map 1 (duplicate UUIDs), Map 2 (error layers: wrong type + bad URL + bad sublayer ID with partial loading), Map 3 (defaults — omits UI), Map 4 (empty arrays, no navBar), Map 5 (duplicate panels across app bar and footer bar)

## Duplicate UUIDs

Config: `configs/navigator/layers/geocore-duplicates.json`

| Test                    | Description                       | Steps                                                                                                                                                                                     | Expected Result                                                                                                                                                                                                                    | Auto |
| ----------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Duplicate geocore UUID  | Same UUID appears twice in config | 1. On Map 1, wait for both layers to load<br>2. In the Layers Navigator (`layers-navigator.html`), load **Duplicate GeoCore Config** (`configs/navigator/layers/geocore-duplicates.json`) | Map 1: both copies appear in the legend and the duplicate's layer path has a `:suffix`. Navigator config: the repeated non-GeoCore layer (`wmsLYR1`) appears once and an error notification reports the duplicate layer identifier | C    |
| GeoCore UUID validation | Duplicate UUIDs are disambiguated | 1. Run `testDuplicateGeoCoreLayerIdsAreSuffixed` in `suite-config`                                                                                                                        | The first UUID remains unchanged; the duplicate gets a unique `:suffix` and corresponding layer path                                                                                                                               | A    |
| Layer paths are unique  | No duplicate paths in store       | 1. On Map 1, click "Show Layer Paths" (or run `cgpv.api.getMapViewer('map1').getMapLayerOrderPaths()` in console)<br>2. Check paths                                                       | All layer paths are unique (duplicate UUID has a `:suffix` appended)                                                                                                                                                               | C    |

> Automated config validation checks duplicate GeoCore UUID suffixing and invalid-type filtering in `suite-config`. The rendered legend and actual ordered map paths remain manual integration checks.

## Duplicate Layer via Add Layer

| Test                | Description           | Steps                                                                                                  | Expected Result                                                                                            | Auto |
| ------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ---- |
| Add same UUID twice | Prevent duplicate add | 1. On Map 1, enter UUID `ccc75c12-5acc-4a6a-959f-ef6f621147b9` in Add Layer after the layer is loaded. | The UI reports a duplicate-UUID error and disables adding another copy; the layer count remains unchanged. | M    |

## Bad Layer ID

| Test                  | Description                 | Steps                                                                                                                                                                       | Expected Result                                                            | Auto |
| --------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---- |
| Non-existing layer ID | Bad sublayer shows as error | 1. Run `testAddEsriDynamicMissingSublayerKeepsValidSibling` in `suite-layer`<br>2. Manual fixture: on Map 2, expand **CESI Partial (bad sublayer 999)** in the Layers panel | Bad sublayer reaches error; valid sibling and root layer load successfully | A    |

> Error layer reload tested in [20 — Edge Cases](programming/release-testing/20-edge-cases.md#error-layer-reload).

## Wrong Layer Type

| Test                     | Description                | Steps                                                                                                                                                | Expected Result                                                                            | Auto |
| ------------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---- |
| Invalid geoviewLayerType | Wrong type is filtered out | 1. Run `testInvalidGeoviewLayerTypeIsFiltered` in `suite-config`<br>2. Manual fixture: Map 2 entry `wrong-type-test` uses the invalid type `geocore` | Invalid type is reported and filtered; the valid GeoCore entry beside it remains in config | A    |

## Error Layer Configs

The suite covers individual bad-URL failures for the layer types marked A below. Static Image and GeoCore tests reproduce the navigator error cases individually; the complete navigator configurations and healthy siblings are not tested together.

| Test                    | Description                           | Steps                                                                                                                                                                  | Expected Result                                                                                                                                         | Auto |
| ----------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Esri Dynamic errors     | Bad URL is handled gracefully         | Run the `suite-layer` Esri Dynamic bad-URL test                                                                                                                        | The layer errors; a valid Esri Dynamic layer is tested separately                                                                                       | A    |
| Esri Feature errors     | Bad URL is handled gracefully         | Run the `suite-layer` Esri Feature bad-URL test                                                                                                                        | The layer errors; a valid Esri Feature layer is tested separately                                                                                       | A    |
| Esri Image errors       | Bad URL is handled gracefully         | Run the `suite-layer` Esri Image bad-URL test                                                                                                                          | The layer errors; a valid Esri Image layer is tested separately                                                                                         | A    |
| WMS errors              | Bad URL is handled gracefully         | Run the `suite-layer` WMS bad-URL test                                                                                                                                 | The layer errors; a valid WMS layer is tested separately                                                                                                | A    |
| WFS errors              | Bad URL is handled gracefully         | Run the `suite-layer` WFS bad-URL test                                                                                                                                 | The layer errors; a valid WFS layer is tested separately                                                                                                | A    |
| GeoJSON errors          | Bad URL is handled gracefully         | Run the `suite-layer` GeoJSON bad-URL test                                                                                                                             | The layer errors; a valid GeoJSON layer is tested separately                                                                                            | A    |
| OGC Feature API errors  | Bad URL is handled gracefully         | Run the `suite-layer` OGC Feature bad-URL test                                                                                                                         | The layer errors; a valid OGC Feature layer is tested separately                                                                                        | A    |
| GeoTIFF errors          | Bad URL is handled gracefully         | Run the `suite-layer` GeoTIFF bad-URL test                                                                                                                             | The layer errors; a valid GeoTIFF layer is tested separately                                                                                            | A    |
| XYZ Tile errors         | Bad URL is handled gracefully         | Run the `suite-layer` XYZ Tile bad-URL test                                                                                                                            | The layer errors; a valid XYZ Tile layer is tested separately                                                                                           | A    |
| CSV errors              | Bad URL is handled gracefully         | Run `testAddCSVWithBadUrl` in `suite-layer`                                                                                                                            | The layer errors and an error notification is shown                                                                                                     | A    |
| WKB errors              | Bad URL is handled gracefully         | Run `testAddWKBWithBadUrl` in `suite-layer`                                                                                                                            | The layer errors and an error notification is shown                                                                                                     | A    |
| KML errors              | Bad URL is handled gracefully         | Run `testAddKMLWithBadUrl` in `suite-layer`                                                                                                                            | The layer errors and an error notification is shown                                                                                                     | A    |
| WMTS errors             | Bad URL is handled gracefully         | Run `testAddWMTSBadUrl` in `suite-layer`                                                                                                                               | The layer errors and an error notification is shown                                                                                                     | A    |
| Vector Tile errors      | Bad URL is handled gracefully         | Run `testAddVectorTilesBadUrl` in `suite-layer`                                                                                                                        | The layer errors and an error notification is shown                                                                                                     | A    |
| Static Image errors     | Bad image URLs are handled gracefully | Run `testAddImageStaticBadUrl` and `testAddImageStaticBadFile` in `suite-layer`                                                                                        | Bad directory and filename produce layer errors and notifications                                                                                       | A    |
| Geocore errors          | Missing record is handled gracefully  | Run `testAddGeoCoreNoLayers` in `suite-layer`                                                                                                                          | Missing GeoCore record is reported and not added                                                                                                        | A    |
| Navigator error configs | Full error configs load together      | 1. On Map 2, open the Layers panel<br>2. In the Layers Navigator (`layers-navigator.html`), load each **… - errors** option (`configs/navigator/layers/*-errors.json`) | Map 2: **Bad URL Layer** shows the error state. Navigator: each failing entry shows the error state with an error notification; the viewer stays usable | M    |

## Layer Loading Status

> Tested from the Layers panel in [08 — Layers](programming/release-testing/08-layers.md#loading-status) and the Legend panel in [07 — Legend](programming/release-testing/07-legend.md#loading-status).

## Notifications on Error

| Test                       | Description                         | Steps                                                               | Expected Result                                                  | Auto |
| -------------------------- | ----------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------- | ---- |
| Error notification appears | Failed layers trigger notifications | 1. Run the `suite-layer` bad-URL tests and inspect their assertions | Each failure appears as an error entry in the notification panel | A    |

> Notification stacking (repeated errors) tested in [01 — Global](programming/release-testing/01-global.md#notifications-panel) using the notification buttons.

## Default Config Behavior

Test how the viewer handles missing or empty config properties.

### footerBar / appBar Defaults

| Test                  | Description                   | Steps                                                  | Expected Result                                                           | Auto |
| --------------------- | ----------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------- | ---- |
| No footerBar property | Defaults applied when omitted | 1. Check Map 3 (omits `footerBar`, `appBar`, `navBar`) | Viewer uses default footer bar tabs (layers, data-table)                  | A    |
| No appBar property    | Defaults applied when omitted | 1. Check Map 3                                         | Viewer uses default app bar tabs (geolocator, legend, details, export)    | A    |
| Empty footerBar tabs  | Empty array hides tabs        | 1. Check Map 4 (`footerBar.tabs.core: []`)             | No footer bar tabs appear (empty footer)                                  | A    |
| Empty appBar tabs     | Empty array hides tabs        | 1. Check Map 4 (`appBar.tabs.core: []`)                | No app bar tabs appear (empty app bar)                                    | A    |
| No navBar property    | Only default buttons shown    | 1. Check Map 3 (omits `navBar`)                        | Default buttons appear (zoom, rotation, fullscreen, home, basemap-select) | A    |
| Empty navBar array    | Empty array hides all buttons | 1. Check Map 4 (`navBar: []`)                          | No navbar buttons appear                                                  | A    |

## Duplicate Panels Across Bars

When the same panel is declared in both `appBar.tabs.core` and `footerBar.tabs.core`, the viewer keeps the app bar occurrence and removes the duplicate from the footer bar (see issue #3648). Map 5 declares all overlapping panels (`legend`, `layers`, `details`, `data-table`, `guide`) in both bars.

| Test                           | Description                                     | Steps                                      | Expected Result                                                                                                             | Auto |
| ------------------------------ | ----------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ---- |
| Duplicates removed from footer | Overlapping panels kept in app bar only         | 1. Check Map 5 app bar and footer bar tabs | Overlapping panels appear only in the app bar; footer bar shows none of the duplicated panels                               | A    |
| Single duplicate-panel warning | One specific warning, no generic schema warning | 1. On Map 5, open the notifications panel  | A single warning names the removed panels (`legend, layers, details, data-table, guide`); no generic schema warning appears | A    |
