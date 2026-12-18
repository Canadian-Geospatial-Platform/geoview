# Adding New Layer Types

> **Audience:** Core developers extending GeoView functionality
>
> **For API Users:** See [GeoView Layers Guide](guide/layers/layers.md) for using existing layer types

This guide explains how to add support for new layer types to GeoView.

## Overview

GeoView uses a **two-tier layer system** to separate configuration/metadata processing from runtime map rendering:

1. **GeoView Layer classes** (`AbstractGeoViewLayer`) — Handle metadata fetching, config validation, and layer entry processing. They create GV layer instances as their final step. Located in `packages/geoview-core/src/geo/layer/geoview-layers/`.

2. **GV Layer classes** (`AbstractGVLayer`) — OpenLayers wrapper classes that hold the actual OL layer on the map. The application (controllers, domain, UI) works with GV layers at runtime. Located in `packages/geoview-core/src/geo/layer/gv-layers/`.

### Layer Creation Pipeline

```text
Config JSON (TypeGeoviewLayerConfig)
        ↓
LayerCreatorController.createLayerConfigFromType()
        ↓
GeoView Layer (e.g., new EsriDynamic)
   1. onFetchServiceMetadata()            ← skipped when there is no metadataAccessPath
   2. onValidateListOfLayerEntryConfig()  ← only when metadata was fetched
        └─ onValidateLayerEntryConfig()   ← per leaf entry
   3. onPreprocessLayerConfig()           ← optional, per entry
   4. onProcessLayerMetadata()            ← per entry
   5. onProcessOneLayerEntry()            ← per leaf entry
        ├─ onCreateGVLayer()              ← creates the GV layer
        └─ onInitGVLayer()                ← optional post-creation hook
        ↓
GV Layer (e.g., new GVEsriDynamic) — holds OpenLayers layer
        ↓
LayerDomain.registerGVLayer() — registered for runtime use
```

`onInitLayerEntries()` is not part of this pipeline: it runs from `initGeoViewLayerEntries()`, which
the static `initGeoviewLayerConfig()` uses to build the layer entries when only a service URL is known
(for example from the Add Layer UI).

### GV Layer Categories

GV layers are divided into four categories:

- **Raster** — Image-based layers (`AbstractGVRaster`)
- **Vector** — Geometry-based layers (`AbstractGVVector`)
- **Vector tile** — Vector tile layers (`AbstractGVVectorTile`, under `vector/`)
- **Tile** — Tile-based layers (`AbstractGVTile`)

All categories extend `AbstractGVLayer`, which extends `AbstractBaseGVLayer`.

## Architecture

For display names use `ConfigBaseClass.getLayerNameCascade()` (entry name → GeoView name → root ID → path).
`getLayerName()` is only an own-name check and may be undefined.
Groups require `entryType: 'group'`; without it nested entries are ignored by validation.

### Runtime invariants

These rules hold for every layer type. Implementation details and regression traps for each rule are kept in the
[layer runtime maintenance notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/layers.md#runtime-invariant-maintenance).

**Proxy:** Each layer entry config owns its proxy URL; there is no shared proxy state. The proxy is not set up front: it is
recorded only when fetching the service metadata or reaching the data needed one, and every later request of that entry
(tiles, images, legend, feature info) prepends it once, as `${proxyUrl}?${url}`. An Esri `executeFromProxy` proxy needs the
WMS `LAYERS` value encoded once more.

**Opacity:** A layer's rendered opacity never exceeds its parent's (`Math.min(parentOpacity, requestedOpacity)`).
Setting a group's opacity sets it on every child, so siblings of a highlighted leaf change too.

**Visibility:** A layer has its own visibility flag and an effective visibility that includes its ancestors. Hiding a
parent keeps the child flags; showing a child under a hidden parent requires
`LayerController.setLayerVisibleIncludingParents`, not just the child's own flag.

**ESRI Dynamic exports:** Some ArcGIS gateways treat export parameter names as case-sensitive, so GeoView sends them with
Esri casing (`bbox`, `size`, `bboxSR`, `imageSR`, etc.). Parameter values and unknown keys are unchanged.

**Scale:** A layer's effective scale range combines its configured limits with its zoom-derived limits (largest
`maxScale`, smallest `minScale`). Rendering, the layer UI and feature queries all compare the current map resolution
with that range (inclusive bounds). Groups rely on their children's limits.

