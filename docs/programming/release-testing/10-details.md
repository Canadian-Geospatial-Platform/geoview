# 10 — Details Panel

> **Progress tracking**: Use the [Release Testing Issue Template](../../.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-10-details.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-10-details.html) — Map 1 (multiple queryable layers, details in app bar, clear highlights button), Map 2 (summary/outfields config).
>
> **Navigator configs** (for edge-case tests): `layers/all-layers.json`, `demos/23b-initial-settings-states-controls.json`, `demos/29-summary-outfields.json`, `layers/esri-dynamic-projections.json`

Details panel queries, feature highlighting, lightbox, coordinate info, and hover tooltips. The Details panel shows query results when the user clicks on the map, with feature navigation, highlighting, and coordinate display (lat/lon, UTM, NTS, elevation).

## Basic Queries

| Test              | Description           | Steps                                                                                         | Expected Result                                                                                        | Auto |
| ----------------- | --------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---- |
| Click query, including large CSV (#3789) | Feature info and query feedback | 1. On Map 1, click on a feature on the map<br>2. Open `demos-navigator.html?config=./configs/navigator/demos/29-summary-outfields.json` and wait for Shoreline BC to load<br>3. Zoom to BC and click a Shoreline BC feature with Details closed<br>4. Repeat with Details open and try another UI control while waiting | Details opens and shows feature info (field/value table). For the large CSV, the click marker and loading state appear before results when the query is slow; the UI remains responsive and Details shows the feature when ready | M |
| Coordinate info   | Coordinates displayed | 1. On Map 1, open Details and enable coordinate info before clicking the map<br>2. Verify latitude/longitude show `-`<br>3. Click on a location and check the coordinate info section | Latitude/Longitude, UTM Zone/Easting/Northing, and NTS Mapsheet update for the clicked location | M    |
| Multiple features | All features listed   | 1. On Map 1, click on an area with overlapping features from multiple layers                  | All features from all queryable layers are listed in the details panel                                 | M    |

## Layer Query Status

| Test              | Description                     | Steps                                                                 | Expected Result                                                      | Auto |
| ----------------- | ------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- | ---- |
| Query in progress | Status indicator while querying | 1. On Map 1, click on the map<br>2. Watch the layer list during query | Status indicator shows querying state while layers are being queried | M    |
| Query complete    | Status updates after query      | 1. On Map 1, wait for the query to complete                           | Status updates to show results or "no results"                       | M    |
| Loading announcement | Details loading state announced | 1. Enable a screen reader<br>2. On Map 1, click a feature with a slow response while Details is open | The Details loading message is announced while the skeleton is busy, before feature results appear | M |

## Highlighting

| Test                                              | Description                                               | Steps                                                                                                                                                                                                                                   | Expected Result                                                                                                                                      | Auto |
| ------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Selected feature highlight                        | Feature highlighted on map                                | 1. On Map 1, click on a feature<br>2. Check the feature in the details panel                                                                                                                                                            | Selected feature is highlighted on the map                                                                                                           | M    |
| Check multiple features                           | Additional features highlighted                           | 1. On Map 1, query an area with multiple features<br>2. Check additional features in results                                                                                                                                            | Checked features are highlighted on the map                                                                                                          | M    |
| Clear highlights                                  | All highlights removed                                    | 1. On Map 1, click the Clear Highlight button                                                                                                                                                                                           | All feature highlights are removed from the map                                                                                                      | A    |
| Close panel removes highlights                    | Closing details clears highlights and marker              | 1. On Map 1, click on a feature (highlight appears)<br>2. Close the details panel (switch to another tab or collapse)                                                                                                                   | Feature highlights and click marker are removed from the map                                                                                         | A    |
| Complex geometry not highlighted                  | Too-complex feature skipped with warning                  | 1. In navigator, load `layers/esri-dynamic-projections.json`<br>2. Query the purple hatched "(Server) Canada Nat." polygon near the Labrador Sea                                                                                        | No freeze; a warning notification appears; the feature is not highlighted and the keep-highlight button is disabled, but zoom-to-feature still works | M    |
| Junction highlight matches details (ESRI Dynamic) | Highlight pairs to the shown feature at shared boundaries | 1. On Map 1, click exactly on a shared boundary/junction of the GNWT Boundaries layer where several polygons meet, so identify returns multiple features<br>2. In Details, step through the returned features with the prev/next arrows | The highlighted polygon always matches the feature whose attributes are shown (each navigation index), not a neighbouring polygon (#3636)            | A    |

## Active Layer Selection

| Test                        | Description                  | Steps                                                                                                             | Expected Result                                                                                 | Auto |
| --------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---- |
| Reselect last active layer  | Remembers previous selection | 1. On Map 1, query features, select a layer that is NOT the first in the list<br>2. Query again at a new location | The previously active layer is reselected (not the first) if it has features in the new results | M    |
| Fallback to first available | Falls back when no features  | 1. On Map 1, query features, select a layer<br>2. Query at a location where that layer has no features            | The first available layer with features is selected instead                                     | M    |

## Lightbox Images

| Test            | Description              | Steps                                                                                             | Expected Result                                                  | Auto |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---- |
| Animated GIF    | Lightbox plays animation | 1. On Map 1, query a layer with animated GIF data<br>2. Click on a feature with an animated GIF   | Lightbox opens and the animation plays                           | M    |
| Multiple images | Navigate between images  | 1. On Map 1, query a layer with features containing multiple image URLs<br>2. Click on the images | Lightbox allows navigating between images (previous/next arrows) | M    |

## Hover Tooltip

> Toggle hoverable/queryable from settings panel tested in [08 — Layers](08-layers.md#hoverable--queryable).

| Test                          | Description     | Steps                                                                           | Expected Result                           | Auto |
| ----------------------------- | --------------- | ------------------------------------------------------------------------------- | ----------------------------------------- | ---- |
| Hover on vector feature       | Tooltip appears | 1. On Map 1, hover over a vector feature (ESRI Feature or GeoCore vector layer) | A tooltip appears with basic feature info | M    |
| Hover on Esri Dynamic feature | Tooltip appears | 1. On Map 1, hover over an Esri Dynamic layer feature                           | A tooltip appears with feature info       | M    |
| Hover on WMS feature          | Tooltip appears | 1. On Map 1, hover over a WMS layer feature                                     | A tooltip appears with feature info       | M    |
| Hover disabled                | No tooltip      | 1. On Map 1, if a layer has `hoverable: false`, hover over its features         | No tooltip appears on hover               | M    |

## Non-Queryable Layer

| Test           | Description                  | Steps                                                                 | Expected Result                                             | Auto |
| -------------- | ---------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------- | ---- |
| Not in details | Features excluded from query | 1. On Map 1, if a layer has `queryable: false`, click on its features | Features from that layer do not appear in the Details panel | A    |

## Feature Navigation

| Test                      | Description                  | Steps                                                                               | Expected Result                                                                                                                         | Auto |
| ------------------------- | ---------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Prev/Next arrows          | Navigation arrows appear     | 1. On Map 1, query an area with multiple features on the same layer                 | Prev/Next arrows appear to navigate between features                                                                                    | M    |
| Navigate between features | Highlight and details change | 1. On Map 1, click next/prev arrows                                                 | Highlighted feature changes on the map and details update to the new feature                                                            | M    |
| Zoom to feature           | Map zooms to feature extent  | 1. On Map 1, click the zoom-to-feature button on a specific feature result          | Map zooms to that feature's extent                                                                                                      | A    |
| Zoom with app-bar panel   | Feature stays visible        | 1. With Details in the app bar and its panel open, click the zoom-to-feature button | The feature is fitted in the part of the map not covered by the panel; with the panel closed or in the footer bar the zoom is unchanged | M    |

## Summary & Out Fields

| Test                      | Description                     | Steps                                                                                                 | Expected Result                                                                                    | Auto |
| ------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---- |
| Summary flag hides fields | Fields hidden from summary      | 1. On Map 2, click on a feature<br>2. Check the details summary view                                  | Fields with `summary: false` are hidden from the summary view (but available on expand/drill-down) | A    |
| Field alias renaming      | Alias renames field in details  | 1. On Map 2, click on a feature with `outfields` alias configured<br>2. Check field labels in details | Field labels display the configured `alias` value instead of the raw field name                    | A    |
| OutFields limit           | Only configured fields returned | 1. On Map 2, check the query results for a layer with `outfields` configured                          | Only the configured outfields are returned in the query results                                    | M    |
| nameField as label        | Correct display label           | 1. On Map 2, check the feature display label in the results list                                      | The configured `nameField` is used as the feature display label                                    | A    |

## Details with Swiper

> Tested in [17c — Swiper](17c-package-swiper.md#swiper--details-interaction).
