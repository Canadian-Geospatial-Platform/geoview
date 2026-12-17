# 22 — API & Programmatic Usage

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-22-api-programmatic.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-22-api-programmatic.html) — Links to demo-function-event, geometry, inter-all, bounding-box-selector, panels demo pages.
>
> **Blocked:** The demo links on rt-22 use a `../` path and do not open. Use the direct demo link in each section.

Testing the public JavaScript API, event system, geometry API, dynamic panel management, and programmatic map manipulation.

For the API and events these checks exercise, see [cgpv](reference/api/cgpv.md), [MapViewer API](reference/api/map-viewer-api.md), [Layer API](reference/api/layer-api.md), [Geometry API](reference/api/geometry-api.md), [Map events](reference/events/map-events.md) and [Layer events](reference/events/layer-events.md).

## API Functions & Events

Demo: [demo-function-event.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-function-event.html). The page shows its events as notifications.

| Test                      | Description               | Steps                                                                                                                                            | Expected Result                                                                                                                                                                                                                                 | Auto |
| ------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Layer status monitoring   | Real-time status updates  | 1. Load the page<br>2. Observe the collapsible "Layers Status" section                                                                           | Updates in real-time as layers load (shows status transitions: loading → loaded / error)                                                                                                                                                        | M    |
| Event listeners fire      | Events trigger on actions | 1. Pan the map<br>2. Click "Add WMS layer"<br>3. Click "Remove GeoJSON layer"<br>4. Open the notifications                                       | `onMapMoveEnd` adds "MapViewer: Map moved to center x … and y … (map projection)"; `onLayerConfigAdded` adds "LayerApi: wmsLYR1-msi added" and `onLayerCreated` adds "… created"; `onLayerConfigRemoved` adds "LayerApi: geojsonLYR1/… removed" | M    |
| Map event notifications   | Map events trigger        | 1. Zoom the map<br>2. Click "Change basemap"<br>3. Click "Change language to French"                                                             | Notifications from `onMapResolutionChanged` ("Zoomed to level…"), `basemap.onBasemapChanged` ("Basemap changed to…") and `onMapLanguageChanged` ("Map language changed to fr")                                                                  | M    |
| Layer visibility events   | Visibility events trigger | 1. Click "Toggle Top 100 visibility"                                                                                                             | `onLayerVisibilityToggled` adds "LayerApi: layer esriFeatureLYR5/0 visibility set to …"; the layer hides or shows                                                                                                                               | M    |
| Active filters display    | Filter textareas update   | 1. Pick a layer path in "Showing active filters for layer path"<br>2. Filter that layer from the UI (for example, a data table or legend filter) | The Initial, Class, Data, Time and All filter textareas show the layer's current filters and refresh when `onLayerFilterApplied` fires                                                                                                          | M    |
| Error layer in event list | Error layer doesn't crash | 1. Observe the intentional error layer (`errorId`)                                                                                               | Reports error status in the layer status display without crashing the page                                                                                                                                                                      | M    |

## Geometry API (Programmatic)