**Partial success:** A GeoView layer stays usable when only some of its entries fail. The failing entries are set to
`error` and reported to the user; the layer fails as a whole only when no layer could be created. Parent status follows
the children: any loading child keeps the parent loading; all loaded, or a mix of loaded and error, means loaded; all
error means error. A group with one working child is valid. Error children are skipped by toggle-all and their
checkboxes are disabled with grey italic labels.

**GeoPackage fields:** The GeoPackage reader infers the outfields itself, from the first feature's properties, so the
generic vector field inference does not apply to GeoPackage. Blank property keys can occur: they never become data
table columns, and Details hides `geoviewID` and blank aliases.

### GeoView Layer Hierarchy (Config & Metadata Tier)

```text
AbstractGeoViewLayer (geoview-layers/)
+-- AbstractGeoViewRaster (geoview-layers/raster/)
|   +-- EsriDynamic, EsriImage, ImageStatic, WMS, GeoTIFF, VectorTiles, WMTS, XYZTiles
+-- AbstractGeoViewVector (geoview-layers/vector/)
    +-- CSV, EsriFeature, GeoJSON, KML, OgcFeature, WFS, WKB
```

### GV Layer Hierarchy (Runtime Tier)

```text
AbstractBaseGVLayer
+-- AbstractGVLayer
|   +-- AbstractGVRaster (raster/)
|   |   +-- GVEsriDynamic
|   |   +-- GVEsriImage
|   |   +-- GVImageStatic
|   |   +-- GVWMS
|   +-- AbstractGVVector (vector/)
|   |   +-- GVEsriFeature
|   |   +-- GVCSV
|   |   +-- GVGeoJSON
|   |   +-- GVKML
|   |   +-- GVOGCFeature
|   |   +-- GVWFS
|   |   +-- GVWKB
|   +-- AbstractGVVectorTile (vector/)
|   |   +-- GVVectorTiles
|   +-- AbstractGVTile (tile/)
|       +-- GVGeoTIFF
|       +-- GVWMTS
|       +-- GVXYZTiles
+-- GVGroupLayer
```

> **Note:** `GeoPackage` and `shapefile` are input file formats that are automatically converted to one of the vector types above (typically GeoJSON or WKB) during loading, so they don't have dedicated class implementations. Likewise, `geoCore` and `rcs` are input types resolved into regular GeoView layer configs before creation. All of these appear only in `TypeInitialGeoviewLayerType` (`api/types/layer-schema-types.ts`), not in `TypeGeoviewLayerType`.

## Step 1: Determine Layer Category

First, determine if your new layer type is **raster** or **vector** based on the OpenLayers source:

**Raster Sources:**

- `ImageStatic`, `ImageWMS`, `ImageArcGISRest`
- `TileWMS`, `XYZ`, `OSM`
- Extends `ImageSource` or `TileSource`

**Vector Sources:**

- `Vector`, `VectorTile`
- `GeoJSON`, `KML`, `GPX`
- `WKB` (Well-Known Binary)
- `CSV` (with coordinates)
- Extends `VectorSource`

**Note on Vector Tiles:**
`VectorTiles` lives under `gv-layers/vector/` but `AbstractGVVectorTile` extends `AbstractGVLayer` directly (not `AbstractGVVector`).

## Step 2: Create Layer Classes

You need to create **both** classes — one in each tier:

### Locations

**GeoView layer** (config & metadata tier):

- Raster: `packages/geoview-core/src/geo/layer/geoview-layers/raster/`
- Vector: `packages/geoview-core/src/geo/layer/geoview-layers/vector/`

**GV layer** (runtime tier):

- Raster: `packages/geoview-core/src/geo/layer/gv-layers/raster/`
- Vector: `packages/geoview-core/src/geo/layer/gv-layers/vector/`
- Tile: `packages/geoview-core/src/geo/layer/gv-layers/tile/`

### Example: Adding Image Static Layer

**Step 2a — Create the GeoView layer class** (handles metadata fetching, config validation, and creates the GV layer):

