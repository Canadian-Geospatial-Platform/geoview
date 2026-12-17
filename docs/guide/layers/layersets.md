# Layer Sets

Layer Sets are a core feature of GeoView that automatically manage and organize layer-specific data across your map. They provide real-time access to legends, feature information, and layer data that updates automatically as layers are added, removed, or queried.

## Overview

A **Layer Set** is a registry of the layers that take part in one kind of query (legends, features, hover info, etc.). Each Layer Set keeps the list of layer paths registered to it and runs its query against those layers.

A Layer Set does not keep a `resultSet` property. Query results reach you in three ways:

- **Return values:** query methods such as `queryLayers()` and `queryLayer()` resolve with the results of that call.
- **Events:** `onQueryEnded`, `onLayerQueried` and `onLegendQueried` send the results to subscribers.
- **Store:** each Layer Set writes the query status and results to the store slice that drives its UI (Details, Data Table, hover tooltip, Legend).

**Key Characteristics:**

- **Automatic Registration:** Layers are registered when their config is registered and they reach the `loaded` status, and unregistered when they are removed
- **Event-Driven:** Emit registration and query events, allowing reactive UI updates
- **Type-Safe:** Full TypeScript support with comprehensive type definitions
- **Purpose-Specific:** Each Layer Set serves a distinct purpose (legends, features, hover info, etc.)

## Accessing Layer Sets

The four Layer Sets are created by the `LayerSetController`:

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const layerSetController = mapViewer.controllers.layerSetController;

// Access the four built-in layer sets
const legendsLayerSet = layerSetController.legendsLayerSet;
const featureInfoLayerSet = layerSetController.featureInfoLayerSet;
const allFeatureInfoLayerSet = layerSetController.allFeatureInfoLayerSet;
const hoverFeatureInfoLayerSet = layerSetController.hoverFeatureInfoLayerSet;

// All four, in one array
const allLayerSets = layerSetController.allLayerSets;
```

The same instances are also available on the Layer API (`mapViewer.layer.legendsLayerSet`, etc.). These are legacy references that may be removed in a future release, so prefer the `LayerSetController`.

## Registration Events

All four layer sets inherit their registration events and methods from `AbstractLayerSet`:

| Member                                                                | Description                                                                                    |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `onLayerRegistered(callback)` / `offLayerRegistered`                  | Fires when a layer is registered in the set. Payload: `{ layer }`                              |
| `onceLayerRegistered(filter?)`                                        | Resolves with the next `{ layer }` payload that passes the filter                              |
| `onLayerConfigRegistered` / `offLayerConfigRegistered`                | Fires when a layer config is registered. Only the `LegendsLayerSet` registers configs          |
| `waitForLayerToGetRegistered(layerPath)`                              | Resolves when the layer is registered; rejects if the layer config ends in `error` before that |
| `waitForLayerConfigToGetRegistered(layerPath)`                        | Resolves when the layer config is registered                                                   |
| `getRegisteredLayerPaths()` / `getRegisteredLayerIfExists(layerPath)` | Read the registered layers (see [Registered Layer Paths](#registered-layer-paths))             |

A layer is registered once it reaches the `loaded` status. Use the event to react to each new layer:

```typescript
featureInfoLayerSet.onLayerRegistered((sender, payload) => {
  const layerPath = payload.layer.getLayerPath();
  console.log(`Layer registered in ${sender.getClassName()}: ${layerPath}`);
});
```

Or wait for one specific layer:

```typescript
try {
  const { layer } = await allFeatureInfoLayerSet.waitForLayerToGetRegistered('myLayer/0');
  console.log('Ready to query:', layer.getLayerPath());
} catch (error) {
  console.error('The layer failed before it could be registered', error);
}
```

**Unregistering:**

`onLayerRegistered` returns the callback it registered, so you can keep it to unregister later:

```typescript
const handleRegistered = featureInfoLayerSet.onLayerRegistered((sender, payload) => {
  /* ... */
});

