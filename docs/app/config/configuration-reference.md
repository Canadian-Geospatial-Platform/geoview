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
| 1     | `interaction`              | No       | Map interaction mode                 |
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
  viewSettings: TypeViewSettings;
  basemapOptions: TypeBasemapOptions;

  // Optional
  interaction?: TypeInteraction;
  highlightColor?: TypeHighlightColors;
  overlayObjects?: TypeOverlayObjects;
  listOfGeoviewLayerConfig?: TypeListOfGeoviewLayerConfig;
  extraOptions?: object; // OpenLayers map options
}
```

### Map Properties

#### interaction (Optional)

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
  projection?: TypeValidMapProjectionCodes;
}

TypeMapViewSettings: {
  zoomAndCenter?: [number, [number, number]];
  extent?: Extent;
  layerIds?: string[];
}
```

**Properties:**

- **projection** (Optional): EPSG projection code (default: 3978). An unsupported code falls back to 3978.
  - `3978` - Canada Lambert Conformal Conic
  - `3857` - Web Mercator
  - `3573` - North Pole LAEA Canada

- **initialView** (Optional): Settings for the initial view for map
  - **zoomAndCenter**: [zoom, [longitude, latitude]] format. The center is always in longitude/latitude, whatever the projection. Zoom domain = [0..28], Longitude domain = [-180..180], Latitude domain = [-90..90]
  - **extent**: [minX, minY, maxX, maxY] extent coordinates, in longitude/latitude or in the map projection (detected automatically)
  - **layerIds**: Geoview layer ID(s) or layer path(s) to use as initial map focus. If empty, will use all layers
- **homeView** (Optional): Settings for the home nav bar button (same structure as initialView)

- **enableRotation** (Optional): Enable rotation. If false, rotation is constrained to zero and the rotation control is hidden (default: true).

- **rotation** (Optional): The initial rotation for the view in **degrees** (positive rotation clockwise, 0 means North). Will be converted to radians by the viewer. Domain = [-360..360] (default: 0)

- **initialClickCoordinate** (Optional): Queries features at `[longitude, latitude]` after the layers load. The Details panel opens unless `appBar` or `footerBar` sets `selectedTab`; selecting a tab does not skip the query.

- **maxExtent** (Optional): The extent that constrains the view, as [minLongitude, minLatitude, maxLongitude, maxLatitude] in longitude/latitude whatever the projection. Default for EPSG:3978: [-150, -10, -30, 90]; for EPSG:3857: [-180, -85.05112877980659, 180, 85.05112877980659]. Ignored for EPSG:3573, which uses the projection extent.

- **minZoom** (Optional): The minimum zoom level used to determine the resolution constraint. Domain = [0..20] (default: 0)

- **maxZoom** (Optional): The maximum zoom level used to determine the resolution constraint. Domain = [0..20] (default: 20)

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

Non-interactive objects to add to the map. Only point markers are supported.

```typescript
overlayObjects?: {
  pointMarkers?: Record<string, TypePointMarker[]>; // Key = marker group name
};

TypePointMarker = {
  id: string; // Unique within its group
  coordinate: [number, number];
  color?: string; // Default: "green"
  opacity?: number; // 0 to 1, default: 1
  projectionCode?: number; // EPSG code of the coordinate, default: 4326
};
```

**Example:**

