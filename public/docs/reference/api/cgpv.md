# CGPV Global Object

> **Full API Reference:** [TypeCGPV — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/types/TypeCGPV.html)
>
> TypeDoc is auto-generated from source code and always reflects the current types and signatures.

The `cgpv` object is assigned to `window.cgpv` when the GeoView script (`cgpv-main.js`) loads. It is the entry point for interacting with GeoView maps and their lifecycle.

> **Important:** The `cgpv` object is frozen with `Object.freeze()` after creation. Its properties cannot be modified.

---

## Properties

| Property         | Type                                                    | Description                                          |
| ---------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| `init`           | `() => void`                                            | Initializes all maps found in the DOM                |
| `onMapInit`      | `(callback: MapViewerDelegate) => void`                 | Sets the single callback for the map init event      |
| `onMapReady`     | `(callback: MapViewerDelegate) => void`                 | Sets the single callback for the map ready event     |
| `api`            | `API`                                                   | Main API class — manage map viewers, layers, plugins |
| `reactUtilities` | `{ react, createRoot, createElement }`                  | Shared React library (ensures single React instance) |
| `translate`      | `typeof translate`                                      | Shared react-i18next translation module              |
| `ui`             | `{ useTheme, useMediaQuery, useWhatChanged, elements }` | Shared MUI hooks and UI component library            |
| `logger`         | `typeof logger`                                         | Logging system (logInfo, logWarning, logError, etc.) |

```typescript
type MapViewerDelegate = (mapViewer: MapViewer) => void;
```

---

## Typical Usage

```html
<div
  id="map1"
  class="geoview-map"
  data-lang="en"
  data-config='{"map": {"viewSettings": {"projection": 3978, "initialView": {"zoomAndCenter": [4, [-95, 55]]}}}}'
></div>

<script src="cgpv-main.js"></script>
<script>
  // Register handlers BEFORE init
  cgpv.onMapInit((mapViewer) => {
    console.log('Map init:', mapViewer.mapId);

    // Add more listeners on the MapViewer itself
    mapViewer.onMapLayersLoaded((sender) => {
      console.log('All layers loaded:', sender.mapId);
    });
  });

  cgpv.onMapReady((mapViewer) => {
    console.log('Map ready (layers may still be loading):', mapViewer.mapId);
  });

  // Initialize all maps
  cgpv.init();

  // Later: access a map via the API (maps are registered asynchronously after init)
  cgpv.api.getMapViewerAsync('map1').then((mapViewer) => {
    console.log('Map registered:', mapViewer.mapId);
  });
</script>
```

### `cgpv.init()`

Scans the DOM for all elements with the `geoview-map` class and renders a map in each one. Each element must have a `data-config` attribute with the map configuration (JSON string) and optionally `data-lang` for the language.

> **Note:** Always register `onMapInit` and `onMapReady` callbacks **before** calling `init()`.

`cgpv.onMapInit` and `cgpv.onMapReady` each keep **one** callback: calling either again replaces the previous callback. The callbacks set when `cgpv.init()` runs apply to every map that call renders; maps created with `cgpv.api.createMapFromConfig()` do not use them. To register several listeners, use the `MapViewer` events (`mapViewer.onMapInit()`, `mapViewer.onMapReady()`, `mapViewer.onMapLayersLoaded()`), as in the example above. See [Map Events](reference/events/map-events.md#lifecycle-events) for the full lifecycle.

### `cgpv.onMapInit(callback)`

Fires when a map is initialized (but before layers are processed).

### `cgpv.onMapReady(callback)`

Fires when the map is ready for interaction. Its configured layers are registered but may still be processing or loading. When your code needs every layer loaded, use `mapViewer.onMapLayersLoaded()` or `await mapViewer.layer.waitForAllLayersStatus('loaded')`.

---

## Shared Libraries

### `cgpv.reactUtilities`

Plugins should use this instead of importing their own React to avoid multiple React instances:

```typescript
const { react, createRoot, createElement } = cgpv.reactUtilities;
```

### `cgpv.ui`

Shared MUI hooks and GeoView UI components:

```typescript
const { useTheme, useMediaQuery, elements } = cgpv.ui;
```

### `cgpv.translate`

The react-i18next translation module for i18n in plugins.

### `cgpv.logger`

GeoView logging system. Use instead of `console.log`:

```typescript
cgpv.logger.logInfo('My plugin loaded');
```

See [Using Logging](development/architecture/logging.md) for the available methods and log levels.

---

## See Also

- **[TypeCGPV — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/types/TypeCGPV.html)** — Complete type reference
- [reference/api/api.md](reference/api/api.md) — API class methods (`createMapFromConfig`, `reload`, etc.)
- [reference/api/map-viewer-api.md](reference/api/map-viewer-api.md) — MapViewer instance methods
- [reference/api/layer-api.md](reference/api/layer-api.md) — Layer management API
- [Choose a Public API](reference/api/README.md#choose-a-public-api) — Public entry points for performing actions
