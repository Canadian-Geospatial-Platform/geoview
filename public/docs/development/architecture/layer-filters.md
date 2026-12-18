# Layer Filter Architecture

> **TypeDoc Reference:** [AbstractGVLayer](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/AbstractGVLayer.html) · [GeoviewRenderer](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/GeoviewRenderer.html) · [MapController](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapController.html)

## Overview

GeoView uses five independent filter sources that are combined with AND logic to control which features are visible on the map, shown in the data table, and returned from feature queries. Each filter source is a SQL-like string fragment managed by the `LayerFilters` class.

```text
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│                                      FIVE FILTER SOURCES                                     │
├──────────────────┬──────────────────┬──────────────────┬──────────────────┬──────────────────┤
│  INITIAL FILTER  │  CLASS FILTER    │  DATA FILTER     │  PANEL FILTER    │  TIME FILTER     │
│  (Map Config)    │  (Style-based)   │  (Data Table)    │  (Filter Panel)  │  (Time Slider)   │
├──────────────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┤
│ Entry-level      │ Legend item      │ Data table column│ Filter panel UI  │ Time slider UI   │
│ layerFilter      │ toggle           │ filters          │                  │                  │
│ Applied in       │ GeoviewRenderer  │ DataTable        │ FilterPanel      │ TimeSlider       │
│ AbstractGVLayer  │ .getFilterFrom   │ Controller.      │ Controller.      │ Controller.      │
│ .init()          │ Style()          │ applyMapFilters()│ applyLayer       │ #generateFilter  │
│                  │                  │                  │ Filter()         │ String()         │
├──────────────────┴──────────────────┴──────────────────┴──────────────────┴──────────────────┤
│                                                                                              │
│  getDataRelatedFilters() = joinWithAnd([initial, class, data, panel])                        │
│  getAllFilters()         = joinWithAnd([initial, class, data, panel, time])                  │
│                                                                                              │
├──────────────────────────────┬───────────────────────────────┬───────────────────────────────┤
│ Data Table                   │ Map Rendering                 │ Feature Queries               │
│ (client-side filter using    │ (server-side for WMS/ESRI;    │ (WMS → WFS GetFeature,        │
│  class + time + panel)       │  client-side for vector)      │  client-side filter)          │
└──────────────────────────────┴───────────────────────────────┴───────────────────────────────┘
```

**Note:** The data table is both a **consumer** (reads class, time, and panel filters to filter displayed rows) and a **producer** (generates data filters from column filters that are applied back to the map).

## LayerFilters Class

**Location:** `packages/geoview-core/src/geo/layer/gv-layers/layer-filters.ts`

Each `AbstractGVLayer` instance owns a `LayerFilters` object that aggregates the five filter fragments:

| Property         | Source       | Description                                      |
| ---------------- | ------------ | ------------------------------------------------ |
| `#initialFilter` | Config       | Base filter from the layer entry's `layerFilter` |
| `#classFilter`   | Renderer     | SQL generated from style item visibility         |
| `#dataFilter`    | Data table   | User-defined data table column filter            |
| `#panelFilter`   | Filter panel | Filter built by the Filter panel for the layer   |
| `#timeFilter`    | Time slider  | Temporal range filter                            |

### Key Methods

