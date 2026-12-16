# MapViewer API

> **Full API Reference:** [MapViewer — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html)
>
> TypeDoc is auto-generated from source code and always reflects the current method signatures, parameters, return types, and thrown errors.

The `MapViewer` class represents a single map instance. It provides methods for controlling map state, handling events, coordinate transformations, and managing interactions.

## Map interactions

On a dynamic map, drag panning (including a one-finger touch drag) does not require the map to be
focused first. Mouse-wheel zoom requires map focus, but the map takes focus when the mouse pointer
enters it, so the wheel zooms whenever the pointer is over the map. Keyboard navigation still uses
the focusable map target. Static maps disable map interactions.

## Accessing the MapViewer

```typescript
// Synchronous — throws if not found
const mapViewer = cgpv.api.getMapViewer('mapId');

// Asynchronous — waits until available
const mapViewer = await cgpv.api.getMapViewerAsync('mapId');
```

---

## Common Usage Patterns

### Map State

```typescript
// Language, theme, projection
mapViewer.getDisplayLanguage(); // 'en' | 'fr'
mapViewer.getDisplayTheme(); // 'geo.ca' | 'canada.ca' | 'light' | 'dark'
mapViewer.getProjection(); // OL Projection object
mapViewer.getMapState(); // Full state (projection, zoom, center, etc.)
mapViewer.getView(); // OL View object

// Center and size
const center = mapViewer.getView().getCenter(); // View center, in the map projection
const size = mapViewer.map.getSize(); // [width, height] in pixels (OpenLayers map)
const crosshair = mapViewer.getViewportCenterPosition(); // { lonlat, projected, pixel } at the full viewport center
await mapViewer.waitForMoveEnd(); // Resolves once any current pan/zoom has ended

// Set state
mapViewer.setCenter([-75.6972, 45.4215]); // lon/lat
mapViewer.setMapZoomLevel(10);
// There is no setExtent(): use zoomToExtent() or zoomToLonLatExtentOrCoordinate() (see Map Actions)
mapViewer.setView({
  projection: 3857,
  initialView: { zoomAndCenter: [10, [-75.6972, 45.4215]] },
  minZoom: 2,
  maxZoom: 19,
});

// Language, projection, theme
await mapViewer.setLanguage('fr', true); // true = also reload GeoCore layers in the new language
mapViewer.setProjection(3857); // Returns false if the projection code is not supported
mapViewer.setTheme('dark');
```

### Map Actions

```typescript
// Zoom: zoomToExtent(extent, useAnimation, options) expects an extent in the map projection
await mapViewer.zoomToExtent(mapViewer.convertExtentLonLatToMapProj([-76.1, 45.1, -75.2, 45.7]), true, {
  padding: [100, 100, 100, 100],
  maxZoom: 11,
});
await mapViewer.zoomToLonLatExtentOrCoordinate([-75.6972, 45.4215]);

// Custom components
mapViewer.addComponent('custom-id', <CustomComponent />);
mapViewer.removeComponent('custom-id');

// Refresh the sources of all layers (synchronous)
mapViewer.layer.refreshLayers();

// Wait for all layers to reach a status
const count = await mapViewer.layer.waitForAllLayersStatus('loaded');

// Create config from current state
const config = mapViewer.createMapConfigFromMapState();

// Reload or delete the map through cgpv.api (both delete the current MapViewer instance)
const newMapViewer = await cgpv.api.reload('mapId'); // Optional 2nd argument: a new config
await cgpv.api.deleteMapViewer('mapId', false); // false = keep the map div
```

### Saving and Restoring Map Configuration

`createMapConfigFromMapState()` captures selected current state as a reusable map configuration. It includes view/projection/rotation and basemap settings, layer order and supported layer settings such as visibility, opacity, and styles, UI configuration, and state from supported initialized packages. This is a richer persistence mechanism than the parameters supported by a shareable URL, not a serialization of the entire browser session.

