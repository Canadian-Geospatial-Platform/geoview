# Layer Set Events

> **Full API Reference:** [AbstractLayerSet — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/AbstractLayerSet.html) | [FeatureInfoLayerSet](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/FeatureInfoLayerSet.html) | [AllFeatureInfoLayerSet](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/AllFeatureInfoLayerSet.html) | [HoverFeatureInfoLayerSet](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/HoverFeatureInfoLayerSet.html) | [LegendsLayerSet](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/LegendsLayerSet.html)
>
> TypeDoc is auto-generated from source code and always reflects the current method signatures, event delegates, and result set types.

Layer sets are reactive collections that track the layers registered for one kind of query and synchronize query results with the Zustand store. They expose events when a layer is registered and when a query ends. A layer set does not keep a `resultSet` property: results come from the query return values, the event payloads and the store.

## Accessing Layer Sets

All layer sets are properties on `LayerSetController`, accessed through the controllers registry:

```typescript
cgpv.onMapInit((mapViewer) => {
  const layerSetCtrl = mapViewer.controllers.layerSetController;

  layerSetCtrl.featureInfoLayerSet; // FeatureInfoLayerSet — map click queries
  layerSetCtrl.allFeatureInfoLayerSet; // AllFeatureInfoLayerSet — all-features queries
  layerSetCtrl.hoverFeatureInfoLayerSet; // HoverFeatureInfoLayerSet — hover queries
  layerSetCtrl.legendsLayerSet; // LegendsLayerSet — legend/symbology data
});
```

## Common Events — Registration

All layer sets inherit these events from `AbstractLayerSet`:

- `onLayerRegistered` / `offLayerRegistered` fire when a layer is registered in the set (once it reaches the `loaded` status).
- `onLayerConfigRegistered` / `offLayerConfigRegistered` fire when a layer config is registered. Only the `LegendsLayerSet` registers configs.

Both `on*` methods return the callback, so you can keep it to unregister later:

```typescript
cgpv.onMapInit((mapViewer) => {
  const { featureInfoLayerSet } = mapViewer.controllers.layerSetController;

  const handleRegistered = featureInfoLayerSet.onLayerRegistered((sender, event) => {
    console.log('Layer registered:', event.layer.getLayerPath());
    console.log('Registered layers:', sender.getRegisteredLayerPaths());
  });

  // Later, unregister
  featureInfoLayerSet.offLayerRegistered(handleRegistered);
});
```

**Payloads:** `{ layer: AbstractBaseGVLayer }` for `onLayerRegistered`, `{ layerConfig: ConfigBaseClass }` for `onLayerConfigRegistered`

To wait for one layer instead, use `waitForLayerToGetRegistered(layerPath)` or `onceLayerRegistered(filter?)`, which return a promise.

## FeatureInfoLayerSet Events

Handles querying features at a specific location (map click). In addition to the registration events, it exposes:

### `onQueryEnded` / `offQueryEnded`

Fires when a click-based feature query completes across all registered layers.

```typescript
cgpv.onMapInit((mapViewer) => {
  const { featureInfoLayerSet } = mapViewer.controllers.layerSetController;

  featureInfoLayerSet.onQueryEnded((sender, event) => {
    console.log('Query completed at:', event.coordinate);
    console.log('Results:', event.resultSet);
  });
});
```

**Payload:** `{ coordinate: Coordinate; resultSet: TypeFeatureInfoResultSet }`

The payload `resultSet` holds the results of the query that just ended, keyed by layer path. `onceQueryEnded(filter?, timeout?)` returns a promise for the next query instead.

## AllFeatureInfoLayerSet Events

Handles querying all the features of one layer (data table).

### `onLayerQueried` / `offLayerQueried`

Fires each time `queryLayer(layerPath)` finishes for a layer.

```typescript
cgpv.onMapInit((mapViewer) => {
  const { allFeatureInfoLayerSet } = mapViewer.controllers.layerSetController;

  allFeatureInfoLayerSet.onLayerQueried((sender, event) => {
    console.log(`${event.result.results.length} features for ${event.layerPath}`);
  });
});
```

**Payload:** `{ layerPath: string; result: TypeFeatureInfoResult }`

`onceLayerQueried(filter?, timeout?)` and `waitForLayerQueryToFinish(layerPath, timeout?)` return a promise instead.

## LegendsLayerSet Events

Handles legend/symbology data.

### `onLegendQueried` / `offLegendQueried`

Fires when the legend of a layer has been queried. It fires again when the layer style changes.

```typescript
cgpv.onMapInit((mapViewer) => {
  const { legendsLayerSet } = mapViewer.controllers.layerSetController;

  legendsLayerSet.onLegendQueried((sender, event) => {
    console.log('Legend queried for:', event.layerPath);
    console.log('Icons:', event.icons);
  });
});
```

**Payload:** `{ layerPath: string; legendSchemaTag?: TypeGeoviewLayerType; styleConfig?: TypeLayerStyleConfig; icons?: TypeLegendLayerItem[]; items?: TypeLegendItem[] }`

A group layer gets this event, with only its `layerPath`, once the legends of all its child layers are queried. `onceLegendQueried(filter?)` and `waitForLegendQueried(layerPath)` return a promise instead.

> **Note:** `onQueryEnded`, `onLayerQueried` and `onLegendQueried` do not return the callback. Keep your own reference to the function to pass it to the matching `off*` method.

## Layer Set Summary

| Layer Set                  | Purpose                              | Query Method              | Custom Events     |
| -------------------------- | ------------------------------------ | ------------------------- | ----------------- |
| `FeatureInfoLayerSet`      | Features at a clicked location       | `queryLayers(coordinate)` | `onQueryEnded`    |
| `AllFeatureInfoLayerSet`   | All features in a layer (data table) | `queryLayer(layerPath)`   | `onLayerQueried`  |
| `HoverFeatureInfoLayerSet` | Feature under the cursor             | `queryLayers(coordinate)` | —                 |
| `LegendsLayerSet`          | Legend/symbology data                | `queryLegend(layer)`      | `onLegendQueried` |

All four layer sets also inherit `onLayerRegistered` and `onLayerConfigRegistered` from `AbstractLayerSet`.

## Query Status Values

The query status of each layer is kept in the store slice that the layer set updates (Details, Data Table or Legend). The entries returned by `FeatureInfoLayerSet.queryLayers()` and `HoverFeatureInfoLayerSet.queryLayers()` also include a `queryStatus` field:

- **Feature info layer sets:** `'init'` → `'processing'` → `'processed'` | `'error'`
- **Legends layer set:** `'init'` → `'querying'` → `'queried'` (via `legendQueryStatus`). The type also has `'error'`, but a failed legend query is only logged: the status stays `'querying'`.

## Related Documentation

- [Layer Set Architecture](development/architecture/layerset-architecture.md) — internal design and data flow
- [Event System](reference/events/event-system.md) — delegate pattern overview
- [Layer Events](reference/events/layer-events.md) — events on individual layers