```typescript
// packages/geoview-core/src/geo/layer/geoview-layers/raster/image-static.ts

import { AbstractGeoViewRaster } from '@/geo/layer/geoview-layers/raster/abstract-geoview-raster';
import { ImageStaticLayerEntryConfig } from '@/api/config/validation-classes/raster-validation-classes/image-static-layer-entry-config';
import { GVImageStatic } from '@/geo/layer/gv-layers/raster/gv-image-static';

/**
 * Manages metadata fetching and config validation for Image Static layers.
 */
export class ImageStatic extends AbstractGeoViewRaster {
  constructor(layerConfig: TypeImageStaticLayerConfig) {
    super(layerConfig);
  }

  /**
   * Creates the GV layer instance that will be used at runtime.
   */
  protected override onCreateGVLayer(layerConfig: ImageStaticLayerEntryConfig): GVImageStatic {
    const source = ImageStatic.createImageStaticSource(layerConfig);
    return new GVImageStatic(source, layerConfig);
  }

  // Implement the other abstract methods (onFetchServiceMetadata, etc.) — see Step 7
}
```

**Step 2b — Create the GV layer class** (OpenLayers wrapper used at runtime by controllers, domain, and UI):

```typescript
// packages/geoview-core/src/geo/layer/gv-layers/raster/gv-image-static.ts

import type Static from 'ol/source/ImageStatic';
import { AbstractGVRaster } from '@/geo/layer/gv-layers/raster/abstract-gv-raster';
import type { ImageStaticLayerEntryConfig } from '@/api/config/validation-classes/raster-validation-classes/image-static-layer-entry-config';

/**
 * GV layer wrapper for Image Static layers. Holds the OpenLayers layer on the map.
 */
export class GVImageStatic extends AbstractGVRaster {
  constructor(olSource: Static, layerConfig: ImageStaticLayerEntryConfig) {
    super(olSource, layerConfig);
    // Create the OpenLayers layer here
  }

  // Override getOLLayer, getOLSource, getLayerConfig, onFetchLegend, onInitBounds, ... as needed
}
```

**Step 2c — Create the layer entry config class** under
`packages/geoview-core/src/api/config/validation-classes/` (`raster-validation-classes/` or
`vector-validation-classes/`). For example, `ImageStaticLayerEntryConfig extends AbstractBaseLayerEntryConfig`
passes its layer type and entry type to the base constructor:

```typescript
// packages/geoview-core/src/api/config/validation-classes/raster-validation-classes/image-static-layer-entry-config.ts

export class ImageStaticLayerEntryConfig extends AbstractBaseLayerEntryConfig {
  constructor(layerConfig: ImageStaticLayerEntryConfigProps) {
    super(layerConfig, CONST_LAYER_TYPES.IMAGE_STATIC, CONST_LAYER_ENTRY_TYPES.RASTER_IMAGE);
    // Type-specific defaults (for example, Image Static is not queryable)
  }
}
```

## Step 3: Create Type Guards

Add a static type guard to the layer entry config class. The guard accepts either a config class
instance or a plain config object and delegates to `ConfigBaseClass.isClassOrTypeSchemaTag`:

```typescript
// In ImageStaticLayerEntryConfig
static isClassOrTypeImageStatic(layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig): layerConfig is TypeImageStaticLayerConfig {
  return this.isClassOrTypeSchemaTag(layerConfig, CONST_LAYER_TYPES.IMAGE_STATIC);
}
```

The guard is used where layer configs are dispatched by type, for example
`LayerCreatorController.createLayerConfigFromType` (see Step 8).

## Step 4: Define TypeScript Types

Define the GeoView layer config type next to the GeoView layer class
(`TypeImageStaticLayerConfig` is in `geoview-layers/raster/image-static.ts`). The layer entries are
instances of the entry config class from Step 2c, not a separate interface:

```typescript
export interface TypeImageStaticLayerConfig extends Omit<TypeGeoviewLayerConfig, 'listOfLayerEntryConfig'> {
  geoviewLayerType: typeof CONST_LAYER_TYPES.IMAGE_STATIC;
  listOfLayerEntryConfig: ImageStaticLayerEntryConfig[];
}
```