// Later, unregister
featureInfoLayerSet.offLayerRegistered(handleRegistered);
```

## The Four Layer Sets

### 1. LegendsLayerSet

Tracks layer status progression and fetches legend/symbology information for all layers. Registers layers automatically (except basemap layers). It is the only layer set that also registers layer **configs**, so the Legend can show a layer while it is still loading.

**Legend Store Entry Structure** (`TypeLegendResultSetEntry`):

The legend status and data are written to the layer slice of the store (they are not kept on the layer set):

```typescript
{
  layerPath: string; // Layer path identifier
  layerStatus: TypeLayerStatus; // Layer lifecycle status
  legendQueryStatus: LegendQueryStatus; // 'init' | 'querying' | 'queried' | 'error'
  data: TypeLegend | undefined; // Legend data when loaded
}
```

Where `TypeLegend` is:

```typescript
{
  type: TypeGeoviewLayerType;                                                    // The layer type
  legend: TypeVectorLayerStyles | HTMLCanvasElement | 'AnnotationLayer' | null;  // Legend content
  styleConfig?: TypeLayerStyleConfig;                                            // Optional style configuration
}
```

**Key Methods:**

| Method                                                    | Description                                                                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `queryLegend(layer, forced?)`                             | Queries the legend of a layer. With `forced = true`, queries again even if already queried                       |
| `waitForLegendQueried(layerPath, acceptNoIconsOrNoData?)` | Resolves when the legend is queried. Ignores legends with no icons or a `no data` icon unless the flag is `true` |
| `onLegendQueried(callback)` / `offLegendQueried`          | Subscribes to legend query results                                                                               |
| `onceLegendQueried(filter?)`                              | Resolves with the next legend payload that passes the filter                                                     |

**Basic Usage:**

```typescript
const legendsLayerSet = mapViewer.controllers.layerSetController.legendsLayerSet;

// Wait for the legend of a specific layer
const layerPath = 'myLayer/0';
const legend = await legendsLayerSet.waitForLegendQueried(layerPath);

console.log('Legend type:', legend.legendSchemaTag);
console.log('Legend icons:', legend.icons);
console.log('Legend items:', legend.items);
```

`waitForLegendQueried` resolves at once if the legend is already queried. It does not time out, so only wait for a layer that is registered in the set.

**Listening for Legend Updates:**

```typescript
import type { LegendQueriedDelegate } from 'geoview-core/geo/layer/layer-sets/legends-layer-set';

const handleLegendQueried: LegendQueriedDelegate = (sender, payload) => {
  // Group layers have no legend of their own: their payload only has the layerPath
  if (payload.icons) {
    // Legend is ready — update the UI
    updateLegendUI(payload.layerPath, payload.icons, payload.items);
  }
};

legendsLayerSet.onLegendQueried(handleLegendQueried);
```

The legend is queried again when the layer style changes, so the event can fire more than once for the same layer.

---

### 2. FeatureInfoLayerSet

Manages feature information at specific map locations (typically from map clicks). Registers layers that are queryable.

**Result Set Entry Structure** (`TypeFeatureInfoResultSetEntry`):

`queryLayers()` resolves with a `TypeFeatureInfoResultSet`: an object keyed by layer path, built for that call. Each entry is:

```typescript
{
  layerPath: string;                                          // Layer path identifier
  queryStatus: TypeQueryStatus;                               // 'init' | 'processing' | 'processed' | 'error'
  features?: TypeFeatureInfoEntry[];                          // Array of features returned by the query
  promiseResult?: Promise<TypeFeatureInfoResult | undefined>; // The query promise for this layer
  featuresHaveGeometry: boolean;                              // Whether geometries are loaded
}
```

A registered layer that was not queried (not queryable, or hidden by the swiper at that pixel) stays at `'init'`. The same status and features are written to the Details slice of the store.

**Key Methods:**

| Method                                                          | Description                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `queryLayers(lonLatCoordinate, callbackWhenFirstQueryStarted?)` | Queries features at a coordinate for all registered layers                   |
| `repeatLastQuery()`                                             | Re-runs the last query at the same coordinate (throws if there was no query) |
| `getLastQueryLonLat()`                                          | Returns the coordinate of the last query, if any                             |
| `clearResults(layerPath)`                                       | Clears the results of a specific layer in the store                          |
| `onQueryEnded(callback)` / `offQueryEnded`                      | Subscribes to query completion events                                        |
| `onceQueryEnded(filter?, timeout?)`                             | Resolves with the next query completion payload that passes the filter       |

**Basic Usage:**

```typescript
const featureInfoLayerSet = mapViewer.controllers.layerSetController.featureInfoLayerSet;

