# Packages

Packages add optional features to the GeoView viewer. Each package is built as a separate script that the viewer loads only when the map configuration lists the package id.

This page lists the packages and explains how to load them. Each package README is the reference for that package: its configuration, properties, examples and API.

## Package Types

**Components** are basic, reusable building blocks that are part of `geoview-core`, such as the legend and the data table.

**Packages** are collections of components that extend the viewer:

- **Core packages** are maintained by the GeoView team in this repository. They are listed in [Core Packages](#core-packages).
- **External packages** are developed outside the GeoView repository. See [JavaScript Package Development](extending/javascript-packages.md).

## Core Packages

| Package id      | Purpose                                               | Add the id to         | Documentation                                                                                                           |
| --------------- | ----------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `about-panel`   | Information panel with Markdown or simple content     | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-about-panel/README.md)   |
| `aoi-panel`     | List of predefined areas of interest to zoom to       | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-aoi-panel/README.md)     |
| `custom-legend` | Legend with a configured order, headers and groups    | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-custom-legend/README.md) |
| `filter-panel`  | Attribute filters for map layers                      | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-filter-panel/README.md)  |
| `stac-browser`  | Browse, search and preview STAC collections and items | `appBar.tabs.core`    | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-stac-browser/README.md)  |
| `geochart`      | Charts built from the features selected on the map    | `footerBar.tabs.core` | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-geochart/README.md)      |
| `time-slider`   | Filters time-aware layers by date                     | `footerBar.tabs.core` | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-time-slider/README.md)   |
| `drawer`        | Drawing, editing and measuring tools                  | `navBar`              | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-drawer/README.md)        |
| `swiper`        | Draggable bar that compares layers side by side       | `corePackages`        | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-swiper/README.md)        |
| `test-suite`    | In-browser automated tests (for testing only)         | `corePackages`        | [README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-test-suite/README.md)    |

## Loading Packages

To load a package, add its id to the map configuration property shown in the **Add the id to** column of the [Core Packages](#core-packages) table. The viewer then loads the package script, `corePackages/geoview-<id>.js`, from the folder that contains `cgpv-main.js`.

Each of these properties is a list that replaces its default list; it is not merged with it. Keep the built-in entries you want in the list along with the package id. This example keeps the default entries and adds one package to each property:

```json
{
  "navBar": ["zoom", "rotation", "fullscreen", "home", "basemap-select", "drawer"],
  "appBar": {
    "tabs": {
      "core": ["geolocator", "legend", "details", "export", "aoi-panel"]
    }
  },
  "footerBar": {
    "tabs": {
      "core": ["layers", "data-table", "time-slider"]
    }
  },
  "corePackages": ["swiper"]
}
```

Put package settings directly in [corePackagesConfig](guide/config/configuration-reference.md#corepackagesconfig-optional), keyed by package id. This is the recommended method. A companion file is only a fallback when the map configuration was loaded from a URL and has no inline entry for that package. Each package README lists its settings.

## Development

- **[Core Package Development](extending/core-packages.md)**: create a TypeScript package in the Rush monorepo (recommended).
- **[Package Management](extending/core-packages.md#package-management)**: install dependencies, build and test packages.
- **[JavaScript Package Development](extending/javascript-packages.md)**: create a vanilla JavaScript package (legacy).

## Related Documentation

- **[Configuration Reference](guide/config/configuration-reference.md#package-configuration)**: package configuration in the map schema
- **[Choose a Public API](reference/api/README.md#choose-a-public-api)**: Public entry points for performing actions
- **[API Reference](reference/api/api.md)**: core API methods
- **[State Management](development/architecture/using-store.md)**: Zustand store architecture

---

**Navigation:** [Main Documentation](README.md) | [API Documentation](reference/api/README.md) | [Layer Documentation](guide/layers/README.md)
