# geoview-stac-browser

## Overview

The STAC Browser package adds a panel to browse, search and preview the collections and items of a [STAC](https://stacspec.org/) (SpatioTemporal Asset Catalog) API on the map.

Features:

- Browse STAC API collections and items
- Filter by collection, temporal extent, spatial extent (map extent) and keyword
- Filter on queryable item properties (CQL2) and sort results, when the server supports it
- Preview item footprints and thumbnails on the map
- View item details, including assets and metadata
- Display COGs and thumbnails as temporary map overlays (not legend layers)
- Zoom to item and collection extents
- Bilingual support (English and French)

## Loading

The package id is `stac-browser`. See [Loading Packages](../../docs/guide/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "stac-browser": { ... } }]` in the map configuration.
2. **File fallback:** Without a `stac-browser` entry, a map loaded with `data-config-url` checks for `<map-config-name>-stac-browser.json` beside the map configuration (for example, `my-map-stac-browser.json` beside `my-map.json`).
3. The default configuration, [default-config-stac-browser.json](./default-config-stac-browser.json), which uses the `https://datacube.services.geo.ca/stac/api` STAC API.

Package settings, such as `stacUrl`, come from one of these sources, never from the bar entry that loads the package. The selected object replaces the default configuration; it is not merged with it, so always include `stacUrl`. The package itself applies the defaults listed in [Properties](#properties) to the optional properties you omit. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console. See [Package Configuration](../../docs/guide/config/configuration-reference.md#package-configuration) for general details.

## Properties

| Property                                   | Type                                                        | Default                                       | Description                                                                                                                                                     |
| ------------------------------------------ | ----------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stacUrl` **required**                     | string                                                      | —                                             | Base URL of the STAC API.                                                                                                                                       |
| `browseEnabled`                            | boolean                                                     | `true`                                        | Enables collection browsing. When `false`, only search mode is available.                                                                                       |
| `defaultMode`                              | `"browse"` or `"search"`                                    | `"browse"`                                    | Initial view. Search is always used when browsing is disabled.                                                                                                  |
| `searchDescription`                        | string                                                      | —                                             | Custom text displayed above the search filters. Hidden when omitted or empty.                                                                                   |
| `collections.include`                      | string[]                                                    | —                                             | Collection IDs to show. All collections are shown when omitted.                                                                                                 |
| `collections.exclude`                      | string[]                                                    | —                                             | Collection IDs to hide.                                                                                                                                         |
| `collections.default`                      | string                                                      | —                                             | Collection opened when the browser starts. When only one collection is allowed, it is opened automatically.                                                     |
| `filters.collections`                      | boolean                                                     | `true`                                        | Enables the collection filter. The filter is shown only when more than one collection is allowed.                                                               |
| `filters.temporal`                         | boolean                                                     | `true`                                        | Enables the temporal extent filter.                                                                                                                             |
| `filters.spatial`                          | boolean                                                     | `true`                                        | Enables the spatial extent filter (current map extent).                                                                                                         |
| `filters.keyword`                          | boolean                                                     | `true`                                        | Enables keyword search. Hidden when the server does not support free-text search.                                                                               |
| `filters.sort`                             | boolean                                                     | `true`                                        | Shows sort controls when the server supports sorting.                                                                                                           |
| `filters.properties`                       | boolean, or array of strings and objects                    | —                                             | `true` shows CQL2 filters for every queryable property; an array allows only the listed properties, in that order. No property filters when omitted or `false`. |
| `filters.properties[].field` **required**  | string                                                      | —                                             | Queryable property name, when an array item is an object.                                                                                                       |
| `filters.properties[].label`               | string                                                      | —                                             | Display label of the property filter.                                                                                                                           |
| `defaults.collections`                     | string[]                                                    | —                                             | Pre-selected collection IDs.                                                                                                                                    |
| `defaults.useMapExtent`                    | boolean                                                     | `false`                                       | Pre-selects **Use current map extent** when spatial filtering is enabled. The extent is read when the user searches.                                            |
| `defaults.containedInExtent`               | boolean                                                     | `false`                                       | Pre-selects **Fully contained in extent**. Applies only when **Use current map extent** is selected.                                                            |
| `defaults.bbox`                            | array of 4 numbers                                          | —                                             | Default bbox `[west, south, east, north]` in EPSG:4326, applied to searches when **Use current map extent** is not selected.                                    |
| `defaults.datetime`                        | string                                                      | —                                             | Default ISO 8601 interval, such as `"1920-01-01T00:00:00Z/.."`. Pre-fills the dates of the temporal filter.                                                     |
| `defaults.limit`                           | number                                                      | `20`                                          | Items per page.                                                                                                                                                 |
| `defaults.sortBy`                          | array of objects                                            | —                                             | Initial sort criteria, applied only when the server supports sorting.                                                                                           |
| `defaults.sortBy[].field` **required**     | string                                                      | —                                             | Field to sort on, such as `"datetime"`.                                                                                                                         |
| `defaults.sortBy[].direction` **required** | `"asc"` or `"desc"`                                         | —                                             | Sort direction.                                                                                                                                                 |
| `itemView.titleField`                      | string                                                      | —                                             | Dot path of the item title field. Without it, or when the field is empty, the title is `properties.title`, then the item `id`.                                  |
| `itemView.summaryFields`                   | array of [field objects](#field-objects)                    | —                                             | Fields shown on the item cards. Without it, the cards show the item date.                                                                                       |
| `itemView.metadataFields`                  | `"all"` or array of [field objects](#field-objects)         | `"all"`                                       | Fields shown in the metadata view. `"all"` shows every item property.                                                                                           |
| `itemView.excludeFields`                   | string[]                                                    | —                                             | Dot paths of fields never shown in the metadata view.                                                                                                           |
| `preview.mode`                             | `"auto"`, `"cog"`, `"thumbnail"` or `"none"`                | `"auto"`                                      | Type of map preview. Previews are map overlays and are never added to the legend.                                                                               |
| `preview.assetPriority`                    | string[]                                                    | `["visual", "overview", "data", "thumbnail"]` | Asset roles or keys used to choose the preview asset, in priority order.                                                                                        |
| `preview.opacity`                          | number, 0 to 1                                              | `1`                                           | Opacity of the preview overlay.                                                                                                                                 |
| `footprintStyles.collection`               | object: `color` (string), `fillOpacity` (number, 0 to 1)    | `{ "color": "#1976d2", "fillOpacity": 0 }`    | Style of the collection extent on the map.                                                                                                                      |
| `footprintStyles.search`                   | object: `color` (string), `fillOpacity` (number, 0 to 1)    | `{ "color": "#FF8C00", "fillOpacity": 0 }`    | Style of the search result footprints on the map.                                                                                                               |
| `actions.zoom`                             | boolean                                                     | `true`                                        | Shows the zoom to item action.                                                                                                                                  |
| `actions.showOnMap`                        | boolean                                                     | `true`                                        | Shows the action that displays an item preview on the map.                                                                                                      |
| `actions.download`                         | boolean                                                     | `true`                                        | Shows the asset download action.                                                                                                                                |
| `actions.copyUrl`                          | boolean                                                     | `true`                                        | Shows the action that copies an asset URL.                                                                                                                      |
| `collectionOverrides.<collectionId>`       | object: `itemView`, `preview`, `actions`, `footprintStyles` | —                                             | Settings for the items of one collection, merged over the package-level settings. See [Collection overrides](#collection-overrides).                            |
| `displayPreview`                           | boolean                                                     | `true`                                        | Main switch for map previews.                                                                                                                                   |
| `isOpen`                                   | boolean                                                     | `false`                                       | Opens the panel when the map loads.                                                                                                                             |
| `version`                                  | string                                                      | —                                             | Version of the configuration schema. The only accepted value is `"1.0"`, which is the value in the default configuration file.                                  |

### Field objects

`itemView.summaryFields` and `itemView.metadataFields` use field objects:

| Property             | Type                                                                        | Default                        | Description                                                                                             |
| -------------------- | --------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `field` **required** | string                                                                      | —                              | Dot path into the STAC item, such as `id`, `collection`, `properties.scale` or `assets.thumbnail.href`. |
| `label`              | string                                                                      | last segment of the field path | Label, as plain text or a translation key.                                                              |
| `format`             | `"text"`, `"date"`, `"datetime"`, `"number"`, `"epsg"`, `"url"` or `"json"` | `"text"`                       | Display format of the value.                                                                            |

### Initial view and spatial defaults

Set `browseEnabled: false` for search-only catalogs. This hides the mode selector and collection-browsing navigation, even if `defaultMode` is `"browse"`. With browsing enabled, `defaultMode: "search"` opens the search form without opening the default collection.

Set `searchDescription` to custom text shown at the top of the search form; omit it or use an empty string to hide it. The value is displayed as provided and is not treated as a translation key.

`defaults.useMapExtent` and `defaults.containedInExtent` pre-select the spatial checkboxes without submitting a search. The current map extent is read when the user searches, so moving the map before searching uses the new extent. Users can change either checkbox; **Clear filters** restores the configured defaults. When `filters.spatial` is `false`, the map extent is not selected.

Fully contained results are filtered in the browser. Each results page checks at most 10 API pages, so a page can show fewer items, or none, while **Next** keeps searching.

`defaults.datetime` pre-fills the start and end dates of the temporal filter; only the date part of each value is used.

### Queryable property filters and sorting

When the STAC API advertises CQL2 JSON and `filters.properties` is enabled, the browser loads the catalog `/queryables` or the selected collections' `/queryables` endpoints. It creates type-aware controls for scalar fields and sends them as a CQL2 JSON `filter` with `filter-lang: cql2-json`. With multiple collections selected, only fields shared by every selected collection are offered. Geometry queryables are omitted; use the map extent control for spatial searches.

`filters.properties: true` exposes every scalar queryable in server order. To limit the UI and set the display order, provide field names or labeled objects. Fields appear in the configured array order; unavailable and geometry fields are skipped:

```json
"filters": {
  "properties": [
    { "field": "scale", "label": "Scale" },
    { "field": "delivery_date", "label": "Delivery date" }
  ]
}
```

Sort controls are shown when the server's conformance classes advertise sorting and `filters.sort` is not `false`. Users choose a field and a direction. The fields come from the server's `/sortables` (catalog or selected collections, keeping only the fields shared by every selected collection); when the server does not publish sortables, the list contains `datetime`, `id` and the queryable fields. The first `defaults.sortBy` entry sets the initial field and direction, for example `[{ "field": "datetime", "direction": "desc" }]`. When the sort controls are hidden, the complete `defaults.sortBy` list is sent with searches.

The STAC `datetime` parameter filters item acquisition time. A service field such as EODMS NAPL's `delivery_date` is separate and should be filtered through queryables (CQL2).

### Collection overrides

`collectionOverrides` is keyed by STAC collection ID. Each override merges over the package-level `itemView`, `preview`, `actions` and `footprintStyles` settings, so collections with different metadata, assets and footprint styles can share a browser:

```json
"collectionOverrides": {
  "NAPL": {
    "itemView": {
      "titleField": "properties.order_key",
      "summaryFields": [
        { "field": "properties.datetime", "label": "Date", "format": "date" },
        { "field": "properties.scale", "label": "Scale", "format": "number" }
      ],
      "metadataFields": "all"
    },
    "preview": { "mode": "thumbnail", "opacity": 0.8 }
  }
}
```

In an override, `footprintStyles.search` falls back to the override's `footprintStyles.collection`. Item footprints shown while browsing a collection or viewing an item use the override's `footprintStyles.collection` style, or orange (`#FF8C00`) without fill when the override does not set it.

## Examples

### Minimal

Browse every collection of a STAC API with the default settings:

```json
{
  "corePackagesConfig": [
    {
      "stac-browser": {
        "stacUrl": "https://datacube.services.geo.ca/stac/api"
      }
    }
  ]
}
```

### Complete

A search-only browser for the EODMS NAPL collection (National Air Photo Library) that searches the current map extent, with property filters, sorting and collection-specific display settings:

```json
{
  "corePackagesConfig": [
    {
      "stac-browser": {
        "stacUrl": "https://eodms-sgdot.nrcan-rncan.gc.ca/search",
        "browseEnabled": false,
        "defaultMode": "search",
        "searchDescription": "Use the geolocator to search within a predefined extent.",
        "collections": { "include": ["NAPL"], "default": "NAPL" },
        "filters": {
          "collections": true,
          "temporal": true,
          "spatial": true,
          "keyword": true,
          "sort": true,
          "properties": [
            "scale",
            { "field": "roll_number", "label": "Roll number" },
            { "field": "delivery_date", "label": "Delivery date" }
          ]
        },
        "defaults": {
          "useMapExtent": true,
          "containedInExtent": true,
          "bbox": [-141, 41.7, -52.6, 83.1],
          "datetime": "1920-01-01T00:00:00Z/..",
          "limit": 50,
          "sortBy": [{ "field": "datetime", "direction": "desc" }]
        },
        "itemView": {
          "summaryFields": [{ "field": "properties.datetime", "label": "Date", "format": "date" }],
          "metadataFields": "all",
          "excludeFields": ["properties.thumbnail"]
        },
        "preview": { "mode": "auto", "assetPriority": ["visual", "overview", "data", "thumbnail"], "opacity": 1 },
        "footprintStyles": {
          "collection": { "color": "#1976d2", "fillOpacity": 0 },
          "search": { "color": "#FF8C00", "fillOpacity": 0.1 }
        },
        "actions": { "zoom": true, "showOnMap": true, "download": true, "copyUrl": true },
        "collectionOverrides": {
          "NAPL": {
            "itemView": {
              "titleField": "properties.order_key",
              "summaryFields": [
                { "field": "properties.datetime", "label": "Date", "format": "date" },
                { "field": "properties.scale", "label": "Scale", "format": "number" },
                { "field": "properties.nts_map", "label": "NTS map" }
              ]
            },
            "preview": { "mode": "thumbnail", "opacity": 0.8 },
            "footprintStyles": { "collection": { "color": "#90CAF9" } }
          }
        },
        "displayPreview": true,
        "isOpen": true,
        "version": "1.0"
      }
    }
  ]
}
```

`defaults.bbox` (approximately Canada) is used when the user clears **Use current map extent**. More configurations are available in the [STAC Browser demo page](../geoview-core/public/templates/demos/stac-browser.html).

## API

The package has no package-specific API or events. Its map operations (footprints, preview overlays, zoom and notifications) go through `mapViewer.controllers.stacBrowserController`, which exists only when the STAC Browser package is configured for the map and is used internally by the panel.

## Notes

- Optional features depend on the server's conformance classes, read from the landing page `conformsTo` list or the `/conformance` endpoint: keyword search needs free-text support, sorting needs sort support and property filters need CQL2 JSON support. When the landing page cannot be read, these features are disabled.
- Searches use `POST /search` and fall back to `GET /search` when the POST request is blocked, for example by a CORS preflight.
- While a search is pending, the filters remain visible with a circular loading indicator. Searches with no matches show "No results" on the filter page; only non-empty results open the results view. The results view always provides a **Back to search** button, including during pagination and on empty result pages, and preserves the entered filter values.
- Item and collection zooms fit their extent in the map area beside the open STAC panel, using its rendered width, without a STAC-specific maximum zoom level (configured map limits still apply). When the panel covers the entire map, zoom uses normal padding instead. **Zoom to search** in the results toolbar restores the visible map extent saved when the search was submitted, without adding a panel offset, even when spatial filtering was off. Pagination and item zoom do not replace that saved extent.
- Previews are temporary OpenLayers overlays, not GeoView layers: they do not appear in the legend or in the layers list. Set `displayPreview: false` or `preview.mode: "none"` to turn them off.