The constructor properties of the entry config class are declared beside that class, for example
`ImageStaticLayerEntryConfigProps` with an optional `source?: TypeSourceImageStaticInitialConfig`.

## Step 5: Add Source Type

Add your source type to `packages/geoview-core/src/api/types/layer-schema-types.ts`:

```typescript
/**
 * Initial settings for image sources.
 */
export type TypeSourceImageInitialConfig =
  TypeSourceImageWmsInitialConfig | TypeSourceImageEsriInitialConfig | TypeSourceImageStaticInitialConfig; // Add your new type

/**
 * Initial settings for static image sources.
 */
export interface TypeSourceImageStaticInitialConfig extends TypeBaseSourceInitialConfig {}
```

`TypeBaseSourceInitialConfig` already provides `dataAccessPath`, `projection`, `crossOrigin`,
`featureInfo`, and `extent`, so Image Static adds no properties. The type keeps `extent` and
`projection` optional, but `ImageStatic.createGeoviewLayerConfig` throws
`LayerMissingSourceExtentError` / `LayerMissingSourceProjectionError` when they are missing; enforce
type-specific requirements at runtime like this.

## Step 6: Register Layer Type

Update `packages/geoview-core/src/api/types/layer-schema-types.ts`:

### Add to LayerTypesKey

`LayerTypesKey` is not exported; its members are the UPPER_SNAKE keys of `CONST_LAYER_TYPES`:

```typescript
type LayerTypesKey =
  | 'CSV'
  | 'ESRI_DYNAMIC'
  | 'ESRI_FEATURE'
  | 'IMAGE_STATIC' // Add here
  | 'GEOJSON';
// ... other keys
```

### Add to TypeGeoviewLayerType

```typescript
export type TypeGeoviewLayerType =
  | 'esriDynamic'
  | 'esriFeature'
  | 'imageStatic' // Add here
  | 'GeoJSON';
// ... other types
```

Input-only types that are converted before layer creation (`geoCore`, `GeoPackage`, `shapefile`,
`rcs`) belong in `TypeInitialGeoviewLayerType` instead.

### Add to CONST_LAYER_TYPES

```typescript
export const CONST_LAYER_TYPES: Record<LayerTypesKey, TypeGeoviewLayerType> = {
  // ... existing entries
  IMAGE_STATIC: 'imageStatic',
};
```

### Add to DEFAULT_LAYER_NAMES

Update the non-exported `DEFAULT_LAYER_NAMES` constant in `packages/geoview-core/src/geo/layer/geoview-layers/abstract-geoview-layers.ts`:

```typescript
const DEFAULT_LAYER_NAMES: Record<TypeGeoviewLayerType, string> = {
  // ... existing entries
  imageStatic: 'Static Image Layer',
};
```

Because the record is keyed by `TypeGeoviewLayerType`, TypeScript reports a missing entry once the
new type is added. If the type's legend is built from a style config (vector-style legend, as for the
vector types and the ESRI renderer-based types), also add it to `validVectorLayerLegendTypes`, which
`GeoUtilities.isVectorLegend` checks.

## Step 7: Implement Abstract Methods

Implement all required abstract methods from parent classes:

### From AbstractGeoViewLayer

The base class defines exactly **4 abstract methods**:

```typescript
protected abstract onFetchServiceMetadata(abortSignal?: AbortSignal): Promise<FetchWithProxyResult<unknown>>;
protected abstract onInitLayerEntries(): Promise<TypeGeoviewLayerConfig>;
protected abstract onProcessLayerMetadata(
  layerConfig: AbstractBaseLayerEntryConfig,
  displayDateMode: DisplayDateMode,
  mapProjection?: OLProjection,
  abortSignal?: AbortSignal
): Promise<AbstractBaseLayerEntryConfig>;
protected abstract onCreateGVLayer(
  layerConfig: AbstractBaseLayerEntryConfig
): AbstractGVLayer;
```

The base class stores the `data` of the `onFetchServiceMetadata` result as the layer metadata; read it
later with `this.getMetadata()`.

It also defines **overridable (non-abstract) methods** that you can override when needed:

