### Installing GeoView

GeoView is a single script, `cgpv-main.js`, that loads its other files (packages, workers, translations and images) from the same folder. Load it in one of two ways, then add a map container.

#### Option 1 - Use the GeoView CDN (recommended)

Official releases are hosted at `https://viewer-visualiseur.services.geo.ca/apps/GeoView/{VERSION}/`. Always reference a specific version so a new release cannot change your site without testing:

```html
<script src="https://viewer-visualiseur.services.geo.ca/apps/GeoView/2.3.0/cgpv-main.js"></script>
```

#### Option 2 - Host a release on your own web server

Use this option for intranets, offline networks or strict Content Security Policies.

1. Download the release zip file from the [GeoView releases](https://github.com/Canadian-Geospatial-Platform/geoview/releases) page.
2. Extract the full content into a folder served by your web server (for example `/geoview/`). Keep the folder structure; copying `cgpv-main.js` alone does not work.
3. Reference the script from that folder:

```html
<script src="/geoview/cgpv-main.js"></script>
```

Serve the files over HTTP(S). Opening the page from the file system (`file://`) blocks the packages and workers that GeoView loads at runtime.

**Note:** The bundle at `https://canadian-geospatial-platform.github.io/geoview/public/cgpv-main.js` is a development preview built from the `develop` branch. It changes with every merge and shows a `-dev.<hash>` version suffix; do not use it in production.

#### Minimal page

Add a `<div>` with the `geoview-map` class, load the script once, then call `cgpv.init()` to render the maps:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My GeoView map</title>
  </head>
  <body>
    <div
      id="mapOne"
      class="geoview-map"
      style="height: 100vh;"
      data-lang="en"
      data-config="{ 'map': { 'interaction': 'dynamic', 'viewSettings': { 'projection': 3978 }, 'basemapOptions': { 'basemapId': 'transport', 'shaded': true, 'labeled': true } } }"
    ></div>

    <script src="https://viewer-visualiseur.services.geo.ca/apps/GeoView/2.3.0/cgpv-main.js"></script>
    <script>
      cgpv.init();
    </script>
  </body>
</html>
```

The sections below describe the map container attributes and the programmatic approach in detail.

#### Host-page font size

GeoView text sizes are independent of the host page's root font size and follow the user's browser
default. Set the host's root font size **before the first map initializes**: GeoView calibrates once
per document and does not change the host's root styles. This guarantee applies to calibrated GeoView
themes, not standalone components using a plain external MUI theme. See [typography](app/ui/theming.md#typography).

### Creating Maps in GeoView

There are two main approaches to create maps in GeoView:

1. **Declarative approach**: Using HTML div elements with special attributes
2. **Programmatic approach**: Using the `createMapFromConfig` API method

**IMPORTANT NOTE**
If you are using a framework to inject the cgpv-main.js script dynamically, you may end up with multiples version of cgpv window object and React version. If this happen you will have a console log that says **'Multiple instances of cgpv loaded. Make sure you only inject cgpv-main.js once.'**
If this happens, try to resolve the issue by injection cgpv script only one or unmount it properly betweeen the calls.

#### Declarative Approach (Using HTML)

When you call `cgpv.init()`, it scans the DOM for elements that are intended to host GeoView maps. It initializes all GeoView maps found in the DOM. Call this after registering your event handlers.

Specifically, it looks for `<div>` elements with the `geoview-map` class that identify them as GeoView map containers.

**Typical requirements for a GeoView map container:**

- The element is a `<div>`.
- It has the class attribute value `geoview-map`.
- It may include additional attributes such as `data-config`, `data-config-url`, `data-lang`, `data-footer-height`, `data-geocore-keys`, or `data-shared` to specify map configuration, language, footer height, GeoCore layers, or shared state.
- The `data-config` has precedence over `data-config-url` if both are provided.

**Example:**

```html
<div
  id="myMap"
  class="geoview-map"
  data-lang="en"
  data-config-url="path/to/config.json"
  data-footer-height="50vh"
  style="width: 100%; height: 400px;"
></div>
```

**How it works:**

- `cgpv.init()` finds all such elements in the DOM.
- For each, it reads the configuration and initializes a map viewer instance inside the div.
- The initialization process uses the provided attributes to determine map settings, language, and data sources.
- When the container has an explicit CSS height, that height applies to the full collapsed GeoView viewer. If a footer bar is configured, the collapsed footer header is included in that height; only expanded footer panel content may make the viewer taller.

**Tip:**
Make sure your map container divs are present in the DOM before calling `cgpv.init()`, and that they have the required attributes for your use case.

#### Configuration Attributes

GeoView maps can be configured using several HTML attributes:

##### `data-config`

The `data-config` attribute allows you to specify the map configuration directly as a JSON string. The value must follow the [map configuration schema](app/config/configuration-reference.md): settings live under `map`, and `basemapOptions` and `viewSettings` are required.

```html
<div
  id="myMap"
  class="geoview-map"
  data-lang="en"
  data-config='{"map":{"interaction":"dynamic","viewSettings":{"projection":3857,"initialView":{"zoomAndCenter":[4,[-100,60]]}},"basemapOptions":{"basemapId":"osm","shaded":false,"labeled":false}}}'
  style="width: 100%; height: 400px;"
></div>
```

##### `data-config-url`

The `data-config-url` attribute specifies a URL to a JSON configuration file. This is useful for larger configurations or when you want to reuse the same configuration across multiple maps.

```html
<div
  id="myMap"
  class="geoview-map"
  data-lang="en"
  data-config-url="configs/map-config.json"
  style="width: 100%; height: 400px;"
></div>
```

The JSON file should have the same structure as the inline `data-config` value.

#### `data-footer-height`

The `data-footer-height` attribute allows for manually setting the expanded footer panel height so that it is not default 600px or the same height as the map. The value can be any css height value although pixels (px) and view height (vh) are recommended. This attribute does not set the height of the collapsed footer header; the collapsed header is automatically accounted for inside the map container's explicit height.

```html
<div
  id="myMap"
  class="geoview-map"
  data-lang="en"
  data-footer-height="450px"
  data-config-url="configs/map-config.json"
  style="width: 100%; height: 400px;"
></div>
```

##### `data-geocore-keys`

The `data-geocore-keys` attribute allows you to inject GeoCore layers by UUID directly on the div element, without including them in the main configuration object. Multiple UUIDs are separated by commas.

```html
<div
  id="myMap"
  class="geoview-map"
  data-lang="en"
  data-geocore-keys="12acd145-626a-49eb-b850-0a59c9bc7506,ccc75c12-5acc-4a6a-959f-ef6f621147b9"
  data-config-url="configs/map-config.json"
  style="width: 100%; height: 400px;"
></div>
```

The specified GeoCore layers are appended to any layers already defined in `data-config` or `data-config-url`.

##### `data-shared`

When set, the map will load configuration from URL parameters if they are present. This is especially useful for sharing specific map views or configurations via links.

> **Demo:** [demo-share.html](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/public/templates/demos-specific/demo-share.html)

When `data-shared` is used together with `data-config` or `data-config-url`, the base configuration from those attributes is preserved, and URL parameters selectively override specific properties:

- **Projection** (`p`) — overrides `viewSettings.projection`
- **Zoom and center** (`z`, `c`) — overrides `viewSettings.initialView.zoomAndCenter`
- **Basemap options** (`b`) — overrides `basemapOptions`
- **Layers** (`keys`) — **appended** to existing config layers, not replaced

```html
<div
  id="myMap"
  class="geoview-map"
  data-lang="en"
  data-shared
  style="width: 100%; height: 400px;"
></div>
```

With this setup, you can share a link with URL parameters to load a specific map configuration.

Example URL with parameters:

```text
https://example.com/geoview/default-config.html?p=3857&z=4&c=-100,40&b=id:transport,s:off,l:on&i=dynamic&keys=12acd145-626a-49eb-b850-0a59c9bc7506,ccc75c12-5acc-4a6a-959f-ef6f621147b9
```

Supported URL parameters:

| Parameter | Description                               | Example Values                                                              |
| --------- | ----------------------------------------- | --------------------------------------------------------------------------- |
| `z`       | Zoom level                                | `4`                                                                         |
| `p`       | Projection code                           | `3857`, `3978`                                                              |
| `c`       | Center coordinates [longitude, latitude]  | `-100,40`                                                                   |
| `b`       | Basemap options                           | `id:transport,s:off,l:on`                                                   |
| `i`       | Interaction type                          | `dynamic`, `static`                                                         |
| `keys`    | GeoCore layer UUID keys (comma separated) | `12acd145-626a-49eb-b850-0a59c9bc7506,ccc75c12-5acc-4a6a-959f-ef6f621147b9` |
| `v`       | Schema version                            | `1.0`                                                                       |

**How it works:**

1. When the page loads with URL parameters, the app looks for map elements with the `geoview-map` class
2. For each map found, it checks if the element has `data-shared`
3. If `data-shared` is present, the map will load the configuration from the URL parameters
4. If multiple maps on the page have `data-shared`, all of them will use the same URL parameters configuration

#### Configuration Structure

The configuration object (whether provided via `data-config` or `data-config-url`) follows the general structure provided by the [geoview-core/schema.json](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/schema.json) file.

For detailed configuration options, refer to the GeoView configuration documentation or example configuration files in the project.

#### Programmatic Approach (Using createMapFromConfig)

You can also create maps programmatically using the `createMapFromConfig` method from the API. This is useful when you need to create maps dynamically or when you want more control over the creation process.

> **Full API Reference:** [API — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/API.html)

**Important Note:** The div MUST NOT have a `geoview-map` class. If it does, an `InitMapWrongCallError` will be thrown. The class is added automatically by the framework.

**Example Usage:**

```typescript
// Create a div element
const mapDiv = document.createElement('div');
mapDiv.id = 'dynamicMap';
document.body.appendChild(mapDiv);

// Configuration can be a JSON string or a URL to a config file
const mapConfig = JSON.stringify({
  // Your map configuration
});

// Create the map (awaits map ready by default)
const mapViewer = await cgpv.api.createMapFromConfig(
  'dynamicMap',
  mapConfig,
  500,
);
console.log('Map created successfully:', mapViewer.mapId);

// Or without waiting for map ready
const mapViewer2 = await cgpv.api.createMapFromConfig(
  'dynamicMap2',
  mapConfig,
  500,
  false,
);
```

**When to use this approach:**

- When you need to create maps dynamically at runtime
- When you want to load different configurations based on user actions
- When you need to manage the lifecycle of maps programmatically

#### Initialization Events

```typescript
// Register a handler when the map is initialized
cgpv.onMapInit((mapViewer) => {
  // This callback is executed when map is init. The layers have NOT been registered yet at this time.
  // If you want to track ALL status changes for ANY particular layer, use:
  // `mapViewer.layer.onLayerStatusChanged()`
  console.log('Map initialized:', mapViewer.mapId);

  // Listen to ANY/ALL layer status at ANY time (generic event catcher)
  mapViewer.layer.onLayerStatusChanged((sender, payload) => {
    console.log(
      `LayerApi: ${payload.config.layerPath} (generic event) status changed to ${payload.status}`,
    );
  });
});

// Register a handler when the map is ready for interaction
cgpv.onMapReady((mapViewer) => {
  // This callback is executed when map is ready / ALL layers have at least been registered.
  // NOTE: layers may still be processing or loading at the time this event is triggered(!)
  console.log('Map ready for interaction:', mapViewer.mapId);

  // When your code needs every layer loaded, listen to the MapViewer event
  mapViewer.onMapLayersLoaded(() => {
    console.log('All layers loaded:', mapViewer.mapId);
  });
});
```

These events are important for proper initialization sequencing:

- `onMapInit` — Fires when the map object is first initialized, but before layers are processed
- `onMapReady` — Fires when the map is ready for interaction; its layers are registered but may still be processing or loading
- `mapViewer.onMapLayersLoaded` — Fires when every layer has reached the `loaded` status

`cgpv.onMapInit` and `cgpv.onMapReady` each keep one callback (a second call replaces the first), apply to the maps rendered by `cgpv.init()`, and must be set before `cgpv.init()` runs. Maps created with `cgpv.api.createMapFromConfig()` do not use them. See [cgpv](app/api/cgpv.md#typical-usage) for the rules and [Map Events](app/events/map-events.md#lifecycle-events) for the full lifecycle.

### Accessing a Created Map

> **Full API Reference:** [API — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/API.html)

The `cgpv.api.maps` property is private. Use the following methods to access and interact with maps:

```typescript
// Get a list of all active map IDs
const mapIds = cgpv.api.getMapViewerIds(); // string[]

// Check if a map exists
const exists = cgpv.api.hasMapViewer('Map1'); // boolean

// Get a map viewer by ID (throws MapViewerNotFoundError if not found)
const mapViewer = cgpv.api.getMapViewer('Map1');

// Add a GeoCore layer by UUID. The optional second argument is a JSON string of
// layer entry overrides (for example, '[{"layerName":"My layer"}]').
await mapViewer.layer.addGeoviewLayerByGeoCoreUUID('12acd145-626a-49eb-b850-0a59c9bc7506');

// Get a map viewer asynchronously (waits until available)
const sameMapViewer = await cgpv.api.getMapViewerAsync('Map1');

// Delete a map instance
// deleteContainer: true removes the div from the DOM, false keeps it for reuse
await cgpv.api.deleteMapViewer('Map1', false);
```