// Query features at a location
featureInfoLayerSet.queryLayers([-75.7, 45.4]).then((resultSet) => {
  // Iterate through results
  Object.entries(resultSet).forEach(([layerPath, entry]) => {
    if (entry.queryStatus === 'processed' && entry.features?.length) {
      console.log(`Found ${entry.features.length} features at ${layerPath}`);

      // Access feature field info
      entry.features.forEach((feature) => {
        console.log('Field info:', feature.fieldInfo);
      });
    }
  });
});
```

> **Note:** The `LayerSetController` already calls `queryLayers` on every map click. A new call aborts the queries still running from the previous call, so to react to map clicks, subscribe to `onQueryEnded` instead of calling `queryLayers` from your own click handler.

**Using the `onQueryEnded` Event:**

The `FeatureInfoLayerSet` has an additional event specific to when all queries complete:

```typescript
type QueryEndedEvent = {
  coordinate: Coordinate; // The lon/lat that was queried
  resultSet: TypeFeatureInfoResultSet; // The results of this query, keyed by layer path
};

featureInfoLayerSet.onQueryEnded((sender, payload) => {
  console.log('All queries finished at:', payload.coordinate);
  console.log('Results:', payload.resultSet);
});
```

The `resultSet` field of this payload is valid: it holds the results of the query that just ended. It is not a property of the layer set.

**`TypeFeatureInfoEntry` Structure:**

Each feature in the `features` array has:

```typescript
{
  featureKey: number;
  geoviewLayerType: TypeGeoviewLayerType;
  uid?: string;                // Feature identifier from the source
  feature?: Feature<Geometry>; // OpenLayers feature (when available)
  geometry?: Geometry;         // OpenLayers Geometry (when loaded)
  extent?: Extent;
  featureIcon?: string;
  fieldInfo: Partial<Record<string, TypeFieldEntry>>;  // Field name → field entry
  nameField?: string;
  layerPath: string;
}
```

---

### 3. AllFeatureInfoLayerSet

Manages all features for a **single layer at a time** (used by the data table). Unlike `FeatureInfoLayerSet`, this queries **all records** in a layer rather than at a specific coordinate.

> **Important:** The method is `queryLayer(layerPath)` (singular) — it queries one layer, not all layers at once.

**Result Set Entry Structure** (`TypeAllFeatureInfoResultSetEntry`):

The query status and features of each layer are written to the Data Table slice of the store:

```typescript
{
  layerPath: string;                        // Layer path identifier
  queryStatus: TypeQueryStatus;             // 'init' | 'processing' | 'processed' | 'error'
  features?: TypeFeatureInfoEntry[];        // All features in the layer
}
```

**Key Methods:**

| Method                                           | Description                                                                      |
| ------------------------------------------------ | -------------------------------------------------------------------------------- |
| `queryLayer(layerPath, queryType?)`              | Queries all features for a single layer (`queryType` defaults to `'all'`)        |
| `clearLayerFeatures(layerPath)`                  | Clears stored features for a layer                                               |
| `waitForLayerQueryToFinish(layerPath, timeout?)` | Resolves when the query of the layer is `'processed'` (at once if it already is) |
| `onLayerQueried(callback)` / `offLayerQueried`   | Subscribes to the result of each layer query. Payload: `{ layerPath, result }`   |
| `onceLayerQueried(filter?, timeout?)`            | Resolves with the next layer query payload that passes the filter                |

**Basic Usage:**

```typescript
const allFeatureInfoLayerSet = mapViewer.controllers.layerSetController.allFeatureInfoLayerSet;

// Query all features for a specific layer
const layerPath = 'myLayer/0';
const result = await allFeatureInfoLayerSet.queryLayer(layerPath);

console.log(`Found ${result.results.length} features`);
result.results.forEach((feature) => {
  console.log('Fields:', feature.fieldInfo);
});
```

A new `queryLayer` call on the same layer aborts the one still running.

**Reacting to Queries Started Elsewhere:**

The Data Table starts its own queries. To use their results:

```typescript
// Every query result
allFeatureInfoLayerSet.onLayerQueried((sender, payload) => {
  console.log(`${payload.result.results.length} features loaded for ${payload.layerPath}`);
});