Demo: [geometry.html](https://canadian-geospatial-platform.github.io/geoview/public/geometry.html)

| Test                    | Description                  | Steps                                                     | Expected Result                                       | Auto |
| ----------------------- | ---------------------------- | --------------------------------------------------------- | ----------------------------------------------------- | ---- |
| Add Polyline            | Polyline appears on map      | 1. Click "Add Polyline" button                            | A polyline geometry appears on the map                | M    |
| Add Polygon             | Polygon appears on map       | 1. Click "Add Polygon" button                             | A polygon geometry appears on the map                 | M    |
| Add Circle              | Circle appears on map        | 1. Click "Add Circle" button                              | A circle geometry appears on the map                  | M    |
| Add Marker Icon         | Marker icon appears on map   | 1. Click "Add Marker Icon" button                         | A marker icon appears on the map                      | M    |
| Create Geometry Group   | Group appears in dropdown    | 1. Enter a group name<br>2. Click "Create Geometry Group" | Group appears in the select dropdown                  | M    |
| Active group assignment | Geometries added to group    | 1. Select a group from the dropdown<br>2. Add geometries  | New geometries are added to the selected group        | M    |
| Delete Group            | Group geometries removed     | 1. Select a group<br>2. Click "Delete Active Group"       | All geometries in that group are removed from the map | M    |
| Default group           | No-group defaults to Default | 1. Add geometries without selecting a custom group        | They belong to the "Default" group                    | M    |

## Interactions API (Low-Level Draw)

Demo: [inter-all.html](https://canadian-geospatial-platform.github.io/geoview/public/inter-all.html)

| Test                      | Description                       | Steps                                                                                                                                                      | Expected Result                                     | Auto |
| ------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---- |
| Multi-group drawing       | Groups render with correct colors | 1. Draw shapes in Group A (blue), Group B (green), and Group C (red)                                                                                       | Each group's shapes render with correct colors      | M    |
| Shape selection per group | Drawing mode per shape type       | 1. Select each shape type (Points/Lines/Circles/Polygons) in each group                                                                                    | Drawing mode activates correctly for each           | M    |
| Select + Translate mode   | Shapes can be moved               | 1. Enable "Select + Translate mode" checkbox<br>2. Click a shape to select it<br>3. Drag to move                                                           | Shape translates to the new position                | M    |
| Extent mode               | Extent rectangle drawn            | 1. Enable "Extent mode" checkbox<br>2. Shift-Drag to draw an extent rectangle<br>3. Shift-Drag corners/edges to resize<br>4. Shift-Click outside to remove | Extent rectangle is drawn, resizable, and removable | M    |
| Modify mode per group     | Vertices become draggable         | 1. Enable "Modify" for a group<br>2. Drag a vertex                                                                                                         | Vertices are draggable on that group's shapes only  | M    |
| Snap toggle               | Snapping to existing vertices     | 1. Enable "Snap" for a group<br>2. Draw near an existing vertex                                                                                            | Snapping occurs                                     | M    |

## Bounding Box Selector

Demo: [inter-bounding-box-selector.html](https://canadian-geospatial-platform.github.io/geoview/public/inter-bounding-box-selector.html)

| Test                | Description                | Steps                                           | Expected Result                                                                     | Auto |
| ------------------- | -------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------- | ---- |
| Initial box display | Default box on load        | 1. Load the page                                | Bounding box rectangle appears with default coordinates (N:70, E:-70, S:60, W:-100) | M    |
| Form → Map sync     | Input change updates map   | 1. Change the North input to 75                 | Bounding box on map updates to reflect the new extent                               | M    |
| Map → Form sync     | Drag updates inputs        | 1. Drag a corner of the bounding box on the map | Coordinate inputs update to reflect the new position                                | M    |
| Translate box       | Box moves with drag        | 1. Click and drag the center of the box         | Box moves; all four coordinate inputs update                                        | M    |
| Resize via vertices | Box resizes with edge drag | 1. Drag an edge or vertex of the box            | Box resizes; corresponding inputs update                                            | M    |

## Add Panels API

Demo: [add-panels.html](https://canadian-geospatial-platform.github.io/geoview/public/add-panels.html)

| Test              | Description                   | Steps                                                 | Expected Result                                    | Auto |
| ----------------- | ----------------------------- | ----------------------------------------------------- | -------------------------------------------------- | ---- |
| Add Appbar Panel  | Panel tab added to app bar    | 1. Click "Add Appbar Panel"                           | New panel tab appears in the app bar with content  | M    |
| Add Navbar Panel  | Panel button in nav bar       | 1. Click "Add Navbar Panel"                           | New panel button appears in the navigation bar     | M    |
| Add Navbar Button | Button in specified group     | 1. Enter a group name<br>2. Click "Add Navbar Button" | Button appears in the specified group              | M    |
| Multiple panels   | Each panel has unique content | 1. Add several appbar panels                          | Each appears as a separate tab with unique content | M    |
| Panel interaction | Dynamic panels open/close     | 1. Click the dynamically added panel tabs             | They open and close correctly                      | M    |

## API Loads (Geometry Endpoint)

Demo: [api-loads.html](https://canadian-geospatial-platform.github.io/geoview/public/api-loads.html)

| Test                             | Description              | Steps                              | Expected Result                                                  | Auto |
| -------------------------------- | ------------------------ | ---------------------------------- | ---------------------------------------------------------------- | ---- |
| data-geometry-endpoint attribute | Map uses endpoint        | 1. Load the page                   | Map initializes with the configured `data-geometry-endpoint` URL | M    |
| Load geometries from URL param   | Geometries from STAC API | 1. Append `?geoms=<id>` to the URL | Geometries from the STAC API are loaded and displayed on the map | M    |
| No geoms param                   | Empty state graceful     | 1. Load the page without `?geoms=` | Map loads without errors (empty state)                           | M    |

## PyGeoAPI Process Integration

Demo: [pygeoapi-processes.html](https://canadian-geospatial-platform.github.io/geoview/public/pygeoapi-processes.html)

| Test                | Description              | Steps                                               | Expected Result                                                 | Auto |
| ------------------- | ------------------------ | --------------------------------------------------- | --------------------------------------------------------------- | ---- |
| POST process result | Process GeoJSON renders  | 1. Load the page                                    | GeoJSON layer from PyGeoAPI process response renders on the map | M    |
| Layer attributes    | Attributes in data table | 1. Open the data table for the process-result layer | Feature attributes are present and correctly displayed          | M    |

## GeoJSON Feature Injection

Demo: [demo-geojson-inject.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-geojson-inject.html)

| Test                        | Description                    | Steps                                                        | Expected Result                                                   | Auto |
| --------------------------- | ------------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------- | ---- |
| Empty layer on load         | No features initially          | 1. Load the page                                             | Map initializes with an empty GeoJSON layer (no features visible) | M    |
| Inject features             | Features appear on map         | 1. Use the API/buttons to inject GeoJSON features            | Features appear on the map                                        | M    |
| Multiple injections         | Features accumulate            | 1. Inject features multiple times                            | They accumulate (previous features persist)                       | M    |
| Layer in legend             | Legend shows layer             | 1. Check the legend                                          | GeoJSON layer appears in the legend even when empty               | M    |
| Feature count in data table | Data table reflects injections | 1. Open the data table for the GeoJSON layer after injection | Row count matches the number of injected features                 | M    |

## Events Demo

Demo: [events.html](https://canadian-geospatial-platform.github.io/geoview/public/events.html)

| Test               | Description                | Steps                                                  | Expected Result                                                                               | Auto |
| ------------------ | -------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ---- |
| Map init event     | Init callback runs on load | 1. Load the page                                       | The `cgpv.onMapInit` callback shows the snackbar "This is my first snackbar!"                 | M    |
| Map move event     | Move events captured       | 1. Pan the map                                         | The position panel shows "Map … with center x … and y … (map projection)" from `onMapMoveEnd` | M    |
| Map rotation event | Rotation events captured   | 1. Rotate the map (Alt+Shift+drag)                     | The rotation panel shows "Map … rotation …" from `onMapRotation`                              | M    |
| Notifications API  | Notification buttons work  | 1. Click Success, Info, Warning and Error Notification | Each click adds a notification of that type                                                   | M    |

## Event Lifecycle

Demo: [demo-function-event.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-function-event.html). The deployed page already registers its own callbacks, so run these steps on a local copy of `templates/demos-specific/demo-function-event.html` and add your code before `cgpv.init()` or inside its `cgpv.onMapInit` callback.

`cgpv.onMapInit` and `cgpv.onMapReady` each keep one callback; each call replaces the previous one. To add several handlers, register them on the `MapViewer` events inside the callback.

| Test               | Description         | Steps                                                                                                                                                        | Expected Result                                                                                                                                 | Auto |
| ------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| onMapInit fires    | Init event fires    | 1. Register `cgpv.onMapInit(callback)` before `cgpv.init()`<br>2. Call `cgpv.init()`                                                                         | Callback fires with a valid `MapViewer` instance                                                                                                | C    |
| onMapReady fires   | Ready event fires   | 1. Register `cgpv.onMapReady(callback)` before `cgpv.init()`<br>2. Inside the `cgpv.onMapInit` callback, register `mapViewer.onMapLayersLoaded(callback)`    | `onMapReady` fires once the layers are registered, while some may still be loading; `onMapLayersLoaded` fires later, when all layers are loaded | C    |
| Init before Ready  | Event order correct | 1. Register both `onMapInit` and `onMapReady`<br>2. Log timestamps in each                                                                                   | `onMapInit` always fires before `onMapReady`                                                                                                    | C    |
| Multiple listeners | One cgpv callback   | 1. Call `cgpv.onMapInit` 3 times with different callbacks before `cgpv.init()`<br>2. In the last callback, register 3 `mapViewer.onMapLayersLoaded` handlers | Only the last `cgpv.onMapInit` callback fires; all 3 `onMapLayersLoaded` handlers fire                                                          | C    |
| Handler exception  | Map survives error  | 1. Register a `cgpv.onMapInit` callback that throws an error<br>2. Call `cgpv.init()`                                                                        | The console logs "An error happened in the initialization callback." and the map still initializes                                              | C    |
| onMapMoveEnd       | Move event fires    | 1. Register `mapViewer.onMapMoveEnd(callback)`<br>2. Pan the map                                                                                             | Callback fires; `event.lonlat` holds the new view center in map projection coordinates (for example EPSG:3978 metres), not longitude/latitude   | C    |

## Controller Direct API

Demo: [demo-function-event.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-function-event.html). Run the calls in the browser console on `const mapViewer = cgpv.api.getMapViewer('map1')`.

Tests that controller methods work when called programmatically (not just via UI).

| Test                                       | Description                    | Steps                                                                                                   | Expected Result                                                                                           | Auto |
| ------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---- |
| mapController.zoomMap                      | Programmatic zoom              | 1. Call `mapViewer.controllers.mapController.zoomMap(8)`                                                | Map zooms to level 8. Automated in `testMapZoom` (suite-map-functions)                                    | A    |
| mapController.zoomToExtent                 | Programmatic extent zoom       | 1. Call `mapViewer.controllers.mapController.zoomToExtent(extent)` with an extent in the map projection | Map zooms to the specified extent                                                                         | C    |
| mapController.rotate                       | Programmatic rotation          | 1. Call `mapViewer.controllers.mapController.rotate(Math.PI / 4, false)` (radians)                      | Map rotates to 45 degrees. Automated in `testMapRotation('polar-rotation')` (suite-map-functions)         | A    |
| layerController.setLayerOpacity            | Programmatic opacity           | 1. Call `mapViewer.controllers.layerController.setLayerOpacity(layerPath, 0.3)`                         | Layer opacity changes to 0.3 on the map. Automated in `testSetLayerOpacity` (suite-layer-functions)       | A    |
| layerController.setOrToggleLayerVisibility | Programmatic visibility        | 1. Call `mapViewer.controllers.layerController.setOrToggleLayerVisibility(layerPath, false)`            | Layer disappears from the map. Automated in `testSetLayerVisibleIncludingParents` (suite-layer-functions) | A    |
| uiController.setFullScreen                 | Programmatic fullscreen        | 1. Call `mapViewer.controllers.uiController.setFullScreen(true)`                                        | Map enters fullscreen mode                                                                                | C    |
| mapController.setProjection                | Programmatic projection switch | 1. Call `mapViewer.controllers.mapController.setProjection(3857)`                                       | Map switches to Web Mercator and re-renders                                                               | C    |
