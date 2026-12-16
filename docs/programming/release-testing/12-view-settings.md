# 12 — View Settings

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-12-view-settings.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-12-view-settings.html) — Map 1 (restricted zoom 6–8), Map 2 (max extent override), Map 3 (rotation + homeView ≠ initialView), Map 4 (initial extent), Map 5 (initial click coordinate), Map 6 (enableRotation: false).

Zoom constraints, extent overrides, initial view modes, home view, rotation, and initial click coordinate. The `viewSettings` config property controls the map's initial state (projection, zoom, center, extent, rotation) and constraints (min/max zoom, max extent).

## Restricted Zoom

| Test                    | Description            | Steps                                                                                                                                       | Expected Result                                                        | Auto |
| ----------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---- |
| Min zoom enforced       | Cannot zoom below min  | 1. On Map 1, try to zoom out below min zoom (6) using scroll wheel or zoom button                                                           | Map stops at zoom level 6 and does not zoom out further                | M    |
| Max zoom enforced       | Cannot zoom above max  | 1. On Map 1, try to zoom in above max zoom (8) using scroll wheel or zoom button                                                            | Map stops at zoom level 8 and does not zoom in further                 | M    |
| Zoom API clamped to max | API respects max limit | 1. Use the "Set zoom" input above Map 1 to enter 20 and click Apply (or run `cgpv.api.getMapViewer('map1').setMapZoomLevel(20)` in console) | Map zoom clamps to the configured max (8) — OL enforces the constraint | A    |
| Zoom API clamped to min | API respects min limit | 1. Use the "Set zoom" input to enter 1 and click Apply (or run `cgpv.api.getMapViewer('map1').setMapZoomLevel(1)` in console)               | Map zoom clamps to the configured min (6) — OL enforces the constraint | A    |

## Initial View — zoomAndCenter

Map 3 loads with `initialView.zoomAndCenter` (zoom 7 on Ottawa `[-75.7, 45.4]`) and a 45° rotation. Both are checked in [Rotation & Home View](#rotation-amp-home-view) (**Initial view on load** and **Initial rotation**).

## Initial View — extent

> **Note:** OpenLayers' `fit()` keeps the viewport's aspect ratio, so the view contains the whole configured extent but may be slightly wider or taller. The `initialView` options are described in [viewSettings](app/config/configuration-reference.md#viewsettings-required).

| Test           | Description                     | Steps                  | Expected Result                                                                                                 | Auto |
| -------------- | ------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------- | ---- |
| Initial extent | Map fits specified bounding box | 1. Check Map 4 on load | Map loads fitted to the bounding box `[-100, 40, -60, 60]` (may be slightly adjusted for viewport aspect ratio) | M    |

## Initial View — layerIds

| Test                   | Description                | Steps                                                                                                                                                                                                                                                                                                                               | Expected Result                                                                    | Auto |
| ---------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---- |
| Initial view by layers | Map fits the listed layers | 1. Run `testInitialViewLayerIdsSetExtent` in `suite-map-config`<br>2. Manual fixture: in the [Demos Navigator](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html), load **Zoom on layer extent** (`06-zoom-layer.json`, `initialView.layerIds` lists the GeoJSON Sample polygons and lines layers) | The map loads centered on the listed layers' extent, with the whole extent visible | A    |

## Max Extent

> `maxExtent` applies only in the map's native projection; after a projection change the default extent of the new projection applies. This is tested in [13 — Max Extent Override & Projection](programming/release-testing/13-projection.md#max-extent-override-amp-projection).

| Test               | Description           | Steps                                                                                                | Expected Result                                                                                                                                                                    | Auto |
| ------------------ | --------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Restricted extent  | Smaller than default  | 1. On Map 2 (EPSG:3857), zoom out fully                                                              | The view stays within the configured `maxExtent` `[-180, -50, 180, 85]`, which is smaller than the EPSG:3857 default `[-180, -85.05, 180, 85.05]`: nothing south of 50° S is shown | M    |
| Max extent applied | Config extent used    | 1. On Map 2, compare the visible extent with the configured `maxExtent` value `[-180, -50, 180, 85]` | The configured max extent is applied, not the default                                                                                                                              | M    |
| Pan constrained    | Cannot pan beyond max | 1. On Map 2, pan the map in all directions                                                           | Cannot pan beyond the configured max extent boundaries                                                                                                                             | M    |

## Rotation & Home View

| Test                              | Description                        | Steps                                                                                                                                                                 | Expected Result                                                                                     | Auto |
| --------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---- |
| Initial rotation                  | Map loads rotated                  | 1. Run `testViewSettingsRotation` in `suite-map-config` (checks that a configured 45° rotation is applied and shown as 45°)<br>2. Manual fixture: check Map 3 on load | Map loads with 45° rotation applied                                                                 | A    |
| Initial view on load              | Loads at initialView, not homeView | 1. Check Map 3 zoom level and center on load                                                                                                                          | Map is at zoom 7, centered on Ottawa — NOT at homeView (zoom 4, Canada)                             | A    |
| Home button navigates to homeView | Home differs from initial          | 1. On Map 3, click the Home button in the navbar                                                                                                                      | Map navigates to homeView: zoom 4, centered on Canada `[-95, 60]` — different from the initial view | A    |
| setHomeButtonView programmatic    | Runtime home view change           | 1. On Map 3, run in console: `cgpv.api.getMapViewer('map3').setHomeButtonView({ zoomAndCenter: [10, [-75, 45]] })`<br>2. Click the Home button in the navbar          | Map navigates to the new home view: zoom 10, centered on `[-75, 45]` (not the original homeView)    | C    |

## Initial Click Coordinate

| Test                 | Description                | Steps                                                                                                                                                                                             | Expected Result                                                                                                                              | Auto |
| -------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Initial click marker | Marker and details on load | 1. Run `testInitialClickCoordinateOpensDetails` in `suite-map-config` (checks that the startup query runs and Details opens; the marker is not checked)<br>2. Manual fixture: check Map 5 on load | Map loads with a click marker at the specified coordinate `[-75.65, 45.45]` and the Details panel opens with query results for that location | C    |

## Rotation Disabled

| Test                      | Description              | Steps                                                                                                                                                                                                                                                                   | Expected Result                                          | Auto |
| ------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---- |
| enableRotation false      | Rotation control hidden  | 1. Run `testViewSettingsRotation` in `suite-map-config` (the disabled case lists `rotation` in the navBar)<br>2. Manual fixture: on Map 6, check navBar                                                                                                                 | Rotation button is not rendered even if listed in navBar | A    |
| Rotation gestures blocked | Cannot rotate by gesture | 1. Run `testViewSettingsRotation` in `suite-map-config` (checks that the rotate interactions are absent and rotation stays 0 before and after a projection change)<br>2. Manual fixture: on Map 6, try Shift+Alt+drag and pinch.<br>3. Change projection and try again. | Map does not rotate before or after changing projection  | A    |
