# Layer API

> **Full API Reference:** [LayerApi — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/LayerApi.html)
>
> TypeDoc is auto-generated from source code and always reflects the current method signatures, parameters, return types, and thrown errors.

The `LayerApi` class provides methods for managing map layers in GeoView — adding, removing, querying, styling, and subscribing to layer events.

## Accessing the Layer API

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const layerApi = mapViewer.layer;
```

For the supported layer types and their behavior, see the [Layers guide](guide/layers/layers.md#layer-types-reference). The configuration reference lists the accepted [`geoviewLayerType` values](guide/config/configuration-reference.md#geoviewlayertype-required).

---

## Common Usage Patterns

### Adding a Layer

```typescript
const result = mapViewer.layer.addGeoviewLayer({
  geoviewLayerId: 'myLayer',
  geoviewLayerName: 'My WMS Layer',
  geoviewLayerType: 'ogcWms',
  metadataAccessPath: 'https://example.com/wms',
  listOfLayerEntryConfig: [{ layerId: 'layer1', layerName: 'Layer 1' }],
});
```

### Adding a Layer from GeoCore UUID

```typescript
await mapViewer.layer.addGeoviewLayerByGeoCoreUUID('12345678-1234-1234-1234-123456789012');
```

GeoCore `listOfLayerEntryConfig` resolution follows the [complete-list precedence and inline-group
override rules](guide/config/configuration-reference.md#listoflayerentryconfig-optional).

### Removing Layers

```typescript
mapViewer.layer.removeLayerUsingPath('myLayer');
mapViewer.layer.removeAllGeoviewLayers();
```

### Retrieving Layers

```typescript
// Safe retrieval (returns undefined if not found)
const layer = mapViewer.layer.getGeoviewLayerIfExists('myLayer');

// Throws if not found
const layer = mapViewer.layer.getGeoviewLayer('myLayer');

// First layer under a root id (e.g. a GeoCore UUID whose `uuid/<layerId>` path is resolved at runtime)
// Throws if none found; use the IfExists variant for a safe undefined return
const layer = mapViewer.layer.getGeoviewLayerByRootId('ccc75c12-5acc-4a6a-959f-ef6f621147b9');
const maybeLayer = mapViewer.layer.getGeoviewLayerByRootIdIfExists('ccc75c12-5acc-4a6a-959f-ef6f621147b9');

// All layers, filtered variants
const all = mapViewer.layer.getGeoviewLayers(); // AbstractBaseGVLayer[]
const regulars = mapViewer.layer.getGeoviewLayersRegulars(); // AbstractGVLayer[] (no groups)
const groups = mapViewer.layer.getGeoviewLayersGroups(); // GVGroupLayer[]
const roots = mapViewer.layer.getGeoviewLayersRoot(); // Root-level only
```

### Visibility

```typescript
// Toggle
mapViewer.layer.setOrToggleLayerVisibility('myLayer');

// Set explicitly
mapViewer.layer.setOrToggleLayerVisibility('myLayer', true);

// All layers
mapViewer.layer.setAllLayersVisibility(false);

// Individual legend items
await mapViewer.layer.setItemVisibility(layerPath, item, true, true);
```

### Opacity

```typescript
mapViewer.layer.setLayerOpacity('myLayer', 0.5);
```

### Highlighting

```typescript
mapViewer.layer.highlightLayer('myLayer');
mapViewer.layer.removeHighlightLayer();
mapViewer.layer.removeLayerHighlights('myLayer');
```

### Layer Properties

```typescript
mapViewer.layer.setLayerName('myLayer', 'New Name');
mapViewer.layer.setLayerQueryable('myLayer', true);
mapViewer.layer.setLayerHoverable('myLayer', true);
```

### GeoJSON Source Update

Use `setGeojsonSource` with a GeoJSON object or JSON string to **replace**, rather than append to, an existing GeoJSON layer's features.
Coordinates are transformed from the source projection into the current map projection; an embedded GeoJSON CRS takes precedence over the
stored source projection, with longitude/latitude as the GeoJSON reader's default when neither is available. Injected features are retained
for reprojection when the map projection changes.

Await the update and handle rejected promises in asynchronous event handlers. Feature-info/table refresh starts after source replacement
and can finish asynchronously.

```typescript
await mapViewer.layer.setGeojsonSource('myGeoJsonLayer', {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-75.6972, 45.4215] },
      properties: { name: 'Ottawa' },
    },
  ],
});
```

Projection-input maintenance notes: [GeoJSON injection and projection objects](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/map-architecture.md#geojson-injection-and-projection-objects).

### Zoom to Layer

```typescript
await mapViewer.layer.zoomToLayerExtent('myLayer', {
  padding: [50, 50, 50, 50],
  duration: 1000,
});
```

### Feature Field Customization

```typescript
mapViewer.layer.redefineFeatureFields('myLayer', ['Population', 'Area', 'Density'], 'alias');

