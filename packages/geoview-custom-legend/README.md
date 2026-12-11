# geoview-custom-legend

## Overview

The Custom Legend package adds a legend panel whose content and order you define in configuration. Use it when the standard Legend, which lists every map layer, does not fit your map: for example, to group related layers under a title, add section headers with explanatory text, or show only some layers.

Features:

- Layer items that reuse the standard GeoView legend for a layer, including its layer controls
- Text headers with configurable size and weight
- Collapsible groups that can be nested, with a button that shows or hides every layer in the group
- Optional collapsible descriptions under headers and groups
- Items displayed in the order of the `legendList` array

## Loading

The package id is `custom-legend`. See [Loading Packages](../../docs/app/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "custom-legend": { ... } }]` in the map configuration.
2. **File fallback:** Without a `custom-legend` entry, a map loaded with `data-config-url` checks for `<map-config-name>-custom-legend.json` beside the map configuration (for example, `my-map-custom-legend.json` beside `my-map.json`).
3. The default configuration, [default-config-custom-legend.json](./default-config-custom-legend.json).

The selected object replaces the default configuration; it is not merged with it, so always include `legendList`. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console; the package still uses the configuration. See [Package Configuration](../../docs/app/config/configuration-reference.md#package-configuration) for general details.

## Properties

### Root object

| Property                  | Type                                  | Default | Description                                                                                                                    |
| ------------------------- | ------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `isOpen`                  | boolean                               | `false` | Opens the custom legend panel when the map loads.                                                                              |
| `title`                   | string                                | —       | Panel title. When omitted, the panel uses the translated title "Legend" (English) or "Légende" (French).                       |
| `legendList` **required** | array of [legend items](#legend-item) | `[]`    | Ordered list of items to display. Only the items listed here appear in the panel.                                              |
| `version`                 | string                                | —       | Version of the configuration schema. The only accepted value is `"1.0"`, which is the value in the default configuration file. |

### Legend item

Each `legendList[]` item, and each item of a group's `children[]`, is one of the following types. The `type` property identifies the item type.

#### Layer item

Displays the standard GeoView legend of one layer.

| Property                 | Type      | Default | Description                                                                                                                                                       |
| ------------------------ | --------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type` **required**      | `"layer"` | —       | Identifies a layer item.                                                                                                                                          |
| `layerPath` **required** | string    | —       | [Layer path](../../docs/programming/terminology.md) of a layer in the map configuration, such as `"active-fires/activefires_current"` (`geoviewLayerId/layerId`). |

#### Header item

Displays a text header to separate sections of the legend.