```typescript
// Validate the whole list of entries against the fetched metadata (step 2 in processing order)
protected onValidateListOfLayerEntryConfig(listOfLayerEntryConfig: ConfigBaseClass[]): void;
// Validate one leaf entry; called by the default onValidateListOfLayerEntryConfig
protected onValidateLayerEntryConfig(layerConfig: ConfigBaseClass): void;
// Pre-process an entry before its metadata is processed (for example, XYZ Tiles pings its dataAccessPath)
protected onPreprocessLayerConfig(layerConfig: AbstractBaseLayerEntryConfig): Promise<PreprocessLayerConfigResult>;
// Process one leaf entry; the default calls onCreateGVLayer, then onInitGVLayer
protected onProcessOneLayerEntry(layerConfig: AbstractBaseLayerEntryConfig): Promise<AbstractGVLayer>;
// Initialize the newly created GV layer
protected onInitGVLayer(layer: AbstractGVLayer): void;
```

> **Note:** Feature query methods (`getFeatureInfoAtCoordinate`, `getFeatureInfoAtLonLat`, etc.) are on the **GV layer** classes (e.g., `AbstractGVRaster`, `AbstractGVVector`), not on `AbstractGeoViewLayer`.

### Example Implementation

Abridged from `geoview-layers/raster/image-static.ts`:

```typescript
import { EMPTY_FETCH_RESULT, type FetchWithProxyResult } from '@/geo/utils/utilities';

export class ImageStatic extends AbstractGeoViewRaster {
  /**
   * Fetches service metadata (not needed for static images).
   */
  protected override onFetchServiceMetadata(_abortSignal?: AbortSignal): Promise<FetchWithProxyResult<unknown>> {
    // Static images don't have service metadata
    return Promise.resolve(EMPTY_FETCH_RESULT);
  }

  /**
   * Initializes layer entries when only the service URL is known.
   */
  protected override onInitLayerEntries(): Promise<TypeGeoviewLayerConfig> {
    return Promise.resolve(
      ImageStatic.createGeoviewLayerConfig(
        this.getGeoviewLayerId(),
        this.getGeoviewLayerName(),
        this.getMetadataAccessPathIfExists(),
        this.getGeoviewLayerConfig().isTimeAware,
        []
      )
    );
  }

  /**
   * Processes layer metadata for a single entry.
   */
  protected override async onProcessLayerMetadata(
    layerConfig: ImageStaticLayerEntryConfig,
    displayDateMode: DisplayDateMode,
    mapProjection?: OLProjection,
    abortSignal?: AbortSignal
  ): Promise<ImageStaticLayerEntryConfig> {
    // Initialize the projection declared in the source, if any
    if (layerConfig.getSource().projection) {
      await layerConfig.initProjectionFromMetadata(layerConfig.getSource().projection);
    }
    return layerConfig;
  }

  /**
   * Creates the GV layer instance for runtime use.
   */
  protected override onCreateGVLayer(layerConfig: ImageStaticLayerEntryConfig): GVImageStatic {
    const source = ImageStatic.createImageStaticSource(layerConfig);
    return new GVImageStatic(source, layerConfig);
  }
}
```

Each GeoView layer class also exposes static helpers used outside the creation pipeline:

- `initGeoviewLayerConfig(...)` — builds a config from a service URL (calls `initGeoViewLayerEntries()`); used by `ConfigApi.createInitConfigFromType`, which the Add Layer UI calls.
- `createGeoviewLayerConfig(...)` — builds a typed config from explicit entries; used by `onInitLayerEntries` and the UUID config reader.
- `processGeoviewLayerConfig(...)` — builds the config from explicit entries and runs it through `AbstractGeoViewLayer.processConfig`, returning the processed entry config classes; used by `ConfigApi.processLayerFromType`.

## Step 8: Add to Layer Creation Flow

Register your new layer type in the layer-creation orchestration path in `packages/geoview-core/src/core/controllers/layer-creator-controller.ts`.

Specifically:

