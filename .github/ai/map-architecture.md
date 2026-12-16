# Map, geo and OpenLayers runtime

Owner: MapGeoExpert. Public documentation is canonical.

Read only the linked section of each doc: search for its heading and read to the next heading of the same level; expand only if needed (`AGENTS.md` → Reading linked docs).

| Topic                                                                     | Canonical section                                                                                                                                                                |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initialization and typed map events                                       | [MapViewer events](../../docs/development/architecture/event-helper.md#mapviewer-events)                                                                                                      |
| Viewer/map DOM distinction, static/dynamic, crosshair/keyboard            | [Keyboard behavior](../../docs/overview/accessibility.md#keyboard-navigation-mode), [Implementation](ui-style-a11y-i18n.md#keyboard-mode-and-panel-focus)                             |
| Touch drag-pan and hover-focused wheel zoom                               | [Map interactions](../../docs/reference/api/map-viewer-api.md#map-interactions)                                                                                                        |
| Fixed collapsed viewer sizing and info bar                                | [MapController runtime](../../docs/development/architecture/controller-architecture.md#mapcontroller)                                                                                         |
| North-pole coordinate order, rotated pixel containment, hidden transforms | [MapController runtime](../../docs/development/architecture/controller-architecture.md#mapcontroller)                                                                                         |
| Effective scale/visibility                                                | [Layer runtime invariants](../../docs/development/how-to/adding-layer-types.md#runtime-invariants), [maintenance notes](layers.md#runtime-invariant-maintenance)                        |
| Config view shape and plugin loading                                      | [View settings](../../docs/guide/config/configuration-reference.md#viewsettings-required), [Package table](../../docs/guide/config/configuration-reference.md#package-configuration) |
| Controller/store synchronization                                          | [Store access](../../docs/development/architecture/using-store.md#store-access-patterns)                                                                                                      |
| Awaitable test zoom versus immediate MapViewer call                       | [Test zoom gotcha](../../docs/testing/automated/test-templates.md#controllers-vs-mapviewer-for-zoom)                                                                                   |
| Viewport boundary sampling and midpoint fitting                           | [Visible Viewport Boundary](../../docs/reference/api/map-viewer-api.md#visible-viewport-boundary)                                                                                      |
| Fullscreen enter/exit view restore, size-driven view constraints          | [Fullscreen view preservation](../../docs/development/architecture/controller-architecture.md#fullscreen-view-preservation)                                                                   |
| Feature/group zoom bound, WMS click-point extents, fit padding, marker    | [Feature and result-group zoom](../../docs/development/architecture/controller-architecture.md#feature-and-result-group-zoom)                                                                 |

## Viewport boundary and midpoint fitting

Public integration behavior and usage examples are documented in [Visible Viewport Boundary](../../docs/reference/api/map-viewer-api.md#visible-viewport-boundary).
Keep that section canonical for callers; this section records source-level implementation details only.

- `getViewportBoundaryLonLat()` samples the padded viewport rectangle using pixel-to-coordinate conversion, then transforms samples to lon/lat without wrapping longitudes. This preserves wrapped-world coordinates for integrations.
- `midpointWSENCoords` is assembled in west, south, east, north order. Do not treat the four coordinate pairs as an extent tuple.
- `fitViewportToMidpointsLonLat()` validates input and requires a usable rendered viewport before changing the view. It projects all four points, optionally updates rotation, fits a `MultiPoint`, and waits for rendering.
- The private rotation helper normalizes the projected west-to-east and south-to-north directions before combining them, so each direction has equal influence independent of length. Opposing estimates that cancel cannot define a unique rotation and raise `InvalidViewportMidpointsError`.
- Animated rotation completes before the fit because OpenLayers calculates the fit against the current view rotation. Either animation may be interrupted; cancellation rejects without rolling back view changes already applied.

Source: [`map-viewer.ts`](../../packages/geoview-core/src/geo/map/map-viewer.ts), especially `getViewportBoundaryLonLat()`, `fitViewportToMidpointsLonLat()`, and `#getViewportMidpointRotation()`.

## OpenLayers font redraw and layer disposal

- `MapViewer.createMap` installs its font-redraw handler before `setTarget` creates the OpenLayers renderer.
  The renderer captures the method when registering its global `checkedFonts` listener; replacing it after attachment is too late.
- Track the public `postrender` frame state and skip disposed (`null`) layer entries when notifying renderers.
  Layer disposal mutates the layer state shared with the last frame, which can remain stale while another map runs or a tab is hidden.
- Do not catch and suppress renderer errors. Surviving layers must still receive `handleFontsChanged`.

Source: [`MapViewer.createMap`](../../packages/geoview-core/src/geo/map/map-viewer.ts).

## Source navigation and guardrails

- Register init/ready listeners before `cgpv.init`; init can fire before layer loading finishes.
- Trace sizing through Shell → `useMapResize`, not just OL canvas dimensions.
- `NORTH_POLE_POSITION_LONLAT` uniquely stores lat/lon: swap at projection boundaries.
- Use pixel-space direction/containment; do not replace it with singular geographic bearings.
- MapViewer/OL access stays in controllers/plugin lifecycle, never rendered React components.
- [Rotation configuration](../../docs/guide/config/configuration-reference.md#viewsettings-required) must reach both `View` constructors,
  rotation interactions and the navbar selector; preserve it when replacing the view for projection changes.
  Clamp the initial store `rotation` to 0 when disabled (`map-state.ts`). OL defaults have no keyboard rotation; only
  `altShiftDragRotate`/`pinchRotate` need disabling, and the `View` constraint blocks API rotation (#3788).
- Rotation units differ: the map config, navbar selector and `setMapViewSettings` use degrees, but `MapViewer.rotate`
  and `MapController.rotate` pass radians unchanged to OpenLayers. Convert before calling them (TODO #3801).
- Crosshair pixel/coordinate alignment (#3712): follow the [keyboard contract](../../docs/overview/accessibility.md#keyboard-navigation-mode).
  `Crosshair` samples the viewport midpoint through `MapController.getViewportCenterPosition`; the controller forwards position queries to `MapViewer`, which owns pixel/client-coordinate conversion. Keep its CSS center and sampled pixel aligned.

For Swiper render clipping and drag isolation, follow [package-specific runtime routing](packages.md#swiper-runtime).

## Details zoom implementation

Public contract: [Feature and result-group zoom](../../docs/development/architecture/controller-architecture.md#feature-and-result-group-zoom).

- Every Details zoom (feature, group, follow pan) calls `startDetailsZoom` in `DetailsPanel`, which bumps an operation counter and returns an `isStale` check passed down to `LayerController`. A layout effect keyed on the selected layer and map click bumps the counter and ends follow mode in its **cleanup**, so every click or layer change (including A → B → A) and unmount supersede pending lookups and animations. Keep click-marker suppression (`lastDetailsZoomRef.clickCoordinates`) separate from follow validity.
- `LayerController.#zoomToExtentRestrictedIfCurrent` captures the OpenLayers fit callback's completion flag and returns `complete && !isStale()`. The general zoom promise also fulfills after cancellation, so promise fulfillment alone must never disable a zoom button or apply feature highlights; `zoomToExtentRestrictedAndHighlight` and `zoomToFeaturesGroupExtent` return that boolean.
- `useZoomButtonState` is called in the panel (not `FeatureInfo`, which remounts on navigation) with a string target key: the current feature (`layerPath|uid`) and the group (`layerPath|click|result count`, so late results re-enable it). It records the store extent after a successful fit and compares extent values; a layer-switch back with an unchanged view and target stays unavailable because a zoom would be a no-op.
- `panToExtentRestrictedAndOutline` fits with the current resolution as `minResolution`. Its boolean result identifies a completed fit that shares the feature-zoom minimum resolution or zoomed out to fit; only then should navigation mark the feature zoom unavailable.
- Group availability and missing-extent lookup share `#getFeaturesExtentLookup`. Supported implementations are vector layers, Esri Dynamic, and WMS with an associated WFS config. Re-evaluate availability when asynchronous geometry readiness changes.
- `GeoUtilities.hasFeatureGeometryExtent`/`getFeaturesGeometryExtent` exclude pure WMS click locations. A zero-size geometry extent is valid but needs a bounded fit to avoid maximum zoom.

Sources: [Details panel](../../packages/geoview-core/src/core/components/details/details-panel.tsx),
[layer controller](../../packages/geoview-core/src/core/controllers/layer-controller.ts),
[zoom-button hook](../../packages/geoview-core/src/core/components/common/hooks/use-zoom-button-state.ts).

## Layer zoom button state

Public contract: [LayerController](../../docs/development/architecture/controller-architecture.md#layercontroller).

- `useLayerZoomButtonState` wraps `useZoomButtonState` for the "Zoom to layer" button, shared by `LayerDetails` (layers right panel) and `SecondaryControls` (legend). It layers its own operation counter on top: `zoomToLayerExtent`'s completion boolean only marks the layer zoomed when the fit completed **and** the operation is still current. The hook's `zoomToLayerAndForget` entry point returns `void` and logs failures internally.
- A `useLayoutEffect` keyed on `targetKey` (the layer path and bounds) bumps the counter in its **cleanup**, so a target change (including A → B → A), changed bounds, or unmount supersedes a pending zoom before it can mark the wrong layer zoomed — the same guard family as the Details zoom's `isStale` check, but scoped to this hook's own instance instead of a panel-wide counter.
- The button's own `aria-disabled` condition OR-combines `isZoomed` with its existing visibility/parent-hidden/error checks; the click handler still early-returns when disabled, since `aria-disabled` never blocks activation by itself (#3332).

Source: [layer zoom-button hook](../../packages/geoview-core/src/core/components/common/hooks/use-layer-zoom-button-state.ts).

## GeoJSON injection and projection objects

Public contract: [GeoJSON Source Update](../../docs/reference/api/layer-api.md#geojson-source-update).

- `Projection.addProjectionIfMissing` must distinguish OpenLayers projection instances before generic spatial-reference metadata objects.
  Both are objects, but only the metadata path accepts `wkid`/`latestWkid`/`wkt`; never inspect OL private fields or convert one caller to hide
  dispatch errors (#3706). Existing instances resolve locally and retain identity.
- `GVGeoJSON.setGeojsonSource` stores the data projection and original GeoJSON, so replacement and projection-change reinjection exercise
  the instance path again. `LayerController.setGeojsonSource` starts feature-info refresh asynchronously after replacing the source.
- A map projection switch resets table query results. Tests should await the injected layer's next loaded event and explicitly query the
  reprojected source; an already-loaded status alone does not prove asynchronous reinjection has completed.

Sources: [`projection.ts`](../../packages/geoview-core/src/geo/utils/projection.ts),
[`gv-geojson.ts`](../../packages/geoview-core/src/geo/layer/gv-layers/vector/gv-geojson.ts),
[`layer-controller.ts`](../../packages/geoview-core/src/core/controllers/layer-controller.ts).

## Measurement geometries and projection switches

Public contract: [Map State Events](../../docs/reference/events/map-events.md#state-events).

- Each owner reprojects its own geometry group: `DrawerController` handles `draw-group`, and `MapController.#reprojectMeasurements`
  handles `MEASURE_GROUP_KEY` (`geoview-measurement`, in `@/core/utils/constant`) from `#handleMapProjectionChanged`. It stops the active Measure
  sketch first, because the sketch coordinates belong to the previous projection (#3771).
- Measure labels read the store projection (`useStoreMapCurrentProjectionEPSG`); Drawer uses the current viewer projection.
  Both update labels when the projection or language changes. Geodesic values should stay the same after a switch; a change in value
  means the projection was not passed to `GeoUtilities.getLength`/`getArea`. Measure totals and completion announcements, and Drawer tooltips,
  share `GeoUtilities.getGeometryMeasurement()` (formatted length/area plus label anchor, circles measured as 64-sided polygons) and
  `formatGeometryMeasurementLabel()` (canvas text for Measure, HTML for Drawer); Measure segment labels still call `getLength` per segment (#3772).
  Both center area totals on the interior point and place line totals above the last vertex; keep Drawer overlay positioning/offset in sync with Measure's `labelOffsetY`.
- `formatGeometryMeasurementLabel()` accepts exported string fields: sanitize both area and line-only HTML with `sanitizeHtmlContent`
  before returning it to Drawer overlays. Preserve `<br>`/`<sup>` formatting; canvas labels remain plain text.

Sources: [`map-controller.ts`](../../packages/geoview-core/src/core/controllers/map-controller.ts),
[`measurement.tsx`](../../packages/geoview-core/src/core/components/nav-bar/buttons/measurement.tsx),
[`utilities.ts`](../../packages/geoview-core/src/geo/utils/utilities.ts).
