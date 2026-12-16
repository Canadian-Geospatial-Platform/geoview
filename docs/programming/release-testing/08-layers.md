# 08 — Layers Panel

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-08-layers.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-08-layers.html) — Map 1 (groups + uniqueValue/classBreaks layers, collapse/expand/visibility buttons, layers in footer bar), Map 2 (WMS + ESRI Image for settings tests), Maps 3–8 (layer type configs: Esri Dynamic groups, projections, Vector Tiles, WKB, Shapefile, GeoJSON Multi), Map 9 (all-layer zoom levels), Map 10 (WMS duplicate group names, #3521), Map 11 (Available/Hidden lists, grouped Airborne chart, four-layer custom time slider).
>
> **Add Layer tests**: Use the [Add Layers demo page](https://canadian-geospatial-platform.github.io/geoview/public/add-layers.html).
>
> **Navigator configs** (for detailed/edge-case tests): `layers/all-layers.json`, `layers/esri-feature.json`, `layers/wms.json`, `layers/esri-image.json`, `demos/24b-initial-settings-states-controls.json`, `demos/25-configured-feature-labels.json`, `demos/07-layer-zoom-levels.json`, `demos/08-all-layer-zoom-levels.json`, `layers/esri-dynamic-group-of-groups.json`, `layers/esri-dynamic-projections.json`, `layers/vector-tile.json`, `layers/wkb.json`, `layers/shapefile.json`, `layers/geojson-multi.json`

The Layers panel has two areas: the **left layer list** (reorder, visibility, collapse, delete) and the **right panel** (layer info, settings, shortcuts, actions). Delete uses a timer-based undo pattern — clicking delete starts a countdown; clicking undo cancels it.

---

## Left Panel — Layer List

### Reorder

Reorder uses **up/down arrow buttons** in edit mode (not drag-and-drop). First layer disables up arrow; last disables down arrow.

| Test                | Description          | Steps                                                               | Expected Result                                                                                        | Auto |
| ------------------- | -------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---- |
| Reorder layer       | Move layer up/down   | 1. On Map 1, select a layer<br>2. Click the up or down arrow button | Layer order updates in Layers, Legend, Data Table panels, and map draw order                           | C    |
| Reorder with groups | Hierarchy maintained | 1. On Map 1, reorder layers that include groups/subgroups           | Group hierarchy is maintained during reorder; child paths remain under parent in store `orderedLayers` | C    |

### Toggle All Controls

> Tested in [07 — Legend — Toggle All Controls](programming/release-testing/07-legend.md#toggle-all-controls). The same **Show All** and **Collapse All** switches appear at the top of the Layers panel in view mode.

### Loading Status

| Test                         | Description             | Steps                                                                           | Expected Result                                                 | Auto |
| ---------------------------- | ----------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---- |
| Circular progress on loading | Shows while layer loads | 1. Hard-refresh the test page<br>2. Watch the layer list on Map 1 while loading | Circular progress indicator appears on each loading layer entry | M    |
| Status complete              | Hides after load        | 1. Wait for all layers on Map 1 to finish loading                               | Circular progress disappears and status changes to loaded       | M    |

### Visibility

| Test                            | Description             | Steps                                                                                                                                                                                                                      | Expected Result                                                                   | Auto |
| ------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---- |
| Toggle layer visibility         | Single layer on/off     | 1. On Map 1, toggle a leaf layer off<br>2. Toggle it on                                                                                                                                                                    | Map and other panels update accordingly                                           | C    |
| Toggle group visibility         | Group hides children    | 1. On Map 1, toggle a group off                                                                                                                                                                                            | Children hidden on map but show greyed out in panel with own visibility preserved | M    |
| Toggle all on group             | All children toggle     | 1. On Map 1, select a group with sublayers<br>2. Use the **Toggle sublayers visibility** checkbox in the right panel                                                                                                       | All children toggle visibility together                                           | C    |
| Toggle all with error sublayers | Error sublayers skipped | 1. On [rt-03-config.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-03-config.html) Map 2, select **CESI Partial (bad sublayer 999)** in the Layers panel<br>2. Use **Toggle sublayers visibility** | Error sublayers are skipped (no crash); valid sublayers toggle correctly          | C    |

### Remove Layer

The delete button uses a timer-based undo pattern — always visible, even for loading/processing/error layers.

| Test                  | Description             | Steps                                                                                                                                          | Expected Result                                   | Auto |
| --------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---- |
| Remove layer in error | Error layer removable   | 1. In the Layers Navigator (`layers-navigator.html`), load **CSV - errors** and click delete on an error layer<br>2. Let the undo timer expire | Layer is removed cleanly, no crash                | M    |
| Remove while loading  | Loading layer removable | 1. Hard-refresh the page, while a layer is still loading on Map 1, click delete<br>2. Let the undo timer expire                                | Layer is removed without errors or leftover state | M    |
| Undo remove           | Cancel deletion         | 1. On Map 1, click delete on a layer<br>2. Click undo before timer expires                                                                     | Layer is restored to its previous state           | M    |

---

## Hidden Layers in Component Panels

Config: [`configs/navigator/demos/08-hidden-layer-lists.json`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/public/configs/navigator/demos/08-hidden-layer-lists.json), shared by **Map 11** in [the test page source](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/public/templates/release-testing/rt-08-layers.html).

This config retains the four-layer custom slider from `12-package-time-slider-custom.json` and the Airborne chart definition from `13-package-geochart.json`. The Airborne chart uses station fields `OBJECTID` and `Location_Emplacement`, the related table at service layer `3`, and the existing `CollectionStart_DebutPrelevement`, `Activity_Activite_mBqm3`, and `Radionuclide_Radionucleide` fields. Only its configured station path is nested under a new explicit group.

**Custom slider identity:** The single entry is backed by `fire_progression/0` (list row **fire_progression_20230915**); its right-panel title is **Progression and Perimeters of Fires and Floods**. The other backing paths are `fire_perimeters/1`, `floods_canada/1`, and `historical-flood/0`. Inspect the row by its main path rather than expecting the custom title to replace the layer name in the list.

**Setup/reset before each row:** On Map 11, wait for all five leaf layers and both plugins to load. In Layers, turn on all leaves and **Airborne chart group**; keep the custom slider's time filtering **off** and playback stopped. Use the Layers panel's zoom-to-layer/visible-scale controls if needed so the tested layers are in range. Do not change zoom during a hide/show comparison: out-of-range filtering is not this test. For Details and Chart, click a rendered **Airborne stations** point and wait for a nonzero station result; for Data Table, select **Airborne stations** and wait for its table to finish loading. For Chart, also wait for an actual station chart to render before hiding. Do not click the map again between hiding and restoring (preserve query results). A failed service, missing backing layer, or empty baseline chart is **blocked**, not a pass. Restore visibility and leave filtering off after each row.

**Pass/fail evidence:** Inspect the active footer panel inside `#map11` in the browser's Elements/Accessibility tools. The **Available layers** and **Hidden layers** headings label separate native `ul` lists through `aria-labelledby`; real layer entries are `li` children. Check list membership in the rendered DOM, not just Zustand flags or the Layers/Legend tree. An empty Available list displays an instructions row, which is not a layer. Hidden heading/list disappear when there are no hidden entries. Use the expanded footer Details panel, not the app-bar compact icon view.

| Test                                                         | Description                                                        | Steps                                                                                                                                                                                                                                                                                                                                                                                                                         | Expected Result                                                                                                                                                                                                                                                                                                                                                                                                        | Auto |
| ------------------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Details Available/Hidden lists                               | Query-result row moves between real lists                          | 1. On Map 11, complete setup and select Airborne stations in Details<br>2. In Layers, hide only Airborne stations, then reopen Details<br>3. Inspect both labelled lists and click the hidden row text<br>4. Click its inline eye                                                                                                                                                                                             | Airborne stations exists exactly once under Hidden, not Available; its previous selection/content is cleared. The grey/italic row text does nothing. The eye returns it to Available, removes its hidden eye, and selects its retained feature content; no duplicate row remains                                                                                                                                       | M    |
| Data Table Available/Hidden lists                            | Loaded table row remains discoverable when hidden                  | 1. On Map 11, load and select the Airborne stations data table<br>2. Hide only Airborne stations in Layers, then reopen Data Table<br>3. Inspect the lists and click the hidden row text<br>4. Click its inline eye                                                                                                                                                                                                           | The row moves from Available to Hidden rather than disappearing; the selected table clears to the guide. Row text cannot reopen a hidden table. The eye restores visibility, moves the row back exactly once, and opens the table with retained data                                                                                                                                                                   | M    |
| Chart Available/Hidden lists                                 | Grouped Airborne chart entry survives a leaf toggle                | 1. On Map 11, query a station and render its Chart<br>2. Leave Airborne chart group on but hide Airborne stations in Layers<br>3. Reopen Chart and inspect both labelled lists<br>4. Click the hidden entry's eye                                                                                                                                                                                                             | The grouped child chart entry appears once under Hidden; the previous chart selection clears to the guide. Available shows its empty-state instructions if no other chart is available. The eye restores the child, moves it to Available, and displays the station chart again; no orphan or duplicate entry remains                                                                                                  | M    |
| Custom slider stays Available with any visible backing layer | Main-layer visibility alone must not decide membership             | 1. On Map 11, select the custom slider entry backed by fire_progression/0 in Time Slider<br>2. In Layers, hide fire_progression/0 (the main path), fire_perimeters/1, and floods_canada/1, leaving only historical-flood/0 on; reopen Time Slider<br>3. Restore all four; then hide the three additional paths, leaving only fire_progression/0 on; reopen Time Slider                                                        | In both one-visible-layer cases the same custom slider remains exactly once in Available, never Hidden; its selected slider stays open. There are no separate entries for the three additional backing paths                                                                                                                                                                                                           | M    |
| Custom slider all hidden and eye restores all                | All four backing paths control one Hidden entry                    | 1. On Map 11, select the custom slider; hide its main path and two additional paths, leaving historical-flood/0 on<br>2. Hide historical-flood/0 last; also hide Airborne chart group as an unrelated control<br>3. Reopen Time Slider, inspect the lists, then click the custom slider's inline eye once<br>4. Inspect Layers and Time Slider again                                                                          | Only after the last backing layer is hidden does the custom entry leave Available and appear once in Hidden; selection clears to the guide. One eye click turns on ALL four paths, not just fire_progression/0, returns one entry to Available, and selects its slider. Airborne chart group remains off; time-filter settings do not change                                                                           | M    |
| Parent-hidden child eye restores ancestor visibility         | Group visibility is restored from each consumer panel              | 1. On Map 11, complete setup separately for each of Details, Data Table, and Chart<br>2. Hide Airborne chart group only; leave its child Airborne stations individually on<br>3. Open the consumer panel and inspect the child's Hidden entry<br>4. Click the child's inline eye and verify Layers, map rendering, and that consumer's Available list<br>5. Reset and repeat for the other two panels                         | The parent-hidden child remains listed under Hidden in each consumer. Its eye enables Airborne chart group as well as the child, the stations render again, and the child returns once to Available with its content selected. Merely setting the already-on child without enabling its ancestor is a failure                                                                                                          | M    |
| Hidden-list semantics and keyboard eye                       | Real list semantics, non-interactive rows, and focus after remount | 1. On Map 11, repeat a hide/show cycle in Details, Data Table, Chart, and Time Slider (hide all four backing paths for the slider)<br>2. Inspect each panel's heading/list associations and hidden row; click the row text without using its eye<br>3. Enter keyboard navigation and Tab to the eye; activate with Enter, then repeat using Space<br>4. Observe focus and the screen reader announcement while the item moves | Each panel uses distinct labelled Available/Hidden native lists, not a single visual grouping. Hidden row has tabIndex=-1 and is skipped by Tab; text click does nothing; the enabled eye has an accessible Show-layer label. Enter/Space restores the layer(s), announces the move through the polite live region, and focus follows selection into the right panel rather than being lost to the page or another map | M    |

---

## Add Layer

Demo page: `templates/demos/add-layers.html` (empty map in WM projection with projection selector)

### Add by URL

Test adding each supported layer type via URL:

| Test                              | Description                       | Steps                                                                                                                                                                                                                                                                            | Expected Result                                                                                                                  | Auto |
| --------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Esri Dynamic                      | Add by URL                        | 1. Paste an Esri Dynamic MapServer URL<br>2. Select layer type<br>3. Click Add                                                                                                                                                                                                   | Layer loads and renders on the map                                                                                               | M    |
| Esri Feature (MapServer)          | Add by URL                        | 1. Paste an Esri Feature MapServer URL                                                                                                                                                                                                                                           | Layer loads and renders                                                                                                          | M    |
| Esri Feature (FeatureServer)      | Add by URL                        | 1. Paste an Esri Feature FeatureServer URL                                                                                                                                                                                                                                       | Layer loads and renders                                                                                                          | M    |
| Esri Image                        | Add by URL                        | 1. Paste an Esri Image URL                                                                                                                                                                                                                                                       | Layer loads and renders                                                                                                          | M    |
| WMS                               | Add by URL                        | 1. Paste a WMS GetCapabilities URL                                                                                                                                                                                                                                               | Layer loads and renders                                                                                                          | M    |
| WFS                               | Add by URL                        | 1. Paste a WFS URL                                                                                                                                                                                                                                                               | Layer loads and renders                                                                                                          | M    |
| WFS `LAYERS` restriction (#3707)  | Requested layer only              | 1. Open Add Layers demo<br>2. Paste `https://openmaps.gov.bc.ca/geo/ows?SERVICE=WFS&REQUEST=GetCapabilities&VERSION=2.0.0&LAYERS=pub:WHSE_WATER_MANAGEMENT.GW_WATER_WELLS_WRBC_SVW`<br>3. Select OGC WFS and continue<br>4. Check the layer selector and add the requested layer | Only the requested water-wells layer is selectable; unrelated service layers are not offered or included in the added config     | M    |
| OGC Feature                       | Add by URL                        | 1. Paste an OGC Feature API URL                                                                                                                                                                                                                                                  | Layer loads and renders                                                                                                          | M    |
| GeoJSON                           | Add by URL                        | 1. Paste a GeoJSON URL                                                                                                                                                                                                                                                           | Layer loads and renders                                                                                                          | M    |
| CSV                               | Add by URL                        | 1. Paste a CSV URL                                                                                                                                                                                                                                                               | Layer loads and renders                                                                                                          | M    |
| GeoPackage                        | Add by URL                        | 1. Paste a GeoPackage URL                                                                                                                                                                                                                                                        | Layer loads and renders                                                                                                          | M    |
| KML                               | Add by URL                        | 1. Paste a KML URL                                                                                                                                                                                                                                                               | Layer loads and renders                                                                                                          | M    |
| XYZ Tiles                         | Add by URL                        | 1. Paste an XYZ Tiles URL                                                                                                                                                                                                                                                        | Layer loads and renders                                                                                                          | M    |
| Vector Tiles                      | Add by URL                        | 1. Paste a VectorTileServer URL                                                                                                                                                                                                                                                  | Layer loads with Mapbox GL styles applied                                                                                        | M    |
| WMTS                              | Add by URL                        | 1. Paste a WMTS GetCapabilities URL                                                                                                                                                                                                                                              | Capabilities parsed and tiles render                                                                                             | M    |
| Shapefile (ZIP)                   | Add by URL                        | 1. Paste a zipped shapefile URL                                                                                                                                                                                                                                                  | Layer loads and renders                                                                                                          | M    |
| WKB                               | Add by URL                        | 1. Paste a WKB URL                                                                                                                                                                                                                                                               | Layer loads and renders                                                                                                          | M    |
| GeoTIFF                           | Add by URL                        | 1. Paste a GeoTIFF URL                                                                                                                                                                                                                                                           | Layer loads and renders as tiled raster                                                                                          | M    |
| WMS duplicate group names (#3521) | Duplicate nested `<Name>` in tree | 1. Paste `https://maps.geogratis.gc.ca/wms/canimage_en?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0`<br>2. Wait for the layer tree to populate<br>3. Expand and select the `canimage` group checkbox                                                                        | Tree expands and the group selects without crashing (no `RangeError: Maximum call stack size exceeded`); viewer stays responsive | M    |

### Add by File Upload (Drag & Drop)

Demo page: `templates/demos/add-layers.html`

| Test                | Description       | Steps                                                          | Expected Result                                | Auto |
| ------------------- | ----------------- | -------------------------------------------------------------- | ---------------------------------------------- | ---- |
| Drag GeoJSON        | File upload       | 1. Drag a `.geojson` file onto the dropzone                    | File accepted and layer loads                  | M    |
| Drag CSV            | File upload       | 1. Drag a `.csv` file (with lat/lon columns) onto the dropzone | Layer loads                                    | M    |
| Drag KML            | File upload       | 1. Drag a `.kml` file onto the dropzone                        | Layer loads                                    | M    |
| Drag GeoPackage     | File upload       | 1. Drag a `.gpkg` file onto the dropzone                       | Layer loads                                    | M    |
| Drag GeoTIFF        | File upload       | 1. Drag a `.tif` file onto the dropzone                        | Layer loads                                    | M    |
| Drag Shapefile ZIP  | File upload       | 1. Drag a `.zip` shapefile onto the dropzone                   | Layer loads                                    | M    |
| Reject invalid file | Error on bad file | 1. Drag an unsupported file (e.g., `.pdf`, `.docx`)            | File rejected with error message               | M    |
| Browse button       | File picker opens | 1. Click "Choose a File" button                                | File picker opens filtered to valid extensions | M    |

### Add by Geocore UUID

> Time slider auto-creation behavior tested in [17a — Time Slider](programming/release-testing/17a-package-time-slider.md#geocore-auto-creation). Geochart auto-creation behavior tested in [17b — Geochart](programming/release-testing/17b-package-geochart.md#geocore-auto-creation).

| Test                     | Description             | Steps                                                                   | Expected Result                                        | Auto |
| ------------------------ | ----------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------ | ---- |
| Add geocore layer        | UUID resolves           | 1. Enter a geocore UUID<br>2. Click Add                                 | Layer loads and renders                                | M    |
| Geocore with geochart    | Chart shortcut appears  | 1. Add a geocore layer with geochart config (e.g., Airborne)            | Layer loads and geochart shortcut becomes available    | M    |
| Geocore with time slider | Slider shortcut appears | 1. Add a geocore layer with time slider config (e.g., Wireless Network) | Layer loads and time slider shortcut becomes available | M    |
| Add duplicate UUID       | Rejected                | 1. Add the same geocore UUID a second time                              | Second add is rejected (not allowed)                   | C    |

### Add Layer in Different Projections

Demo page: `templates/demos/add-layers.html` (has projection selector dropdown)

| Test       | Description    | Steps                                          | Expected Result                   | Auto |
| ---------- | -------------- | ---------------------------------------------- | --------------------------------- | ---- |
| Add in LCC | Renders in LCC | 1. Switch to LCC (EPSG:3978)<br>2. Add a layer | Layer loads and renders correctly | M    |
| Add in WM  | Renders in WM  | 1. Switch to WM (EPSG:3857)<br>2. Add a layer  | Layer loads and renders correctly | M    |

### Error Handling

| Test               | Description | Steps                                                  | Expected Result                                | Auto |
| ------------------ | ----------- | ------------------------------------------------------ | ---------------------------------------------- | ---- |
| Bad URL            | Error shown | 1. Enter an invalid or unreachable URL<br>2. Click Add | Error message displayed; viewer does not crash | M    |
| Unsupported format | Error shown | 1. Enter a URL that resolves to unsupported format     | Appropriate error is shown                     | M    |

### Add Layer Type Detection

| Test                 | Description        | Steps                                                | Expected Result                                                                                                                                                                                                                                                                                                                                                                                                                   | Auto |
| -------------------- | ------------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Type dropdown        | All types listed   | 1. Open Add Layer<br>2. Open the layer type dropdown | All 17 supported types listed: Comma Separated Values (CSV), Shapefile, ESRI Dynamic Service, ESRI Feature Service, ESRI Image Service, GeoJSON, GeoPackage, GeoTIFF, Keyhole Markup Language (KML), OGC Web Map Service (WMS), OGC Web Map Tile Service (WMTS), OGC Web Feature Service (WFS), Well-Known Binary (WKB), OGC API Features, XYZ Raster Tiles, Vector Tile Service, GeoCore Identifier. Static Image is not offered | C    |
| Auto-detect from URL | Type auto-selected | 1. Paste a known service URL (e.g., MapServer)       | Layer type is auto-detected in the dropdown                                                                                                                                                                                                                                                                                                                                                                                       | M    |

---

## Right Panel — Layer Info & Settings

### Layer Info Panel

| Test                      | Description            | Steps                                                                   | Expected Result                                                                                                                                                                                                                                                                                                                                       | Auto |
| ------------------------- | ---------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Open info                 | Right panel shows info | 1. On Map 1, select a layer in the left list                            | Right panel opens with layer info (name, type, source URL, sublayer list)                                                                                                                                                                                                                                                                             | M    |
| Correct info              | Info matches config    | 1. Compare displayed info with the layer config                         | Layer name, service URL, projection match the config                                                                                                                                                                                                                                                                                                  | M    |
| More Information sections | Info view sections     | 1. On Map 1, select a layer<br>2. Click the **More Information** button | The info view shows **Service Information** (type, resource and metadata links, service projection, bounds, scale limits when set, record counts when known, queryable) and **Active Filters** (or "No active filters"); temporal layers also show **Temporal Information** and, when the time slider uses them, **Temporal Dimension (Time Slider)** | M    |

### Shortcuts

Config: `configs/navigator/layers/all-layers.json` (has data-table tab)

Config (table disabled): `configs/navigator/demos/24b-initial-settings-states-controls.json` (`controls.table: false`)

| Test                             | Description                  | Steps                                                                                                                                                                                                         | Expected Result                                                                                                                             | Auto |
| -------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Data Table shortcut (footer tab) | Navigates to data-table tab  | 1. Run `testLayersToDataTableShortcut` in `suite-data-table`<br>2. Manual fixture: on Map 1 (`data-table` in footerBar), click the data table shortcut on a layer                                             | Footer bar switches to the data-table tab, open, with that layer selected                                                                   | A    |
| Data Table shortcut (modal)      | Opens lightweight modal      | 1. Load a config WITHOUT `data-table` in footerBar<br>2. Click the data table shortcut on a layer                                                                                                             | A lightweight data table opens as a modal/dialog for that layer                                                                             | M    |
| Data Table disabled              | Shortcut unavailable         | 1. Run `testConfigDisabledDataTableShortcut` in `suite-data-table`<br>2. Manual fixture: load `24b-initial-settings-states-controls.json` and check the **OGC WFS - All controls off** layer (`table: false`) | The Data Table shortcut is rendered but unavailable (`aria-disabled="true"`); clicking it does not change the active tab or table selection | A    |
| Geochart shortcut                | Navigates to geochart tab    | 1. Load a config with geochart plugin and a layer with geochart config<br>2. Click the chart shortcut on that layer                                                                                           | Footer bar switches to the geochart tab with that layer selected                                                                            | M    |
| Time Slider shortcut             | Navigates to time-slider tab | 1. Run `testLayersToTimeSliderShortcut` in `suite-time-slider`<br>2. Manual fixture: on Map 11, select **fire_progression_20230915** (the custom slider's main path) and click its time slider shortcut       | Footer bar switches to the time-slider tab, open, with that layer selected                                                                  | A    |

### Actions

| Test                 | Description                    | Steps                                                                                                              | Expected Result                                                                                                                                                                          | Auto |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Highlight layer      | Opacity boost on map           | 1. On Map 1, click the highlight button<br>2. Click again to remove                                                | Layer is visually highlighted (opacity boost); clicking again removes the highlight                                                                                                      | M    |
| Zoom to layer extent | Map zooms to bounds            | 1. On Map 1, click the zoom-to-extent button<br>2. Check the button, then pan/zoom the map and click it again      | Map zooms to that layer's geographic extent; the button is unavailable (`aria-disabled`) right after, until the map view or selected layer changes, then becomes available again (#3332) | C    |
| Reset layer          | Layer returns to initial state | 1. On Map 1, change a layer's opacity and turn off one of its style classes<br>2. Click the **Reset layer** button | Layer refreshes; its opacity, visibility, and style classes return to their configured initial values                                                                                    | M    |
| Remove layer         | Layer removed                  | 1. On Map 1, click the remove button<br>2. Let the undo timer expire                                               | Layer removed from map and all panels                                                                                                                                                    | C    |

### Opacity

| Test                 | Description            | Steps                                                                               | Expected Result                                | Auto |
| -------------------- | ---------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------- | ---- |
| Layer opacity slider | Opacity changes on map | 1. On Map 1, adjust a single layer's opacity slider                                 | Map rendering changes opacity accordingly      | M    |
| Group opacity        | Children capped        | 1. On Map 1, set opacity on a group layer                                           | All children are capped by the group's opacity | C    |
| Nested group opacity | Child capped by parent | 1. On Map 1, set opacity on parent group<br>2. Set different opacity on child group | Child opacity is capped by parent opacity      | C    |
| Opacity reset        | Full opacity restored  | 1. On Map 1, set opacity back to 100%                                               | Full opacity restored on map                   | M    |

### Group Layer — Right Panel

| Test                    | Description            | Steps                                                               | Expected Result                                       | Auto |
| ----------------------- | ---------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- | ---- |
| Select group info       | Group info shown       | 1. On Map 1, select a group layer in the left panel                 | Right panel shows group info with child layers listed | M    |
| Toggle child from right | Child toggles          | 1. On Map 1, toggle a child layer's visibility from the right panel | Map and legend update accordingly                     | C    |
| Toggle group from right | Group toggles children | 1. On Map 1, toggle the group's own visibility from the right panel | All children hidden on map (greyed out in legend)     | M    |

### Style Classes Visibility

| Test                      | Description           | Steps                                                                                                                       | Expected Result                                                           | Auto |
| ------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---- |
| Toggle style class        | Class hides on map    | 1. On Map 1, in the right panel, toggle a style class off for a uniqueValue/classBreaks layer                               | That class disappears from the map                                        | C    |
| Style class count         | Shows "y of x"        | 1. On Map 1, check the style class count display                                                                            | Shows "y of x classes" reflecting visible count                           | C    |
| Toggle all classes off    | No features render    | 1. On Map 1, turn off all style classes                                                                                     | No features render for that layer                                         | C    |
| Toggle all classes on     | All features reappear | 1. On Map 1, turn all back on                                                                                               | All features reappear                                                     | C    |
| Toggle classes visibility | All classes at once   | 1. On Map 1, select the CESI uniqueValue layer<br>2. Clear the **Toggle classes visibility** checkbox, then select it again | All classes turn off together (no features render), then all turn back on | M    |

### Settings Panel Navigation

| Test          | Description           | Steps                                 | Expected Result                       | Auto |
| ------------- | --------------------- | ------------------------------------- | ------------------------------------- | ---- |
| Open settings | Settings panel opens  | 1. Click the settings icon on a layer | Right panel opens with layer settings | M    |
| Back button   | Returns to layer info | 1. Click back button                  | Returns to the layer info view        | M    |

### Hoverable / Queryable

Config: `configs/navigator/demos/24b-initial-settings-states-controls.json` (layers with `hoverable: false`, `queryable: false`)

| Test              | Description      | Steps                                  | Expected Result                                            | Auto |
| ----------------- | ---------------- | -------------------------------------- | ---------------------------------------------------------- | ---- |
| Set hoverable off | No hover tooltip | 1. Disable hoverable in layer settings | Hover tooltip no longer appears for that layer             | M    |
| Set queryable off | No click query   | 1. Disable queryable in layer settings | Clicking on map does not query that layer in Details panel | M    |
| Re-enable both    | Restored         | 1. Turn hoverable/queryable back on    | Hover tooltip and click query work again                   | M    |

### Text Labelling

Config: `configs/navigator/demos/25-configured-feature-labels.json` (ESRI Feature with `layerText` config: Arial 12px bold italic, halo, declutter)

> Label rendering accuracy (field, styling, zoom) tested in [09 — Styles](programming/release-testing/09-styles.md#feature-labels).

| Test              | Description             | Steps                                          | Expected Result                           | Auto |
| ----------------- | ----------------------- | ---------------------------------------------- | ----------------------------------------- | ---- |
| Labels present    | Text labels on features | 1. Load the label config                       | Text labels appear on features on the map | M    |
| Toggle labels off | Labels disappear        | 1. Toggle text labelling off in layer settings | Labels disappear from the map             | M    |
| Toggle labels on  | Labels reappear         | 1. Toggle back on                              | Labels reappear on the map                | M    |

### WMS Layer Settings

| Test               | Description            | Steps                                                        | Expected Result                                                 | Auto |
| ------------------ | ---------------------- | ------------------------------------------------------------ | --------------------------------------------------------------- | ---- |
| WMS style selector | Styles listed as cards | 1. On Map 2, open settings for a WMS layer in the layers tab | Available WMS styles listed as cards with legend preview images | M    |
| Switch WMS style   | Map re-renders         | 1. On Map 2, select a different WMS style                    | Map re-renders with the new style                               | M    |

### Esri Image Layer Settings

| Test                     | Description               | Steps                                                                        | Expected Result                                                      | Auto |
| ------------------------ | ------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---- |
| Raster function selector | Functions listed as cards | 1. On Map 2, open settings for the ESRI Image layer in the layers tab        | Raster functions listed as cards with preview images                 | M    |
| Switch raster function   | Map re-renders            | 1. On Map 2, select a different raster function (e.g., NDVI)                 | Map re-renders with the new function                                 | M    |
| Mosaic rule configurator | Settings available        | 1. On Map 2, check the mosaic rule settings                                  | Mosaic rule settings available (method dropdown, operation dropdown) | M    |
| Change mosaic method     | Map updates               | 1. On Map 2, change the mosaic method (e.g., Center, Nadir, NorthWest)       | Map updates with the new mosaic method                               | M    |
| Change mosaic operation  | Map updates               | 1. On Map 2, change the mosaic operation (e.g., First, Last, Min, Max, Mean) | Map updates with the new operation                                   | M    |

### Layer Zoom Levels

Config: `configs/navigator/demos/07-layer-zoom-levels.json` (ESRI Dynamic with `minScale: 10000000`, group with `minZoom: 5`, child with `minZoom: 7, maxZoom: 10`)

| Test                  | Description         | Steps                                   | Expected Result               | Auto |
| --------------------- | ------------------- | --------------------------------------- | ----------------------------- | ---- |
| Layer appears at zoom | Visible in range    | 1. Zoom to the configured visible range | Layer appears on the map      | M    |
| Layer disappears      | Hidden out of range | 1. Zoom outside the visible range       | Layer disappears from the map | M    |

### All Layer Zoom Levels (Comprehensive)

Config: `configs/navigator/demos/08-all-layer-zoom-levels.json`

This config tests zoom and scale constraints across ALL layer types simultaneously.

| Test                               | Description                   | Steps                                                                                        | Expected Result                                                                    | Auto |
| ---------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---- |
| All layers visible at default zoom | Layers in range               | 1. On Map 9 (`08-all-layer-zoom-levels.json`)<br>2. Check legend                             | All configured layers are visible at the default zoom level (within their range)   | M    |
| maxZoom cap (zoom level 8)         | Layers disappear past max     | 1. Zoom beyond level 8<br>2. Check legend for greyed-out layers                              | Layers with `maxZoom: 8` disappear (greyed out in legend, `inVisibleRange: false`) | M    |
| minScale threshold                 | Scale-based disappearance     | 1. Zoom in until scale denominator drops below 10,000,000<br>2. Check legend                 | Layers with `minScale: 10000000` disappear                                         | M    |
| Combined constraint                | Most restrictive wins         | 1. Test layers with both zoom and scale constraints<br>2. Observe which limit triggers first | Both constraints apply independently — the most restrictive one wins               | M    |
| Layer types tested                 | All types respect limits      | 1. Check each layer type in legend at various zooms                                          | GeoJSON, Esri Dynamic, Esri Feature, WMS, WFS all respect zoom/scale limits        | M    |
| Group with hidden child            | Visibility + zoom constraints | 1. Check group (`point-feature-group`) with a child that has `visible: false` + maxZoom      | Both visibility and zoom constraints are respected correctly                       | M    |

### Layer Type Edge Cases

> Vector tile projection warning tested in [13 — Projection — Vector Tile on Projection Switch](programming/release-testing/13-projection.md#vector-tile-on-projection-switch).

---

## Layer Type Configs

These tests validate specific layer types using dedicated navigator configs. For "Add by URL" tests with empty maps, see [Add by URL](#add-by-url) above.

### Esri Dynamic — Group of Groups

Config: `configs/navigator/layers/esri-dynamic-group-of-groups.json`

| Test                         | Description               | Steps                                                                                                 | Expected Result                                                      | Auto |
| ---------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---- |
| Deeply nested groups         | Multi-level hierarchy     | 1. On Map 3 (or load the navigator with `esri-dynamic-group-of-groups.json`)<br>2. Expand legend tree | Multi-level group hierarchy renders correctly (groups within groups) | M    |
| Expand/collapse nested       | Tree navigation           | 1. Click expand/collapse arrows on nested groups<br>2. Navigate the tree                              | Tree structure is fully navigable at all levels                      | M    |
| Visibility per level         | Parent/child visibility   | 1. Toggle visibility at different nesting levels<br>2. Observe map and child icons                    | Parent hide hides all descendants; children show greyed-out state    | M    |
| Feature query on nested leaf | Query deeply nested layer | 1. Click on a feature from a deeply nested layer<br>2. Check details panel                            | Correct layer path and attributes displayed                          | M    |

### Esri Dynamic — Projections

Config: `configs/navigator/layers/esri-dynamic-projections.json`

| Test                       | Description                  | Steps                                                                                                | Expected Result                                                       | Auto |
| -------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---- |
| Load in default projection | Initial render               | 1. On Map 4 (or load the navigator with `esri-dynamic-projections.json`)<br>2. Observe the map       | Esri Dynamic layers render correctly in the configured projection     | M    |
| Switch projection          | Re-request in new projection | 1. Switch to a different projection with the projection button in the navbar<br>2. Observe map tiles | Layers re-request tiles in the new projection and render correctly    | M    |
| No artifacts               | Clean projection switch      | 1. After switching projection<br>2. Pan/zoom the map                                                 | No leftover tiles or rendering artifacts from the previous projection | M    |

### Vector Tiles

Config: `configs/navigator/layers/vector-tile.json`

| Test                        | Description               | Steps                                                                             | Expected Result                                                 | Auto |
| --------------------------- | ------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---- |
| Vector tile load            | Layers render             | 1. On Map 5 (or load the navigator with `vector-tile.json`)<br>2. Observe the map | Vector tile layers (CBCT French, CBMT English) render correctly | M    |
| Style URL                   | Style applied from URL    | 1. Observe tile rendering (colors, line weights, labels)                          | `styleUrl` is fetched and applied — correct visual appearance   | M    |
| Multiple vector tile layers | Independent toggle        | 1. Toggle each vector tile layer in legend                                        | Both layers can be toggled independently                        | M    |
| Zoom interaction            | Level-of-detail rendering | 1. Zoom in and out<br>2. Observe tile detail                                      | Vector tiles re-render at appropriate detail levels             | M    |

### WKB (Well-Known Binary)

Config: `configs/navigator/layers/wkb.json`

| Test                        | Description         | Steps                                                                           | Expected Result                                                           | Auto |
| --------------------------- | ------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---- |
| WKB from metadataAccessPath | Hex string geometry | 1. On Map 6 (or load the navigator with `wkb.json`)<br>2. Check first WKB layer | Layer loads geometry from the hex string in `metadataAccessPath`          | M    |
| WKB from dataAccessPath     | Data path geometry  | 1. Check the second WKB layer                                                   | Layer loads geometry from `source.dataAccessPath`                         | M    |
| Geometry display            | Polygons render     | 1. Observe the map                                                              | Both WKB polygons (South Africa shapes) render correctly                  | M    |
| Initial view layerIds       | Map zooms to extent | 1. Observe map extent on initial load                                           | Map zooms to the WKB layer extent (configured via `initialView.layerIds`) | M    |

### Shapefile (ZIP)

Config: `configs/navigator/layers/shapefile.json`

| Test                        | Description               | Steps                                                                                                  | Expected Result                                                  | Auto |
| --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ---- |
| Local shapefile ZIP         | Local ZIP loads           | 1. On Map 7 (`shapefile.json`)<br>2. Check local shapefile layer                                       | Crown Harvest Plans shapefile loads and renders polygons         | M    |
| Remote shapefile            | Remote fetch and render   | 1. Check the remote shapefile layer                                                                    | Wildfire HotSpots from `cwfis.cfs.nrcan.gc.ca` loads and renders | M    |
| Shapefile with custom style | UniqueValue style         | 1. Check the shapefile with `layerStyle` (uniqueValue on "SOURCE")<br>2. Compare legend icons with map | Renders with correct icon styles per source category             | M    |
| Multi-file shapefile        | Specific layerId from ZIP | 1. Check the shapefile with specific `layerId` entry (e.g., "sunchild_aquifer_py_tm")                  | Correct layer extracted from the multi-file ZIP                  | M    |

### GeoJSON Multi

Config: `configs/navigator/layers/geojson-multi.json`

| Test                    | Description                | Steps                                                         | Expected Result                                   | Auto |
| ----------------------- | -------------------------- | ------------------------------------------------------------- | ------------------------------------------------- | ---- |
| Multiple GeoJSON layers | All layers render          | 1. On Map 8 (`geojson-multi.json`)<br>2. Check legend and map | All configured GeoJSON layers render              | M    |
| Mixed geometry types    | Point/line/polygon display | 1. Observe map for different geometry types                   | Points, lines, and polygons all display correctly | M    |
| Independent visibility  | Toggle each layer          | 1. Toggle each GeoJSON layer in legend<br>2. Observe map      | Each layer toggles independently                  | M    |

### WMS Duplicate Group Names (#3521)

Config: inline on Map 10 — WMS `canimage_en` where a parent group and its child group share the same `<Name>` (`canimage`), configured with `layerId: 'canimage'`. The OGC WMS spec allows duplicate names across nesting levels.

| Test                         | Description                    | Steps                                                                      | Expected Result                                                                                                           | Auto |
| ---------------------------- | ------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---- |
| Config loads duplicate group | No infinite loop on config add | 1. On Map 10, wait for the map to finish loading                           | Map loads without hanging; the `canimage` group and its sublayers (e.g. `canimage-030`) appear in the legend/layers panel | M    |
| Duplicate group renders      | Sublayers render on the map    | 1. On Map 10, ensure the `canimage` group is visible<br>2. Observe the map | The CanImage tiles render on the map                                                                                      | M    |

### Layer Filter Combination

> Tested in [16 — Initial Settings — Filter Combination (Cross-Source)](programming/release-testing/16-initial-settings.md#filter-combination-cross-source).

### Opacity Hierarchical Capping

> Group and nested-group capping are tested in [Opacity](#opacity).

| Test                       | Description                       | Steps                                                                                                                               | Expected Result                                         | Auto |
| -------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---- |
| Restore after parent reset | Full opacity restored             | 1. On Map 1, set a group to 50% opacity and a child layer to 100%<br>2. Set the parent group back to 100%<br>3. Check child opacity | Child renders at its own opacity value (100%)           | C    |
| Highlight opacity snapshot | Opacity preserved after highlight | 1. Highlight a layer<br>2. Remove highlight<br>3. Check all sibling layer opacities                                                 | All layers return to their pre-highlight opacity values | C    |
