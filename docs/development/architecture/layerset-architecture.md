# Layer Set Architecture

> **Audience:** Core GeoView developers
>
> **For API Users:** See [Layer Sets Guide](guide/layers/layersets.md) for using Layer Sets in your applications

This document describes the internal architecture and implementation details of the Layer Set system in GeoView.

## Overview

Layer Sets are a core architectural pattern in GeoView that manage synchronized collections of layer-specific data. They provide a reactive, event-driven mechanism for tracking legends, feature queries, and layer state across the application.

## Architecture Principles

### 1. Abstract Base Pattern

All Layer Sets extend [`AbstractLayerSet`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/geo/layer/layer-sets/abstract-layer-set.ts), which provides:

- Registration and unregistration of layer configs and GV layers, through overridable hooks
- Registration events and promise-based waits for registration
- Shared query helpers (`queryLayerFeatures`, `shouldQueryAtPixel`, `isQueryableType`, `isSourceQueryable`, `alignRecordsWithOutFields`)
- A must-override `onDeleteFromStore()` hook, so each set cleans its own store slice

```typescript
export abstract class AbstractLayerSet {
  protected layerDomain: LayerDomain;
  protected mapViewer: MapViewer;
  protected controllerRegistry: ControllerRegistry;

  #registeredLayerConfigs: ConfigBaseClass[] = [];
  #registeredLayers: AbstractBaseGVLayer[] = [];

  constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry, layerDomain: LayerDomain) {
    // ...
  }

  // Overridable hooks
  protected abstract onDeleteFromStore(layerPath: string): void;
  protected onRegisterLayerConfigCheck(layerConfig: ConfigBaseClass): boolean; // Default: false
  protected onRegisterLayerConfig(layerConfig: ConfigBaseClass): void; // Stores the config, emits LayerConfigRegistered
  protected onUnregisterLayerConfig(layerConfig: ConfigBaseClass | undefined): void;
  protected onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean; // Default: excludes groups and basemaps
  protected onRegisterLayer(layer: AbstractBaseGVLayer): void; // Stores the layer, emits LayerRegistered

  // Registration
  registerLayerConfig(layerConfig: ConfigBaseClass): void;
  registerLayer(layer: AbstractBaseGVLayer): Promise<void>;
  unregister(layerPath: string): void;
  waitForLayerConfigToGetRegistered(layerPath: string): Promise<LayerConfigRegisteredEvent>;
  waitForLayerToGetRegistered(layerPath: string): Promise<LayerRegisteredEvent>;

  // Lookups
  getRegisteredLayerConfigPaths(): string[];
  getRegisteredLayerConfigIfExists(layerPath: string): ConfigBaseClass | undefined;
  getRegisteredLayerPaths(): string[];
  getRegisteredLayerIfExists(layerPath: string): AbstractBaseGVLayer | undefined;
}
```

See the [TypeDoc reference](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/) for the full signatures.

### 2. Registration State and Query Results

A layer set does **not** keep a `resultSet` property. It only keeps the registered layer configs and GV layers. Query results are:

- returned by the query methods (`queryLayers()`, `queryLayer()`),
- emitted in the query events (`QueryEnded`, `LayerQueried`, `LegendQueried`),
- written to the store slice owned by the set.

Query result sets use the shared types from [`map-schema-types.ts`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/api/types/map-schema-types.ts):

```typescript
type TypeQueryStatus = 'init' | 'processing' | 'processed' | 'error';

type TypeResultSetEntry = {
  layerPath: string;
};

type TypeResultSet<T extends TypeResultSetEntry = TypeResultSetEntry> = {
  [layerPath: string]: T;
};
```

Each set extends the entry with its own fields, for example `TypeFeatureInfoResultSetEntry` and `TypeHoverResultSetEntry` (in `feature-info-state.ts`), `TypeAllFeatureInfoResultSetEntry` (in `data-table-state.ts`) and `TypeLegendResultSetEntry` (in `layer-state.ts`).

### 3. Event-Driven Synchronization

Layer Sets use an event-driven system to track layer state changes and propagate updates:

**Inbound Events (Layer Sets listen to):**

- `onLayerStatusChanged` (layer config) - Every set listens until the status reaches `loaded`, then registers the GV layer. The legends set also writes every status change to the store.
- `onLayerNameChanged` (layer config) - Layer name updates (legends layer set)
- `onLayerStyleChanged` (GV layer) - Layer style modifications; forces a legend re-query (legends layer set)
- `onStyleApplied` (vector GV layer) - Vector style application; forces a legend re-query (legends layer set)

**Outbound Events (Layer Sets emit):**

- `LayerConfigRegistered` / `LayerRegistered` - Emitted by every set when a config or GV layer is registered (`onLayerConfigRegistered`, `onLayerRegistered`, matching `off*` and `once*` methods)
- `QueryEnded` - `FeatureInfoLayerSet`, once all layers have answered a click query
- `LayerQueried` - `AllFeatureInfoLayerSet`, after each successful `queryLayer()`
- `LegendQueried` - `LegendsLayerSet`, after each legend is fetched (and once per group when all its leaf layers are queried)