1. Add a branch to `createLayerConfigFromType(...)` so your new `geoviewLayerType` instantiates your **GeoView layer class**, for example `if (ImageStaticLayerEntryConfig.isClassOrTypeImageStatic(geoviewLayerConfig)) return new ImageStatic(geoviewLayerConfig);`. Unsupported types throw `NotSupportedError`.
2. Ensure your GeoView layer class is instantiated through the normal `addGeoviewLayer(...)` workflow (do not add an alternate event-specific loading path).
3. Keep creation in controller flow so layer registration and layer-set/store synchronization stay consistent.

Other places that dispatch on the layer type must also learn the new type:

| Location                                                                          | What to add                                                                                    |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `api/config/config-validation.ts` (`#processLayerEntryConfig`)                    | A branch that instantiates your entry config class (for example `ImageStaticLayerEntryConfig`) |
| `ConfigBaseClass.getLayerEntryTypeFromLayerType` (`config-base-class.ts`)         | The entry type for the new layer type (`vector`, `raster-image`, `raster-tile`)                |
| `ConfigApi.createInitConfigFromType` and `processLayerFromType` (`config-api.ts`) | Cases calling your static `initGeoviewLayerConfig` and `processGeoviewLayerConfig`             |
| `api/config/reader/uuid-config-reader.ts`                                         | A case calling your static `createGeoviewLayerConfig`, if GeoCore can return the type          |
| Add Layer UI (`add-new-layer/add-layer-utils.ts`) and the locale files            | The service-type option and its i18n key (for example `layers.serviceImageStatic`)             |

## Step 9: Update JSON Schema

Update `packages/geoview-core/schema.json` to include your new layer type:

### Add to TypeGeoviewLayerType enum

Add the type to the enum (abridged; note the enum is currently nested under `items`):

```json
"TypeGeoviewLayerType": {
  "type": "string",
  "items": {
    "enum": [
      "CSV",
      "esriDynamic",
      "esriFeature",
      "imageStatic",
      "GeoJSON",
      "xyzTiles",
      "ogcFeature",
      "ogcWfs",
      "ogcWms"
    ]
  },
  "description": "Type of GeoView layer."
}
```

Input-only types (`geoCore`, `GeoPackage`, `shapefile`) are not in this enum; they have their own
layer config definitions (`TypeGeoCoreLayerConfig`, `TypeGeoPackageLayerConfig`,
`TypeShapefileLayerConfig`) in `TypeListOfGeoviewLayerConfig`.

### Add source configuration

```json
"TypeSourceImageStaticInitialConfig": {
  "additionalProperties": false,
  "type": "object",
  "properties": {
    "dataAccessPath": { "type": "string", "description": "The path to reach the data to display. ..." },
    "crossOrigin": { "type": "string", "description": "The crossOrigin attribute for loaded images. ..." },
    "projection": { "type": "integer", "description": "Spatial Reference EPSG code supported (https://epsg.io/). ..." },
    "featureInfo": { "$ref": "#/definitions/TypeFeatureInfoNotQueryable" },
    "extent": {
      "type": "array",
      "minItems": 4,
      "maxItems": 4,
      "items": { "type": "number" },
      "description": "The extent of the static image. Called with [minX, minY, maxX, maxY] extent coordinates."
    }
  }
}
```

The schema declares no `required` source properties; required `extent` and `projection` are enforced
at runtime (see Step 5).

### Add layer entry configuration

There is no per-type GeoView layer config definition: every layer uses the generic
`TypeGeoviewLayerConfig`, whose `geoviewLayerType` references `TypeGeoviewLayerType`. Add a layer
**entry** definition and a matching list definition instead (abridged):

```json
"TypeImageStaticLayerEntryConfig": {
  "additionalProperties": false,
  "type": "object",
  "properties": {
    "schemaTag": { "enum": ["imageStatic"] },
    "entryType": { "enum": ["raster-image"] },
    "layerId": { "type": "string", "description": "The id of the layer to display on the map." },
    "source": { "$ref": "#/definitions/TypeSourceImageStaticInitialConfig" }
  },
  "required": ["schemaTag", "entryType", "layerId"]
},
"TypeListOfImageStaticLayerEntryConfig": {
  "type": "array",
  "minItems": 1,
  "items": {
    "oneOf": [
      { "$ref": "#/definitions/TypeLayerGroupEntryConfig" },
      { "$ref": "#/definitions/TypeImageStaticLayerEntryConfig" }
    ]
  }
}
```

