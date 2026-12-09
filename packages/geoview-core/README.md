# geoview-core

geoview-core is the main GeoView package. It manages the core viewer functionalities, including:

- An [API](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/api) that is exported to be used by internal and external packages
  - APIs to manage [events](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/api/events)
  - APIs to manage [plugins (packages)](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/api/plugin)
  - APIs to control maps
- Main rendering of maps and [core](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/core) components
- Layers and [Geospatial](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/geo) functionalities
- [User Interface](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/ui) elements

## The viewer is the loader

As GeoView is a **Rush monorepo**, it needs one **starter project** (an app). **geoview-core** is the starter project that manages all internal packages. It uses **webpack** to compile, build and bundle the viewer and the packages. Build and serve it from the repository root with `rush install`, `rush build` and `rush serve`; see [Building the project](../../README-DEV.md#building-the-project).

## Documentation

- [GeoView documentation](../../docs/README.md): API, configuration, events, layers, packages and developer guides
- [GeoView README](../../README.md): project overview
- [Contributing guide](../../CONTRIBUTING.md): development setup, commits and style guide
