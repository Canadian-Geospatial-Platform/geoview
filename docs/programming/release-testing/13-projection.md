# 13 — Projection

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-13-projection.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-13-projection.html) — Map 1 (LCC with drawer + vector layer + data table + projection), Map 2 (WM with max extent + projection), Map 3 (LCC with the CBMT 3978 vector tile layer + projection).

Cross-feature interactions between projection switches and other features (geometry, data tables, north pole, extent, vector tiles). GeoView supports EPSG:3978 (LCC), EPSG:3857 (Web Mercator), and EPSG:3573 (North Pole LAEA). For basic projection switch and layer re-rendering tests, see [02 — Map — Projections](programming/release-testing/02-map.md#projections).

## Geometry & Projection

| Test                    | Description                                | Steps                                                                                                                                                                                                           | Expected Result                                                                                                                                         | Auto |
| ----------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Draw geometry           | Geometry created on map                    | 1. On Map 1, use the drawer to draw a point, line, or polygon                                                                                                                                                   | Geometry appears on the map at the drawn location                                                                                                       | M    |
| Reproject with geometry | Geometry reprojects correctly              | 1. On Map 1, draw a geometry in LCC (3978)<br>2. Switch to WM (3857) using the projection button                                                                                                                | Drawn geometry reprojects correctly and remains at the same geographic location (DrawerController transforms all geometries via `geometry.transform()`) | M    |
| Drawer measurements     | Geodesic labels survive projection changes | 1. On Map 1, draw a line, polygon, and circle in EPSG:3978 and note their labels<br>2. Compare matching line and polygon measurements with Measure<br>3. Switch to EPSG:3857 and back<br>4. Undo/redo a drawing | Length, perimeter, and area labels remain consistent within displayed rounding in both projections and after history restoration                        | M    |

## Data Table & Projection

| Test                           | Description              | Steps                                                                         | Expected Result                                              | Auto |
| ------------------------------ | ------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------ | ---- |
| Table survives reproject       | Data intact after switch | 1. On Map 1, open the data table for the vector layer<br>2. Switch projection | Table columns and data remain intact after projection switch | M    |
| Recreate table after reproject | No errors on recreate    | 1. On Map 1, after projection switch, close and reopen the data table         | Table recreates without errors in the new projection         | M    |

## North Pole Flag on Projection Switch

For standalone north pole / north arrow tests per projection, including the full LCC zoom-out / zoom-in / zoom-out cycle and the WM arrow, see [02 — Map — North Pole & North Arrow](programming/release-testing/02-map.md#north-pole-amp-north-arrow).

| Test                | Description               | Steps                                                                                         | Expected Result                                              | Auto |
| ------------------- | ------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---- |
| WM → LCC north pole | Pole appears after switch | 1. On Map 1, switch to WM first<br>2. Switch back to LCC (3978)<br>3. Zoom out to full extent | North pole flag appears (LCC includes the pole; WM does not) | M    |

## Max Extent Override & Projection

> **Note:** The configured `maxExtent` is only applied when the map is in its configured projection. When switching to a different projection, the default extent for that projection is used instead. This is intentional — LCC and WM extents are fundamentally different and cannot be meaningfully transformed between projections.

| Test                          | Description                            | Steps                                                                          | Expected Result                                                                                         | Auto |
| ----------------------------- | -------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ---- |
| Extent applied in native proj | Custom extent constrains in WM         | 1. On Map 2 (WM, maxExtent: [-180, 0, 100, 80]), pan in all directions         | Cannot pan beyond the configured max extent boundaries                                                  | M    |
| Extent resets on switch       | Default extent used in non-native proj | 1. On Map 2, switch to LCC using projection button<br>2. Pan in all directions | Extent resets to LCC default (approx [-150, -10, -30, 90]) — the WM custom extent does NOT apply in LCC | M    |
| Extent restores on return     | Custom extent re-applied on return     | 1. Switch back to WM<br>2. Pan in all directions                               | The configured maxExtent [-180, 0, 100, 80] is re-applied — pan is constrained again                    | M    |

## Vector Tile on Projection Switch

> **Known issue:** The vector tile source should be reloaded automatically when the projection switches to a compatible one. Currently the user must manually reload the layer from the Layers panel after switching back.

Map 3 starts in EPSG:3978 with the CBMT 3978 vector tile layer, so the layer loads normally. Switching the map to WM (3857) keeps the layer on the map and shows a warning that rendering may be degraded. (Adding a vector tile layer while the map is already in a projection other than its source makes the layer error instead.)

| Test                    | Description                | Steps                                                                                                                                                                  | Expected Result                                                                                                                                           | Auto |
| ----------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Incompatible VT warning | Warning notification shown | 1. Run `testVectorTileProjectionWarning` in `suite-map`<br>2. Manual fixture: on Map 3 (EPSG:3978), wait for the vector tile layer to render, then switch to WM (3857) | Warning notification appears: "The vector tile 'CBMT English Basemap' is displayed in a projection different from its source; rendering may be degraded." | A    |