| Property            | Type                                                                        | Default  | Description                                                                                                                                                                                                                                                                                                                                      |
| ------------------- | --------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `type` **required** | `"header"`                                                                  | —        | Identifies a header item.                                                                                                                                                                                                                                                                                                                        |
| `text` **required** | string                                                                      | —        | Header text.                                                                                                                                                                                                                                                                                                                                     |
| `itemId`            | string                                                                      | —        | Unique identifier of the item within its list. When omitted, the package generates one from the text and position.                                                                                                                                                                                                                               |
| `description`       | [description](#description) object                                          | —        | Collapsible text displayed under the header.                                                                                                                                                                                                                                                                                                     |
| `fontSizeStep`      | `"xs"`, `"sm"`, `"default"`, `"md"`, `"lg"`, `"xl"`, `"xxl"` or `"display"` | —        | Named size from the typography scale: `xs` (12), `sm` (14), `default` (16), `md` (18), `lg` (20), `xl` (24), `xxl` (32) or `display` (48 design pixels). The size is converted through the owning map's calibrated theme. Takes precedence over `fontSize`. Without `fontSizeStep` or `fontSize`, the header uses the theme's `h5` heading size. |
| `fontSize`          | number, 8 to 32                                                             | —        | **Deprecated**, planned for removal in the next breaking release; use `fontSizeStep`. Exact size in design pixels, converted through the owning map's calibrated `pxToRem` without rounding. Ignored when `fontSizeStep` is set.                                                                                                                 |
| `fontWeight`        | `"normal"` or `"bold"`                                                      | `"bold"` | Header font weight.                                                                                                                                                                                                                                                                                                                              |

#### Group item

Displays a collapsible group of legend items.

| Property                | Type                                  | Default | Description                                                                                                        |
| ----------------------- | ------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `type` **required**     | `"group"`                             | —       | Identifies a group item.                                                                                           |
| `text` **required**     | string                                | —       | Group title.                                                                                                       |
| `itemId`                | string                                | —       | Unique identifier of the item within its list. When omitted, the package generates one from the text and position. |
| `description`           | [description](#description) object    | —       | Collapsible text displayed under the group title.                                                                  |
| `collapsed`             | boolean                               | `false` | Starts the group collapsed.                                                                                        |
| `children` **required** | array of [legend items](#legend-item) | —       | Items in the group, at least one. Any item type is allowed, including other groups.                                |

### Description

Used by the `description` property of header and group items (for example, `legendList[].description`). Users can show or hide the description text.

| Property            | Type    | Default | Description                         |
| ------------------- | ------- | ------- | ----------------------------------- |
| `text` **required** | string  | —       | Description text.                   |
| `collapsed`         | boolean | `false` | Starts with the description hidden. |

## Examples

The layer paths below refer to the layers of the [Custom Legend demo configuration](../geoview-core/public/configs/navigator/demos/17-package-custom-legend.json). Replace them with layer paths from your own map configuration.

### Minimal

A legend that lists two layers:

```json
{
  "corePackagesConfig": [
    {
      "custom-legend": {
        "legendList": [
          { "type": "layer", "layerPath": "wind-speed-direction/0" },
          { "type": "layer", "layerPath": "active-fires/activefires_current" }
        ]
      }
    }
  ]
}
```

### Complete

An open panel with a custom title, headers, descriptions and nested groups:

```json
{
  "corePackagesConfig": [
    {
      "custom-legend": {
        "isOpen": true,
        "title": "Wildfire Legend",
        "version": "1.0",
        "legendList": [
          {
            "type": "header",
            "text": "Weather",
            "description": {
              "text": "Current wind speed and direction reported by weather stations.",
              "collapsed": false
            },
            "fontSizeStep": "lg",
            "fontWeight": "bold"
          },
          { "type": "layer", "layerPath": "wind-speed-direction/0" },
          {
            "type": "header",
            "text": "Wildfires",
            "fontSizeStep": "md",
            "fontWeight": "normal"
          },
          {
            "type": "group",
            "text": "Wildfire Layers",
            "description": {
              "text": "Active fires and fire operations data.",
              "collapsed": true
            },
            "collapsed": false,
            "children": [
              { "type": "layer", "layerPath": "active-fires/activefires_current" },
              {
                "type": "group",
                "text": "Fire Operations",
                "collapsed": true,
                "children": [{ "type": "layer", "layerPath": "cwfis-bigfoot/fireops:bigfoot_fgp_current" }]
              }
            ]
          }
        ]
      }
    }
  ]
}
```

## Notes

- Every `layerPath` must match a layer in the map configuration. The custom legend does not add layers to the map, and map layers that are not listed do not appear in the panel.
- A group's visibility button applies to every layer item in the group, including layers in nested groups. The button shows the group as visible when at least one of these layers is visible; clicking it hides them all, or shows them all when none is visible.
- The count under a group title is the number of direct children, including headers and nested groups.
- `title` is a single string and is displayed as written in both languages. The tooltip of the button that opens the panel always uses the translated "Legend" title.
- The package has no package-specific API or events.
- Try the package with the [Custom Legend demo configuration](../geoview-core/public/configs/navigator/demos/17-package-custom-legend.json). Known accessibility review findings are listed under "018 - Custom Legend Panel" in the [WCAG review explanations](../../docs/app/wcag-review-explanations.md).
