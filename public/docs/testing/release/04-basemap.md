# 04 — Basemap

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-04-basemap.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-04-basemap.html) — Map 1 (LCC with basemap buttons + labeled/shaded toggles), Map 2 (WM), Map 3 (Circumpolar with `useAsBasemap`).

Basemap selector and basemap options.

LCC (EPSG:3978), WM (EPSG:3857), and North Pole LAEA (EPSG:3573) accept the same basemap IDs (`transport`, `simple`, `imagery`, `osm`, `nogeom`), with different tile URLs per projection. The navbar basemap selector lists **Transport**, **Imagery**, **Simple**, and **None** (no geometry); it adds a **Default** button first when the configured basemap is not one of those presets or the map has a `useAsBasemap` layer. OSM has no navbar button; use the page button above Map 1, which calls the API.

## Basemap Selector

| Test                     | Description                           | Steps                                                                                                                                                                                          | Expected Result                                                                                                                    | Auto |
| ------------------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---- |
| All basemap types (LCC)  | Verify each basemap in LCC projection | 1. On Map 1, click each page button above the map (Transport, Simple, Imagery, OSM, No Geom)                                                                                                   | Tiles load correctly, no blank/white tiles, labels render (if applicable), attribution updates                                     | M    |
| All basemap types (WM)   | Verify each basemap in WM projection  | 1. On Map 2, open the navbar basemap selector<br>2. Select Transport, Imagery, Simple, and None in turn                                                                                        | The four navbar options are listed (no OSM), tiles load correctly, no blank/white tiles                                            | M    |
| All basemap types (3573) | Verify each basemap in EPSG:3573      | 1. On Map 1, use the navbar projection button to switch to North Pole LAEA Canada<br>2. Click each page button above the map (Transport, Simple, Imagery, OSM, No Geom)                        | Tiles load correctly, no blank/white tiles                                                                                         | M    |
| Default basemap button   | Return to the configured basemap      | 1. In the Layers Navigator (`layers-navigator.html`), load **WMTS** (`configs/navigator/layers/wmts.json`)<br>2. Open the navbar basemap selector<br>3. Select **Transport**, then **Default** | **Default** is listed first; Transport hides the `useAsBasemap` layer; Default shows it again over the configured `nogeom` basemap | M    |

## Labels & Shaded Relief

Use the toggle buttons above Map 1 to dynamically change `labeled` and `shaded` properties via the API.

| Test                  | Description                         | Steps                                                                                | Expected Result                                                | Auto |
| --------------------- | ----------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ---- |
| Labels disabled       | No labels when `labeled: false`     | 1. On Map 1, click "Labeled: ON" to toggle it OFF                                    | Basemap renders without labels                                 | C    |
| Labels enabled        | Labels appear when `labeled: true`  | 1. Click "Labeled: OFF" to toggle it back ON                                         | Basemap renders with labels                                    | C    |
| Shaded disabled       | No shading when `shaded: false`     | 1. On Map 1, click "Shaded: ON" to toggle it OFF                                     | Basemap renders without terrain shading                        | C    |
| Shaded enabled        | Terrain shading when `shaded: true` | 1. Click "Shaded: OFF" to toggle it back ON                                          | Basemap renders with terrain shading and labels                | C    |
| Both disabled         | Bare basemap tiles only             | 1. Toggle both Labeled and Shaded OFF                                                | Basemap renders without labels or shading                      | C    |
| Labels on No Geometry | Labels-only basemap                 | 1. On Map 1, set "Labeled: ON" and "Shaded: OFF"<br>2. Click "No Geom" above the map | Only the label layer renders, with its attribution; no shading | A    |

> **Automation:** `testNoGeometryBasemapLabels` and `testNoGeometryBasemapLabelsFromConfig` in `suite-map-config` cover the labels-only basemap in LCC, Web Mercator, and EPSG:3573. The other label and shading rows stay manual.

## Basemap with Projection Switch

| Test                               | Description                           | Steps                                                                                            | Expected Result                                          | Auto |
| ---------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ---- |
| Basemap persists across projection | Equivalent basemap loads after switch | 1. On Map 1, select a basemap (e.g., Imagery)<br>2. Use navbar projection button to switch to WM | Equivalent basemap loads in WM with correct WM tile URLs | C    |

## `useAsBasemap` Layer Property

| Test                 | Description                   | Steps                        | Expected Result                                                                                               | Auto |
| -------------------- | ----------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------- | ---- |
| Custom basemap layer | WMTS layer renders as basemap | 1. Check Map 3 (Circumpolar) | WMTS layer with `useAsBasemap: true` renders below all other layers, excluded from legend and feature queries | M    |