**Store updates:** Each set writes its own slice through exported store setters (for example `setStoreFeatureInfoDetails`, `setStoreDataTableQueryStatusAndFeatures`, `setStoreMapHoverFeatureInfo`, `setStoreLegendQueryStatus`) so React components re-render. See [Store Integration](#store-integration).

## Layer Set Implementations

### LegendsLayerSet

**Purpose:** Tracks layer status progression and fetches legend/symbology data for all non-basemap layers, including groups.

**Store Connection:** Writes to the `layer-state` store. Registration calls `LayerSetController.propagateLegendToStore()` to create the legend entry, status and name changes call `setStoreLayerStatus()` / `setStoreLayerName()`, and legend queries call `setStoreLegendQueryStatus()`.

**Registration Condition:**

```typescript
/**
 * Overrides the behavior to apply when an all-feature-info-layer-set wants to check for condition to register a layer in its set.
 *
 * @param layerConfig - The layer config
 * @returns True when the layer should be registered to this legends-layer-set
 */
protected override onRegisterLayerConfigCheck(layerConfig: ConfigBaseClass): boolean {
  // Always register layer configs for the legends-layer-set, because we want 'the box' in the UI to show
  // the layer status progression, unless it's a basemap layer.
  return layerConfig.getGeoviewLayerConfig().useAsBasemap !== true;
}

/**
 * Overrides the behavior to apply when an all-feature-info-layer-set wants to check for condition to register a layer in its set.
 *
 * @param layer - The layer
 * @returns True when the layer should be registered to this legends-layer-set
 */
protected override onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean {
  // Always register layers for the legends-layer-set, because we want 'the box' in the UI to show
  // the layer status progression, unless it's a basemap layer.
  return layer.getLayerConfig().getGeoviewLayerConfig().useAsBasemap !== true;
}
```

`onRegisterLayerCheck()` does not call `super`, so group layers are registered in this set (the base check excludes them).

**Key Features:**

- Registers the config and GV layer of every non-basemap layer, including groups, to track their layer status in the UI
- Queries and fetches legend data when the layer config reaches 'processed' status or higher
- Tracks `legendQueryStatus` ('init' → 'querying' → 'queried') separately from layer status. The type also allows 'error', but no code sets it: a failed legend query is only logged and the entry stays 'querying'.
- Listens to `onLayerStyleChanged` and `onStyleApplied` events to force a legend re-query when styles update
- Handles vector layers that need style application before querying legends
- Guards against style loops: for `GVEsriDynamic`, `GVEsriFeature` and `GVEsriImage`, a query is skipped while one is already 'querying', because these layers adjust their style while the legend is fetched
- Marks a group as 'queried' and emits `LegendQueried` for it once all its leaf layers are 'queried'
- Used by Legend Panel and layer list UI components to display symbology

**Event Flow:**

1. Layer config registered → `propagateLegendToStore()` creates the legend entry (`legendQueryStatus: 'init'`); the set starts listening to `onLayerStatusChanged` and `onLayerNameChanged`
2. Layer status changes (registered → processing → processed → loading → loaded) → written to the store
3. GV layer registered (status `loaded`) → listens to `onLayerStyleChanged` (and `onStyleApplied` for vectors), then calls `#checkQueryLegend()`
4. Legend should be queried → set `legendQueryStatus: 'querying'` and call `layer.queryLegend()`
5. Non-empty legend received → compute `icons` and `items`, set `legendQueryStatus: 'queried'` with `setStoreLegendQueryStatus()`, emit `LegendQueried`
6. Style changes → legend is re-queried with `forced = true`

**Public Methods:**

| Method                                                           | Description                                                                                                                                                                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `queryLegend(layer, forced = false)`                             | Runs the same check as the automatic flow (`#checkQueryLegend`). Use `forced = true` to re-query a legend that was already queried.                                                                                      |
| `waitForLegendQueried(layerPath, acceptNoIconsOrNoData = false)` | Resolves with the `LegendQueriedEvent`. It checks the store first, then waits for the event. A legend with no icons or with a `'no data'` icon is ignored unless `acceptNoIconsOrNoData` is `true`. There is no timeout. |
| `onLegendQueried(callback)` / `offLegendQueried(callback)`       | Subscribe or unsubscribe. `onLegendQueried` returns `void`, so keep a reference to the callback to unsubscribe.                                                                                                          |
| `onceLegendQueried(filter?)`                                     | Returns a promise that resolves the next time the event passes the optional filter.                                                                                                                                      |

The `LegendQueriedEvent` payload is `{ layerPath, legendSchemaTag?, styleConfig?, icons?, items? }`. Group events only carry `layerPath`.

#### Legend Data Flow: `styleConfig`, `icons`, and `items`

Every legend entry in the store ([`TypeLegendLayer`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/layers/types.ts)) carries **three** related-but-distinct fields that the UI uses to decide what to render. Confusing them leads to "empty legends", "icons but no labels", or duplicate WMS-image renders, so this section documents how they are produced and how the UI distinguishes the three legend modes.

##### The three fields

| Field         | Type                                                                                                                                                                  | Origin                                                                                                                              | Purpose                                                                                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styleConfig` | [`TypeLayerStyleConfig`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/api/types/map-schema-types.ts) (per geometry) | Carried by the `TypeLegend` that the layer's `queryLegend()` returns (the rendering style — `simple`, `uniqueValue`, `classBreaks`) | Drives **map rendering** AND tells the UI that class-based items are available. Always present for vector / `ESRI_IMAGE` layers when the service exposes a classification.                                      |
| `icons`       | [`TypeLegendLayerItem[]`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/layers/types.ts)             | Computed by `GeoUtilities.getLayerIconImage()` from the `TypeLegend` payload                                                        | Per **geometry type** entry containing a primary `iconImage` (data URL or `'no data'`) plus an `iconList` of nested items. Holds the **WMS / WMTS / static-image legend graphic** when the service returns one. |
| `items`       | [`TypeLegendItem[]`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/layers/types.ts)                  | Flattened by `GeoUtilities.getLayerItemsFromIcons()` from `icons[*].iconList`                                                       | Flat per-class entries (`{ name, icon, isVisible, geometryType }`) used to render the **clickable per-class legend list** under the layer.                                                                      |

The pipeline: `gv-layer.queryLegend()` (which calls the overridable `onFetchLegend()`) → `TypeLegend { type, styleConfig, legend }` → [`LegendsLayerSet.#checkQueryLegend()`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/geo/layer/layer-sets/legends-layer-set.ts) → `GeoUtilities.getLayerIconImage()` + `getLayerItemsFromIcons()` → `setStoreLegendQueryStatus()` writes the store fields `styleConfig`, `icons`, `items`.

##### The three legend display modes

The UI ([`legend-layer-container.tsx`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/legend/legend-layer-container.tsx), [`legend-layer.tsx`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/legend/legend-layer.tsx), [`layer-details.tsx`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/layers/right-panel/layer-details.tsx)) uses **two predicates** (`layerHasClassItems`, `layerHasLegendImage` — both in [`types.ts`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/components/layers/types.ts)) to pick exactly one of these modes per layer:

| Mode                     | Predicate                                                   | Triggered when                                                                                       | UI rendered                                            |
| ------------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Class-based items**    | `layerHasClassItems(items, styleConfig, minItems?)`         | `items.length >= minItems` (default `1`) **and** `styleConfig` is set                                | Per-class clickable list (`ItemsList` / `renderItems`) |
| **Service legend image** | `layerHasLegendImage(schemaTag, items, icons, styleConfig)` | WMS/WMTS only; **no** class items; `icons[0].iconImage` exists **and is not the string `'no data'`** | Single image (`WMSLegendImage` / `renderWMSImage`)     |
| **Nothing**              | Neither predicate matches                                   | (no `icons`, no `items`, no `styleConfig`)                                                           | Nothing rendered                                       |

> `layerHasClassItems` takes an optional `minItems` argument. `CollapsibleContent` uses `minItems = 2` so that a layer with a **single** class item collapses (no point in expanding a list of one), while the rest of the UI uses the default `1` to detect any presence of class data.

##### Mode selection — the key insight

The mode chosen depends on **which gv-layer produced the `TypeLegend`** and what its service returned:

- **Vector / ESRI Dynamic / ESRI Image / ESRI WMTS** → `TypeLegend { styleConfig, legend: TypeVectorLayerStyles }` → `GeoUtilities.getLayerIconImage()` walks `styleConfig` and renders each style class to a canvas → multi-item `icons[*].iconList` → flattened to `items` → **Mode 1**.
- **WMS / WMTS / static image / GeoTIFF** → `TypeLegend { legend: HTMLCanvasElement }` (no `styleConfig`) → `getLayerIconImage()` falls back to `iconImage = canvas.toDataURL()` (or `'no data'`) → single icon, **no** `iconList`, no `items` → **Mode 2** (for WMS/WMTS) or rendered via per-layer-type special cases in `getLayerItemsFromIcons()` (for `imageStatic` / `GeoTIFF`).

##### The `'no data'` sentinel

`GeoUtilities.getLayerIconImage()` writes the literal string `'no data'` into `iconImage` when a non-vector legend has no usable canvas. **All consumers that render a `<img>` for the legend must check for and exclude this sentinel** (`layerHasLegendImage` does this). Forgetting the check produces a broken-image icon in the UI and — because React 19 emits a `<link rel="preload" as="image" href="no data">` for every `<img>` it sees — can break downstream consumers like the PDF/PNG export pipeline (`createCanvasMapUrls`) by adding a zero-size element to the rendered HTML.

##### `styleConfig` is the rendering authority — not the legend

`styleConfig` is the **rendering** style. The `icons` and `items` are presentation artifacts derived from it. Two practical consequences:

1. **A vector layer always has a `styleConfig`** even if it has no classes (`simple` style → exactly one item). When you see "no class items", check `styleSettings.type` before assuming the data is missing.
2. **Toggling an `item`'s visibility** must propagate back to `styleConfig.info[*].visible` so the renderer hides the class on the map. The reverse is not true — modifying `styleConfig` does not automatically update `items`; the legend must be re-queried (or the store updated explicitly — see `setStoreLayerItemVisibility`).

##### WMTS-specific quirk

WMTS layers use `GVWMTS.onFetchLegend()` in `gv-wmts.ts`. It first tries the standard `LegendURL` from the OGC capabilities (`#getLegendImage()`). If that fails, it falls back to ArcGIS's `/legend?f=json` endpoint when the metadata URL looks like an ArcGIS-backed WMTS (`#looksLikeArcGisWmtsServiceUrl()`: `/MapServer/WMTS` or `/ImageServer/WMTS`). In that fallback, the returned `TypeLegend.type` is set to `ESRI_IMAGE` (not `WMTS`) so it flows through the same vector-style pipeline as ESRI Image / Dynamic. The legend appears as class-based items even though the layer is rendered as WMTS tiles. The store's `schemaTag` remains `WMTS` (from the config), but `legendSchemaTag` reflects what came back from the legend pipeline.

##### Common pitfalls

- **Checking `items.length > 0` without checking `styleConfig`** — yields false positives for layer-state in transition. Use `layerHasClassItems`.
- **Checking `icons.length > 0` to render a WMS image** — yields false positives for `'no data'` icons and for ESRI layers (which also populate `icons` from their style canvases). Use `layerHasLegendImage`.
- **Treating all three fields as independent** — they're produced atomically by `#checkQueryLegend` (one `setStoreLegendQueryStatus()` call). If you find one populated and the others stale, you have a re-query bug, not a data shape bug.
- **Forgetting that the "Toggle All" checkbox is disabled for WMTS** — WMTS classes come from the legend endpoint and have no map-renderer equivalent (the tiles are pre-baked). `layer-details.tsx` disables visibility toggles when `schemaTag === WMTS`.

---

### FeatureInfoLayerSet

**Purpose:** Query and manage features at specific map locations.

**Store Connection:** Writes to the `feature-info-state` store via `setStoreFeatureInfoDetails()` (and `setStoreFeatureInfoDetailsUpdateFeaturesHaveGeometry()` when geometries arrive later)

**Registration Condition:**

```typescript
/**
 * Overrides the behavior to apply when a feature-info-layer-set wants to check for condition to register a layer in its set.
 *
 * @param layer - The layer
 * @returns True when the layer should be registered to this feature-info-layer-set
 */
protected override onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean {
  // Return if the layer is of queryable type and source is queryable
  return super.onRegisterLayerCheck(layer) && AbstractLayerSet.isQueryableType(layer) && AbstractLayerSet.isSourceQueryable(layer);
}
```

**Query Method:**

```typescript
async queryLayers(lonLatCoordinate: Coordinate, callbackWhenFirstQueryStarted?: () => void): Promise<TypeFeatureInfoResultSet> {
  // 1. Abort the previous call and wait for the map render
  // 2. Create an 'init' entry for every registered layer and keep the lon/lat for repeatLastQuery()
  // 3. For each layer where layer.getQueryable() and shouldQueryAtPixel() are true:
  //    set 'processing' in the store and call queryLayerFeatures(layer, 'at_lon_lat', ...)
  // 4. Remove fields with summary === false and, unless showUnsymbolizedFeatures is set, unsymbolized features
  // 5. Set queryStatus to 'processed' or 'error' and write it with setStoreFeatureInfoDetails()
  // 6. Emit QueryEnded { coordinate, resultSet } and return the result set
}
```

Other public methods: `repeatLastQuery()` (throws `LayerNoLastQueryToPerformError` when there is no previous query), `clearResults(layerPath)` (resets the store entry to 'init') and `getLastQueryLonLat()`. The `QueryEnded` event has `onQueryEnded` / `offQueryEnded` (`onQueryEnded` returns `void`) and `onceQueryEnded(filter?, timeout?)`.

**Visibility and Scale Gating:**

- `AbstractLayerSet.queryLayerFeatures()` short-circuits with empty results when `getVisibleIncludingParents()` is `false`.
- It also short-circuits when the layer is outside its visible range. It reads the current view resolution (or the resolution for the current zoom) and calls `AbstractBaseGVLayer.isInVisibleRange(currentResolution)`.
- `isInVisibleRange()` delegates to the overridable `onIsInVisibleRange()`, which compares the resolution with the OpenLayers layer's `minResolution` / `maxResolution`. Both boundaries are inclusive, to match ESRI/ArcGIS scale semantics.

This keeps feature-query behavior aligned with rendering visibility.

**Key Features:**

- Queries features at the clicked longitude/latitude (`'at_lon_lat'`)
- Aborts in-flight queries when a new query starts
- Skips the parts of layers hidden by the swiper (`shouldQueryAtPixel`)
- Caches last query location (`getLastQueryLonLat()`, `repeatLastQuery()`)
- Used by the Details Panel and feature popups

---

### AllFeatureInfoLayerSet

**Purpose:** Query and manage ALL features from layers (no spatial filter).

**Store Connection:** Writes to the `data-table-state` store via `setStoreDataTableQueryStatusAndFeatures()` (and `setStoreDataTableInitialSettings()` at registration)

**Registration Condition:**

```typescript
/**
 * Overrides the behavior to apply when a feature-info-layer-set wants to check for condition to register a layer in its set.
 *
 * @param layer - The layer
 * @returns True when the layer should be registered to this all-feature-info-layer-set
 */
protected override onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean {
  // Want to exclude ESRI Image layers. They have "features", but probably not useful
  if (layer instanceof GVEsriImage) return false;

  // Return if the layer is of queryable type and source is queryable
  let isQueryable =
    super.onRegisterLayerCheck(layer) && AbstractLayerSet.isQueryableType(layer) && AbstractLayerSet.isSourceQueryable(layer);

  // In the case of a GVWMS, also check if we has a way to retrieve vector data
  if (isQueryable && layer instanceof GVWMS) {
    // If the GVWMS is queryable for all records
    isQueryable = layer.getIsQueryableForAllRecords();
  }

  if (isQueryable) {
    this.controllerRegistry.uiController.showTabButton('data-table');
  }

  // Return
  return isQueryable;
}
```

A WMS layer is only registered when it has an associated WFS or OGC API Features config (`getIsQueryableForAllRecords()`). Registering a layer shows the Data Table tab button; removing the last one hides it.

**Query Method:**

```typescript
async queryLayer(layerPath: string, queryType: QueryType = 'all'): Promise<TypeFeatureInfoResult> {
  // 1. Set 'processing' in the store
  // 2. Abort the in-flight query for this layer path (one AbortController per layer)
  // 3. Call queryLayerFeatures(layer, queryType, layerPath, false, ...)
  // 4. Align the records with the layer outfields
  // 5. If not aborted and still registered: set 'processed' with the features
  // 6. Emit LayerQueried { layerPath, result } and return the result
  // On error: set 'error' (unless aborted) and re-throw
}
```

Other public methods: `clearLayerFeatures(layerPath)` (resets the entry to 'init') and `waitForLayerQueryToFinish(layerPath, timeout?)` (checks the store first, then waits for `LayerQueried`). The `LayerQueried` event has `onLayerQueried` / `offLayerQueried` (`onLayerQueried` returns `void`) and `onceLayerQueried(filter?, timeout?)`. Applications usually go through `LayerSetController.triggerGetAllFeatureInfo()` and `triggerResetFeatureInfo()`.

**Key Features:**

- Queries all features regardless of viewport
- `queryType` defaults to `'all'`; other query types are a door left open for bounding box or polygon queries
- Delegates service paging to the underlying layer source; fetched features are returned in a single result
- Used by Data Table, export features, analysis tools

**Performance Considerations:**

- Can return large datasets
- WFS 2.0 responses that report more matched than returned features are paged sequentially with `count` and `startIndex`; a detected primary key is used for stable ordering when available
- OGC API Features vector sources use the matching collection's advertised `rel="items"` link instead of assuming an endpoint path. When the viewer page is served over HTTPS, `ServicesManagement.ensureHttpsOnSecurePage()` upgrades advertised `http://` items and next-page links to HTTPS (only the scheme changes; the host is not checked). With the vector `bbox` loading strategy, each request includes the current map extent transformed to the link's `bbox-crs` or the OGC default CRS84; missing bbox parameters are carried forward to advertised next-page links. The initial request adds `limit` only when the advertised link has none, using `getMaxPageSizeOrDefault()` (the service's maximum page size, or `AbstractGeoViewVector.MAX_PAGE_SIZE` = 10,000 by default); services may return fewer features. Loading follows advertised `rel="next"` links sequentially, including relative links, without overriding server-provided paging parameters, until no next page remains or the feature-count limit is exceeded. Every page uses the layer's proxy settings; a failed page or repeated page URL fails loading rather than publishing partial results. Services must advertise items and next links; GeoView does not guess endpoint paths or non-standard offset parameters.
- Paging is not streaming: all retrieved features are still held in memory, and large GeoJSON sources have no common paging strategy
- BBOX vector loading keeps failed request extents cached while the requested render extent is unchanged, avoiding immediate retry loops. A changed render extent releases failed extents so that zooming into a smaller area can retry loading, including after a feature-count limit error. WFS and OGC API Features BBOX queries exceeding the limit report `LayerTooManyFeaturesInBBOX`, prompting users to zoom in or pan to an area with fewer features. This behavior is managed by the vector source without map-event subscriptions.
- ESRI Feature, WFS, and OGC API Features vector loading use a default 200,000-feature limit (`AbstractGeoViewVector.MAX_FEATURES`), overridable by the entry's `maxRecordCount`. ESRI Feature checks the service's feature count before fetching feature chunks. WFS and OGC API Features check numeric `numberMatched` values and accumulated returned feature counts. OGC API Features checks before page conversion; WFS checks parsed pages and stops pagination without trying another response format when the limit is exceeded. Exceeding the limit fails the layer with a localized error instead of publishing partial results. Exactly the configured limit is allowed.
- OGC API Features loading has no page-count cap: it stops only when no next link remains, a page URL repeats, a page fails, or the feature-count limit above is exceeded.
- A new `queryLayer()` call for the same layer aborts the previous one, and only the latest result is written to the store

---

### HoverFeatureInfoLayerSet

**Purpose:** Query features under mouse cursor for hover tooltips.

**Store Connection:** Writes to the `map-state` store via `setStoreMapHoverFeatureInfo()` (one hover feature for the whole map)

**Registration Condition:**

```typescript
/**
 * Overrides the behavior to apply when a hover-feature-info-layer-set wants to check for condition to register a layer in its set.
 *
 * @param layer - The layer
 * @returns True when the layer should be registered to this hover-feature-info-layer-set
 */
protected override onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean {
  // Return if the layer is of queryable type and source is queryable
  return super.onRegisterLayerCheck(layer) && AbstractLayerSet.isQueryableType(layer) && AbstractLayerSet.isSourceQueryable(layer);
}
```

WMS layers are not excluded at registration. Whether a layer is actually queried depends on `layer.getHoverable()` at query time.

**Query Method:**

```typescript
async queryLayers(coordinate: Coordinate, queryType: QueryType = 'at_pixel'): Promise<TypeHoverResultSet> {
  // 1. Abort the in-flight query, call clearResults() and wait for the map render
  // 2. Order the registered layers using the store's in-visible-range layer order (top-most first)
  // 3. For each layer where layer.getHoverable() and shouldQueryAtPixel() are true:
  //    call queryLayerFeatures(layer, queryType, coordinate, false, ...)
  // 4. Keep the first record of each layer as the hover feature
  // 5. Write the feature of the top-most layer that has one with setStoreMapHoverFeatureInfo()
  // 6. Return the result set
}
```

`clearResults()` takes no argument and sets the hover feature in the store to `null`. The hover set emits no events and `onDeleteFromStore()` does nothing.

**Key Features:**

- Driven by `LayerSetController`: every pointer move calls `clearResults()`, and the pointer-stop event calls `queryLayers(event.pixel)` unless the pointer rests on the swiper bar
- Clears results as soon as the pointer moves
- Shows a single feature: the first record of the top-most layer with a result
- Used for hover tooltips, cursor changes

**Optimization:**

- The debounce lives in `MapViewer`, not in the layer set: the pointer-stop event fires after 750 ms without movement
- Only one feature (the first record) is kept per layer, and geometries are not requested
- In-flight queries are aborted on each new hover, and stale results are discarded

## Layer Set Lifecycle

### 1. Creation

Layer Sets are created in the `LayerSetController` constructor, which also exposes them in `allLayerSets`:

```typescript
// In LayerSetController constructor
this.legendsLayerSet = new LegendsLayerSet(mapViewer, controllerRegistry, layerDomain);
this.hoverFeatureInfoLayerSet = new HoverFeatureInfoLayerSet(mapViewer, controllerRegistry, layerDomain);
this.allFeatureInfoLayerSet = new AllFeatureInfoLayerSet(mapViewer, controllerRegistry, layerDomain);
this.featureInfoLayerSet = new FeatureInfoLayerSet(mapViewer, controllerRegistry, layerDomain);
this.allLayerSets = [this.legendsLayerSet, this.hoverFeatureInfoLayerSet, this.featureInfoLayerSet, this.allFeatureInfoLayerSet];
```

`mapViewer.layer.legendsLayerSet` (and the three other `mapViewer.layer.*LayerSet` properties) are legacy aliases to these instances.

When hooked, `LayerSetController` listens to the map single-click, pointer-move and pointer-stop events, and exposes these entry points:

| Method                                                      | Purpose                                                                                          |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `queryAtLonLat(lonlat)`                                     | Runs `FeatureInfoLayerSet.queryLayers()` and opens the Details panel when the first query starts |
| `repeatLastQuery(waitForRender = true)`                     | Repeats the last click query; throws `LayerNoLastQueryToPerformError` when there is none         |
| `repeatLastQueryIfAny(waitForRender = true)`                | Same as `repeatLastQuery()`, but resolves `undefined` when there is no last query                |
| `getLastQueryLonLat()`                                      | Returns the last click query coordinate, if any                                                  |
| `resetResultSet(layerPath)`                                 | Clears the layer's Details results and removes the highlight and click marker if it is selected  |
| `clearFeatureInfoLayerResults(layerPath)`                   | Clears the layer's Details results only                                                          |
| `triggerGetAllFeatureInfo(layerPath, waitForLayer = false)` | Runs `AllFeatureInfoLayerSet.queryLayer()`, optionally waiting for the layer registration        |
| `triggerResetFeatureInfo(layerPath)`                        | Clears the layer's data-table features and resets the selected data-table layer path             |
| `clearVectorFeaturesFromAllFeatureInfoLayerSet()`           | Calls `triggerResetFeatureInfo()` for every vector layer                                         |
| `openDetailsPanelOnMapClick(isFocusTrapped = true)`         | Activates the Details tab in the app bar, or in the footer bar when it hosts Details             |
| `propagateLegendToStore(layerPath)`                         | Deprecated legend store propagation, see [Store Integration](#store-integration)                 |

### 2. Layer Config Registration

When the layer domain registers a layer entry config, `LayerController` passes it to every layer set, then sets the config status to `registered`:

```typescript
// LayerController.#handleDomainLayerEntryConfigRegistered
this.getControllersRegistry().layerSetController.allLayerSets.forEach((layerSet) => {
  // Register the config to the layer set
  layerSet.registerLayerConfig(event.config);
});

// Set the layer status to registered
event.config.setLayerStatusRegistered();
```

```typescript
// AbstractLayerSet
registerLayerConfig(layerConfig: ConfigBaseClass): void {
  // Update the registration of all layer sets if !payload.layerSetId or update only the specified layer set
  if (this.onRegisterLayerConfigCheck(layerConfig) && !this.getRegisteredLayerConfigPaths().includes(layerConfig.layerPath)) {
    // Call the registration function for the layer-set. This method is different for each child.
    this.onRegisterLayerConfig(layerConfig);
  }

  // Prepare the config for its layer registration later
  this.#prepareConfigForLayerRegistration(layerConfig);
}
```

Only `LegendsLayerSet` registers configs (`onRegisterLayerConfigCheck` returns `false` by default). Every set still listens to the config status, to register the GV layer later.

### 3. GV Layer Registration

When the config status becomes `loaded`, the set stops listening and registers the GV layer, if it still exists:

```typescript
// AbstractLayerSet
async registerLayer(layer: AbstractBaseGVLayer): Promise<void> {
  // If the layer is already registered, skip it, we don't register twice
  if (this.getRegisteredLayerPaths().includes(layer.getLayerPath())) return;

  // Early-exit on 'error'
  if (layer.getLayerStatus() === 'error') return;

  // Wait for the layer to reach 'loaded' status if not already loaded
  if (layer.getLayerStatus() !== 'loaded') {
    const event = await layer.getLayerConfig().onceLayerStatusChanged((e) => e.layerStatus === 'loaded' || e.layerStatus === 'error');
    if (event.layerStatus !== 'loaded') return;
  }

  // Update the registration of all layer sets
  if (this.onRegisterLayerCheck(layer)) {
    // Call the registration function for the layer-set. This method is different for each child.
    this.onRegisterLayer(layer);
  }
}
```

`registerLayer()` is public, so ad-hoc layers can be registered directly. Callers that need a registered layer use `waitForLayerToGetRegistered(layerPath)`, which resolves immediately when the layer is already registered and rejects with `Layer '<layerPath>' failed before it could be registered.` when the config is, or becomes, in `error`.

### 4. Data Updates

There is no shared update method. Each set writes its store slice when its own data changes:

- Legends: layer status and name changes, legend queries, and forced re-queries on style changes
- FeatureInfo: each `queryLayers()` call (usually a map click)
- AllFeatureInfo: each `queryLayer()` call (usually from the Data Table)
- Hover: each pointer move (clear) and pointer stop (query)

### 5. Layer Removal

When the layer domain unregisters a layer entry config, `LayerController` calls `unregister(layerPath)` on every layer set:

```typescript
// AbstractLayerSet
unregister(layerPath: string): void {
  // Call the unregistration function for the layer-set. This method is different for each child.
  this.onUnregisterLayerConfig(this.layerDomain.getLayerEntryConfigIfExists(layerPath));

  // Delete from the store
  this.onDeleteFromStore(layerPath);

  // Remove layer from registered layers
  this.#registeredLayers = this.#registeredLayers.filter((layer) => layer.getLayerPath() !== layerPath);
}
```

## Store Integration

### Store Setters

Layer Sets do not have a shared propagation method. Each set calls the exported store setters of its own slice directly, for example when a layer is registered in `AllFeatureInfoLayerSet`:

```typescript
  /**
   * Overrides the behavior to apply when an all-feature-info-layer-set wants to register a layer in its set.
   *
   * @param layer - The layer
   */
  protected override onRegisterLayer(layer: AbstractBaseGVLayer): void {
    // Call parent
    super.onRegisterLayer(layer);

    // Update the resultSet data
    const layerPath = layer.getLayerPath();

    // Propagate
    setStoreDataTableQueryStatusAndFeatures(this.getMapId(), layerPath, 'init', undefined);

    // Extra initialization of settings
    setStoreDataTableInitialSettings(this.getMapId(), layerPath);
  }
```

| Layer Set                  | Store slice          | Main setters                                                                                                                 | `onDeleteFromStore`                                                                  |
| -------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `LegendsLayerSet`          | `layer-state`        | `LayerSetController.propagateLegendToStore()`, `setStoreLayerStatus()`, `setStoreLayerName()`, `setStoreLegendQueryStatus()` | Removes the legend entry                                                             |
| `FeatureInfoLayerSet`      | `feature-info-state` | `setStoreFeatureInfoDetails()`, `setStoreFeatureInfoDetailsUpdateFeaturesHaveGeometry()`                                     | Removes the details entry                                                            |
| `AllFeatureInfoLayerSet`   | `data-table-state`   | `setStoreDataTableQueryStatusAndFeatures()`, `setStoreDataTableInitialSettings()`                                            | Removes the entry, resets the selected layer and hides the Data Table tab when empty |
| `HoverFeatureInfoLayerSet` | `map-state`          | `setStoreMapHoverFeatureInfo()`                                                                                              | Nothing                                                                              |

These setters are exported from the store state files and are also used by controllers.

### Store Structure

Store slices hold the UI state, not a copy of a layer-set result set. For example, the legend entries live in `legendLayers` of the layer state:

```typescript
// In Layer State store slice (layer-state.ts)
export interface ILayerState {
  highlightedLayer: string;
  selectedLayerPath?: string;
  legendLayers: TypeLegendLayer[];
  displayState: TypeLayersViewDisplayState;
  layersAreLoading: boolean;
  orderedLayers: string[];
  initialFilters: Record<string, string>;
  setDefaultConfigValues: (geoviewConfig: TypeMapFeaturesConfig) => void;

  actions: {
    ...
  };
}
```

### React Integration

React components subscribe to store values through the selector hooks of each state file:

```typescript
function LegendPanel(): JSX.Element {
  const layerPaths = useStoreLayerTopLevelLayerPaths();
  return (
    <div>
      {layerPaths.map((layerPath) => (
        <LegendLayer key={layerPath} layerPath={layerPath} />
      ))}
    </div>
  );
}

function LegendLayer({ layerPath }: { layerPath: string }): JSX.Element {
  const legendQueryStatus = useStoreLayerLegendQueryStatus(layerPath);
  const items = useStoreLayerItems(layerPath);
  // Render from legendQueryStatus and items
}
```

## Query Coordination

### Feature Info Query Flow

```text
User click                                  Crosshair Enter / Space key
  ↓                                           ↓
MapViewer single-click event                  (calls performMapClickAction directly)
(debounced 1000 ms, leading edge)             ↓
  ↓                                           ↓
LayerSetController.#handleMapClicked          ↓
  ↓                                           ↓
performMapClickAction(event) ←────────────────┘
  → mapController.setClickCoordinates(...)
  → layerSetController.queryAtLonLat(lonlat)
  ↓
FeatureInfoLayerSet.queryLayers(lonLat, openDetailsPanelOnMapClick)
  ↓
For each registered, queryable layer:
  ↓
  queryLayerFeatures(layer, 'at_lon_lat', ...)
    ↓
    layer.getFeatureInfo(...) → WMS GetFeatureInfo / ESRI identify / vector features
    ↓
  Records → TypeFeatureInfoEntry[] (outfields aligned, filtered)
  ↓
setStoreFeatureInfoDetails(mapId, layerPath, 'processed', features, ...)
  ↓
Emit QueryEnded { coordinate, resultSet } and return the result set
  ↓
React components re-render with new features
```

## Event Management

### Layer Set Events

Layer Sets emit events through `EventHelper` static methods. Every set has the registration events:

```typescript
class AbstractLayerSet {
  /** Callback delegates for the layer config registered event */
  #onLayerRegisteredHandlers: LayerRegisteredDelegate[] = [];

  /**
   * Registers a layer registered event callback.
   */
  onLayerRegistered(callback: LayerRegisteredDelegate): LayerRegisteredDelegate {
    // Register the event handler
    return EventHelper.onEvent(this.#onLayerRegisteredHandlers, callback);
  }

  /**
   * Unregisters a layer registered event callback.
   */
  offLayerRegistered(callback: LayerRegisteredDelegate): void {
    // Unregister the event handler
    EventHelper.offEvent(this.#onLayerRegisteredHandlers, callback);
  }

  /**
   * Returns a promise that resolves the next time a layer registered event fires.
   */
  onceLayerRegistered(filter?: (event: LayerRegisteredEvent) => boolean): Promise<LayerRegisteredEvent> {
    // Register a one-shot event handler that resolves a promise
    return EventHelper.onceEventPromise(this.#onLayerRegisteredHandlers, filter);
  }

  /**
   * Emits a layer registered event.
   */
  #emitLayerRegistered(event: LayerRegisteredEvent): void {
    // Emit the event
    EventHelper.emitEvent(this, this.#onLayerRegisteredHandlers, event);
  }
}

// Event type definitions
export interface LayerConfigRegisteredEvent {
  layerConfig: ConfigBaseClass;
}

export interface LayerRegisteredEvent {
  layer: AbstractBaseGVLayer;
}
```

The `LayerConfigRegistered` event follows the same pattern. The query events (`QueryEnded`, `LayerQueried`, `LegendQueried`) are declared in their own sets; their `on*` methods return `void`, and their `once*` methods accept a filter (and a timeout for `QueryEnded` and `LayerQueried`). The [Layer Set Events](reference/events/layerset-events.md) page describes the payloads.

## Best Practices for Core Developers

### 1. Extending Layer Sets

When creating a new Layer Set, override the hooks you need and implement the abstract `onDeleteFromStore()`. Then create the set in the `LayerSetController` constructor and add it to `allLayerSets`, so that `LayerController` registers and unregisters layers in it:

```typescript
export class MyCustomLayerSet extends AbstractLayerSet {
  // Registration condition (the default excludes groups and basemaps)
  protected override onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean {
    return super.onRegisterLayerCheck(layer) && AbstractLayerSet.isQueryableType(layer) && AbstractLayerSet.isSourceQueryable(layer);
  }

  // Registration side effects
  protected override onRegisterLayer(layer: AbstractBaseGVLayer): void {
    // Call parent, it stores the layer and emits LayerRegistered
    super.onRegisterLayer(layer);

    // Create the store entry
    setStoreMyCustomEntry(this.getMapId(), layer.getLayerPath(), 'init');
  }

  // Store cleanup when the layer is unregistered (abstract in AbstractLayerSet)
  protected override onDeleteFromStore(layerPath: string): void {
    deleteStoreMyCustomEntry(this.getMapId(), layerPath);
  }
}
```

Override `onRegisterLayerConfigCheck()` only when the set must track layer configs before their GV layer exists, as `LegendsLayerSet` does.

### 2. Query Implementation

Implement queries with abort handling, status updates and a returned result set, following `FeatureInfoLayerSet.queryLayers()`:

```typescript
#abortController = new AbortController();

async queryLayers(lonLat: Coordinate): Promise<TypeResultSet<MyCustomResultSetEntry>> {
  // Abort the previous call
  this.#abortController.abort();
  this.#abortController = new AbortController();

  const querySet: TypeResultSet<MyCustomResultSetEntry> = {};
  const promises = this.getRegisteredLayerPaths().map(async (layerPath) => {
    const layer = this.layerDomain.getGeoviewLayerRegular(layerPath);
    querySet[layerPath] = { layerPath, queryStatus: 'processing', features: undefined };
    setStoreMyCustomEntry(this.getMapId(), layerPath, 'processing');

    try {
      // Applies the visibility and visible-range gating before calling getFeatureInfo()
      const result = await this.queryLayerFeatures(
        layer,
        'at_lon_lat',
        lonLat,
        true,
        this.mapViewer.getDisplayLanguage(),
        this.#abortController
      );
      querySet[layerPath] = { layerPath, queryStatus: 'processed', features: result.results };
    } catch (error: unknown) {
      // A newer call replaced this one, keep its store state
      if (error instanceof RequestAbortedError || this.#abortController.signal.aborted) return;
      logger.logPromiseFailed('queryLayerFeatures in queryLayers in MyCustomLayerSet', error);
      querySet[layerPath] = { layerPath, queryStatus: 'error', features: undefined };
    }

    // Save in the store
    setStoreMyCustomEntry(this.getMapId(), layerPath, querySet[layerPath].queryStatus, querySet[layerPath].features);
  });

  await Promise.allSettled(promises);
  return querySet;
}
```

### 3. Performance Optimization

- **Debounce frequent triggers** at the source (`MapViewer` debounces the pointer-stop and single-click events)
- **Write only the changed entry** to the store, with the slice's setters
- **Lazy load** large datasets (pagination)
- **Cancel in-flight queries** when outdated, and do not write aborted results to the store

### 4. Type Safety

Use TypeScript strictly: extend `TypeResultSetEntry` and use it in the returned `TypeResultSet`:

```typescript
type MyCustomResultSetEntry = TypeResultSetEntry & {
  queryStatus: TypeQueryStatus;
  features: TypeFeatureInfoEntry[] | undefined;
};

export class MyCustomLayerSet extends AbstractLayerSet {
  // Typed result set returned by the query
  async queryLayers(lonLat: Coordinate): Promise<TypeResultSet<MyCustomResultSetEntry>> {
    // ...
  }
}
```

## Debugging Layer Sets

### Console Inspection

```typescript
import type { LegendQueriedDelegate } from 'geoview-core/geo/layer/layer-sets/legends-layer-set';

// Debug script (in the browser console, omit the import and the type annotation)
const mapViewer = cgpv.api.getMapViewer('mapId');
const { layerSetController } = mapViewer.controllers;
const { legendsLayerSet } = layerSetController;

// Inspect what is registered
cgpv.logger.logDebug(legendsLayerSet.getRegisteredLayerConfigPaths());
cgpv.logger.logDebug(legendsLayerSet.getRegisteredLayerPaths());

// Check specific layer
cgpv.logger.logDebug(legendsLayerSet.getRegisteredLayerIfExists('myLayer'));

// Wait for a legend
legendsLayerSet.waitForLegendQueried('myLayer').then((event) => cgpv.logger.logDebug('Legend:', event));

// Listen to updates (onLegendQueried returns void, keep the handler to stop listening)
const handler: LegendQueriedDelegate = (sender, payload) => cgpv.logger.logDebug('Legend queried:', payload);
legendsLayerSet.onLegendQueried(handler);
legendsLayerSet.offLegendQueried(handler);

// Inspect and repeat the last click query
cgpv.logger.logDebug(layerSetController.getLastQueryLonLat());
layerSetController.repeatLastQueryIfAny().then((resultSet) => cgpv.logger.logDebug(resultSet));
```

The [Store Integration](#store-integration) section lists the store slices to inspect for the stored results.

## See Also

**For API Users:**

- [Layer Sets Guide](guide/layers/layersets.md) - Using Layer Sets in applications

**For Core Developers:**

- [Using Zustand Store](development/architecture/using-store.md) - Store access patterns and controllers
- [Adding Layer Types](development/how-to/adding-layer-types.md) - Layer implementation details and adding new layer types
