# Configuration Reference

Complete reference for GeoView configuration objects. This guide covers all configuration options for creating and managing maps, layers, and packages.

> **Quick Start:** See [Creating Maps](app/config/create-map.md) for basic usage examples
> **For Core Developers:** See [Adding Layer Types](programming/adding-layer-types.md) for implementation details

> **⚠️ Schema Validation:** Always check the browser console for schema validation errors and discrepancies. The console will display detailed error messages including the schema path, affected property, and allowed values. Invalid configurations will be rejected with specific error messages indicating what needs to be corrected.

---

## Table of Contents

- [Schema Validation](#schema-validation)
- [Map Configuration](#map-configuration)
- [GeoView Layer Configuration](#geoview-layer-configuration)
- [Layer Entry Configuration](#layer-entry-configuration)
- [Initial Settings](#initial-settings)
- [Source Configuration](#source-configuration)
- [Layer Style Configuration](#layer-style-configuration)
- [Layer Text Configuration](#layer-text-configuration)
- [Temporal Configuration](#temporal-configuration)
- [Layer Types](#layer-types)
- [Package Configuration](#package-configuration)
- [Complete Examples](#complete-examples)

---

## Schema Validation

Runtime defaults are authoritative in `DEFAULT_MAP_FEATURE_CONFIG` (`api/types/map-schema-types.ts`).
`MapFeatureConfig` deep-merges user values over them. Keep these values synchronized with the
advisory `"default"` annotations in `schema.json` and the reference template `schema-default-config.json`.
Core owns full schema validation; plugins have package schemas and use core configuration APIs.
`geoviewLayerName` and `metadataAccessPath` are plain strings, not `{ en, fr }` objects.

GeoView uses JSON Schema validation to ensure configuration objects are valid before creating maps and layers.

### Checking for Validation Errors

**Always check the browser console** for schema validation errors and discrepancies. The console will display detailed error messages when a configuration doesn't match the schema.

### Understanding Validation Errors

When a validation error occurs, you'll see a message in the console with the following information:

```
SCHEMA VALIDATION
SchemaPath: https://cgpv/schema#/definitions/TypeMapFeaturesInstance
Schema error: {
  instancePath: '/map/viewSettings/projection',
  schemaPath: '#/definitions/TypeValidMapProjectionCodes/enum',
  keyword: 'enum',
  params: { allowedValues: [3978, 3857] },
  message: 'must be equal to one of the allowed values'
}
Object affected: 4326
```

**Key information:**

- **instancePath**: The location of the invalid property in your configuration
- **keyword**: The validation rule that failed (e.g., `enum`, `type`, `required`)
- **params**: Additional details, such as allowed values
- **message**: Human-readable description of the error
- **Object affected**: The invalid value you provided

### Common Validation Errors

1. **Invalid Enum Value**
   - **Error**: `must be equal to one of the allowed values`
   - **Solution**: Check the `params.allowedValues` in the error and use one of those values

2. **Missing Required Property**
   - **Error**: `must have required property 'propertyName'`
   - **Solution**: Add the missing required property to your configuration

3. **Wrong Type**
   - **Error**: `must be string/number/boolean/array/object`
   - **Solution**: Ensure the property value matches the expected type

4. **Additional Properties Not Allowed**
   - **Error**: `must NOT have additional properties`
   - **Solution**: Remove properties that aren't part of the schema

### Validation Tips

- Start with a minimal valid configuration and add properties incrementally
- Use the [Sandbox](./sandbox.html) page to test configurations interactively
- Refer to this documentation for valid property values
- Check the schema files in `packages/geoview-core/` for complete type definitions

---

## Map Configuration

Configuration for the map instance, including basemap, view settings, interactions, and initial layers.

### TypeMapFeaturesInstance

The root configuration object for initializing a GeoView map.

```typescript
interface TypeMapFeaturesInstance {
  // Optional
  configMeta?: TypeConfigMeta;

  // Required
  map: TypeMapConfig;

  // Optional
  components?: TypeMapComponents;
  overviewMap?: TypeOverviewMapProps;
  navBar?: TypeNavBarProps;
  appBar?: TypeAppBarProps;
  footerBar?: TypeFooterBarProps;
  corePackages?: TypeMapCorePackages;
  globalSettings?: TypeGlobalSettings;
  serviceUrls?: TypeServiceUrls;
  theme?: TypeDisplayTheme;
  corePackagesConfig?: TypeCorePackagesConfig;
  externalPackages?: TypeExternalPackages;
}
```

### Canonical Property Order

When writing or editing map configuration JSON files, properties **must** follow the canonical order defined in [`schema-default-config.json`](../../../packages/geoview-core/schema-default-config.json). This order groups related properties logically — metadata first, then the map definition, then UI elements, then services and extensions — making configs easier to read, review, and diff.

**Root-level property order:**

| Order | Property             | Required | Purpose                                                |
| ----- | -------------------- | -------- | ------------------------------------------------------ |
| 1     | `configMeta`         | No       | Config metadata (schema version)                       |
| 2     | `map`                | **Yes**  | Map definition (view, basemap, layers)                 |
| 3     | `components`         | No       | Map components (overview-map, north-arrow)             |
| 4     | `overviewMap`        | No       | Overview map settings                                  |
| 5     | `navBar`             | No       | Navigation bar controls                                |
| 6     | `appBar`             | No       | Application bar tabs                                   |
| 7     | `footerBar`          | No       | Footer bar tabs                                        |
| 8     | `corePackages`       | No       | Core plugin packages to load                           |
| 9     | `globalSettings`     | No       | Universal map settings                                 |
| 10    | `serviceUrls`        | No       | Override service endpoints                             |
| 11    | `theme`              | No       | Display theme (`geo.ca`, `dark`, `light`, `canada.ca`) |
| 12    | `corePackagesConfig` | No       | Configuration for core packages                        |
| 13    | `externalPackages`   | No       | External plugin packages                               |

**`map` sub-property order:**

| Order | Property                   | Required | Purpose                              |
| ----- | -------------------------- | -------- | ------------------------------------ |
| 1     | `interaction`              | **Yes**  | Map interaction mode                 |
| 2     | `viewSettings`             | **Yes**  | Projection, zoom, center, rotation   |
| 3     | `basemapOptions`           | **Yes**  | Basemap type and options             |
| 4     | `highlightColor`           | No       | Feature highlight color overrides    |
| 5     | `overlayObjects`           | No       | Non-interactive markers and overlays |
| 6     | `listOfGeoviewLayerConfig` | No       | Layer definitions                    |
| 7     | `extraOptions`             | No       | Pass-through OpenLayers map options  |

> **Rationale:** The order mirrors the logical sequence of map configuration: _what kind of map_ → _what it shows_ → _how the UI wraps it_ → _what services back it_ → _what extends it_.

### TypeMapConfig

Main map configuration object.

```typescript
interface TypeMapConfig {
  // Required
  interaction: TypeInteraction;
  viewSettings: TypeViewSettings;
  basemapOptions: TypeBasemapOptions;

  // Optional
  highlightColor?: TypeHighlightColors;
  overlayObjects?: TypeOverlayObjects;
  listOfGeoviewLayerConfig?: TypeListOfGeoviewLayerConfig;
  extraOptions?: object; // OpenLayers map options
}
```

### Map Properties

#### interaction (Required)

Map interaction mode.

```typescript
interaction: 'dynamic' | 'static';
```

**Valid Values:**

- `"dynamic"` - Full map interaction (pan, zoom, click, etc.)
- `"static"` - Static map with no interaction

**Default:** `"dynamic"`

**Example:**

```json
"interaction": "dynamic"
```

---

#### viewSettings (Required)

Initial view configuration for the map.

```typescript
viewSettings: {
  initialView?: TypeMapViewSettings;
  homeView?: TypeMapViewSettings;
  enableRotation?: boolean;
  rotation?: number;
  initialClickCoordinate? : Coordinate;
  maxExtent?: Extent;
  minZoom?: number;
  maxZoom?: number;
  projection: TypeValidMapProjectionCodes;
}

TypeMapViewSettings: {
  zoomAndCenter?: [number, [number, number]];
  extent?: Extent;
  layerIds?: string[];
}
```

**Properties:**

- **projection** (Required): EPSG projection code (default: 3978)
  - `3978` - Canada Lambert Conformal Conic
  - `3857` - Web Mercator
  - `3573` - North Pole LAEA Canada

- **initialView** (Optional): Settings for the initial view for map
  - **zoomAndCenter**: [zoom, [longitude, latitude]] format. Longitude domain = [-160..160], Latitude domain = [-80..80]
  - **extent**: [minX, minY, maxX, maxY] extent coordinates
  - **layerIds**: Geoview layer ID(s) or layer path(s) to use as initial map focus. If empty, will use all layers
- **homeView** (Optional): Settings for the home nav bar button (same structure as initialView)

- **enableRotation** (Optional): Enable rotation. If false, rotation is constrained to zero and the rotation control is hidden (default: true).

- **rotation** (Optional): The initial rotation for the view in **degrees** (positive rotation clockwise, 0 means North). Will be converted to radians by the viewer. Domain = [-360..360] (default: 0)

- **initialClickCoordinate** (Optional): The initial coordinate for the map click interaction. Called with [longitude, latitude] coordinates. Once the layers are loaded, the features at this coordinate are queried and the Details panel opens, unless `appBar` or `footerBar` sets `selectedTab`.

- **maxExtent** (Optional): The extent that constrains the view. Called with [minX, minY, maxX, maxY] extent coordinates (default: [-135, 25, -50, 89])

- **minZoom** (Optional): The minimum zoom level used to determine the resolution constraint. Domain = [0..20]. If not set, will use default from basemap (default: 0)

- **maxZoom** (Optional): The maximum zoom level used to determine the resolution constraint. Domain = [0..20]. If not set, will use default from basemap (default: 20)

**Examples:**

Basic view settings with zoomAndCenter:

```json
"viewSettings": {
  "projection": 3978,
  "initialView": {
    "zoomAndCenter": [12, [-75.7, 45.4]]
  }
}
```

With zoom constraints and rotation enabled (in degrees):

```json
"viewSettings": {
  "projection": 3978,
  "initialView": {
    "zoomAndCenter": [14, [-73.6, 45.5]]
  },
  "enableRotation": true,
  "rotation": 45
}
```

Using extent instead of zoomAndCenter:

```json
"viewSettings": {
  "projection": 3978,
  "initialView": {
    "extent": [-76.0, 45.0, -75.0, 46.0]
  }
}
```

Using layerIds to focus on specific layers:

```json
"viewSettings": {
  "projection": 3978,
  "initialView": {
    "layerIds": ["layer1", "layer2"]
  }
}
```

---

#### basemapOptions (Required)

Configuration for the basemap.

```typescript
basemapOptions: {
  basemapId: TypeBasemapId;
  shaded: boolean;
  labeled: boolean;
  labelZIndex: number;
}
```

**Properties:**

- **basemapId** (Required): Basemap identifier
  - `"transport"` - Transportation basemap
  - `"simple"` - Simple basemap
  - `"shaded"` - Shaded relief basemap
  - `"osm"` - OpenStreetMap basemap
  - `"nogeom"` - No geometry/blank basemap
  - `"imagery"` - Imagery/satellite basemap
  - `"labeled"` - Labeled basemap

- **shaded** (Required): Enable or disable shaded basemap (if basemap id is set to shaded then this should be false)
- **labeled** (Required): Enable or disable basemap labels, including when `basemapId` is `"nogeom"` and shading is disabled.
- **labelZIndex** (Optional): Used to set the zIndex of the basemap's label layer. A value of 10 will put it under the very first layer, so if you have two layers, you will need to set it to 12 or higher for it to be above all layers. Setting it to an arbitrarily large number, like 999, will work to ensure that it ends up above all the layers in the map.

**Examples:**

```json
"basemapOptions": {
  "basemapId": "transport",
  "shaded": true,
  "labeled": true,
  "labelZIndex": 20
}
```

---

#### highlightColor (Optional)

Color to use for feature highlighting.

```typescript
highlightColor?: "aqua" | "black" | "white" | "red" | "green";
```

**Valid Values:**

- `"aqua"` - Aqua highlight color (default)
- `"black"` - Black highlight color
- `"white"` - White highlight color
- `"red"` - Red highlight color
- `"green"` - Green highlight color

**Example:**

```json
"highlightColor": "red"
```

---

#### overlayObjects (Optional)

Additional overlay objects to add to the map.

```typescript
overlayObjects?: Array<object>;
```

**Example:**

```json
"overlayObjects": []
```

---

#### listOfGeoviewLayerConfig (Optional)

Array of layer configurations to add to the map.

```typescript
listOfGeoviewLayerConfig?: Array<TypeGeoviewLayerConfig>;
```

See [GeoView Layer Configuration](#geoview-layer-configuration) section for details.

**Example:**

```json
"listOfGeoviewLayerConfig": [
  {
    "geoviewLayerId": "wms-layer",
    "geoviewLayerType": "ogcWms",
    "metadataAccessPath": "https://example.com/wms"
  }
]
```

---

#### extraOptions (Optional)

Additional OpenLayers map options.

```typescript
extraOptions?: object;
```

**Example:**

```json
"extraOptions": {}
```

---

### Complete Map Configuration Example

```json
"map": {
  "interaction": "dynamic",
  "viewSettings": {
    "projection": 3978,
    "initialView": {
      "zoomAndCenter": [12, [-106, 60]]
    },
    "minZoom": 4,
    "maxZoom": 18,
    "enableRotation": false
  },
  "basemapOptions": {
    "basemapId": "transport",
    "shaded": true,
    "labeled": true
  },
  "listOfGeoviewLayerConfig": [
    {
      "geoviewLayerId": "my-layer",
      "geoviewLayerType": "ogcWms",
      "metadataAccessPath": "https://example.com/wms"
    }
  ]
}
```

---

#### components (Optional)

Core UI components to initialize on viewer load.

```typescript
components?: Array<"overview-map" | "north-arrow">;
```

**Available Components:**

- `"overview-map"` - Small overview map showing the current view extent
- `"north-arrow"` - North arrow indicator on the map

**Default:** `["overview-map", "north-arrow"]`

**Example:**

```json
"components": ["north-arrow"]
```

```json
"components": ["overview-map", "north-arrow"]
```

```json
"components": []
```

---

#### overviewMap (Optional)

Configuration for the overview map.

```typescript
overviewMap?: {
  hideOnZoom?: number;
};
```

**Properties:**

- `hideOnZoom` - Minimum zoom level at which the overview map is displayed (range: 0-10, default: 0)

**Example:**

```json
"overviewMap": {
  "hideOnZoom": 5
}
```

---

#### navBar (Optional)

Controls available on the navigation bar.

```typescript
navBar?: Array<"zoom" | "rotation" | "fullscreen" | "home" | "location" | "basemap-select" | "measurement" | "projection" | "drawer">;
```

**Valid Values:**

- `"zoom"` - Zoom in/out controls
- `"rotation"` - Map rotation control
- `"fullscreen"` - Fullscreen toggle
- `"home"` - Return to initial extent
- `"location"` - Geolocator control
- `"basemap-select"` - Basemap selector
- `"measurement"` - Distance and area measurement tools
- `"projection"` - Projection selector
- `"drawer"` - **Drawer package** - Drawing tools

**Default:** `["zoom", "fullscreen", "home", "basemap-select"]`

**Example:**

```json
"navBar": ["zoom", "fullscreen", "home", "drawer"]
```

> **Note:** The `"drawer"` option requires the **drawer package** to be configured. See [Drawer Package](#drawer-package) configuration.

---

#### appBar (Optional)

Configuration for app bar tabs.

```typescript
appBar?: {
  tabs: {
    core: TypeValidAppBarCoreProps[];
  };
  collapsed: boolean;
  selectedTab: TypeValidAppBarCoreProps;
  selectedLayersLayerPath: string;
  selectedDetailsLayerPath: string;
  selectedDataTableLayerPath: string;
  selectedTimeSliderLayerPath: string;
};

TypeValidAppBarCoreProps = "about-panel" | "geolocator" | "export" | "aoi-panel" | "custom-legend" | "guide" | "legend" | "details" | "data-table" | "layers" | "stac-browser" | "filter-panel";
```

**Properties:**

- **tabs** (Required): Tab configuration
  - **core** (Required): Array of core tab identifiers
    - `"about-panel"` - **About Panel package** - Package for adding a panel with information about the map
    - `"geolocator"` - Location search and navigation
    - `"export"` - Map export functionality
    - `"aoi-panel"` - **AOI Panel package** - Area of interest selection
    - `"custom-legend"` - **Custom Legend package** - Custom legend display
    - `"filter-panel"` - **Filter Panel package** - Layer attribute filtering
    - `"stac-browser"` - **Custom Stac Browser package** - Browse Stac
    - `"guide"` - User guide tab
    - `"legend"` - Layer legend display
    - `"details"` - Feature details viewer
    - `"data-table"` - Tabular data view
    - `"layers"` - Layer list and management

- **selectedTab**: The initially selected tab

- **selectedLayersLayerPath**: Layer path for layers tab selection

- **selectedDetailsLayerPath**: Layer path for details tab selection

- **selectedDataTableLayerPath**: Layer path for data table tab selection

- **selectedTimeSliderLayerPath**: Layer path for time slider tab selection

**Default:** `{ tabs: { core: ["geolocator", "legend", "details", "export"] } }`

**Example:**

```json
"appBar": {
  "tabs": {
    "core": ["about-panel", "geolocator", "export", "aoi-panel", "custom-legend"]
  },
  "collapsed": false,
  "selectedTab": "geolocator"
}
```

> **Note:** The `"aoi-panel"` tab requires the **aoi-panel package** to be configured. See [Area of Interest Panel Package](#area-of-interest-aoi-panel-package) configuration.

> **Note:** Several panels (`legend`, `layers`, `details`, `data-table`, `guide`) are valid in both `appBar` and `footerBar`. If the same panel is declared in **both** bars, the viewer keeps the **app bar** occurrence, removes the duplicate from the **footer bar**, and shows a warning naming the removed panel(s). Declare each panel in only one bar to avoid this.

#### STAC Browser package configuration

The STAC Browser's service and display settings belong in `corePackagesConfig`, not directly in `appBar`. Full package configuration options are documented in the [STAC Browser README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-stac-browser/README.md#configuration).

```json
{
  "appBar": { "tabs": { "core": ["stac-browser"] } },
  "corePackagesConfig": [
    {
      "stac-browser": {
        "stacUrl": "https://eodms-sgdot.nrcan-rncan.gc.ca/search",
        "collections": { "include": ["NAPL"], "default": "NAPL" },
        "filters": {
          "properties": ["scale", "altitude", "delivery_date"],
          "sort": true
        },
        "defaults": {
          "limit": 50,
          "sortBy": [{ "field": "datetime", "direction": "desc" }]
        },
        "collectionOverrides": {
          "NAPL": {
            "itemView": {
              "titleField": "properties.order_key",
              "metadataFields": "all"
            },
            "preview": { "mode": "thumbnail" }
          }
        }
      }
    }
  ]
}
```

Property filters are generated from the STAC API's `/queryables` endpoints and sent as CQL2 JSON. When multiple collections are selected, only queryable properties common to all of them are offered. `collectionOverrides` applies collection-specific item fields, preview selection, and actions over their package-level values.

---

#### footerBar (Optional)

Configuration for footer bar tabs.

```typescript
footerBar?: {
  tabs: {
    core: TypeValidFooterBarTabsCoreProps[];
    custom: TypeFooterBarTabsCustomProps[];
  };
  selectedTab: TypeValidFooterBarTabsCoreProps;
  selectedLayersLayerPath: string;
  selectedDataTableLayerPath: string;
  selectedTimeSliderLayerPath: string;
};

TypeValidFooterBarTabsCoreProps = "legend" | "layers" | "details" | "data-table" | "time-slider" | "geochart" | "guide";

TypeFooterBarTabsCustomProps = {
  id: string;
  label: string;
  contentHTML: string;
};
```

**Properties:**

- **tabs** (Required): Tab configuration
  - **core** (Required): Array of core tab identifiers
    - `"legend"` - Layer legend display
    - `"layers"` - Layer list and management
    - `"details"` - Feature details viewer
    - `"data-table"` - Tabular data view
    - `"time-slider"` - **Time Slider package** - Temporal data controls
    - `"geochart"` - **GeoChart package** - Chart visualization
    - `"guide"` - User guide tab
  - **custom**: Array of custom tab definitions

- **selectedTab**: The initially selected tab

- **selectedLayersLayerPath**: Layer path for layers tab selection

- **selectedDetailsLayerPath**: Layer path for details tab selection

- **selectedDataTableLayerPath**: Layer path for data table tab selection

- **selectedTimeSliderLayerPath**: Layer path for time slider tab selection

- **selectedGeochartLayerPath**: Layer path for geochart tab selection

**Default:** `{ tabs: { core: ["layers", "data-table"] } }`

**Example:**

```json
"footerBar": {
  "tabs": {
    "core": ["layers", "legend", "details", "time-slider", "geochart"],
    "custom": []
  },
  "selectedTab": "layers"
}
```

> **Note:** The `"time-slider"` and `"geochart"` tabs require their respective packages to be configured. See [Time Slider Package](#time-slider-package) and [GeoChart Package](#geochart-package) configuration.

> **Note:** A panel declared in both `appBar.tabs.core` and `footerBar.tabs.core` is kept in the app bar and removed from the footer bar (with a warning). The overlapping panels are `legend`, `layers`, `details`, `data-table`, and `guide`.

---

#### corePackages (Optional)

List of core packages to load.

```typescript
corePackages?: Array<"swiper" | "test-suite">;
```

**Available Packages:**

- `"swiper"` - **Swiper package** - Layer swipe comparison tool
- `"test-suite"` - GeoView test suite (for development/testing only)

**Example:**

```json
"corePackages": ["swiper"]
```

> **Note:** Other packages (GeoChart, Time Slider, AOI Panel, Drawer) are loaded through their respective tab configurations in `appBar`, `footerBar`, or `navBar`.

---

#### globalSettings (Optional)

Global settings for the map instance.

```typescript
globalSettings?: TypeGlobalSettings;

TypeGlobalSettings = {
  displayDateMode?: DisplayDateMode;
  canRemoveSublayers?: boolean;
  disabledLayerTypes?: TypeGeoviewLayerType[];
  showUnsymbolizedFeatures?: boolean;
  coordinateInfoEnabled?: boolean;
  hideCoordinateInfoSwitch?: boolean;
};
```

**Properties:**

- **canRemoveSublayers** (Optional): Whether or not sublayers can be removed from layer groups
  - **Type:** `boolean`
  - **Default:** `true`

- **displayDateMode** (Optional): The display date pattern to use for the application
  - **Type:** `DisplayDateMode`
  - **Valid values:** `"iso"`, `"long"`

- **disabledLayerTypes** (Optional): Array of layer types that should be disabled
  - **Type:** `TypeGeoviewLayerType[]`
  - **Valid values:** `"esriDynamic"`, `"esriFeature"`, `"esriImage"`, `"imageStatic"`, `"GeoJSON"`, `"GeoTIFF"`, `"xyzTiles"`, `"vectorTiles"`, `"ogcFeature"`, `"ogcWms"`, `"ogcWfs"`, `"ogcWmts"`, `"CSV"`, `"KML"`, `"WKB"`

- **showUnsymbolizedFeatures** (Optional): Whether to display unsymbolized features in the datatable and other components
  - **Type:** `boolean`

- **showLayerHighlightLayerBbox** (Optional): Whether to display bbox when layer is highlighted
  - **Type** `boolean`

- **coordinateInfoEnabled** (Optional): Whether the coordinate info tool is initially enabled (default: false).
  - **Type:** `boolean`

- **hideCoordinateInfoSwitch** (Optional): Hide the coordinate info switch without changing the tool's enabled state (default: false). The switch can be used before a map click; coordinate values show `-` until a location is clicked. Set both flags to `true` to enable coordinate info without a switch.
  - **Type:** `boolean`

**Example:**

```json
"globalSettings": {
  "canRemoveSublayers": true,
  "disabledLayerTypes": ["ogcWfs", "CSV"],
  "showUnsymbolizedFeatures": false,
  "showLayerHighlightLayerBbox": true,
  "coordinateInfoEnabled": true,
  "hideCoordinateInfoSwitch": false,
  "displayDateMode": "iso"
}
```

---

#### serviceUrls (Optional)

URLs for external services.

```typescript
serviceUrls?: {
  geocoreUrl?: string;
  rcsUrl?: string;
  proxyUrl?: string;
  geolocatorUrl?: string;
  metadataUrl?: string;
  utmZoneUrl?: string;
  ntsSheetUrl?: string;
  altitudeUrl?: string;
};
```

**Example:**

```json
"serviceUrls": {
  "geolocatorUrl": "https://geolocator.api.geo.ca?keys=geonames,nominatim",
  "geocoreUrl": "https://geocore.api.geo.ca"
}
```

---

#### theme (Optional)

Visual theme for the map interface.

```typescript
theme?: "dark" | "light" | "geo.ca" | "canada.ca";
```

**Valid Values:**

- `"dark"` - Dark theme
- `"light"` - Light theme
- `"geo.ca"` - Default Geo.ca theme
- `"canada.ca"` - Government of Canada Federal Identity Program-inspired theme

**Default:** `"geo.ca"`

**Example:**

```json
"theme": "dark"
```

---

#### corePackagesConfig (Optional)

Configuration for all packages. Each array element is an object with the package name as the key.

```typescript
corePackagesConfig?: Array<{
  [packageName: string]: PackageConfig;
}>;
```

See package-specific sections ([Swiper](#swiper-package), [GeoChart](#geochart-package), [Time Slider](#time-slider-package)) for detailed configuration options.

**Examples:**

```json
"corePackagesConfig": [
  {
    "swiper": {
      "orientation": "vertical",
      "layers": [
        { "layerPath": "layer1", "side": "left" },
        { "layerPath": "layer2", "side": "left" }
      ],
      "keyboardOffset": 20
    }
  }
]
```

```json
"corePackagesConfig": [
  {
    "time-slider": {
      "sliders": [
        {
          "layerPaths": ["weather-layer/temperature"],
          "title": "Weather Timeline",
          "delay": 1000
        }
      ]
    }
  }
]
```

```json
"corePackagesConfig": [
  {
    "swiper": {
      "orientation": "horizontal",
      "layers": [{ "layerPath": "layer1/0", "side": "up" }]
    }
  },
  {
    "geochart": {
      "charts": [
        {
          "type": "bar",
          "title": "Population Data"
        }
      ]
    }
  }
]
```

---

## GeoView Layer Configuration

The root configuration object for adding a layer to the map.

### TypeGeoviewLayerConfig

```typescript
interface TypeGeoviewLayerConfig {
  // Required
  geoviewLayerId: string;
  geoviewLayerType: TypeGeoviewLayerType;

  // Recommended
  geoviewLayerName?: string;
  metadataAccessPath?: string;

  // Optional
  initialSettings?: TypeLayerInitialSettings;
  listOfLayerEntryConfig?: TypeLayerEntryConfig[];

  // Temporal
  serviceDateFormat?: string;
  externalDateFormat?: string;
  isTimeAware?: boolean;

  // Scale constraints
  minScale?: number;
  maxScale?: number;
}
```

### Properties

#### geoviewLayerId (Required)

Unique identifier for the layer.

```typescript
geoviewLayerId: string;
```

**Example:**

```json
"geoviewLayerId": "my-wms-layer"
```

**Rules:**

- Must be unique within the map
- Cannot be empty
- Recommended: Use lowercase with hyphens (kebab-case)

---

#### geoviewLayerType (Required)

The type of layer being added.

```typescript
geoviewLayerType: TypeGeoviewLayerType;
```

**Valid Values:**

| Type            | Description                |
| --------------- | -------------------------- |
| `'ogcWms'`      | OGC Web Map Service        |
| `'ogcWfs'`      | OGC Web Feature Service    |
| `'ogcFeature'`  | OGC API Features           |
| `'esriDynamic'` | ESRI Dynamic Map Service   |
| `'esriFeature'` | ESRI Feature Service       |
| `'esriImage'`   | ESRI Image Service         |
| `'GeoJSON'`     | GeoJSON data               |
| `'GeoTIFF'`     | GeoTIFF raster data        |
| `'CSV'`         | CSV with coordinates       |
| `'KML'`         | Keyhole Markup Language    |
| `'WKB'`         | Well-Known Binary          |
| `'xyzTiles'`    | XYZ Raster Tiles           |
| `'vectorTiles'` | Mapbox Vector Tiles        |
| `'ogcWmts'`     | OGC Web Map Tile Service   |
| `'imageStatic'` | Static georeferenced image |

> **Note:** Additional input types `'geoCore'`, `'GeoPackage'`, `'shapefile'`, and `'rcs'` are also accepted during layer creation and will be automatically converted to one of the standard types above.

**Example:**

```json
"geoviewLayerType": "ogcWms"
```

---

#### geoviewLayerName (Recommended)

Display name for the layer.

```typescript
geoviewLayerName?: string;
```

**Example:**

```json
"geoviewLayerName": "Weather Data"
```

---

#### metadataAccessPath (Required for some types)

URL or path to the service/data.

```typescript
metadataAccessPath?: string;
```

**Required for:** WMS, WFS, OGC Feature, ESRI services
**Optional for:** GeoJSON, CSV, KML (can use relative paths)

**Examples:**

WMS service:

```json
"metadataAccessPath": "https://example.com/wms"
```

GeoJSON file:

```json
"metadataAccessPath": "/data/features.geojson"
```

---

#### initialSettings (Optional)

Initial display and behavior settings for the layer.

```typescript
initialSettings?: TypeLayerInitialSettings;
```

See [Initial Settings](#initial-settings) section for complete details.

---

#### listOfLayerEntryConfig (Optional)

Array of sublayer configurations (for services with multiple layers).

For GeoCore layers, the `listOfLayerEntryConfig` source is selected by complete-list precedence:

- Non-empty inline custom config list
- Non-empty GeoCore GCS custom list
- GeoCore RCS default list

Missing or empty lists fall back to the next source. The selected list is treated as complete
(entries are not merged across sources). A single inline group override with settings retains its
name and settings and contains the selected GeoCore entries when its children are missing or empty.

```typescript
listOfLayerEntryConfig?: TypeLayerEntryConfig[];
```

See [Layer Entry Configuration](#layer-entry-configuration) section.

**Example:**

```json
"listOfLayerEntryConfig": [
  {
    "layerId": "0",
    "layerName": "Temperature"
  },
  {
    "layerId": "1",
    "layerName": "Precipitation"
  }
]
```

---

#### serviceDateFormat (Optional)

Date format used by the service for temporal data.

```typescript
serviceDateFormat?: string;
```

**Format Tokens:**

- `YYYY` - 4-digit year
- `MM` - 2-digit month
- `DD` - 2-digit day
- `HH` - 2-digit hour
- `mm` - 2-digit minute
- `ss` - 2-digit second

**Examples:**

```json
"serviceDateFormat": "YYYY-MM-DD"
```

```json
"serviceDateFormat": "YYYY-MM-DDTHH:mm:ss"
```

```json
"serviceDateFormat": "DD/MM/YYYY"
```

---

#### externalDateFormat (Optional)

Date format for user-facing display.

```typescript
externalDateFormat?: string;
```

Uses same tokens as `serviceDateFormat`.

**Example:**

```json
"serviceDateFormat": "YYYY-MM-DD"
```

```json
"externalDateFormat": "DD/MM/YYYY"
```

---

#### isTimeAware (Optional)

Indicates if the layer supports temporal filtering.

```typescript
isTimeAware?: boolean;
```

**Default:** `false`

**Example:**

```json
{
  "isTimeAware": true,
  "serviceDateFormat": "YYYY-MM-DD"
}
```

---

#### layerFilter (Optional)

OGC CQL filter expression to filter features.

```typescript
layerFilter?: string;
```

**Examples:**

Simple filter:

```json
"layerFilter": "population > 1000000"
```

Complex filter:

```json
"layerFilter": "temperature > 0 AND temperature < 30"
```

Date filter:

```json
"layerFilter": "date >= '2023-01-01' AND date <= '2023-12-31'"
```

---

## Layer Entry Configuration

Configuration for individual sublayers within a GeoView layer.

### TypeLayerEntryConfig

```typescript
interface TypeLayerEntryConfig {
  // Required
  layerId: string;

  // Optional
  layerName?: string;
  initialSettings?: TypeLayerInitialSettings;
  source?: TypeSourceConfig;
  layerStyle?: TypeLayerStyle;
  layerText?: TypeLayerTextConfig;
  layerFilter?: string;

  // Scale constraints
  minScale?: number;
  maxScale?: number;

  // For groups
  isLayerGroup?: boolean;
  listOfLayerEntryConfig?: TypeLayerEntryConfig[];
}
```

### Properties

#### layerId (Required)

Unique identifier for the layer entry.

```typescript
layerId: string;
```

**Examples:**

For WMS layers (layer name from GetCapabilities):

```json
"layerId": "temperature"
```

For ESRI services (numeric ID):

```json
"layerId": "0"
```

---

#### layerName (Optional)

Display name for this specific layer entry.

```typescript
layerName?: string;
```

**Example:**

```json
"layerName": "Temperature"
```

---

#### initialSettings (Optional)

Initial display settings (inherited from parent if not specified).

```typescript
initialSettings?: TypeLayerInitialSettings;
```

See [Initial Settings](#initial-settings) section.

---

#### source (Optional)

Source-specific configuration.

```typescript
source?: TypeSourceConfig;
```

See [Source Configuration](#source-configuration) section.

---

#### layerStyle (Optional)

Styling configuration for the layer.

```typescript
layerStyle?: TypeLayerStyle;
```

See [Layer Style Configuration](#layer-style-configuration) section.

---

#### hitToleranceOffset (Optional, `esriDynamic` only)

Manual pixel offset `[x, y]` applied when centering the identify click/hover hit-tolerance area, for layers whose entry type is `esriDynamic`.

```typescript
hitToleranceOffset?: [number, number];
```

The hit-tolerance radius is derived automatically from the service's point symbol `width`/`height`, but the symbol's `xoffset`/`yoffset` reported by the legacy ESRI symbol schema can't represent a non-center anchor baked into a modern CIM-authored symbol (e.g. a pin whose tip, not its center, marks the location). When the automatically-detected offset doesn't match the symbol's actual rendered position, set this property to manually correct it (same convention as OpenLayers `displacement`: positive values shift up/right).

For a `uniqueValue`/`classBreaks` renderer, the offset can only be auto-detected when every category's point/icon symbol shares the exact same `xoffset`/`yoffset`; if categories use different offsets (or only some use a pin-style symbol), auto-detection can't know which category will be hit before the identify response comes back, so it falls back to no offset. Use `hitToleranceOffset` to manually set the offset for the category that matters in that case.

**Example:**

```json
"hitToleranceOffset": [0, 25]
```

---

#### layerText (Optional)

Text/label configuration for displaying feature labels on the map.

```typescript
layerText?: TypeLayerTextConfig;
```

See [Layer Text Configuration](#layer-text-configuration) section for complete details.

**Example:**

```json
"layerText": {
  "field": "name",
  "fontSize": 12,
  "fill": "#000000",
  "offsetY": -10
}
```

---

#### layerFilter (Optional)

Filter expression for this specific layer entry.

```typescript
layerFilter?: string;
```

Overrides the GeoView layer filter for this entry.

---

#### listOfLayerEntryConfig (Optional)

For layer groups - array of child layer entries.

```typescript
listOfLayerEntryConfig?: TypeLayerEntryConfig[];
```

**Example:**

```json
{
  "layerId": "weather-group",
  "layerName": "Weather Data",
  "listOfLayerEntryConfig": [
    { "layerId": "temperature", "layerName": "Temperature" },
    { "layerId": "precipitation", "layerName": "Precipitation" }
  ]
}
```

---

## Initial Settings

Settings cascade through `ConfigValidation.#processLayerEntryConfig`: `deepMerge(parent, child)`
lets explicit child values win. Root entries inherit the GeoView layer's settings; nested entries inherit
their group's merged settings. Two post-merge rules are important:

- A hidden parent deletes the child's merged `states.visible`; the child defaults to individually visible
  while the parent OpenLayers group masks rendering.
- A parent `controls.remove === false` writes `false` to the child's **source** settings for the next
  recursion level. An explicit child `remove: true` still wins for that child's current merged result,
  but a grandchild without an override inherits the modified `false`.

Test three-level groups with both inherited and explicit intermediate values; do not assume the
intermediate group's effective value is always the same as its source settings.

Display and behavior settings applied when the layer is created.

### TypeLayerInitialSettings

```typescript
interface TypeLayerInitialSettings {
  // Control settings
  controls?: TypeLayerControls;

  // Geographic constraints
  bounds?: Extent;
  extent?: Extent;
  minZoom?: number;
  maxZoom?: number;

  // CSS styling
  className?: string;

  // Layer states
  states?: TypeLayerStates;
}

interface TypeLayerControls {
  highlight?: boolean; // Is highlight control available. Default = true
  hover?: boolean; // Is hover control available. Default = true
  opacity?: boolean; // Is opacity control available. Default = true
  query?: boolean; // Is query control available. Default = true
  remove?: boolean; // Is remove control available. Default = false
  table?: boolean; // Is table available. Default = true
  visibility?: boolean; // Is visibility control available. Default = true
  visibleScale?: boolean; // Is visible scale control available
  zoom?: boolean; // Is zoom available. Default = true
}

interface TypeLayerStates {
  visible?: boolean; // Is layer initially visible. Default = true
  legendCollapsed?: boolean; // Is legend initially collapsed. Default = false
  opacity?: number; // Initial opacity [0..1]. Default = 1
  hoverable?: boolean; // Is layer hoverable initially. Default = true
  queryable?: boolean; // Is layer queryable initially. Default = false
}
```

### Properties

#### controls

Settings for availability of layer controls in the UI.

```typescript
controls?: TypeLayerControls;
```

**Example:**

```json
"initialSettings": {
  "controls": {
    "highlight": true,
    "hover": true,
    "opacity": true,
    "query": true,
    "remove": false,
    "table": true,
    "visibility": true,
    "visibleScale": true,
    "zoom": true
  }
}
```

---

#### bounds

Geographic bounds for the layer (in WGS84/lon-lat).

```typescript
bounds?: Extent; // [minLon, minLat, maxLon, maxLat]
```

**Example:**

```json
"initialSettings": {
  "bounds": [-75.9, 45.3, -75.5, 45.6]
}
```

---

#### extent

Geographic extent that constrains the view (in layer's projection).

```typescript
extent?: Extent; // [minX, minY, maxX, maxY]
```

**Example:**

```json
"initialSettings": {
  "extent": [-120, 40, -100, 50]
}
```

**Note:** `extent` uses layer projection, `bounds` uses WGS84.

---

#### minZoom / maxZoom

Zoom level constraints for layer visibility.

```typescript
minZoom?: number; // Minimum zoom level (exclusive)
maxZoom?: number; // Maximum zoom level (inclusive)
```

**Examples:**

Only visible at street level:

```json
"initialSettings": {
  "minZoom": 10,
  "maxZoom": 18
}
```

Only visible at world/country level:

```json
"initialSettings": {
  "minZoom": 0,
  "maxZoom": 6
}
```

---

#### className

CSS class name to set on the layer element.

```typescript
className?: string;
```

**Example:**

```json
"initialSettings": {
  "className": "my-custom-layer"
}
```

---

#### states

Initial state settings for the layer.

```typescript
states?: TypeLayerStates;
```

**Example:**

```json
"initialSettings": {
  "states": {
    "visible": true,
    "legendCollapsed": false,
    "opacity": 1.0,
    "hoverable": true,
    "queryable": false
  }
}
```

---

#### states.visible

Initial visibility of the layer.

```typescript
states?: {
  visible?: boolean;
};
```

**Default:** `true`

**Example:**

```json
"initialSettings": {
  "states": {
    "visible": false
  }
}
```

---

#### states.legendCollapsed

Whether the layer's legend is initially collapsed.

```typescript
states?: {
  legendCollapsed?: boolean;
};
```

**Default:** `false`

**Example:**

```json
"initialSettings": {
  "states": {
    "legendCollapsed": true
  }
}
```

---

#### states.opacity

Layer opacity (transparency).

```typescript
states?: {
  opacity?: number; // 0.0 to 1.0
};
```

**Default:** `1.0` (fully opaque)

**Examples:**

Semi-transparent overlay:

```json
"initialSettings": {
  "states": {
    "opacity": 0.5
  }
}
```

Very subtle background:

```json
"initialSettings": {
  "states": {
    "opacity": 0.2
  }
}
```

---

#### states.hoverable

Whether the layer responds to hover interactions.

```typescript
states?: {
  hoverable?: boolean;
};
```

**Default:** `true`

**Example:**

```json
"initialSettings": {
  "states": {
    "hoverable": false
  }
}
```

---

#### states.queryable

Whether the layer responds to feature info queries (clicks).

```typescript
states?: {
  queryable?: boolean;
};
```

**Default:** `false`

**Example:**

```json
"initialSettings": {
  "states": {
    "queryable": true
  }
}
```

---

## Source Configuration

Source-specific settings for data access and processing.

### TypeSourceConfig

Configuration varies by layer type:

#### Vector Sources (GeoJSON, CSV, WFS, etc.)

```typescript
interface TypeSourceVectorInitialConfig {
  dataAccessPath?: string;
  maxRecordCount?: number;
  layerFilter?: string;
  format?: TypeVectorSourceFormats;
  featureInfo?: TypeFeatureInfoLayerConfig;
  strategy?: VectorStrategy; // 'all' | 'bbox'
  dataProjection?: string;
  postSettings?: TypePostSettings;
  separator?: string; // For CSV files
  crossOrigin?: string;
  projection?: 3978 | 3857 | 4326;
}

interface TypeFeatureInfoLayerConfig {
  queryable: boolean;
  nameField?: string;
  outfields?: TypeOutfields[];
}

type TypeVectorSourceFormats = 'GeoJSON' | 'EsriJSON' | 'KML' | 'WFS' | 'featureAPI' | 'CSV' | 'MVT' | 'WKB';

type VectorStrategy = 'all' | 'bbox';
```

**Example:**

```json
"source": {
  "dataAccessPath": "/data/features.geojson",
  "format": "GeoJSON",
  "maxRecordCount": 10000,
  "strategy": "bbox",
  "featureInfo": {
    "queryable": true,
    "nameField": "name",
    "outfields": ["name", "population", "area"]
  }
}
```

---

#### Raster Sources (WMS, ESRI Image, XYZ)

```typescript
// Union type for different image sources
type TypeSourceImageInitialConfig = TypeSourceImageWmsInitialConfig | TypeSourceImageEsriInitialConfig | TypeSourceImageStaticInitialConfig;

// WMS Image Source
interface TypeSourceImageWmsInitialConfig {
  serverType?: 'mapserver' | 'geoserver' | 'qgis';
  wmsStyle?: string | string[];
  featureInfo?: TypeFeatureInfoLayerConfig;
  crossOrigin?: string;
  projection?: 3978 | 3857 | 4326;
}

// ESRI Image Source
interface TypeSourceImageEsriInitialConfig {
  format?: 'PNG' | 'PNG8' | 'PNG24' | 'PNG32' | 'JPG' | 'GIF' | 'BMP';
  transparent?: boolean; // Default = true
  crossOrigin?: string;
  projection?: 3978 | 3857 | 4326;
  rasterFunction?: string;
}

// Static Image Source
interface TypeSourceImageStaticInitialConfig {
  extent: Extent; // Required for static images
  crossOrigin?: string;
  projection?: 3978 | 3857 | 4326;
  featureInfo?: { queryable: false }; // Must be false
}
```

**Examples:**

WMS source:

```json
"source": {
  "serverType": "mapserver",
  "wmsStyle": "default",
  "featureInfo": {
    "queryable": true
  }
}
```

ESRI Image source:

```json
"source": {
  "format": "PNG32",
  "transparent": true
}
```

For WMS, a configured `wmsStyle` takes precedence over service defaults. If it is omitted, GeoView uses the advertised default style when available and otherwise the first advertised style. For ESRI Image layers, a configured `rasterFunction` takes precedence; otherwise GeoView selects the first advertised function other than `None`.

Static Image source:

```json
"source": {
  "extent": [-180, -90, 180, 90]
}
```

---

#### CSV Sources

```typescript
interface TypeSourceCSVInitialConfig {
  dataAccessPath: string;
  format: 'CSV';
  latitudeField?: string;
  longitudeField?: string;
  delimiter?: string;
}
```

**Example:**

```json
"source": {
  "dataAccessPath": "/data/cities.csv",
  "format": "CSV",
  "latitudeField": "lat",
  "longitudeField": "lon",
  "delimiter": ","
}
```

---

## Layer Style Configuration

Styling configuration for vector layers.

### TypeLayerStyle

```typescript
interface TypeLayerStyle {
  styleType?: 'simple' | 'uniqueValue' | 'classBreaks';

  // Simple style
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  pointRadius?: number;

  // Symbol
  symbol?: {
    src?: string;
    width?: number;
    height?: number;
  };
}
```

### Examples

#### Simple Style

```json
"layerStyle": {
  "styleType": "simple",
  "fillColor": "#FF000088",
  "strokeColor": "#000000",
  "strokeWidth": 2
}
```

#### Point Style

```json
"layerStyle": {
  "styleType": "simple",
  "pointRadius": 8,
  "fillColor": "#0000FF",
  "strokeColor": "#FFFFFF",
  "strokeWidth": 2
}
```

#### Icon Style

```json
"layerStyle": {
  "symbol": {
    "src": "/icons/marker.png",
    "width": 32,
    "height": 32
  }
}
```

---

## Layer Text Configuration

Configuration for displaying text labels on map features.

###TypeLayerTextConfig

```typescript
layerText: {
  // Content: field takes precedence
  field?: string;
  text?: string | string[];

  // Font styling
  fontSize?: number;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;

  // Positioning
  offsetX?: number;
  offsetY?: number;
  placement?: 'point' | 'line';
  textAlign?: 'left' | 'right' | 'center' | 'end' | 'start';
  justify?: 'left' | 'center' | 'right';
  textBaseline?: 'bottom' | 'top' | 'middle' | 'alphabetic' | 'hanging' | 'ideographic';

  // Appearance
  fill?: string;
  haloColor?: string;
  haloWidth?: number;
  backgroundFill?: string;
  backgroundStrokeColor?: string;
  backgroundStrokeWidth?: number;

  // Behavior
  overflow?: boolean;
  rotation?: number;
  rotateWithView?: boolean;
  keepUpright?: boolean;
  maxAngle?: number;
  repeat?: number;
  scale?: number | [number, number];

  // Layout
  padding?: [number, number, number, number];
  declutterMode?: 'declutter' | 'obstacle' | 'none'; **Not working at the moment**
  wrap?: boolean;
  wrapLines?: number
  wrapCount?: number;

  // Visibility
  minZoomLevel?: number;
  maxZoomLevel?: number;
}
```

### Properties

#### field

Feature field to use as label text.

```typescript
field?: string;
```

**Example:**

```json
"layerText": {
  "field": "name"
}
```

---

#### text

Static text or template with field placeholders. Supports rich text arrays and date formatting. Documentation for the date formatting tags can be found here: [Day.js Format](https://day.js.org/docs/en/display/format)

```typescript
text?: string | string[];
```

**Examples:**

Static text:

```json
"text": "Label"
```

Template with field placeholders:

```json
"text": "Name: {name} - Pop: {population}"
```

Date formatting:

```json
"text": "Date: {date:MM/DD/YYYY}"
```

Rich text array (alternating text and font styles):

```json
"text": ["Name: ", "bold 12px Arial", "{name}", "10px Arial"]
```

Rich text array with line break:

```json
"text": ["Name: {name}", "bold 12px Arial", "\n", "", "Pop: {population}", "12px Arial"]
```

**Template Placeholders:**

- `{fieldName}` - Insert field value
- `{fieldName:format}` - Format field value (dates only)

**Date Formats:**

- `YYYY` - 4-digit year
- `MM` - 2-digit month
- `DD` - 2-digit day

---

#### fontSize

Font size in pixels.

```typescript
fontSize?: number; // Default: 10
```

**Example:**

```json
"layerText": {
  "fontSize": 14
}
```

---

#### fontFamily

Font family name.

```typescript
fontFamily?: string; // Default: 'sans-serif'
```

**Example:**

```json
"layerText": {
  "fontFamily": "Arial"
}
```

---

#### bold / italic

Font weight and style.

```typescript
bold?: boolean; // Default: false
italic?: boolean; // Default: false
```

**Example:**

```json
"layerText": {
  "bold": true,
  "italic": false
}
```

---

#### offsetX / offsetY

Text offset in pixels from feature position.

```typescript
offsetX?: number; // Horizontal offset
offsetY?: number; // Vertical offset
```

**Example:**

```json
"layerText": {
  "offsetX": 5,
  "offsetY": -10
}
```

---

#### fill

Text color.

```typescript
fill?: string;
```

**Examples:**

```json
"fill": "#000000"
```

```json
"fill": "rgba(255,0,0,0.8)"
```

```json
"fill": "blue"
```

---

#### haloColor / haloWidth

Text outline (halo) for better readability. The stroke property in OpenLayers.

```typescript
haloColor?: string;
haloWidth?: number;
```

**Example:**

```json
"layerText": {
  "fill": "#000000",
  "haloColor": "#FFFFFF",
  "haloWidth": 2
}
```

---

#### minZoomLevel / maxZoomLevel

Zoom-based visibility control.

```typescript
minZoomLevel?: number; // Show only above this zoom
maxZoomLevel?: number; // Show only below this zoom
```

**Example:**

```json
"layerText": {
  "minZoomLevel": 10,
  "maxZoomLevel": 18
}
```

---

#### wrap / wrapLines / wrapCount

Text wrapping configuration. WrapLines takes precedence over wrapCount, but the count will be honored if possible, otherwise the text will be limited to the number of lines and surpass the count limit.

```typescript
wrap?: boolean;
wrapLines?: number; // Number of lines to limit the wrapped text to
wrapCount?: number; // Characters per line (default: 16)
```

**Example:**

```json
"layerText": {
  "wrap": true,
  "wrapLines": 3,
  "wrapCount": 20
}
```

---

#### declutterMode

Label collision handling.

```typescript
declutterMode?: 'declutter' | 'obstacle' | 'none'; // Default: 'declutter'
```

- `'declutter'` - Hide overlapping labels
- `'obstacle'` - Show labels but treat as obstacles for other labels
- `'none'` - Show all labels regardless of overlap

**Example:**

```json
"layerText": {
  "declutterMode": "none"
}
```

---

## Temporal Configuration

Configuration for time-aware layers.

### Properties

```typescript
{
  isTimeAware: boolean;
  serviceDateFormat: string;
  externalDateFormat: string;
}
```

### Example

```json
{
  "geoviewLayerId": "weather-forecast",
  "geoviewLayerType": "ogcWms",
  "geoviewLayerName": "Weather Forecast",
  "metadataAccessPath": "https://example.com/wms",
  "isTimeAware": true,
  "serviceDateFormat": "YYYY-MM-DDTHH:mm:ss",
  "externalDateFormat": "YYYY-MM-DD HH:mm",
  "listOfLayerEntryConfig": [
    {
      "layerId": "temperature",
      "layerName": "Temperature"
    }
  ]
}
```

**Time Slider Integration:**

Temporal layers automatically work with the Time Slider package. See [Packages](app/packages/geoview-core-packages.md#geoview-time-slider) for details.

---

## Layer Types

### WMS Layer

```json
{
  "geoviewLayerId": "my-wms",
  "geoviewLayerType": "ogcWms",
  "geoviewLayerName": "WMS Layer",
  "metadataAccessPath": "https://example.com/wms",
  "listOfLayerEntryConfig": [
    {
      "layerId": "layer-name",
      "layerName": "Layer Name",
      "initialSettings": {
        "visible": true,
        "states": { "opacity": 0.8 }
      }
    }
  ]
}
```

---

### ESRI Feature Service

```json
{
  "geoviewLayerId": "esri-features",
  "geoviewLayerType": "esriFeature",
  "geoviewLayerName": "ESRI Features",
  "metadataAccessPath": "https://example.com/FeatureServer/0",
  "listOfLayerEntryConfig": [
    {
      "layerId": "0",
      "layerName": "Features",
      "source": {
        "featureInfo": {
          "queryable": true,
          "outfields": ["*"]
        }
      }
    }
  ]
}
```

---

### GeoJSON Layer

```json
{
  "geoviewLayerId": "geojson-data",
  "geoviewLayerType": "GeoJSON",
  "geoviewLayerName": "GeoJSON Layer",
  "metadataAccessPath": "/data/features",
  "listOfLayerEntryConfig": [
    {
      "layerId": "polygons",
      "layerName": "Features",
      "layerStyle": {
        "fillColor": "#FF0000",
        "strokeColor": "#000000",
        "strokeWidth": 2
      }
    }
  ]
}
```

---

### CSV Layer

```json
{
  "geoviewLayerId": "csv-points",
  "geoviewLayerType": "CSV",
  "geoviewLayerName": "CSV Points",
  "metadataAccessPath": "/data/",
  "listOfLayerEntryConfig": [
    {
      "layerId": "points",
      "layerName": "Points",
      "source": {
        "format": "CSV",
        "latitudeField": "latitude",
        "longitudeField": "longitude"
      }
    }
  ]
}
```

---

### XYZ Tiles Layer

```json
{
  "geoviewLayerId": "xyzTilesLYR2",
  "geoviewLayerName": "GNOSIS_Blue_Marble",
  "metadataAccessPath": "https://maps.gnosis.earth/ogcapi/collections/blueMarble/map/tiles/WebMercatorQuad",
  "geoviewLayerType": "xyzTiles",
  "listOfLayerEntryConfig": [
    {
      "layerId": "blueMarble",
      "layerName": "GNOSIS Blue Marble",
      "source": {
        "dataAccessPath": "https://maps.gnosis.earth/ogcapi/collections/blueMarble/map/tiles/WebMercatorQuad/{z}/{y}/{x}.jpg"
      }
    }
  ]
}
```

---

## Package Configuration

Configuration schemas for GeoView packages. Packages are loaded and configured through different sections of the map configuration:

- **[Swiper](#swiper-package)**: Configured in `corePackages` and `corePackagesConfig`
- **[GeoChart](#geochart-package)**: Loaded via `footerBar.tabs.core: ["geochart"]`
- **[Time Slider](#time-slider-package)**: Loaded via `footerBar.tabs.core: ["time-slider"]`
- **[AOI Panel](#area-of-interest-aoi-panel-package)**: Loaded via `appBar.tabs.core: ["aoi-panel"]`
- **[Custom Legend](#custom-legend-package)**: Loaded via `appBar.tabs.core: ["custom-legend"]`
- **[Drawer](#drawer-package)**: Loaded via `navBar: ["drawer"]`
- **[About Panel](#about-panel-package)**: Loaded via `appBar.tabs.core: ["about-panel"]`
- **[Filter Panel](#filter-panel-package)**: Loaded via `appBar.tabs.core: ["filter-panel"]`

### Package Configuration Methods

Drawer loads through `navBar`; time-slider/geochart through `footerBar.tabs.core`;
custom-legend, aoi-panel, stac-browser and about-panel through `appBar.tabs.core`.
Swiper is the map-overlay package loaded through `corePackages` (the test-suite uses it as test infrastructure).
Do not load drawer/time-slider/geochart through `corePackages`.
Panels supported by both bars (`legend`, `layers`, `details`, `data-table`, `guide`) must not appear in both.
`MapFeatureConfig` keeps the app-bar instance and removes the footer duplicate, recording
`duplicatedPanelsRemovedFromFooter` and logging a warning (#3648 / #3221).
`app.tsx` displays `warning.config.duplicatedPanels` once notifications are available.
Keep config correction in `api/config`, not in React notification code.

Swiper's customization flag is `interactive` (default `false`), not `allowUserCustomization`.
Its `layers` value is `{ layerPath, side }[]`, not a string array.
Sides are left/right for vertical and up/down for horizontal orientation.
Schema changes must migrate all demos/configs and bump the package schema version.

#### Method 1: Core Packages (Swiper only)

```json
{
  "corePackages": ["swiper"],
  "corePackagesConfig": [
    {
      "packageName": "swiper",
      "configObj": {}
    }
  ]
}
```

#### Method 2: Tab-based Loading (GeoChart, Time Slider, AOI Panel, Drawer)

These packages are automatically loaded when included in their respective UI sections and configured through their default config files or via the package-specific configuration mechanisms.

---

### Swiper Package

Layer comparison package using a swipe control.

**Loading:** Include `"swiper"` in `corePackages` array and provide configuration in `corePackagesConfig`.

#### Schema

```typescript
interface SwiperConfig {
  // Required
  orientation: 'vertical' | 'horizontal';
  layers: Array<{
    layerPath: string;
    side: 'left' | 'right' | 'up' | 'down';
  }>;

  // Optional
  interactive?: boolean;
  keyboardOffset?: number;
  version?: string;
}
```

#### Properties

- **orientation** (Required): Swiper bar orientation
  - `"vertical"` - Vertical swipe bar
  - `"horizontal"` - Horizontal swipe bar
- **layers** (Required): Array of layer entries participating in the swiper. Each entry is an object:
  - `layerPath` - The layer path to include in the swiper
  - `side` - The **visible** side of the bar for this layer. Use `"left"`/`"right"` with a vertical bar and `"up"`/`"down"` with a horizontal bar. `"left"` means the layer stays visible on the left of the divider, and so on (default: `"left"`)
- **interactive**: When `true`, users can add/remove layers from the swiper and choose each layer's side directly from the layer settings panel (right panel → settings gear). When `false` (default), the swiper is static and author-defined
- **keyboardOffset**: Pixel offset when using keyboard (default: 10, range: 10-100)
- **version**: Schema version (default: "1.1")

#### Example

```json
"corePackagesConfig": [
  {
    "swiper": {
      "orientation": "vertical",
      "interactive": true,
      "keyboardOffset": 20,
      "layers": [
        { "layerPath": "satellite-imagery", "side": "left" },
        { "layerPath": "street-map", "side": "right" }
      ]
    }
  }
]
```

---

### GeoChart Package

Chart visualization package for displaying data charts based on layer features.

**Loading:** Include `"geochart"` in `footerBar.tabs.core` array to enable this package.

#### Schema

```typescript
interface GeochartConfig {
  charts: Array<ChartConfig>;
  version?: string;
}

interface ChartConfig {
  // Chart-specific properties defined in schema-chart.json
  type: 'line' | 'bar' | 'pie' | 'area' | 'scatter';
  title?: string;
  data?: object;
  // Additional chart properties...
}
```

#### Example

```json
"corePackagesConfig": [
  {
    "geochart": {
      "charts": [
        {
          "type": "bar",
          "title": "Population by City",
          "layerPath": "population-layer",
          "xAxis": "city",
          "yAxis": "population"
        }
      ]
    }
  }
]
```

---

### Time Slider Package

Temporal data control package for filtering time-aware layers.

**Loading:** Include `"time-slider"` in `footerBar.tabs.core` array to enable this package.

#### Schema

```typescript
interface TimeSliderConfig {
  sliders: Array<SliderConfig>;
}

interface SliderConfig {
  // Required
  layerPaths: Array<string>;

  // Optional
  fields?: Array<string>;
  title?: string;
  description?: string;
  delay?: 500 | 750 | 1000 | 1500 | 2000 | 3000 | 5000;
  filtering?: boolean;
  locked?: boolean;
  reversed?: boolean;
  timeDimension?: {
    field?: string;
    default?: Array<string>;
    nearestValues?: 'discrete' | 'continuous';
    singleHandle?: boolean;
    displayPattern?: Array<{
      datePrecision?: '' | 'year' | 'month' | 'day';
      timePrecision?: '' | 'hour' | 'minute' | 'second';
    }>;
    rangeItems?: {
      type?: string;
      range: Array<string>;
      durationInterval?: string;
    };
  };
}
```

#### Properties

- **layerPaths** (Required): Array of layer paths to control
- **fields**: Array of field names for filtering (one per layer path)
- **title**: Display title for the slider
- **description**: Description text
- **delay**: Animation delay in milliseconds (default: 1000)
- **filtering**: Enable/disable filtering (default: true)
- **locked**: Lock slider handles (default: false)
- **reversed**: Reverse animation direction (default: false)
- **timeDimension**: Temporal dimension configuration
  - **field**: Field name for temporal filtering
  - **default**: Default date value(s) to display
  - **nearestValues**: Slider behavior mode
    - `'discrete'` - Slider snaps only to values in the range array (default)
    - `'continuous'` - Slider allows any value between min/max, uses step for filtering
  - **singleHandle**: Use single handle (true) or range handles (false). GeoView auto-detects this from WMS metadata: if the `<Dimension>` has a `default` attribute or `multipleValues="0"`, it defaults to single handle; otherwise dual handle. Use this config property to override the auto-detected value.
  - **displayPattern**: Date/time display format configuration
  - **rangeItems**: Temporal range definition
    - **type**: Normalized source shape (`'discrete'`, `'relative'`, or `'none'`)
    - **range**: Array of date strings defining available time points
    - **durationInterval**: Optional ISO 8601 duration retained from an interval such as `start/end/P1Y`

#### Temporal Modes

**Discrete Mode** (`nearestValues: 'discrete'`):

- Slider handle snaps only to values defined in the `range` array
- Best for data with distinct time points (e.g., yearly data, specific dates)
- Step selector is hidden (not applicable)
- Filter uses exact range values: `Year >= '2015-01-01' AND Year < '2016-01-01'`

**Continuous Mode** (`nearestValues: 'continuous'`):

- Slider allows free movement between min and max values
- Best for data with dense temporal coverage (e.g., hourly, daily)
- Step selector visible to control filter range
- Filter uses step-based ranges: `Year >= '2015-06-15T14:30:00Z' AND Year < '2015-06-15T15:30:00Z'`

#### Example

```json
"corePackagesConfig": [
  {
    "time-slider": {
      "sliders": [
        {
          "layerPaths": ["yearly-data-layer"],
          "title": "Yearly Temperature Data",
          "description": "Annual temperature measurements from 2010-2020",
          "filtering": true,
          "timeDimension": {
            "field": "Year",
            "nearestValues": "discrete",
            "singleHandle": true,
            "rangeItems": {
              "type": "discrete",
              "range": [
                "2010-01-01T00:00:00Z",
                "2011-01-01T00:00:00Z",
                "2012-01-01T00:00:00Z",
                "2013-01-01T00:00:00Z",
                "2014-01-01T00:00:00Z",
                "2015-01-01T00:00:00Z",
                "2016-01-01T00:00:00Z",
                "2017-01-01T00:00:00Z",
                "2018-01-01T00:00:00Z",
                "2019-01-01T00:00:00Z",
                "2020-01-01T00:00:00Z"
              ]
            }
          }
        },
        {
          "layerPaths": ["weather-layer/temperature"],
          "fields": ["timestamp"],
          "title": "Hourly Weather Data",
          "description": "Real-time temperature measurements",
          "delay": 1000,
          "filtering": true,
          "locked": false,
          "reversed": false,
          "timeDimension": {
            "field": "timestamp",
            "nearestValues": "continuous",
            "singleHandle": true,
            "rangeItems": {
              "type": "continuous",
              "range": [
                "2024-01-01T00:00:00Z",
                "2024-01-31T23:59:59Z"
              ]
            }
          }
        },
        {
          "layerPaths": [
            "weather-layer/temperature",
            "weather-layer/precipitation"
          ],
          "fields": ["timestamp", "date"],
          "title": "Weather Data Timeline",
          "description": "Filter multiple weather layers by time range",
          "delay": 1500,
          "filtering": true,
          "locked": false,
          "reversed": false,
          "timeDimension": {
            "nearestValues": "discrete",
            "singleHandle": false,
            "displayPattern": [
              { "datePrecision": "day" },
              { "timePrecision": "hour" }
            ]
          }
        }
      ]
    }
  }
]
```

#### Configuration Tips

**When to use Discrete Mode:**

- Yearly, quarterly, or monthly data
- Data with specific collection dates (satellite imagery dates)
- When you want users to select from predefined time points
- When step-based filtering doesn't make sense for your data

**When to use Continuous Mode:**

- Hourly, daily data with dense temporal coverage
- Streaming or real-time data
- When you want flexible time range selection
- When step-based filtering is appropriate (e.g., "show last 6 hours")

**Display Pattern:**

- Use `datePrecision` alone for date-only data (`"year"`, `"month"`, `"day"`)
- Add `timePrecision` for time-of-day display (`"hour"`, `"minute"`, `"second"`)
- Leave both undefined for automatic detection based on data

**Performance:**

- Discrete mode with many time points (>50) may require optimization
- Continuous mode works well for any range size
- Consider using `delay` to control animation speed based on data density

---

### Area of Interest (AOI) Panel Package

Panel for selecting predefined areas of interest.

**Loading:** Include `"aoi-panel"` in `appBar.tabs.core` array to enable this package.

#### Schema

```typescript
interface AoiPanelConfig {
  isOpen?: boolean;
  aoiList?: Array<AoiItem>;
}

interface AoiItem {
  imageUrl?: string;
  aoiTitle?: string;
  extent: [number, number, number, number]; // [minX, minY, maxX, maxY]
}
```

#### Properties

- **isOpen**: Initial panel state (default: false)
- **aoiList**: Array of area of interest definitions
  - **imageUrl**: Preview image URL
  - **aoiTitle**: Display name
  - **extent**: Geographic extent [minLon, minLat, maxLon, maxLat]

#### Example

```json
"corePackagesConfig": [
  {
    "aoi-panel": {
      "isOpen": false,
      "aoiList": [
        {
          "imageUrl": "/images/ottawa.png",
          "aoiTitle": "Ottawa",
          "extent": [-76.0, 45.2, -75.5, 45.6]
        },
        {
          "imageUrl": "/images/toronto.png",
          "aoiTitle": "Toronto",
          "extent": [-79.7, 43.5, -79.0, 43.9]
        }
      ]
    }
  }
]
```

---

### Custom Legend Package

Custom legend panel for displaying a customized legend with headers, groups, and layer legends.

**Loading:** Include `"custom-legend"` in `appBar.tabs.core` array to enable this package.

#### Schema

```typescript
interface CustomLegendConfig {
  // Optional
  isOpen?: boolean;
  title?: string;
  legendList?: Array<TypeLegendItem>;
  version?: string;
}

type TypeLegendItem = TypeLegendLayer | TypeHeaderLayer | TypeGroupLayer;

interface TypeLegendLayer {
  type: 'layer';
  layerPath: string;
}

interface TypeHeaderLayer {
  type: 'header';
  text: string;
  description?: TypeDescription;
  fontSizeStep?: 'xs' | 'sm' | 'default' | 'md' | 'lg' | 'xl' | 'xxl' | 'display';
  /** @deprecated Use fontSizeStep instead. */
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
}

interface TypeGroupLayer {
  type: 'group';
  text: string;
  description?: TypeDescription;
  collapsed?: boolean;
  children: Array<TypeLegendItem>;
}

interface TypeDescription {
  text: string;
  collapsed?: boolean;
}
```

#### Properties

- **isOpen**: Initial panel state (default: false)
- **title**: Custom title text for the legend panel
- **legendList**: Ordered array of legend items to display
- **version**: Schema version (default: "1.0")

#### Legend Item Types

**TypeLegendLayer** - Display a standard legend from a GeoView layer:

- **type** (Required): Must be `"layer"`
- **layerPath** (Required): Layer path identifying the layer

**TypeHeaderLayer** - Display a text header for organizing sections:

- **type** (Required): Must be `"header"`
- **text** (Required): Header text to display
- **description**: Optional description object with:
  - **text** (Required): Descriptive text to display below header
  - **collapsed** (Optional): Whether description starts collapsed (default: false)
- **fontSizeStep**: Named typography size: `xs` (12), `sm` (14), `default` (16), `md` (18), `lg` (20), `xl` (24), `xxl` (32), or `display` (48 design pixels). Uses the owning map's calibrated theme and takes precedence over `fontSize`.
- **fontSize** (deprecated; removed in the next breaking release): Exact design-pixel size (range: 8-32, schema default: 16), converted through the owning map's calibrated `pxToRem` without rounding. Prefer `fontSizeStep`. With neither property, existing default sizing is unchanged.
- **fontWeight**: Font weight (`"normal"` or `"bold"`, default: "bold")

**TypeGroupLayer** - Display a collapsible group of legend items:

- **type** (Required): Must be `"group"`
- **text** (Required): Group title text
- **description**: Optional description object with:
  - **text** (Required): Descriptive text to display below group title
  - **collapsed** (Optional): Whether description starts collapsed (default: false)
- **collapsed**: Initial collapsed state of the group itself (default: false)
- **children** (Required): Array of child legend items (must have at least 1)

#### Examples

**Basic Custom Legend:**

```json
{
  "corePackagesConfig": [
    {
      "custom-legend": {
        "isOpen": false,
        "title": "Map Layers",
        "legendList": [
          {
            "type": "layer",
            "layerPath": "weather-layer/temperature"
          },
          {
            "type": "layer",
            "layerPath": "weather-layer/precipitation"
          }
        ]
      }
    }
  ]
}
```

**With Headers and Groups:**

```json
{
  "corePackagesConfig": [
    {
      "custom-legend": {
        "isOpen": true,
        "title": "Environmental Data",
        "legendList": [
          {
            "type": "header",
            "text": "Weather Layers",
            "description": {
              "text": "Current weather conditions and forecasts",
              "collapsed": false
            },
            "fontSizeStep": "md",
            "fontWeight": "bold"
          },
          {
            "type": "group",
            "text": "Temperature Data",
            "description": {
              "text": "Temperature forecasts and historical data",
              "collapsed": true
            },
            "collapsed": false,
            "children": [
              {
                "type": "layer",
                "layerPath": "weather/current-temp"
              },
              {
                "type": "layer",
                "layerPath": "weather/forecast-temp"
              }
            ]
          },
          {
            "type": "header",
            "text": "Administrative Boundaries",
            "fontSizeStep": "default"
          },
          {
            "type": "layer",
            "layerPath": "boundaries/provinces"
          }
        ]
      }
    }
  ]
}
```

**Nested Groups:**

```json
{
  "corePackagesConfig": [
    {
      "custom-legend": {
        "legendList": [
          {
            "type": "group",
            "text": "Environmental",
            "collapsed": false,
            "children": [
              {
                "type": "group",
                "text": "Weather",
                "description": {
                  "text": "Real-time weather data and forecasts",
                  "collapsed": false
                },
                "collapsed": true,
                "children": [
                  {
                    "type": "layer",
                    "layerPath": "weather/temperature"
                  },
                  {
                    "type": "layer",
                    "layerPath": "weather/precipitation"
                  }
                ]
              },
              {
                "type": "group",
                "text": "Air Quality",
                "description": {
                  "text": "Air quality monitoring stations and measurements",
                  "collapsed": true
                },
                "collapsed": true,
                "children": [
                  {
                    "type": "layer",
                    "layerPath": "air-quality/pm25"
                  },
                  {
                    "type": "layer",
                    "layerPath": "air-quality/ozone"
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  ]
}
```

#### Notes

- Layer paths must reference existing layers in your map configuration
- Groups can be nested within other groups
- Headers and groups support optional descriptions with collapsible state
- Description text provides additional context and can be toggled by users
- The legend list order determines display order in the panel

---

### Drawer Package

Side drawer panel for additional content.

**Loading:** Include `"drawer"` in `navBar` array to enable this package.

#### Schema

```typescript
interface DrawerConfig {
  // Drawer configuration properties
  version?: string;
}
```

#### Example

```json
"corePackagesConfig": [
  {
    "drawer": {
      "version": "1.0"
    }
  }
]
```

---

### About Panel Package

Information panel for displaying content about the map or application.

**Loading:** Include `"about-panel"` in `appBar.tabs.core` array to enable this package.

#### Schema

```typescript
interface AboutPanelConfig {
  // Optional
  isOpen?: boolean;
  aboutTitle?: string;
  iconPath?: string;
  mdPath?: string;
  mdContent?: Array<string>;
  title?: string;
  logoPath?: string;
  description?: string;
  link?: string;
  version?: string;
}
```

#### Properties

- **isOpen**: Initial panel state (default: false)
- **aboutTitle**: Text for aria-label and panel header (default: "About")
- **iconPath**: Custom icon path for the about button (uses default if not provided)
- **mdPath**: Path to Markdown file to display (highest priority)
- **mdContent**: Array of Markdown strings to display as sections
- **title**: Title for default content view
- **logoPath**: Path to logo image for default content view
- **description**: Description text for default content view
- **link**: URL link for default content view
- **version**: Schema version (default: "1.0")

#### Content Priority

The About Panel supports three content formats with the following priority:

1. **Markdown File** (`mdPath`) - Highest priority, displays content from a Markdown document
2. **Markdown Content Array** (`mdContent`) - Displays multiple Markdown strings as separate sections
3. **Default Content** (`title`, `logoPath`, `description`, `link`) - Lowest priority, displays structured content

If no content is configured, an empty panel will be displayed.

#### Examples

**Markdown File:**

```json
"corePackagesConfig": [
  {
    "about-panel": {
      "isOpen": true,
      "aboutTitle": "About Atlas of Canada",
      "iconPath": "./img/canada-icon.png",
      "mdPath": "./img/about-atlas.md"
    }
  }
]
```

**Markdown Content Array:**

```json
"corePackagesConfig": [
  {
    "about-panel": {
      "isOpen": false,
      "mdContent": [
        "# Atlas of Canada\n\n![Atlas Banner](./img/atlas_banner.png)",
        "## Discover Canada through geography\n\nThe Atlas of Canada provides interactive and static maps of Canada.",
        "## Key Features\n\n- **Interactive Maps** - Dynamic maps with multiple layers\n- **Historical Archive** - Digitized atlas editions from 1906\n- **Educational Resources** - Teaching materials and data",
        "## Learn More\n\n[Visit the Atlas of Canada →](https://natural-resources.canada.ca/maps-tools-publications/maps/atlas-canada)"
      ]
    }
  }
]
```

**Default Content:**

```json
"corePackagesConfig": [
  {
    "about-panel": {
      "isOpen": false,
      "title": "GeoView Mapping Application",
      "logoPath": "./img/logo.png",
      "description": "A powerful and flexible geospatial viewer for the Canadian Geospatial Platform. Explore maps, analyze data, and discover geographic insights.",
      "link": "https://canadian-geospatial-platform.github.io/geoview/"
    }
  }
]
```

**Minimal Configuration:**

```json
"corePackagesConfig": [
  {
    "about-panel": {
      "title": "About This Map"
    }
  }
]
```

#### Markdown Support

When using `mdPath` or `mdContent`, the About Panel supports standard Markdown syntax including:

- **Headers** - `# H1`, `## H2`, etc.
- **Emphasis** - `**bold**`, `*italic*`
- **Links** - `[text](url)`
- **Images** - `![alt](path)`
- **Lists** - `- item` or `1. item`
- **Code** - `` `inline` `` or ` ```block``` `
- **Line Breaks** - `\n` for new lines in strings

#### Notes

- Only one content format will be displayed based on priority (mdPath > mdContent > default)
- Markdown paths can be relative or absolute
- Images in Markdown use paths relative to the HTML page
- The `aboutTitle` property customizes the panel header and accessibility label
- Custom icons should be 24x24 pixels for best display
- If no content is provided, the panel will be empty but functional

---

### Filter Panel Package

Layer attribute filtering panel with support for multiple filter types.

**Loading:** Include `"filter-panel"` in `appBar.tabs.core` array to enable this package.

#### Schema

The schema uses a discriminated union based on `filterType`. Each filter type has specific properties:

```typescript
interface FilterPanelConfig {
  isOpen?: boolean;
  version?: string;
  title?: string;
  layers?: Array<{
    layerPath: string;
    filterName?: string;
    enabled?: boolean;
    defaultCollapsed?: boolean;
    attributes?: Array<SelectFilterAttribute | MultiselectFilterAttribute | RangeFilterAttribute | DateFilterAttribute>;
  }>;
}

// Each filter type has its own specific properties
type DateFilterAttribute = {
  fieldName: string;
  displayLabel: string;
  filterType: 'date';
  enabled?: boolean;
  dateStep?: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
  defaultValues?: { start: string | null; end: string | null } | null;
};
// ... (similar types for select, multiselect, range)
```

#### Properties

- **isOpen**: Initial panel state (default: false)
- **version**: Schema version (default: "1.0")
- **title**: Panel header title (default: "Filter Layers")
- **layers**: Array of layer configurations for filtering
  - **layerPath** (required): Unique layer path identifier
  - **filterName** (optional): Display name for the layer (if not provided, layer path is used)
  - **enabled**: Whether filtering is enabled for this layer (default: true)
  - **defaultCollapsed**: Default collapsed state for this layer section (default: false)
  - **attributes**: Array of filterable attributes (each attribute must specify one of the four filter types)

**Common attribute properties:**

- **fieldName** (required): Field name from the layer schema
- **displayLabel** (required): Label displayed in the UI
- **filterType** (required): One of: `"select"`, `"multiselect"`, `"range"`, `"date"`
- **enabled**: Whether this filter is enabled (default: true)

**Date filter-specific properties:**

- **dateStep** (optional): Keyboard arrow key increment. Uses calendar-aware stepping. One of: `"second"`, `"minute"`, `"hour"`, `"day"` (default), `"week"`, `"month"`, `"year"`
- **defaultValues** (optional): Object with `start` and `end` date strings (YYYY-MM-DD format)

**Select/Multiselect filter-specific properties:**

- **domain** (optional): Array of objects with:
  - **value** (required): The raw value from the layer (string or number)
  - **label** (required): The display label for this value
- **filterMissingDomainValues** (optional): If true, filter out values not in domain (default: false)
- **searchable** (optional, multiselect only): Shows a search box to filter the checkbox list by label (default: false)

**Range filter-specific properties:**

- **rangeStep** (optional): Keyboard arrow key increment for range slider navigation (default: 1). Useful for large ranges (e.g., 0-100000 with step of 1000) or small/decimal ranges (e.g., 0.0-1.0 with step of 0.01). Must be a positive number.
- **numberFormat** (optional): Display formatting for the slider's value labels, one of `"number"` (default, plain numbers with thousand separators) or `"currency"` (adds a currency symbol and two decimal places). Locale-aware based on the viewer's display language.
- **currency** (optional): [ISO 4217](https://en.wikipedia.org/wiki/ISO_4217) currency code used when `numberFormat` is `"currency"` (e.g., `"CAD"`, `"USD"`, `"JPY"`, `"EUR"`); defaults to `"CAD"`.
- **defaultValues** (optional): Object with `min` and `max` numeric properties

#### Filter Types

1. **Select** - Single-value dropdown
2. **Multiselect** - Multiple-value checkbox list with "All" option
3. **Range** - Numeric min/max range with slider
4. **Date** - Date range picker with start/end dates and calendar-aware keyboard stepping

#### Examples

**Basic Multiselect:**

```json
"corePackagesConfig": [
  {
    "filter-panel": {
      "isOpen": false,
      "title": "Filter Layers",
      "layers": [
        {
          "layerPath": "cities-layer",
          "filterName": "Canadian Cities",
          "enabled": true,
          "defaultCollapsed": false,
          "attributes": [
            {
              "fieldName": "province",
              "displayLabel": "Province",
              "filterType": "multiselect"
            }
          ]
        }
      ]
    }
  }
]
```

**Multiple Filter Types:**

```json
"corePackagesConfig": [
  {
    "filter-panel": {
      "isOpen": false,
      "title": "Population Filters",
      "layers": [
        {
          "layerPath": "population-data",
          "filterName": "Population Data",
          "enabled": true,
          "defaultCollapsed": false,
          "attributes": [
            {
              "fieldName": "city_name",
              "displayLabel": "City",
              "filterType": "select"
            },
            {
              "fieldName": "population",
              "displayLabel": "Population Range",
              "filterType": "range",
              "rangeStep": 10000
            },
            {
              "fieldName": "census_date",
              "displayLabel": "Census Date",
              "filterType": "date"
            }
          ]
        }
      ]
    }
  }
]
```

**Domain Mapping (Custom Labels for Coded Values):**

```json
"corePackagesConfig": [
  {
    "filter-panel": {
      "layers": [
        {
          "layerPath": "land-use",
          "attributes": [
            {
              "fieldName": "use_code",
              "displayLabel": "Land Use Type",
              "filterType": "select",
              "domain": [
                { "value": "RES", "label": "Residential" },
                { "value": "COM", "label": "Commercial" },
                { "value": "AGR", "label": "Agricultural" }
              ],
              "filterMissingDomainValues": true
            }
          ]
        }
      ]
    }
  }
]
```

Domain mapping displays user-friendly labels instead of raw codes. When `filterMissingDomainValues: true`, only features with domain values are shown.

#### Notes

- Layer paths must reference existing layers in the map configuration
- Layer names are optional - if not provided, the layer path will be used as the display name
- Field names must match actual field names in the layer schema
- UI automatically adapts to the map's theme (geo.ca, light, dark)
- Range and date filters are optimized for large datasets
- **Domain mapping**: Use the `domain` property on attributes to display custom labels for coded values. Values are ordered according to the domain array order (not alphabetically). Set `filterMissingDomainValues: true` to hide features with values outside the domain

---

### Complete Package Configuration Example

```json
{
  "map": {
    "basemapOptions": {
      "basemapId": "transport",
      "shaded": true,
      "labeled": true
    },
    "interaction": "dynamic",
    "viewSettings": {
      "projection": 3978,
      "initialView": {
        "zoomAndCenter": [10, [-75.7, 45.4]]
      }
    },
    "listOfGeoviewLayerConfig": [
      {
        "geoviewLayerId": "weather-data",
        "geoviewLayerType": "ogcWms",
        "metadataAccessPath": "https://example.com/wms"
      },
      {
        "geoviewLayerId": "satellite-layer",
        "geoviewLayerType": "esriImage",
        "metadataAccessPath": "https://example.com/arcgis/rest/services/satellite"
      }
    ]
  },

  "navBar": ["zoom", "fullscreen", "home", "drawer"],
  "appBar": {
    "tabs": {
      "core": ["geolocator", "aoi-panel"]
    }
  },
  "footerBar": {
    "tabs": {
      "core": ["legend", "layers", "details", "time-slider"]
    }
  },
  "corePackages": ["swiper"],
  "theme": "geo.ca",
  "corePackagesConfig": [
    {
      "swiper": {
        "orientation": "vertical",
        "layers": [
          { "layerPath": "weather-data", "side": "left" },
          { "layerPath": "satellite-layer", "side": "right" }
        ],
        "keyboardOffset": 20
      }
    }
  ]
}
```

> **Note:** In the example above:
>
> - **Swiper** is configured via `corePackages` and `corePackagesConfig`
> - **Drawer** is enabled by including it in `navBar`
> - **AOI Panel** is enabled by including it in `appBar.tabs.core`
> - **Time Slider** and **GeoChart** are enabled by including them in `footerBar.tabs.core`
> - Each package uses its default configuration file or can be configured through package-specific mechanisms

---

## Complete Examples

### Complex WMS Configuration

```json
{
  "geoviewLayerId": "weather-layers",
  "geoviewLayerType": "ogcWms",
  "geoviewLayerName": "Weather Data",
  "metadataAccessPath": "https://example.com/wms",
  "initialSettings": {
    "visible": true,
    "bounds": [-140, 40, -50, 83],
    "states": {
      "opacity": 0.7,
      "queryable": true
    }
  },
  "listOfLayerEntryConfig": [
    {
      "layerId": "temperature",
      "layerName": "Temperature",
      "initialSettings": {
        "visible": true,
        "minZoom": 0,
        "maxZoom": 10
      }
    },
    {
      "layerId": "precipitation",
      "layerName": "Precipitation",
      "initialSettings": {
        "visible": false
      }
    }
  ]
}
```

---

### Styled GeoJSON Layer

```json
{
  "geoviewLayerId": "styled-features",
  "geoviewLayerType": "GeoJSON",
  "geoviewLayerName": "Styled Features",
  "metadataAccessPath": "/data/features.geojson",
  "initialSettings": {
    "visible": true,
    "states": {
      "opacity": 0.8,
      "queryable": true,
      "hoverable": true
    }
  },
  "listOfLayerEntryConfig": [
    {
      "layerId": "features",
      "layerName": "Features",
      "layerStyle": {
        "styleType": "simple",
        "fillColor": "#4CAF50",
        "strokeColor": "#1B5E20",
        "strokeWidth": 2
      },
      "source": {
        "featureInfo": {
          "queryable": true,
          "nameField": "name",
          "outfields": ["name", "description", "category"]
        }
      }
    }
  ]
}
```

---

### Multi-Layer ESRI Service

```json
{
  "geoviewLayerId": "esri-service",
  "geoviewLayerType": "esriDynamic",
  "geoviewLayerName": "ESRI Service",
  "metadataAccessPath": "https://example.com/MapServer",
  "listOfLayerEntryConfig": [
    {
      "layerId": "group-1",
      "layerName": "Administrative",
      "listOfLayerEntryConfig": [
        {
          "layerId": "0",
          "layerName": "Provinces",
          "initialSettings": {
            "minZoom": 0,
            "maxZoom": 8
          }
        },
        {
          "layerId": "1",
          "layerName": "Cities",
          "initialSettings": {
            "minZoom": 8,
            "maxZoom": 18
          }
        }
      ]
    },
    {
      "layerId": "2",
      "layerName": "Roads",
      "initialSettings": {
        "visible": false,
        "minZoom": 10
      }
    }
  ]
}
```

---

## Best Practices

### 1. Use Unique IDs

Always use unique, descriptive layer IDs:

```json
"geoviewLayerId": "canada-weather-temperature"
```

### 2. Provide Descriptive Names

Use clear, descriptive names:

```json
"geoviewLayerName": "Temperature Forecast"
```

### 3. Set Appropriate Zoom Constraints

Prevent performance issues with zoom constraints:

```json
"initialSettings": {
  "minZoom": 10,
  "maxZoom": 18
}
```

### 4. Use Opacity for Overlays

Make overlay layers semi-transparent:

```json
"initialSettings": {
  "states": {
    "opacity": 0.6
  }
}
```

---

## Validation

GeoView automatically validates configurations:

### Required Fields

- `geoviewLayerId` - Must be provided and unique
- `geoviewLayerType` - Must be a valid layer type
- `metadataAccessPath` - Required for most service-based layers

### Automatic Adjustments

- Invalid opacity values are clamped to 0.0-1.0
- Zoom levels are clamped to 0-23
- Child layers inherit parent initial settings

### Error Handling

Invalid root `geoviewLayerType` values are report-and-skip: `Config.prevalidateGeoviewLayersConfig`
reports `LayerInvalidGeoviewLayerTypeError` through `onErrorCallback` and filters out the layer,
preserving initialization of the basemap, UI and valid layers.

GeoCore duplicate UUIDs receive `:generateId(8)` suffixes. Strip the suffix for the API request
and strict `isValidUUID()` checks, but preserve it in every returned config (including the
merged/prevalidated branch), ordered path and placeholder replacement.
Resolved sub-entry `layerPath` values can be stale: `generateOrderedLayerPaths` must build paths
from the suffixed root `geoviewLayerId`. Initial loading must use the filtered valid configs and
remove just-added ordered paths when `addGeoviewLayer` throws; runtime UUID add replaces its placeholder
when the GV layer registers.

A GeoCore `selectedLayersLayerPath` can be a bare UUID. Rewrite it to the first resolved path
inside `LayerCreatorController.loadListOfGeoviewLayer`, immediately after path generation.
Do not defer this to `MapViewer.#readyMap`: GV sublayers are not registered yet.
The public `getGeoviewLayerByRootId` convenience resolver on LayerDomain/LayerController/LayerApi
is not used for this rewrite; it returns the first exact-root or descendant match, throws
`LayerNotFoundError`, and has an `IfExists` companion returning `undefined`.

VCS package configs come from `response.gcs[].{lang}.packages`.
`UUIDmapConfigReader` uses package-specific extraction (geochart transforms `.layers` and trims;
time-slider passes through). It carries `customListOfLayerEntryConfig` separately from RCS `layers`;
legacy GCS `layers` is unsupported. `GeoCore.createLayerConfigFromUUID` applies the
[list precedence and inline-group override contract](#listoflayerentryconfig-optional).
Name-only inline overrides remain a separate compatibility branch: `layerName` becomes
`geoviewLayerName` and, for a single entry, that entry's name too.

Add Layer initialization preserves a single selected ESRI Feature entry when GeoCore returns a
service-root metadata URL plus a separate layer id. Direct ESRI Feature URLs still require a
numeric layer endpoint (for example, `/FeatureServer/6`).

Adding VCS support requires all three consumption paths: initial load conversion callback,
runtime UUID add, and Add Layer UI state/merge before `addGeoviewLayer`.
The UI must also call `doneAdding()` and show `layers.errorNotLoaded` when conversion fails
before layer creation, so the spinner does not trap the user.
Read merged package config from `mapViewer.mapFeaturesConfig.corePackagesConfig` during registration,
not the possibly stale store snapshot.

Time-slider registration can run first through `tryRegisterLayer` domain events and later
`initTimeSliderPlugin`; skip already registered layers in the latter.
Accept a slider config OR metadata time dimension. Overlay VCS timeDimension on metadata:
configured `rangeItems` wins, otherwise metadata supplies range/validity; preserve the metadata field
unless the configured replacement exists in outfields.

URL validation uses HEAD → OGC GetCapabilities → Range GET file probe on both direct and proxy paths.
Reuse `VALID_FILE_EXTENSIONS`, `VALID_FILE_EXTENSIONS_REGEX` and `VALID_FILE_EXTENSIONS_ACCEPT`
from `constant.ts`. `ConfigApi.guessLayerType` extension regexes must accept query strings
(`(?:$|\?)`), not rely on `endsWith`.

```typescript
try {
  mapViewer.layer.addGeoviewLayer(config);
} catch (error) {
  if (error instanceof LayerMissingGeoviewLayerIdError) {
    console.error('Layer ID is required');
  }
}
```

---

## See Also

- **[Creating Maps](app/config/create-map.md)** - Map initialization and basic configuration
- **[GeoView Layers](app/layers/layers.md)** - Layer concepts and usage
- **[Layer API](app/api/layer-api.md)** - Adding and managing layers
- **[Packages](app/packages/geoview-core-packages.md)** - Geoview packages -specific configuration
- **[Controllers API](app/events/controllers.md)** - Controllers for performing actions