The host application serializes the returned configuration as JSON and provides file download/upload or another storage mechanism. Reload the saved JSON text or a configuration URL through [`createMapFromConfig`](reference/api/api.md#creating-a-map), use `data-config-url` as described in [Creating Maps](guide/config/create-map.md), or parse the saved JSON and pass the configuration object to [`cgpv.api.reload`](reference/api/api.md#reloading-a-map) to replace an existing map. `reloadWithCurrentState` captures and recreates the map directly; it does not save a configuration file.

The configuration references data/services rather than bundling their contents. It is not a backup of query results, drawing geometries, credentials, arbitrary host/plugin state, or every live filter/interaction. The target map container supplies its identity and language. The AOI package's curated geographic destinations are separate from this API-based persistence workflow. See the [MapViewer](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html) and [API](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/API.html) TypeDoc references for full method contracts and options.

### Coordinate Transformations

```typescript
// LonLat ↔ Map projection
const mapCoord = mapViewer.convertCoordinateLonLatToMapProj([-75.6972, 45.4215]);
const lonLat = mapViewer.convertCoordinateMapProjToLonLat(mapCoord);

// Extent transforms
const mapExtent = mapViewer.convertExtentLonLatToMapProj([-76.1, 45.1, -75.2, 45.7]);
const lonLatExtent = mapViewer.convertExtentMapProjToLonLat(mapExtent);

// North arrow
const angle = mapViewer.getNorthArrowAngle();
```

### Visible Viewport Boundary

Use `getViewportBoundaryLonLat()` after map readiness to obtain the four corners and four
edge midpoints of the **rendered viewport**, in `[longitude, latitude]` degrees.
See [MapViewer — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html)
for the complete contract and errors. Boundary sampling and midpoint fitting are exposed directly on MapViewer for integrations.
Maintainers can see the [implementation notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/map-architecture.md#viewport-boundary-and-midpoint-fitting).

```typescript
const { corners, midpoints } = mapViewer.getViewportBoundaryLonLat();

// Midpoint WENS order: [west, east, north, south].
const wens = [midpoints.w[0], midpoints.e[0], midpoints.n[1], midpoints.s[1]];
// Standard bbox order is different: [west, south, east, north].
const midpointBox = [midpoints.w[0], midpoints.s[1], midpoints.e[0], midpoints.n[1]];
```

In LCC (EPSG:3978), straight viewport edges become curves in lon/lat. Corner latitudes
therefore do not describe the latitude at an edge midpoint. This API returns both sets
of points so integrators can choose their own representative-box policy, including
combining corners and midpoints at the far east/west of Canada. It does **not** return
a bounding envelope or guarantee that a midpoint-derived box contains the whole viewport.
`convertExtentMapProjToLonLat()` remains the separate, densified envelope conversion.

The rectangle excludes all OpenLayers View padding. In dynamic mode its bottom edge
is the top of the map-info bar; in static mode the bar does not overlay the canvas and
the bottom edge is the canvas bottom. Arbitrary panels and other overlays are not subtracted.
Pixels are CSS viewport pixels, independent of device pixel ratio.

Labels are **screen-relative**: `nw/ne/se/sw` mean top-left/top-right/bottom-right/bottom-left,
and `n/e/s/w` mean top/right/bottom/left. Rotation is respected, but after rotation these
labels need not correspond to geographic directions. Consequently, the example box
is a representative policy for suitable views, not a guaranteed ordered geographic extent.
Longitudes are not wrapped or clamped; antimeridian-crossing and polar views require
an integration-specific policy before using a box in another projection.

Results are fresh snapshots with no store or event payload changes. Recompute on
“Search this Area”, or use existing move-end and size-change events:

```typescript
mapViewer.onMapMoveEnd((sender, event) => {
  const boundary = sender.getViewportBoundaryLonLat();
  // Pass boundary to the integration's area-selection logic.
});
```

After programmatic projection, rotation, padding, or size changes, wait for rendering
before sampling. A missing/zero-sized viewport, invalid padding, unavailable pixel
transform, or non-finite boundary throws `MapViewportUnavailableError` rather than
returning partial coordinates.

#### Fitting the Viewport to Captured Midpoints

`midpointWSENCoords` contains **four coordinate pairs** in west, south, east, north
screen-edge order. It is not the four-number `[west, south, east, north]` bbox.
Pass it directly to `fitViewportToMidpointsLonLat()` on the viewer:

```typescript
const { midpointWSENCoords } = mapViewer.getViewportBoundaryLonLat();

// Later, restore the view from the captured coordinates.
await mapViewer.fitViewportToMidpointsLonLat(midpointWSENCoords);

// Without animation:
await mapViewer.fitViewportToMidpointsLonLat(midpointWSENCoords, true, false);

// Preserve the current rotation while fitting (animation remains enabled):
await mapViewer.fitViewportToMidpointsLonLat(midpointWSENCoords, false);
```

The second argument, `useRotation`, defaults to `true`; set it to `false` to preserve the
current map rotation. The third argument, `useAnimation`, also defaults to `true`.
Calls that previously passed an animation flag in second position must move it to third.

With rotation enabled, the method aligns the west/east direction with the left/right
edges and the south/north direction with the bottom/top edges, then fits **the four
points themselves**, not their axis-aligned extent.

For coordinates from the same projection and viewport aspect ratio, this restores
the original center, resolution, and rotation (subject to existing view constraints).
After a projection or aspect-ratio change, it chooses the closest matching orientation
and keeps all four points inside the padded visible rectangle when constraints permit;
they need not all land exactly on the edge midpoints or cover the original viewport corners.

No additional zoom margin is added. Current View padding (including the dynamic map-info
bar), zoom limits, extent constraints, and rotation constraints apply. Longitudes are
used as supplied, without antimeridian wrapping; preserve the unwrapped longitudes
returned by the boundary API when using Web Mercator across the antimeridian. The input
array is not modified.

Animation defaults to enabled. When enabled, rotation completes before fitting, and the
promise resolves after rendering completes. Interrupted animation rejects; already-applied
movement is not rolled back. Invalid coordinates, an unusable viewport, or midpoint pairs
that cannot define an orientation reject with the errors documented in TypeDoc.

### Map Interactions

```typescript
const select = mapViewer.initSelectInteractions();
const extent = mapViewer.initExtentInteractions();
const draw = mapViewer.initDrawInteractions('my-geometries', 'Polygon', {
  strokeColor: 'blue',
  fillColor: 'rgba(0, 0, 255, 0.2)',
});
const modify = mapViewer.initModifyInteractions('my-geometries', {
  strokeColor: 'red',
});
const snap = mapViewer.initSnapInteractions('my-geometries');
```

---

## Event Handling

For map lifecycle, view, state, and component events, see the [Map Events catalog](reference/events/map-events.md). It documents when to register listeners and how to remove them.

Geometries in your own geometry groups are not reprojected for you. In an `onMapProjectionChanged` handler, transform them once
with `geometry.transform(payload.previousProjection, payload.projection)`, as the core Drawer and Measure tools do. To measure them,
pass the current map projection to `GeoUtilities.getLength(geometry, projection)` and `GeoUtilities.getArea(geometry, projection)`.
The projection is required: the underlying `ol/sphere` functions assume EPSG:3857 coordinates otherwise, which is wrong in other
projections such as EPSG:3978.

---

## Best Practices

1. **Access after initialization** — Always access MapViewer methods after the map has been initialized. Map readiness (`onMapReady`, `waitForMapReady()`) does not mean layers are loaded; wait for `onMapLayersLoaded` or `layer.waitForAllLayersStatus('loaded')` when you need them (see [Map Events](reference/events/map-events.md#lifecycle-events))
2. **Error handling** — Include error handling when using methods that may throw
3. **Performance** — Be mindful when calling methods that trigger redraws
4. **Cleanup** — Call `cgpv.api.deleteMapViewer(mapId, deleteContainer)` when dynamically destroying maps; `mapViewer.delete()` alone does not unmount the map

---

## See Also

- **[MapViewer — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html)** — Complete method reference
- [API Reference](reference/api/api.md) — Main API entry points
- [Layer API](reference/api/layer-api.md) — Layer management
- [Geometry API](reference/api/geometry-api.md) — Vector geometry operations
- [Choose a Public API](reference/api/README.md#choose-a-public-api) — Public entry points for performing actions
