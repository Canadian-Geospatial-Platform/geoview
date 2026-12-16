# Configuration Documentation

This section contains comprehensive documentation for configuring GeoView maps.

## 📚 Documentation Files

### Getting Started

- **[Creating Maps](app/config/create-map.md)** - How to create maps using declarative (HTML) and programmatic approaches
  - Declarative approach with `data-` attributes
  - Programmatic approach with `createMapFromConfig()`
  - Map initialization and configuration loading
  - HTML attribute reference

- **[Configuration Reference](app/config/configuration-reference.md)** - Complete configuration schema and options
  - Map configuration properties
  - Shared layer configuration structure; see the [Layers guide](app/layers/layers.md) for layer types and examples
  - UI component settings (appBar, footerBar, navBar)
  - Core package configuration

## 🗺️ Quick Start

### Declarative Approach (HTML)

```html
<div
  id="mapId"
  class="geoview-map"
  data-lang="en"
  data-config-url="./path/to/config.json"
></div>

<script>
  cgpv.init();
</script>
```

### Programmatic Approach (JavaScript)

```javascript
const mapConfig = JSON.stringify({
  map: {
    interaction: 'dynamic',
    viewSettings: {
      projection: 3978,
      initialView: {
        zoomAndCenter: [4, [-95, 60]],
      },
    },
    basemapOptions: {
      basemapId: 'transport',
      shaded: false,
      labeled: true,
    },
    listOfGeoviewLayerConfig: [
      // Layer configurations...
    ],
  },
});

await cgpv.api.createMapFromConfig('mapId', mapConfig);
```

## 🔍 Common Configuration Tasks

| Task                    | Documentation                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Create a basic map      | [Creating Maps - Declarative Approach](app/config/create-map.md#declarative-approach-using-html)                  |
| Use programmatic API    | [Creating Maps - Programmatic Approach](app/config/create-map.md#programmatic-approach-using-createmapfromconfig) |
| Configure basemap       | [Configuration Reference - Basemap Options](app/config/configuration-reference.md#basemapoptions-required)        |
| Add layers              | [Configuration Reference - Layer Config](app/config/configuration-reference.md#listofgeoviewlayerconfig-optional) |
| Configure UI components | [Configuration Reference - UI Components](app/config/configuration-reference.md#navbar-optional)                  |
| Set up packages         | [Configuration Reference - Core Packages](app/config/configuration-reference.md#corepackages-optional)            |

## 📋 Configuration Schema

The configuration follows a hierarchical structure. Properties are listed in **canonical order** as defined in [`schema-default-config.json`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/schema-default-config.json). This order should be followed in all config files for consistency.

```text
Config
├── configMeta
├── map
│   ├── interaction
│   ├── viewSettings (projection, zoom, center, rotation, homeView)
│   ├── basemapOptions
│   ├── highlightColor
│   ├── overlayObjects
│   ├── listOfGeoviewLayerConfig[]
│   └── extraOptions
├── components[]
├── overviewMap
├── navBar (controls)
├── appBar (tabs)
├── footerBar (tabs)
├── corePackages[]
├── globalSettings
├── serviceUrls
├── theme
├── corePackagesConfig[]
└── externalPackages[]
```

## 🔗 Related Documentation

- **[Layer API](app/api/layer-api.md)** - Programmatically managing layers
- **[Packages](app/packages/README.md)** - Available packages, how to load them, and links to their configuration
- **[API Reference](app/api/api.md)** - Core API methods
- **[Layers Guide](app/layers/layers.md)** - Understanding layer types

---

**Navigation:** [Main Documentation](README.md) | [API Documentation](app/api/README.md) | [Packages](app/packages/README.md)