mapViewer.layer.replaceFeatureOutfields(
  'myLayer',
  ['string', 'number', 'number'],
  ['name', 'population', 'area'],
  ['Name', 'Population', 'Area (km²)']
);
```

### Layer Configuration Access

```typescript
const config = mapViewer.layer.getLayerEntryConfig('myLayer'); // throws if not found
const config = mapViewer.layer.getLayerEntryConfigIfExists('myLayer'); // returns undefined
const allConfigs = mapViewer.layer.getLayerEntryConfigs();
```

### OpenLayers Layer Access

```typescript
const olLayer = await mapViewer.layer.getOLLayerAsync('myLayer', 5000);
```

> **⚠️ Prefer GeoView layers over raw OpenLayers layers.**
>
> Always use `getGeoviewLayer()` / `getGeoviewLayerIfExists()` to interact with layers. GeoView layers are fully integrated with the UI, store, events, and controllers — changes made through them (visibility, opacity, filters, etc.) propagate correctly to the legend, layer panel, and other components.
>
> Accessing the OpenLayers layer directly via `getOLLayerAsync()` bypasses this integration. Changes made on the OL layer (e.g., `olLayer.setVisible(false)`) will **not** update the store or UI, which can cause the map and the layer panel to fall out of sync. Use direct OL access only when you need low-level OpenLayers functionality that GeoView does not expose, and be aware of potential side effects.

## Event Handling

Layer events use paired `on...` and `off...` methods. For the event catalog, registration examples, and cleanup guidance, see [Layer Events](reference/events/layer-events.md).

---

## Layer Sets

The Layer API exposes layer sets for legends, click and hover queries, and all-feature results. See the [Layer Sets Guide](guide/layers/layersets.md) for their purpose and the [Layer Set Events](reference/events/layerset-events.md) page for update and query events.

---

## Error Handling

Methods that require a layer to exist throw typed errors. Use `*IfExists()` variants for safe access.

```typescript
try {
  const layer = mapViewer.layer.getGeoviewLayer('nonexistent');
} catch (error) {
  if (error instanceof LayerNotFoundError) {
    console.error('Layer not found');
  }
}
```

---

## Best Practices

1. **Use safe methods** (`getGeoviewLayerIfExists`, `getLayerEntryConfigIfExists`) when the layer may not exist
2. **Wait for layers to load** via `onLayerAllLoaded()` before performing operations that depend on all layers
3. **Handle errors** via `onLayerError()` for user-friendly error messages
4. **Clean up listeners** with `offXxx()` to prevent memory leaks
5. **Use async methods** (`getOLLayerAsync`) when accessing OpenLayers layers that may not be created yet

---

## See Also

- **[LayerApi — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/LayerApi.html)** — Complete method reference
- [Layer Sets Guide](guide/layers/layersets.md) — Working with layer sets
- [Choose a Public API](reference/api/README.md#choose-a-public-api) — Public entry points for performing actions
- [Configuration Reference](guide/config/configuration-reference.md) — Layer configuration options
- [API Reference](reference/api/api.md) — Main API entry points
- [Map Viewer API](reference/api/map-viewer-api.md) — MapViewer instance methods