// Or wait for one layer
await allFeatureInfoLayerSet.waitForLayerQueryToFinish(layerPath, 30000);
```

**Using via the `LayerSetController`:**

The `LayerSetController` provides convenience methods:

```typescript
const layerSetController = mapViewer.controllers.layerSetController;

// Query all features (delegates to allFeatureInfoLayerSet.queryLayer)
// Pass true as the second argument to first wait for the layer to be registered
const result = await layerSetController.triggerGetAllFeatureInfo(layerPath, true);

// Reset/clear features
layerSetController.triggerResetFeatureInfo(layerPath);
```

---

### 4. HoverFeatureInfoLayerSet

Manages feature information for the feature under the mouse cursor. Each layer gives a **single feature** (its first record), not an array, and only the feature of the top-most layer is shown in the hover tooltip.

**Result Set Entry Structure** (`TypeHoverResultSetEntry`):

`queryLayers()` resolves with a `TypeHoverResultSet`: an object keyed by layer path, built for that call. Each entry is:

```typescript
{
  layerPath: string; // Layer path identifier
  queryStatus: TypeQueryStatus; // 'init' | 'processing' | 'processed' | 'error'
  feature: TypeHoverFeatureInfo; // Single hover feature (or undefined/null)
}
```

Where `TypeHoverFeatureInfo` is:

```typescript
{
  layerPath: string;
  geoviewLayerType: TypeGeoviewLayerType;
  featureIcon?: string;
  fieldInfo?: TypeFieldEntry;       // Single field entry for tooltip display
  nameField?: string;               // Field name used as tooltip label
} | undefined | null
```

**Key Methods:**

| Method                                | Description                                                                               |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| `queryLayers(coordinate, queryType?)` | Queries the hoverable layers at a pixel coordinate (`queryType` defaults to `'at_pixel'`) |
| `clearResults()`                      | Clears the hover result (it takes no argument)                                            |

The `HoverFeatureInfoLayerSet` has no events of its own. The top-most feature found is written to the map slice of the store, which drives the hover tooltip.

**Basic Usage:**

```typescript
const hoverLayerSet = mapViewer.controllers.layerSetController.hoverFeatureInfoLayerSet;

// The hover queries are handled automatically by the LayerSetController
// when the map pointer stops. You can also query a pixel yourself:
const resultSet = await hoverLayerSet.queryLayers([250, 300]);

Object.values(resultSet).forEach((entry) => {
  if (entry.queryStatus === 'processed' && entry.feature) {
    console.log('Hovering over:', entry.feature.nameField);
    console.log('Field info:', entry.feature.fieldInfo);
    console.log('Icon:', entry.feature.featureIcon);
  }
});
```

> **Note:** Hover queries are typically managed automatically by the `LayerSetController`. It clears the hover result on `onMapPointerMove` and queries on `onMapPointerStop`, which fires once the pointer has stopped for 750 ms. Only layers that are hoverable and in their visible range are queried.

---

## Common Patterns

### Pattern 1: Checking Status Before Accessing Data

Always check `queryStatus` before accessing features in a query result:

```typescript
const resultSet = await featureInfoLayerSet.queryLayers(lonlat);
const entry = resultSet[layerPath];

if (entry?.queryStatus === 'processed') {
  // Features are available
  const features = entry.features || [];
  processFeatures(features);
}

if (entry?.queryStatus === 'error') {
  console.error('Query failed for:', layerPath);
}
```

### Pattern 2: Iterating Safely

Always check for existence before accessing a layer in a result set or a layer set:

```typescript
// Check if the layer is in the query result
const entry = resultSet[layerPath];
if (entry) {
  // Safe to use entry
}