| Method                                   | Returns                         | Purpose                                                                 |
| ---------------------------------------- | ------------------------------- | ----------------------------------------------------------------------- |
| `getInitialFilter()`                     | `string \| undefined`           | Config filter (`layerFilter`)                                           |
| `getClassFilter()`                       | `string \| undefined`           | Current class filter                                                    |
| `getDataFilter()`                        | `string \| undefined`           | Data table filter                                                       |
| `getPanelFilter()`                       | `string \| undefined`           | Filter panel filter                                                     |
| `getTimeFilter()`                        | `string \| undefined`           | Current time filter                                                     |
| `getDataRelatedFilters()`                | `string`                        | `joinWithAnd([initial, class, data, panel])`                            |
| `getAllFilters()`                        | `string`                        | `joinWithAnd([initial, class, data, panel, time])`                      |
| `getFilterEquation()`                    | `FilterNodeType[] \| undefined` | Cached parsed AST of `getAllFilters()`                                  |
| `hasInitialFilter()`                     | `boolean`                       | `true` if initial filter is set                                         |
| `hasClassFilter()`                       | `boolean`                       | `true` if class filter is set                                           |
| `hasDataFilter()`                        | `boolean`                       | `true` if data filter is set                                            |
| `hasPanelFilter()`                       | `boolean`                       | `true` if panel filter is set                                           |
| `hasTimeFilter()`                        | `boolean`                       | `true` if time filter is set                                            |
| static `createClientFilterEquation()`    | `FilterNodeType[]`              | Parses class + adjusted time + panel filters for client-side use        |
| static `adjustTimeFilterForVectorData()` | `string \| undefined`           | Points the time filter at a field available in vector data, or drops it |

`getAllFilters(adjustTimeFilterForVector = false, vectorTimeField?, dateFieldNames?)` can first pass the time filter through `adjustTimeFilterForVectorData(timeFilter, vectorTimeField, dateFieldNames)`. `createClientFilterEquation(classFilter, timeFilter, panelFilter, vectorTimeField, dateFieldNames)` does the same for the data table.

