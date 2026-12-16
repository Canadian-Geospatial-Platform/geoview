# geoview-aoi-panel

## Overview

The Area of Interest (AOI) package adds an app-bar panel that lists predefined areas of the map as cards. Selecting a card zooms the map to the area and highlights it. Use it to guide users to places they should look at, for example in environmental studies, urban planning or resource management.

Features:

- One card per area, in configuration order, with a title and an optional thumbnail image
- Animated zoom to the area, no closer than zoom level 14, fitted into the part of the map not covered by the panel; the panel stays open
- A temporary outline of the area, removed after 5 seconds
- Extents in longitude/latitude, projected to the map projection automatically

## Loading

The package id is `aoi-panel`. See [Loading Packages](../../docs/guide/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "aoi-panel": { ... } }]` in the map configuration.
2. **File fallback:** Without an `aoi-panel` entry, a map loaded with `data-config-url` checks for `<map-config-name>-aoi-panel.json` beside the map configuration (for example, `my-map-aoi-panel.json` beside `my-map.json`).
3. The default configuration, [default-config-aoi-panel.json](./default-config-aoi-panel.json), which has an empty `aoiList`.

The selected object replaces the default configuration; it is not merged with it, so always include `aoiList`. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console. See [Package Configuration](../../docs/guide/config/configuration-reference.md#package-configuration) for general details.

## Properties

| Property                          | Type               | Default | Description                                                                                                                                                       |
| --------------------------------- | ------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isOpen`                          | boolean            | `false` | Opens the panel when the map loads.                                                                                                                               |
| `aoiList`                         | array of objects   | —       | Areas displayed in the panel, in order. The schema does not require it, but the panel fails to render without it: use `[]` when there are no areas.               |
| `aoiList[].aoiTitle` **required** | string             | —       | Card title. It is also part of the card's accessible name ("Zoom to and highlight _title_"). Use a different title for each area.                                 |
| `aoiList[].extent` **required**   | array of 4 numbers | —       | Area bounds in longitude/latitude degrees (EPSG:4326): `[minLon, minLat, maxLon, maxLat]`. Longitudes must be between -180 and 180, latitudes between -90 and 90. |
| `aoiList[].imageUrl`              | string             | —       | Path or URL of the card thumbnail. The image is decorative and has no alternative text. Without it, the card shows only the title.                                |
| `version`                         | string             | —       | Version of the configuration schema. The only accepted value is `"1.0"`, which is the value in the default configuration file.                                    |

## Examples

### Minimal

One area without a thumbnail:

```json
{
  "corePackagesConfig": [
    {
      "aoi-panel": {
        "aoiList": [
          {
            "aoiTitle": "CN Tower",
            "extent": [-79.3881, 43.6416, -79.3861, 43.6436]
          }
        ]
      }
    }
  ]
}
```

### Complete

An open panel with two areas and their thumbnails:

```json
{
  "corePackagesConfig": [
    {
      "aoi-panel": {
        "isOpen": true,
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
        ],
        "version": "1.0"
      }
    }
  ]
}
```

## Notes

- Areas are defined only in the configuration. Users cannot add, edit or remove areas, and the package has no package-specific API or events. To remove an area, delete its entry from the configuration. To remove the package from a map, use the core plugin API: `cgpv.api.plugin.removePlugin('aoi-panel', 'mapId')`.
- The panel title is always the translated "Area of Interest" (English) or "Région d'intérêt" (French). Area titles are displayed as written in both languages.
- Known accessibility review findings are listed under "017 - AOI Panel" in the [WCAG review explanations](../../docs/testing/accessibility-review.md).
- Try the package with the [AOI demo](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html?config=./configs/navigator/demos/16-package-area-of-interest.json) ([configuration](../geoview-core/public/configs/navigator/demos/16-package-area-of-interest.json)).
