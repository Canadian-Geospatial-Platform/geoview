# GeoView API Documentation

> **Full API Reference:** [API — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/API.html)
>
> TypeDoc is auto-generated from source code and always reflects the current method signatures, parameters, return types, and thrown errors.

## Overview

After the GeoView script loads, access the main API through `cgpv.api` (`window.cgpv.api`). It provides methods for creating, reloading, and deleting map viewers, and gives access to layer management, plugins, and utility functions.

## Properties

| Property    | Type               | Description                                    |
| ----------- | ------------------ | ---------------------------------------------- |
| `config`    | `typeof ConfigApi` | Access to configuration API (work in progress) |
| `layer`     | `typeof LayerApi`  | Access to layer management static API          |
| `plugin`    | `typeof Plugin`    | Access to package functionality                |
| `utilities` | `Object`           | Collection of utility functions                |

Internally, GeoView uses `plugin` in API names and `package` for the corresponding extension package.

---

## Common Usage Patterns

### Creating a Map

```typescript
const mapViewer = await cgpv.api.createMapFromConfig(
  'mapDiv',
  JSON.stringify({
    map: {
      interaction: 'dynamic',
      viewSettings: {
        projection: 3978,
        initialView: { zoomAndCenter: [4, [-95, 55]] },
      },
      basemapOptions: { basemapId: 'transport', shaded: true },
    },
    theme: 'dark',
  }),
  800
);
```

Use `createMapFromConfigFast()` to return immediately without waiting for the map to be ready.

### Reloading a Map

```typescript
// Reload with a new config
await cgpv.api.reload('mapId', newConfig);

// Reload using current state (e.g., after language change)
await cgpv.api.reloadWithCurrentState('mapId');
```

### Deleting a Map

```typescript
await cgpv.api.deleteMapViewer('mapId', true); // true = also remove the div
```

### Accessing a Map Viewer

Use the map container's HTML `id` to look up its viewer. If you do not know the ID, list the registered maps with `getMapViewerIds()`.

```typescript
const ids = cgpv.api.getMapViewerIds();
const isRegistered = cgpv.api.hasMapViewer('mapId');
```

Use `getMapViewer()` when you know the map is registered; it throws if the ID is not found.

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
```

If map creation is still in progress, `getMapViewerAsync()` waits for the viewer to be registered. If your code needs the map to be ready, call `await mapViewer.waitForMapReady()` on the returned viewer or, for maps rendered by `cgpv.init()`, use the [`cgpv.onMapReady` lifecycle callback](app/api/cgpv.md#typical-usage). A ready map can still be loading its layers; see [Lifecycle Events](app/events/map-events.md#lifecycle-events).

```typescript
const mapViewer = await cgpv.api.getMapViewerAsync('mapId');
```

For actions you can take with the returned viewer, see the [MapViewer API](app/api/map-viewer-api.md) and [Layer API](app/api/layer-api.md).

### Utilities

```typescript
cgpv.api.utilities.core; // Core utility functions
cgpv.api.utilities.geo; // Geographic utility functions
cgpv.api.utilities.projection; // Projection utilities
cgpv.api.utilities.date; // Date management utilities
```

---

## See Also

- **[API — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/API.html)** — Complete method reference
- [app/api/cgpv.md](app/api/cgpv.md) — Global cgpv object documentation
- [app/api/map-viewer-api.md](app/api/map-viewer-api.md) — MapViewer instance methods
- [app/api/layer-api.md](app/api/layer-api.md) — Layer management API
- [controllers.md](app/events/controllers.md) — Controllers API documentation
- [API Utilities](app/api/utilities.md) — Utilities documentation
