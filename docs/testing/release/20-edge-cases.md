# 20 — Edge Cases

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-20-edge-cases.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-20-edge-cases.html) — Links to referenced demo pages (outlier-metadata, circumpolar) and release testing pages.
>
> **Blocked:** the rt-20 links to `outlier-metadata.html` and `demo-circumpolar.html` are broken (the first uses a `../tests/` path, the second page does not exist). Open the pages with the direct links in each section below.

Edge cases, metadata issues, outlier pages, overlays, sandbox, and responsive layout.

## Guide Panel Persistence

> Tested in [01 — Global](testing/release/01-global.md#guide-access).

## Custom Legend with Error Layers

| Test                   | Description                       | Steps                                                                                                  | Expected Result                                  | Auto |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | ---- |
| Group with error child | Toggle group with broken sublayer | 1. Load a group layer that has a sublayer in error (custom legend)<br>2. Toggle the group's visibility | No crash; valid sublayers still toggle correctly | M    |

## Metadata Edge Cases

Demo: [outlier-metadata.html](https://canadian-geospatial-platform.github.io/geoview/public/outlier-metadata.html)

| Test                         | Description                               | Steps                                                                        | Expected Result                                                               | Auto |
| ---------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---- |
| nameField = Date             | Layer name not confused with date parsing | 1. Load the layer with `nameField = Date`                                    | Layer name resolves correctly; feature info displays the Date field correctly | M    |
| Empty listOfLayerEntryConfig | Empty array handled gracefully            | 1. Load a GeoView layer config with `listOfLayerEntryConfig: []`             | No crash; handled gracefully                                                  | M    |
| WMS with space in layer ID   | Space in ID doesn't break loading         | 1. Load the WMS layer with a space in the ID (e.g., `nonna:NONNA 10`)        | Layer loads correctly                                                         | M    |
| WMS with slashes in layer ID | Slashes in ID don't break loading         | 1. Load the WMS layer with slashes in the ID (e.g., `photo/plot/with/slash`) | Layer loads correctly                                                         | M    |

## Summary & Out Fields

> Tested in [10 — Details](testing/release/10-details.md#summary-amp-out-fields).

## WCAG Accessibility

> Full WCAG and accessibility testing is in the dedicated [21 — WCAG Accessibility](testing/release/21-wcag-accessibility.md) file.

## Circumpolar Config

Config: `configs/navigator/demos/23-circumpolar.json` (EPSG:3573 with the Arctic SDI WMTS basemap). Load it in the [Demos Navigator](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html); there is no circumpolar demo page.

> North pole/arrow behavior tested in [02 — Map](testing/release/02-map.md#north-pole-amp-north-arrow) (EPSG:3573).

| Test                   | Description          | Steps                                                | Expected Result                               | Auto |
| ---------------------- | -------------------- | ---------------------------------------------------- | --------------------------------------------- | ---- |
| Circumpolar projection | Renders in EPSG:3573 | 1. Load `23-circumpolar.json` in the Demos Navigator | Map renders correctly in EPSG:3573 projection | M    |

## Error Layer Reload

| Test                         | Description                                       | Steps                                                                                                                                                                                                                                                                                                                                                           | Expected Result                                                                                                                                                                                                                                                      | Auto |
| ---------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Reload bad URL               | Reload stays in error                             | 1. Load a layer with a bad URL<br>2. After it shows as error, attempt to reload it                                                                                                                                                                                                                                                                              | Stays in error state (no crash, no duplicates)                                                                                                                                                                                                                       | M    |
| Reload bad ID                | Reload stays in error                             | 1. Load a layer with a bad layer ID<br>2. After error, attempt reload                                                                                                                                                                                                                                                                                           | Same error state (no crash)                                                                                                                                                                                                                                          | M    |
| Reload after resize recovers | Reload rebuilds a layer that failed on first load | 1. On [add-layers.html](https://canadian-geospatial-platform.github.io/geoview/public/add-layers.html), add the WMS service `https://demo.mapserver.org/cgi-bin/wms` with the viewer large enough that GetMap exceeds the server's max size (layer goes in error)<br>2. Resize the viewer smaller<br>3. In the Layers panel, click reload on the layer in error | Layer reloads from scratch and renders (no "loaded at least once" error); it keeps its position in the layer list. Reloading a loaded layer in place is automated in `testReloadLayerPreservesPosition` (suite-layer-functions); the error-and-resize path is manual | M    |

## Two-Map Page

> Shortcut targeting tested in [01 — Global](testing/release/01-global.md#two-map-shortcuts).

| Test              | Description                  | Steps                                                                                                                                                                                                 | Expected Result                              | Auto |
| ----------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---- |
| Independent state | Maps maintain separate state | 1. Load [rt-01-global.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-01-global.html) (Map 1 EN, Map 2 FR)<br>2. Change zoom, projection, and layers independently on each map | Each map maintains its own independent state | M    |

## Outlier Test Pages

Spot-check the outlier test pages for regressions.

| Test                             | Description                  | Steps                                      | Expected Result                                                     | Auto |
| -------------------------------- | ---------------------------- | ------------------------------------------ | ------------------------------------------------------------------- | ---- |
| outliers.html                    | General outlier page         | 1. Load `outliers.html`                    | No crashes                                                          | M    |
| outlier-style.html               | Style edge cases             | 1. Load `outlier-style.html`               | Style edge cases render correctly                                   | M    |
| outlier-performance.html         | Performance stress test      | 1. Load `outlier-performance.html`         | No excessive lag or memory issues                                   | M    |
| outlier-many-groups.html         | Deeply nested groups         | 1. Load `outlier-many-groups.html`         | Deeply nested groups render correctly                               | M    |
| outlier-geometry.html            | Geometry edge cases          | 1. Load `outlier-geometry.html`            | Geometry edge cases render correctly                                | M    |
| outlier-elections-2019.html      | Election data                | 1. Load `outlier-elections-2019.html`      | Election data renders without errors                                | M    |
| outlier-ESRI-maxRecordCount.html | High record count pagination | 1. Load `outlier-ESRI-maxRecordCount.html` | Layers with high record counts load correctly (pagination/chunking) | M    |
| outlier-GeoAI.html               | GeoAI layer                  | 1. Load `outlier-GeoAI.html`               | GeoAI layer renders without errors                                  | M    |

## Overlay Objects

Config property: `map.overlayObjects.pointMarkers` — non-interactive markers on the map. Config: `configs/navigator/demos/09-basic-footer-layers-tab.json` (3 markers in `group1`: blue at 0.5 opacity at `[-100, 60]`, green `rgb(0, 226, 0)` at `[-80, 65]`, red `#C52022` at `[-115, 66]`). Load it in the [Demos Navigator](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html).

| Test                 | Description                         | Steps                                     | Expected Result                                                                                                                                                                                 | Auto |
| -------------------- | ----------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Markers render       | Point markers appear at coordinates | 1. Load `09-basic-footer-layers-tab.json` | Colored dots appear at the configured coordinates. The store side (markers created from config) is checked in `testOverlayObjectsPointMarkers` (suite-map-config); the rendered dots are manual | C    |
| Non-interactive      | Clicking marker doesn't query       | 1. Click on an overlay marker             | Does NOT trigger a feature query in the Details panel                                                                                                                                           | M    |
| Custom color/opacity | Markers use configured style        | 1. Check the overlay markers visually     | Markers use their configured color and opacity                                                                                                                                                  | M    |

## Config Sandbox

Page: [sandbox.html](https://canadian-geospatial-platform.github.io/geoview/public/sandbox.html) (config textarea with **Validate**, **Create Map** and **Delete Map** buttons). **Create Map** deletes the current map and creates it again from the textarea. A failed creation is logged to the console only. Invalid JSON is caught by **Validate**.

| Test                  | Description            | Steps                                                                                                          | Expected Result                                                                                                                                               | Auto |
| --------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Edit and recreate     | Config changes apply   | 1. Edit the JSON in the textarea (e.g., change projection)<br>2. Click **Validate**<br>3. Click **Create Map** | Map is recreated with the new config                                                                                                                          | M    |
| Invalid JSON          | Error shown gracefully | 1. Enter invalid JSON (syntax error)<br>2. Click **Validate**                                                  | The JSON error is shown under the buttons and **Create Map** is disabled; it stays disabled after edits until **Validate** succeeds. The viewer doesn't crash | M    |
| Add layer via sandbox | New layer appears      | 1. Add a new layer entry in the JSON<br>2. Click **Validate**, then **Create Map**                             | New layer appears on the map                                                                                                                                  | M    |

## Mobile / Responsive Layout

| Test                 | Description                          | Steps                                                                                    | Expected Result                                                                                                 | Auto |
| -------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---- |
| Tabs become dropdown | Footer bar collapses at mobile width | 1. Resize the browser below 640px width (`sm` breakpoint, or use mobile emulation)       | Footer bar tabs collapse into a dropdown/selector                                                               | M    |
| Export dialog stacks | Export options stack at narrow width | 1. Resize below the `md` breakpoint (960px)<br>2. Click the Export button in the app bar | The Export button stays visible (no breakpoint hides it); in the export dialog, the options stack in one column | M    |
| Panels usable        | Panels work at mobile width          | 1. Open panels at mobile width                                                           | Content is scrollable and interactive elements are reachable                                                    | M    |

## Resizable Host Container

**Page:** [demo-resizable-container.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-resizable-container.html) (Main page → Demos → Custom Behaviour → Resizable Container)

| Test                     | Description                                   | Steps                                                                                                                                                                                                                                   | Expected Result                                                                                                                                                                                                                                                                                                                                                                                                                               | Auto |
| ------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Resizable host container | Map follows parent container width and height | 1. Drag the corner of the dashed container (Map 1) in both directions<br>2. Drag the split-pane divider (Map 2)<br>3. Open and close the Map 1 footer panel<br>4. Open and close the Map 3 footer panel<br>5. Enter and exit fullscreen | Host, map target element and OpenLayers viewport sizes follow both dimensions; collapsed footer bar stays inside the container; open footer panel content is reachable by scrolling the container (Map 1); Map 3 container keeps its height and shares it between the map and the open footer panel without a scroll bar, including while resizing with the panel open; sizes are correct after exiting fullscreen; no flicker or resize loop | M    |