```json
"overlayObjects": {
  "pointMarkers": {
    "cities": [{ "id": "ottawa", "coordinate": [-75.6972, 45.4215], "color": "#FF0000" }]
  }
}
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

**Default:** `{}`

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

- `hideOnZoom` - The overview map is shown only when the map zoom is greater than this value; 0 means always shown (range: 0-10, default: 0). The overview map is also hidden when the map is smaller than 700 x 361 pixels.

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

**Default:** `["zoom", "rotation", "fullscreen", "home", "basemap-select"]`

**Example:**

```json
"navBar": ["zoom", "fullscreen", "home", "drawer"]
```

> **Note:** The `"drawer"` option requires the Drawer package. See [Package Configuration](#package-configuration) for its README and package loading details.

---

#### appBar (Optional)

Configuration for app bar tabs.

```typescript
appBar?: {
  tabs: {
    core: TypeValidAppBarCoreProps[];
  };
  selectedTab?: TypeValidAppBarCoreProps;
  selectedLayersLayerPath?: string;
  selectedDetailsLayerPath?: string;
  selectedDataTableLayerPath?: string;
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

- **selectedTab** (Optional): The initially selected tab. Its panel opens at map load. Any tab except `"export"`

- **selectedLayersLayerPath** (Optional): Layer path for layers tab selection

- **selectedDetailsLayerPath** (Optional): Selects a layer in Details without querying features. For results on load, also set `map.viewSettings.initialClickCoordinate` to a point on a queryable feature of that layer.

- **selectedDataTableLayerPath** (Optional): Layer path for data table tab selection

**Default:** `{ tabs: { core: ["geolocator", "legend", "details", "export"] } }`

**Example:**

```json
"appBar": {
  "tabs": {
    "core": ["about-panel", "geolocator", "export", "aoi-panel", "custom-legend"]
  },
  "selectedTab": "geolocator"
}
```

> **Note:** Tabs provided by packages, including `"aoi-panel"`, `"custom-legend"`, `"filter-panel"` and `"stac-browser"`, require the corresponding package. See [Package Configuration](#package-configuration) for loading details and README links.

> **Note:** Several panels (`legend`, `layers`, `details`, `data-table`, `guide`) are valid in both `appBar` and `footerBar`. If the same panel is declared in **both** bars, the viewer keeps the **app bar** occurrence, removes the duplicate from the **footer bar**, and shows a warning naming the removed panel(s). Declare each panel in only one bar to avoid this.

---

#### footerBar (Optional)

Configuration for footer bar tabs.

```typescript
footerBar?: {
  tabs: {
    core: TypeValidFooterBarTabsCoreProps[];
    custom?: TypeFooterBarTabsCustomProps[];
  };
  selectedTab?: TypeValidFooterBarTabsCoreProps | string; // A core tab or a custom tab id
  selectedLayersLayerPath?: string;
  selectedDetailsLayerPath?: string;
  selectedDataTableLayerPath?: string;
  selectedTimeSliderLayerPath?: string;
  selectedGeochartLayerPath?: string;
};

TypeValidFooterBarTabsCoreProps = "legend" | "layers" | "details" | "data-table" | "time-slider" | "geochart" | "guide";

TypeFooterBarTabsCustomProps = {
  id: string;
  label?: string;
  contentHTML?: string;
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
  - **custom** (Optional): Array of custom tab definitions (`id` required; `label` and `contentHTML` default to empty)

- **selectedTab** (Optional): The initially selected tab. It expands the footer at map load. Use a core tab or a custom tab `id`

- **selectedLayersLayerPath** (Optional): Layer path for layers tab selection

- **selectedDetailsLayerPath** (Optional): Selects a layer in Details without querying features. For results on load, also set `map.viewSettings.initialClickCoordinate` to a point on a queryable feature of that layer.

- **selectedDataTableLayerPath** (Optional): Layer path for data table tab selection

- **selectedTimeSliderLayerPath** (Optional): Layer path for time slider tab selection

- **selectedGeochartLayerPath** (Optional): Selects a layer in GeoChart without querying features. To populate its chart on load, also set `map.viewSettings.initialClickCoordinate` to a point on a queryable feature of that layer. Set `footerBar.selectedTab` to `"geochart"` to open the Chart tab.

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

> **Note:** The `"time-slider"` and `"geochart"` tabs require their respective packages. See [Package Configuration](#package-configuration) for loading details and README links.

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

> **Note:** Other packages are loaded through their respective `appBar`, `footerBar` or `navBar` entries. See [Package Configuration](#package-configuration) for the package loading table and README links.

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
  - **Default:** `"long"`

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

**Recommended:** Put core package settings directly in the map configuration, in a `corePackagesConfig` array entry keyed by the package id. This configures a package; it does not load it. See [Package Configuration](#package-configuration) for where to enable each package.

```typescript
corePackagesConfig?: TypeCorePackagesConfig;
```

For example, this map configuration excerpt enables Swiper and sets its options inline:

```json
{
  "corePackages": ["swiper"],
  "corePackagesConfig": [
    {
      "swiper": {
        "orientation": "vertical",
        "layers": [{ "layerPath": "ee1580ab-a23d-4f86-a09b-79763677eb47", "side": "left" }]
      }
    }
  ]
}
```

**File fallback:** Only if that package has no inline entry and the map configuration was loaded from a URL does GeoView look for `<map-config-name>-<package-id>.json` in the same directory (for example, `my-map-swiper.json` beside `my-map.json`). The file contains just the package settings, not the `corePackagesConfig` wrapper. GeoView uses one source, not a merge; if neither provides settings, it uses the package defaults.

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
  serviceDateFormatIdentify?: string;
  serviceDateTimezone?: string;
  serviceDateTemporalMode?: 'calendar' | 'instant';
  displayDateFormat?: { en: string; fr: string };
  displayDateFormatShort?: { en: string; fr: string };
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

#### displayDateFormat (Optional)

Localized Day.js formats for dates shown in Details, the data table and other layer UI. When omitted, the layer uses its metadata-derived display format when available.

```typescript
displayDateFormat?: { en: string; fr: string };
```

Use `YYYY-MM-DD` for date only, `YYYY` for year only, or `MMM YYYY` for month and year. Square brackets escape literal text in Day.js; they do not hide date components.

**Example:**

```json
"displayDateFormat": { "en": "MMM D, YYYY", "fr": "D MMM YYYY" }
```

---

#### displayDateFormatShort (Optional)

Localized Day.js formats for compact labels, such as Time Slider marks. Falls back to the metadata short format, then to `displayDateFormat`.

```typescript
displayDateFormatShort?: { en: string; fr: string };
```

**Example:**

```json
"displayDateFormatShort": { "en": "YYYY", "fr": "YYYY" }
```

---

#### isTimeAware (Optional)

Controls automatic Time Slider registration from the layer's time metadata. Setting it to `true` does not create a time dimension.

```typescript
isTimeAware?: boolean;
```

**Default:** `true` when the resolved layer configuration omits it. GeoCore records can supply their own value.

Set it to `false` to opt out of metadata-based registration. Explicit Time Slider configuration can still register the layer; see [Plugin Config Override](../../programming/time-dimension.md#plugin-config-override).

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

These optional settings belong on the root GeoView layer configuration, not on individual layer entries or the Time Slider package.

### Properties

| Property                                                     | Purpose                                                                                   |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| [`isTimeAware`](#istimeaware-optional)                       | Controls automatic slider registration from metadata.                                     |
| [`serviceDateFormat`](#servicedateformat-optional)           | Date format for service query values that are not epoch timestamps or standard ISO dates. |
| `serviceDateFormatIdentify`                                  | Date format for the service identify endpoint.                                            |
| `serviceDateTimezone`                                        | IANA time zone of service date values when they are not UTC or epoch timestamps.          |
| `serviceDateTemporalMode`                                    | `calendar` for calendar dates, or `instant` for moments in time.                          |
| [`displayDateFormat`](#displaydateformat-optional)           | Localized Day.js formats for general date labels.                                         |
| [`displayDateFormatShort`](#displaydateformatshort-optional) | Localized Day.js formats for compact labels.                                              |

### Example

This configures a layer's date handling; it does not load the Time Slider package.

```json
{
  "geoviewLayerId": "weather-forecast",
  "geoviewLayerType": "ogcWms",
  "geoviewLayerName": "Weather Forecast",
  "metadataAccessPath": "https://example.com/wms",
  "isTimeAware": true,
  "serviceDateTemporalMode": "instant",
  "displayDateFormat": { "en": "MMM D, YYYY HH:mm", "fr": "D MMM YYYY HH:mm" },
  "displayDateFormatShort": { "en": "MMM D", "fr": "D MMM" },
  "listOfLayerEntryConfig": [
    {
      "layerId": "temperature",
      "layerName": "Temperature"
    }
  ]
}
```

See [Time Dimension Architecture](../../programming/time-dimension.md) for metadata parsing, range types, handle modes and filter behavior. The [Time Slider README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-time-slider/README.md#configuration) owns package settings and examples; [Loading Packages](../packages/README.md#loading-packages) explains how to enable it.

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

GeoView packages are enabled through the map configuration property shown below. Each package README is the source of truth for its configuration options, defaults and examples. See [Loading Packages](app/packages/README.md#loading-packages) for how to add a package id to these properties.

| Package                     | Loaded through        | Configuration guide                                                                                                                   |
| --------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `about-panel`               | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-about-panel/README.md#configuration)   |
| `aoi-panel`                 | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-aoi-panel/README.md#configuration)     |
| `custom-legend`             | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-custom-legend/README.md#configuration) |
| `drawer`                    | `navBar`              | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-drawer/README.md#configuration)        |
| `filter-panel`              | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-filter-panel/README.md#configuration)  |
| `geochart`                  | `footerBar.tabs.core` | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-geochart/README.md#configuration)      |
| `stac-browser`              | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-stac-browser/README.md#configuration)  |
| `swiper`                    | `corePackages`        | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-swiper/README.md#configuration)        |
| `test-suite` (testing only) | `corePackages`        | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-test-suite/README.md#configuration)    |
| `time-slider`               | `footerBar.tabs.core` | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-time-slider/README.md#configuration)   |

Configure these packages inline with [corePackagesConfig](#corepackagesconfig-optional). That section also explains when GeoView looks for a companion file instead.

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
- **[Packages](app/packages/README.md)** - Package list, loading, and links to each package README
- **[Controllers API](app/events/controllers.md)** - Controllers for performing actions