// Iterate the layers registered in the legends layer set
legendsLayerSet.getRegisteredLayerPaths().forEach((registeredPath) => {
  legendsLayerSet.waitForLegendQueried(registeredPath).then((legend) => {
    console.log(`${legend.layerPath}: legend loaded`);
  });
});
```

### Pattern 3: Filtering Processed Layers

```typescript
// Get only layers with successfully loaded features
featureInfoLayerSet.onQueryEnded((sender, payload) => {
  const processedLayers = Object.entries(payload.resultSet)
    .filter(([_, entry]) => entry.queryStatus === 'processed' && entry.features?.length)
    .map(([layerPath, entry]) => ({
      path: layerPath,
      featureCount: entry.features!.length,
    }));

  console.log('Layers with features:', processedLayers);
});
```

### Pattern 4: Using the LayerSetController for Queries

For common operations, the `LayerSetController` provides higher-level methods:

```typescript
const layerSetController = mapViewer.controllers.layerSetController;

// Query features at a lon/lat coordinate (opens details panel automatically)
const clickResultSet = await layerSetController.queryAtLonLat([-75.7, 45.4]);

// Repeat the last query (e.g., after layer visibility change); throws if there was no query
const repeatedResultSet = await layerSetController.repeatLastQuery();

// Same, but resolves with undefined when there was no query
const maybeResultSet = await layerSetController.repeatLastQueryIfAny();

// Query all features for data table
const result = await layerSetController.triggerGetAllFeatureInfo(layerPath);

// Reset feature info
layerSetController.triggerResetFeatureInfo(layerPath);

// Clear feature info results
layerSetController.clearFeatureInfoLayerResults(layerPath);
```

---

## Registered Layer Paths

You can check which layers are registered in a layer set:

```typescript
// Get all registered layer paths
const registeredPaths = legendsLayerSet.getRegisteredLayerPaths();
console.log('Registered layers:', registeredPaths);

// Check if a specific layer is registered
if (legendsLayerSet.getRegisteredLayerIfExists(layerPath)) {
  console.log('Layer is tracked by the legend layer set');
}

// Layer configs (only the LegendsLayerSet registers them, before their layer has loaded)
const registeredConfigPaths = legendsLayerSet.getRegisteredLayerConfigPaths();
```

Not all layers are registered in all layer sets. Basemap layers are never registered, and group layers are only registered in the `LegendsLayerSet`. Each layer set has its own registration criteria:

- **LegendsLayerSet**: All layers except basemaps
- **FeatureInfoLayerSet**: Layers of a queryable type (vector, ESRI Dynamic, ESRI Image, WMS) whose source is queryable
- **AllFeatureInfoLayerSet**: Same as `FeatureInfoLayerSet`, excluding ESRI Image layers; WMS layers need an associated WFS or OGC API Features config
- **HoverFeatureInfoLayerSet**: Same as `FeatureInfoLayerSet`

---

## Best Practices

### 1. Always Check for Existence

```typescript
// Before querying a layer, make sure it is registered
if (allFeatureInfoLayerSet.getRegisteredLayerIfExists(layerPath)) {
  const result = await allFeatureInfoLayerSet.queryLayer(layerPath);
  // Safe to use
}
```

### 2. Handle Errors Gracefully

```typescript
try {
  const result = await allFeatureInfoLayerSet.queryLayer(layerPath);
  console.log(`${result.results.length} features`);
} catch (error) {
  // The query failed, or a newer query on the same layer aborted it
  console.error(`Query error for layer: ${layerPath}`, error);
}
```

### 3. Clean Up Event Listeners

```typescript
import type { LegendQueriedDelegate } from 'geoview-core/geo/layer/layer-sets/legends-layer-set';

// Store references to handlers for cleanup
const handleLegendUpdate: LegendQueriedDelegate = (sender, payload) => {
  updateLegend(payload);
};

// Register
legendsLayerSet.onLegendQueried(handleLegendUpdate);

// Clean up when done
legendsLayerSet.offLegendQueried(handleLegendUpdate);
```

`onLegendQueried`, `onLayerQueried` and `onQueryEnded` do not return the callback, so keep your own reference to it. The registration events (`onLayerRegistered`, `onLayerConfigRegistered`) do return it.

---

## See Also

- [Layer API](reference/api/layer-api.md) - Complete Layer API reference
- [Choose a Public API](reference/api/README.md#choose-a-public-api) - Public entry points for performing actions
- [API Reference](reference/api/api.md) - Main GeoView API entry points
- [Layers](guide/layers/layers.md) - Layer concepts and configuration

**For Core Developers:**

- [Layer Set Architecture](development/architecture/layerset-architecture.md) - Technical implementation details and internal event system