Then map the layer type to its entry definition in `CONST_GEOVIEW_SCHEMA_BY_TYPE`
(`api/types/layer-schema-types.ts`); `ConfigValidation` uses this record to pick the schema for each
non-group layer entry. Types that share a generic definition (for example the vector types and
`TypeVectorLayerEntryConfig`) can map to it instead of adding new definitions.

```typescript
export const CONST_GEOVIEW_SCHEMA_BY_TYPE: Record<TypeGeoviewLayerType, string> = {
  // ... existing entries
  imageStatic: 'TypeImageStaticLayerEntryConfig',
};
```

## Step 10: Export Types and Classes

There are no `index.ts` barrel files under `geo/layer/`. Export the class and its types from their
defining modules and import them from there (for example
`@/geo/layer/geoview-layers/raster/image-static` for `ImageStatic` and `TypeImageStaticLayerConfig`,
and the entry config module for `ImageStaticLayerEntryConfig`). Shared source types such as
`TypeSourceImageStaticInitialConfig` are exported from `api/types/layer-schema-types.ts`.

## Testing Your New Layer Type

### Unit Tests

GeoView uses `geoview-test-suite`, a custom in-browser framework, not Jest/Vitest/Mocha.
Add config validation in ConfigTester and happy-path/expected-error lifecycle tests in LayerTester.
Use the [config template](testing/automated/test-templates.md#template-b-config-validation-test)
and [layer lifecycle template](testing/automated/test-templates.md#template-c-layer-lifecycle-test-happy-path);
register calls and audit suite/catalog/checklist counts using the
[suite authoring rules](testing/automated/creating-tests.md#step-2-create-a-test-suite).

### Integration Tests

Test in a real map. `createMapFromConfig(divId, mapConfig, divHeight?, waitOnMapReady?)` takes the
configuration as a JSON string (or a config URL) and returns a promise of the `MapViewer`; layers go
in `map.listOfGeoviewLayerConfig`:

```typescript
const mapViewer = await cgpv.api.createMapFromConfig(
  'mapId',
  JSON.stringify({
    map: {
      viewSettings: { projection: 3857 },
      basemapOptions: { basemapId: 'transport', shaded: false, labeled: true },
      listOfGeoviewLayerConfig: [
        {
          geoviewLayerId: 'testImageStatic',
          geoviewLayerType: 'imageStatic',
          metadataAccessPath: 'https://example.com/images/',
          listOfLayerEntryConfig: [
            {
              layerId: 'image.png',
              source: {
                extent: [-180, -90, 180, 90],
                projection: 4326,
              },
            },
          ],
        },
      ],
    },
  })
);

mapViewer.layer.onLayerFirstLoaded((sender, payload) => {
  console.log('Layer loaded successfully:', payload.layer.getLayerPath());
});
```

See [`public/configs/navigator/layers/static-image.json`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/public/configs/navigator/layers/static-image.json) for a working Image Static configuration.

## Common Patterns

### Pattern 1: Layer with Metadata Service

Fetch the metadata through the proxy-aware helper and return the result; the base class stores its
`data` (read it later with `this.getMetadata()`) and records whether a proxy was needed. Abridged
from `geoview-layers/vector/ogc-feature.ts`:

```typescript
import { GeoUtilities, type FetchWithProxyResult } from '@/geo/utils/utilities';
import { LayerServiceMetadataUnableToFetchError } from '@/core/exceptions/layer-exceptions';
import { formatError } from '@/core/exceptions/core-exceptions';

protected override async onFetchServiceMetadata(abortSignal?: AbortSignal): Promise<FetchWithProxyResult<unknown>> {
  try {
    const queryUrl = `${this.getMetadataAccessPath()}/collections?f=json`;
    return await GeoUtilities.fetchJsonWithProxyFallback(queryUrl, this.getConfigProxyUrl(), abortSignal);
  } catch (error: unknown) {
    throw new LayerServiceMetadataUnableToFetchError(
      this.getGeoviewLayerId(),
      this.getLayerEntryNameOrGeoviewLayerName(),
      formatError(error)
    );
  }
}
```

### Pattern 2: Layer with Feature Querying

Feature queries belong to the **GV layer** class. `AbstractGVLayer.getFeatureInfoAtPixel` already
converts the pixel and redirects to `getFeatureInfoAtCoordinate`, which throws `NotImplementedError`
unless overridden. Override the query variants your service supports (`getFeatureInfoAtCoordinate`,
`getFeatureInfoAtLonLat`, `getFeatureInfoUsingBBox`, `getFeatureInfoUsingPolygon`, `getAllFeatureInfo`):

```typescript
protected override async getFeatureInfoAtCoordinate(
  map: OLMap,
  location: Coordinate,
  queryGeometry = true,
  language: TypeDisplayLanguage,
  abortController?: AbortController
): Promise<TypeFeatureInfoResult> {
  const featureInfoResult: TypeFeatureInfoResult = { results: [] };

  // Return an empty result when the layer is hidden or not queryable
  if (!this.getVisible() || !this.getLayerConfig().getQueryableSourceDefaulted()) return featureInfoResult;

  // Query the service at the map coordinate and fill featureInfoResult.results
  // (see gv-esri-image.ts or gv-wms.ts for real implementations)
  return featureInfoResult;
}
```

### Pattern 3: Layer with Dynamic Styling

GeoView styles are `TypeLayerStyleConfig` objects held by the GV layer, not OpenLayers `Style`
instances. Set them with `setStyle(style)` (which emits a style-changed event; vector layers also
clear their style cache and refresh) and read them with `getStyle()`. To derive the style from the
fetched legend, override `onSetStyleAccordingToLegend`, as `GVEsriImage` does:

```typescript
override onSetStyleAccordingToLegend(legend: TypeLegend): void {
  // Set the style
  this.setStyle(legend.styleConfig!);
}
```

Vector layers render features through the style function created in `AbstractGVVector`
(`calculateStyleForFeature`), which reads `getStyle()`.

## Best Practices

### ✅ DO

1. **Extend the correct abstract class** (Raster vs Vector)
2. **Implement all abstract methods** completely
3. **Use type guards** for type checking
4. **Handle errors gracefully** with try/catch and logging
5. **Add comprehensive tests** for your layer type
6. **Document your layer type** in user-facing docs
7. **Follow naming conventions** (e.g., `ImageStatic`, not `StaticImage`)

### ❌ DON'T

1. **Don't modify abstract classes** unless necessary
2. **Don't bypass validation** - use schema validation
3. **Don't hardcode values** - use configuration
4. **Don't forget to export** types and classes
5. **Don't skip error handling** in async methods

## Troubleshooting

### Layer Not Loading

1. Check console for validation errors
2. Verify layer type is registered in `CONST_LAYER_TYPES`
3. Ensure type guard functions are correct
4. Check that the layer type has a branch in `LayerCreatorController.createLayerConfigFromType` (an unsupported type throws `NotSupportedError`)

### Type Errors

1. Verify shared source types are exported from `layer-schema-types.ts`, and the layer config type from the GeoView layer class module
2. Check type guard function signatures
3. Ensure source type is added to union type
4. Check that `DEFAULT_LAYER_NAMES` and `CONST_GEOVIEW_SCHEMA_BY_TYPE` have an entry for the new type

### Schema Validation Failing

1. Verify `schema.json` includes your layer type and that `CONST_GEOVIEW_SCHEMA_BY_TYPE` maps it to the right entry definition
2. Check all required properties are defined
3. Test configuration against schema

## See Also

- **[GeoView Layers Guide](guide/layers/layers.md)** - User-facing layer documentation
- **[Layer API Reference](reference/api/layer-api.md)** - API methods
- **[Event Helper](development/architecture/event-helper.md)** - Delegate event system
- **[Best Practices](development/conventions/best-practices.md)** - General coding standards

## Example: Complete Layer Implementation

See existing layer implementations for complete examples:

- **Raster:** `packages/geoview-core/src/geo/layer/geoview-layers/raster/wms.ts`
- **Vector:** `packages/geoview-core/src/geo/layer/geoview-layers/vector/geojson.ts`
