# GeoView API Reference

Guides for using the GeoView API. These pages focus on access patterns and common workflows; use the [TypeDoc reference](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/) for complete class, member, and method details.

## Choose a Public API

Applications should use GeoView's public APIs to perform actions. Per-map controllers coordinate those actions internally; their method details and responsibilities are not duplicated here.

| Need                                    | Public entry point                                                                                                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read or change map state                | [MapViewer API](reference/api/map-viewer-api.md) and [MapViewer TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html) |
| Add, query, or change layers            | [Layer API](reference/api/layer-api.md) and [LayerApi TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/LayerApi.html)            |
| Respond to map, layer, or query changes | [Event System](reference/events/event-system.md) and its [event catalogs](reference/events/README.md)                                                                       |
| Use package-specific operations         | The relevant package README and its linked TypeDoc reference (see [Package APIs](#package-apis))                                                                            |

Use the `MapViewer` and `LayerApi` facades from application code. Core and package developers who need controller hooks or internal coordination patterns should follow [Controller Architecture](development/architecture/controller-architecture.md).

## Core API

- **[API Entry Points](reference/api/api.md)** - Main API functions (createMapFromConfig, getMapViewer, etc.)
- **[CGPV Global Object](reference/api/cgpv.md)** - Global cgpv object and initialization
- **[Accessing Types](reference/api/accessing-types.md)** - Importing and accessing GeoView TypeScript types

## Map Viewer API

- **[MapViewer API](reference/api/map-viewer-api.md)** - MapViewer instance methods and properties

## Layer Management

- **[Layer API](reference/api/layer-api.md)** - Layer management (add, remove, configure layers)

## Geometry Operations

- **[Geometry API](reference/api/geometry-api.md)** - Drawing and managing geometries (polylines, polygons, markers)

## Utilities

- **[API Utilities](reference/api/utilities.md)** - Utility functions (core, geo, projection, date)

## Package APIs

- **Swiper**: the package README documents the swiper plugin facade and advanced controller operations. See its [API section](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-swiper/README.md#api) and the [SwiperController TypeDoc reference](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/SwiperController.html).
- **Geochart**: the [README API section](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-geochart/README.md#api) documents plugin access, chart operations, and state. The package does not emit package-specific events.

## For Core and Package Developers

- [Controller Architecture](development/architecture/controller-architecture.md) - controller responsibilities, lifecycle, and access patterns
- [Event Helper](development/architecture/event-helper.md) - event subscription and implementation conventions

## Related Documentation

- [Layers Overview](guide/layers/layers.md) - Layer types and concepts
- [Event System](reference/events/event-system.md) - Event handling and delegates
- [Creating Maps](guide/config/create-map.md) - How to create and configure maps