Each fragment also has a matching setter on `LayerFilters` (`setInitialFilter()`, `setClassFilter()`, `setDataFilter()`, `setPanelFilter()`, `setTimeFilter()`). These setters only update the object; see [Layer API](#layer-api) for the layer setters that apply a change to the map.

### Filter Combination: `joinWithAnd()`

`LayerFilters.joinWithAnd(filters, extraSpacing = '')` is a static method that combines filter fragments:

```typescript
LayerFilters.joinWithAnd([undefined, '', 'status = "active"']);
// → 'status = "active"'   (single valid → returned as-is)

LayerFilters.joinWithAnd(['status = "active"', 'population > 100000']);
// → '(status = "active") AND (population > 100000)'

LayerFilters.joinWithAnd([undefined, undefined]);
// → ''   (no valid filters → empty string)
```

Rules:

- Ignores `undefined`, `null`, empty, and whitespace-only entries
- Single valid filter is returned without extra parentheses
- Multiple valid filters are each wrapped in `()` and joined with `AND`

---

## Filter Source 1: Class Filter (Style-Based)

**Store key:** `layerFilterClass`

The class filter is generated from the **visibility state of legend style items**. When a user toggles an item in the legend, the renderer recomputes a SQL filter string that includes only the visible items.

### How It Works

```text
User clicks legend item checkbox
→ LayerController.setItemVisibility(layerPath, item, visible, waitForRender)
  → AbstractGVLayer.setStyleItemVisibility(item, visible, waitForRender)
    → mutates the matching style info entry's visible flag
    → calls #setLayerFiltersClass()
      → GeoviewRenderer.getFilterFromStyle(outFields, style, styleSettings)
        → returns SQL string or undefined
      → updates the class fragment and re-applies the layer filters
    → emits the layer item visibility changed event
  → LayerController handles the event
    → setStoreLayerItemVisibility(mapId, layerPath, item, visible, classFilter)
      → updates store: layerFilterClass = classFilter
```

### Filter Generation by Style Type

| Style Type        | `getFilterFromStyle()` Returns  | Example                                             | Can Filter Data Table? |
| ----------------- | ------------------------------- | --------------------------------------------------- | ---------------------- |
| **`uniqueValue`** | SQL OR clause of visible values | `(status = 'active' OR status = 'pending')`         | ✅ Yes                 |
| **`classBreaks`** | SQL range of visible breaks     | `((population >= 100000 and population <= 500000))` | ✅ Yes                 |
| **`simple`**      | `undefined`                     | —                                                   | ❌ No                  |

**When ALL items are visible**, `getFilterFromStyle()` returns `undefined` (no filter needed — show everything).

**When SOME items are visible**, it builds a SQL condition from the visible items' field values. Field names are not quoted. When the style has a visible default item, unique value styles build a `NOT (...)` clause from the hidden items instead.

**When NO items are visible**, the resulting filter is `1=0`, which excludes all features.

### Unique Value Example

A layer styled by a `"status"` field with values `['active', 'pending', 'closed']`:

- All visible → `undefined` (no filter)
- Only `active` and `pending` visible → `(status = 'active' OR status = 'pending')`
- Only `closed` hidden → `(status = 'active' OR status = 'pending')`

### Simple Style Limitation

**When a layer has multiple geometry types** (e.g., Point + Polygon), the legend shows one item per geometry type. Toggling visibility works at the **renderer level only**:

- `processSimplePoint()` / `processSimpleLineString()` / `processSimplePolygon()` in `GeoviewRenderer` returns `undefined` (no OL style = invisible on map) when `styleSettings.info[0]?.visible === false`
- However, `getFilterFromStyle()` returns `undefined` for simple styles because **geometry type is not an attribute field** — there is no SQL equivalent of `WHERE geometryType = 'Point'`

**Consequence:** The data table cannot filter rows by geometry type. When a user hides "Point" features via the legend, they disappear from the map but remain visible in the data table.

### Style Item Identity

`setStoreLayerItemVisibility()` in `layer-state.ts` matches items by **both `name` AND `geometryType`** to disambiguate items that share the same name across different geometry types (e.g., a "Default" point style vs a "Default" polygon style on the same layer).

---

## Filter Source 2: Time Filter (Time Slider)

**Store key:** `sliderFilters[layerPath]` (in time slider store state)

The time filter is generated when the user interacts with the time slider component. It encodes a temporal range that restricts which features are displayed.

### How It Works

```text
User moves time slider thumb(s)
→ TimeSliderController.updateTimeSliderValues(layerPath, values)
  → #updateAndApplyTimeFiltersForAll(layer, timeSliderValues, filtering, values)
    → #updateAndApplyTimeFiltersForOne(...) for the layer (and any linked layers)
      → #generateFilterString(layer, timeSliderValues, field, filtering, values)
        → returns a service-neutral predicate
      → layer.setLayerFiltersTime(filter)
        → emits LayerFilterAppliedEvent (category: 'time')
  → setStoreTimeSliderValues(mapId, layerPath, values)
→ LayerController.#handleDomainLayerFilterApplied (category 'time')
  → setStoreTimeSliderFilter(mapId, layerPath, filter)
```

### Filter Format by Layer Type

`#generateFilterString()` produces the same service-neutral predicate for every layer type, using quoted ISO dates such as `date_field >= '2023-01-01T00:00:00Z' and date_field <= '2023-12-31T00:00:00Z'`. The layer converts it when the filter is applied: WMS and ESRI Image turn it into a `TIME` parameter, ESRI Dynamic sends it in `layerDefs`, and vector layers evaluate it client-side. See [Time Dimension — Filter Generation](development/architecture/time-dimension.md#filter-generation) for the predicate shapes and per-service conversion.

### Enable/Disable Filtering

The time slider UI has a filtering toggle. When filtering is disabled:

- `#generateFilterString()` returns an empty string
- The time slider still displays the current range but no filter is applied
- `hasTimeFilter()` returns `false`

See [development/architecture/time-dimension.md](development/architecture/time-dimension.md) for the full time slider architecture.

---

## Filter Source 3: Config Filter (Initial Filter)

**Store key:** Maps to `#initialFilter` in `LayerFilters`

The config filter comes from the map configuration and is applied when the layer is created.

### How It's Set

Set `layerFilter` on a **layer entry** (an item of `listOfLayerEntryConfig`), not on the GeoView layer or in `initialSettings`. The schema accepts it on vector, vector tile, WMS, ESRI Dynamic, and ESRI Image layer entries. See [`layerFilter` in the Configuration Reference](guide/config/configuration-reference.md#layerfilter-optional) for the configuration contract.

```json
{
  "geoviewLayerType": "esriFeature",
  "geoviewLayerId": "myLayer",
  "geoviewLayerName": "CSO volume",
  "metadataAccessPath": "https://maps-cartes.ec.gc.ca/arcgis/rest/services/DMS/CSO_volume/MapServer/",
  "listOfLayerEntryConfig": [
    {
      "layerId": "8",
      "layerFilter": "Total_CSO_Volume > 5000000"
    }
  ]
}
```

Layers create an empty `LayerFilters` object (`new LayerFilters()`). During `AbstractGVLayer.init()`, the layer reads `getLayerConfig().getLayerFilter()` into the initial fragment and then computes the class fragment from the style:

```typescript
// Simplified from AbstractGVLayer.init()
this.#setLayerFiltersInitial(this.getLayerConfig().getLayerFilter()); // initialFilter — from config
this.#setLayerFiltersClass(); // classFilter — from renderer
// dataFilter, panelFilter, and timeFilter stay undefined until their UI or controller sets them
```

### Runtime Access

- **Get:** `layer.getLayerConfig().getLayerFilter()` or `layer.getLayerFilters().getInitialFilter()`
- **Set:** `layer.getLayerFilters().setInitialFilter(newFilter)` — updates the fragment only; it does not re-apply filters to the map (see [Layer API](#layer-api))
- **Clear:** `layer.getLayerFilters().setInitialFilter(undefined)`

---

## Filter Source 4: Data Filter (Data Table Column Filters)

**Store key:** `tableFilters[layerPath]` in data table state

The data filter is generated when the user applies column filters in the data table UI. It flows back to the map to filter rendered features — making the data table both a filter **consumer** (reads class + time filters) and a filter **producer** (generates data filters applied to the map).

### How It Works

```text
User types in data table column filter
→ MRT onChange event fires with column filter state
→ buildFilterList() converts each column filter to a SQL-like string
→ filterMap() joins strings with ' and '
→ DataTableController.applyMapFilters(layerPath, filterStrings)
  → layer.setLayerFiltersData(filterString)
    → LayerFilters.setDataFilter(filterString)
    → onSetLayerFilters() applies the filters to the source (WMS, ESRI Dynamic, ESRI Image)
    → emits LayerFilterAppliedEvent (category: 'data')
  → LayerController catches event
    → setStoreDataTableFilter(mapId, layerPath, filter)
```

Each table passes its own layer path so a pending filter effect cannot target a newly selected layer.
Removing the selected layer clears the data-table selection. Filter effects for layers already removed
are skipped with a debug log rather than throwing during React effect processing.

### Filter String Generation

`buildFilterList()` in `data-table.tsx` converts MRT column filter state into SQL-like strings based on column type:

| Column Type    | Filter Function      | Output Example                                                  |
| -------------- | -------------------- | --------------------------------------------------------------- |
| **String**     | `contains`           | `name contains 'Ottawa'`                                        |
| **String**     | `equals`             | `status = 'active'`                                             |
| **Numeric**    | `betweenInclusive`   | `population >= 100000 and population <= 500000`                 |
| **Numeric**    | `greaterThan`        | `age > 25`                                                      |
| **Date**       | `equals`             | `timestamp = date '2023-01-01T00:00:00Z'`                       |
| **Date range** | `betweenInclusive`   | `created >= date '2023-01-01' and created <= date '2023-12-31'` |
| **Null check** | `empty` / `notEmpty` | `field is null` / `field is not null`                           |

Multiple column filters are joined with `and` into a single filter string.

When column-filter state is saved, the controller omits entries with no active value (including range entries with no populated bounds). Clearing the final active column filter therefore removes the stale filter entry instead of preserving a constraint that matches no rows.

### Map Filtering Toggle

The data table has a "Filter Map" toggle per layer (`mapFilteredRecord`). When disabled:

- `applyMapFilters()` passes an empty string, clearing the data filter
- Column filters remain visible in the data table but do not affect the map
- `hasDataFilter()` returns `false`

### Filter to Extent

The data table also supports a "Filter to Extent" mode (`filterDataToExtent`) that limits data table rows to features within the current map viewport. This is independent of the five filter sources.

### Runtime API

```typescript
// Apply column filter string to the map for the table's layer
dataTableController.applyMapFilters(layerPath, filterString);

// Enable/disable map filtering for a layer (updates the store; the table then re-applies its filters)
dataTableController.setMapFilteredRecord(layerPath, true); // Enable
dataTableController.setMapFilteredRecord(layerPath, false); // Disable (data filter cleared)

// Clear: pass empty string
layer.setLayerFiltersData('');
```

### How the Data Filter Is Consumed on the Map

The data filter is included in `getDataRelatedFilters()` which returns `joinWithAnd([initial, class, data, panel])`, and in `getAllFilters()`, which adds the time filter. These combined strings are applied to WMS/ESRI sources:

- **WMS:** `getDataRelatedFilters()` converted to OGC Filter XML → `FILTER` parameter
- **ESRI Dynamic:** `getAllFilters()` applied as `layerDefs` SQL WHERE clause
- **Vector layers:** Evaluated client-side via `featureRespectsFilterEquation()`

---

## Filter Consumers

### Data Table

**File:** `packages/geoview-core/src/core/components/data-table/data-table.tsx`

The data table consumes the **class**, **time**, and **panel** filters from the store:

```typescript
const layerClassFilter = useStoreLayerFilterClass(layerPath);
const layerTimeFilter = useStoreTimeSliderFilter(layerPath);
const layerFilterPanelFilterExpression = useStoreFilterPanelFilterExpression(layerPath);
const vectorTimeField = useStoreLayerVectorTimeField(layerPath);

const memoFilteredFeatures = useMemo(() => {
  // Date-typed fields available in the returned features
  const featureFieldInfo = data.features?.[0]?.fieldInfo ?? {};
  const dateFieldNames = Object.entries(featureFieldInfo)
    .filter(([, fieldInfo]) => fieldInfo?.dataType === 'date')
    .map(([fieldName]) => fieldName);

  // Combine class + time (adjusted to the vector fields) + panel filters and parse them into AST nodes
  const layerFilterEquation = LayerFilters.createClientFilterEquation(
    layerClassFilter,
    layerTimeFilter,
    layerFilterPanelFilterExpression,
    vectorTimeField,
    dateFieldNames
  );

  // Evaluate each feature against the filter
  return data?.features?.filter((f) => f.feature && GeoviewRenderer.featureRespectsFilterEquation(f.feature, layerFilterEquation)) ?? [];
}, [data.features, layerClassFilter, layerTimeFilter, vectorTimeField, layerFilterPanelFilterExpression]);
```

**Key methods:**

| Method                                                          | Purpose                                                                             |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `LayerFilters.createClientFilterEquation(...)`                  | Joins class + adjusted time + panel filters and parses them into `FilterNodeType[]` |
| `GeoviewRenderer.createFilterNodeFromFilter(filter)`            | Parses a SQL-like filter string into an AST (`FilterNodeType[]`)                    |
| `GeoviewRenderer.featureRespectsFilterEquation(feature, nodes)` | Evaluates a feature's attributes against the parsed AST                             |

**What the data table does NOT filter:**

- Geometry type (simple style toggle) — no SQL filter generated
- Config filter — not directly consumed by data table (applied at query/source level)
- Data filter — the table's own column filters are not fed back into its row filter (that would be circular)

### Map Rendering

Filters are applied differently depending on the layer type:

**Server-side filtering (WMS, ESRI):**

| Layer Type       | How Filters Are Applied                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| **WMS**          | Time filter → `TIME` param; data-related filters (`getDataRelatedFilters()`) → OGC `FILTER` XML param |
| **ESRI Dynamic** | All filters (`getAllFilters()`, including time) → `layerDefs` param as SQL WHERE clause               |
| **ESRI Image**   | Time filter → `time` param as epoch range                                                             |

These layer classes override the `onSetLayerFilters()` hook. `GVWMS` and `GVEsriImage` call the static `GVLayerUtilities.applyViewFilterOnSource()`, and `GVEsriDynamic` calls its own static `GVEsriDynamic.applyViewFilterOnSource()`. Each reads the layer's `LayerFilters` instance and applies the appropriate parameters to the OL source.

**Client-side filtering (Vector layers):**

For vector layers (GeoJSON, CSV, GeoPackage, etc.), filters are applied through the OL style function:

```typescript
// In the style function callback:
if (!GeoviewRenderer.featureRespectsFilterEquation(feature, filterEquation)) {
  return undefined; // No style = invisible
}
return computedStyle;
```

**Orchestration:** update the corresponding filter fragment through the regular GV layer's category-specific setter. There is no separate public apply step:

- `setLayerFiltersTime(expression)` updates the temporal filter.
- `setLayerFiltersData(expression)` updates the data-table filter.
- `setLayerFiltersPanel(expression)` updates the Filter package's filter.

Each setter updates the existing `LayerFilters` object while preserving the other fragments, then invokes the private `AbstractGVLayer.#setLayerFilters()` pipeline:

1. Store the updated `LayerFilters` on the layer.
2. Call the layer implementation's `onSetLayerFilters()` hook to apply supported source-specific behavior.
3. Call the OpenLayers layer's `changed()` method to request a re-render.
4. Emit `LayerFilterAppliedEvent` with the changed filter category.

Pass an expression supported by the layer, or `undefined`/an empty string to clear that fragment. These setters apply the filter but do not automatically update the corresponding UI controls. UI components should use their owning controllers. For temporal updates, `setLayerFiltersTime()` is also the documented replacement for the deprecated `setLayerFiltersDate(date1, date2)` convenience method; it takes a filter expression rather than two date arguments.

### Feature Queries

**File:** `packages/geoview-core/src/geo/layer/layer-sets/abstract-layer-set.ts`

Before querying, the layer set checks visibility guards:

```typescript
if (!layer.getVisibleIncludingParents() || !layer.isInVisibleRange(currentResolution)) {
  return { results: [] }; // Short-circuit — no query
}
```

Filters are applied differently per query type:

- **WMS with an associated WFS layer:** `getAllFilters()` (time adjusted to the WFS date fields) converted to OGC Filter XML in the WFS GetFeature request
- **Standalone WFS, OGC Feature, and ESRI Feature layers:** Features are loaded on the client and evaluated against `featureRespectsFilterEquation()`, like other vector layers. Features that fail the config `layerFilter` are dropped when the source loads them (`AbstractGeoViewVector`).
- **Client-side (vector):** Features evaluated against `featureRespectsFilterEquation()`

---

## Store Access Patterns

### For React Components (Selector Hooks — Re-Render on Change)

```typescript
import { useStoreLayerFilterClass } from '@/core/stores/states/layer-state';

const classFilter = useStoreLayerFilterClass(layerPath);
// → string | undefined — re-renders when class filter changes
```

### For Controllers (Point-in-Time Snapshot)

There is no store getter for the class filter. Controllers read it from the layer, as `LayerController` does before updating the store:

```typescript
const classFilter = layer.getLayerFilters().getClassFilter();
// → string | undefined — no re-render
```

### For Controllers (Setters — Mutations)

```typescript
import { setStoreLayerItemVisibility } from '@/core/stores/states/layer-state';

// Updates item visibility AND class filter in one call
setStoreLayerItemVisibility(mapId, layerPath, item, visible, classFilter);
```

### Layer API

```typescript
// Get the LayerFilters object
const filters = layer.getLayerFilters();

// Read individual filters
filters.getClassFilter(); // string | undefined
filters.getTimeFilter(); // string | undefined
filters.getInitialFilter(); // string | undefined
filters.getDataFilter(); // string | undefined
filters.getPanelFilter(); // string | undefined

// Get combined filter
filters.getAllFilters(); // string (all joined with AND)

// Set and apply the corresponding filter fragment (no separate apply call)
layer.setLayerFiltersTime(filterString);
layer.setLayerFiltersData(filterString);
layer.setLayerFiltersPanel(filterString);

// Clear only the temporal fragment; preserve the other filters
layer.setLayerFiltersTime(undefined);
```

Mutating the `LayerFilters` object directly updates its fragments and cached expression, but does not itself run the GV layer's adapter hook, request a re-render, or emit the filter-applied event. Use the layer setters above for runtime time/data/panel changes. See [Filtering Layers](guide/layers/layers.md#filtering-layers) for integration guidance and source limitations.

---

## Batch Operations and Filter Synchronization

When a user toggles all legend items at once (e.g., "Toggle All" in the legend), the visibility change is applied as one batch instead of one item at a time:

```text
LayerController.setAllItemsVisibility(layerPath, visible, waitForRender)
→ LayerDomain.setAllLayerItemsVisibility(layerPath, visible, waitForRender)
  → AbstractGVLayer.setAllStyleItemsVisibility(visible, waitForRender)
    → updates every matching style item (no per-item visibility events)
    → calls #setLayerFiltersClass() once
    → returns the items whose visibility changed
→ for each changed item:
  → setStoreLayerItemVisibility(mapId, layerPath, item, visible, classFilter)
  → emits the controller item visibility changed event
```

Because the layer does not emit per-item events during the batch, `LayerController.setAllItemsVisibility()` synchronizes the store itself from the returned items:

```typescript
const itemsToggled = await this.#layerDomain.setAllLayerItemsVisibility(layerPath, visible, waitForRender);

// Update the store using the changed items returned by the domain batch
itemsToggled.forEach((item) => {
  setStoreLayerItemVisibility(this.getMapId(), layerPath, item, visible, layer.getLayerFilters().getClassFilter());
});
```

Without this sync, the data table and "Active Filters" UI display stale data. See Issue #3447.

---

## Summary Table

| Filter     | Store Key                           | Producer                                                      | Consumers                                                               | Clearing                                                 |
| ---------- | ----------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| **Class**  | `layerFilterClass`                  | `GeoviewRenderer.getFilterFromStyle()`                        | Data table, map rendering, feature queries                              | Set all style items visible → filter becomes `undefined` |
| **Time**   | `sliderFilters[layerPath]`          | `TimeSliderController.#generateFilterString()`                | Data table, map rendering (TIME param, `layerDefs`, client-side)        | Disable filtering toggle in time slider UI               |
| **Config** | `#initialFilter`                    | Layer entry `layerFilter` in map config                       | Feature queries, map rendering (source params)                          | `layer.getLayerFilters().setInitialFilter(undefined)`    |
| **Data**   | `tableFilters[layerPath]`           | `buildFilterList()` → `DataTableController.applyMapFilters()` | Map rendering (source params via `getDataRelatedFilters()`)             | Disable "Filter Map" toggle or clear column filters      |
| **Panel**  | `panelFilterExpressions[layerPath]` | `FilterPanelController.applyLayerFilter()`                    | Data table, map rendering (source params via `getDataRelatedFilters()`) | Clear the layer's filters in the Filter panel            |

### Filter Combination Groups

| Method                                      | Includes                              | Used By                                                                          |
| ------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------- |
| `getDataRelatedFilters()`                   | initial + class + data + panel        | WMS `FILTER` param (`GVLayerUtilities.applyViewFilterOnSource()`)                |
| `getAllFilters()`                           | initial + class + data + panel + time | Cached filter equation for client-side evaluation; ESRI Dynamic `layerDefs`      |
| `LayerFilters.createClientFilterEquation()` | class + time + panel (from store)     | Data table row filtering (does NOT include data filter — that would be circular) |
