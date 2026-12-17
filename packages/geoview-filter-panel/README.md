# geoview-filter-panel

## Overview

The Filter Panel package adds a panel where users filter map layers by attribute values. Each configured layer gets a collapsible section with one control per attribute:

| Filter type   | Control                                                                                  | Filter built for the layer            |
| ------------- | ---------------------------------------------------------------------------------------- | ------------------------------------- |
| `select`      | Dropdown with an **All** entry (no filter) followed by the field's values                | `field = value`                       |
| `multiselect` | Checkbox list, with an optional search box; no checked value means no filter             | `field IN (value1, value2)`           |
| `range`       | Two-handle numeric slider bounded by the field's minimum and maximum values              | `field >= min AND field <= max`       |
| `date`        | Two-handle date slider bounded by the earliest and latest dates, with the available span | `field >= 'start' AND field <= 'end'` |

- Value lists and slider bounds come from the layer's features, so the layer must be queryable. The panel queries a layer's features once the layer is ready.
- Filters apply as soon as a control changes; there is no Apply button. On raster layers (for example ESRI Dynamic or WMS), range and date sliders apply when the handle is released.
- Within a layer, attribute filters are combined with `AND`. The result is stored as the layer's panel filter, which GeoView combines with the layer's other filters (see [Layer Filter Architecture](../../docs/development/architecture/layer-filters.md)).
- Each layer section has two buttons, enabled once a filter value has been set for the layer:
  - **Clear** resets the layer's filter values and removes its panel filter.
  - **Zoom to filtered** zooms to the features that match the layer's active filters. When no feature matches, a warning notification is shown instead.
- Select and multiselect filters can show labels for coded values (see [Domain mapping](#domain-mapping)).
- Range values are formatted for the display language as numbers or as currency.
- The panel follows the map's display theme.

## Loading

The package id is `filter-panel`. See [Loading Packages](../../docs/guide/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The core loader takes the package configuration from the first source found:

1. **Recommended:** Set `"corePackagesConfig": [{ "filter-panel": { ... } }]` in the map configuration.
2. **File fallback:** Without a `filter-panel` entry, a map loaded with `data-config-url` checks for `<map-config-name>-filter-panel.json` beside the map configuration (for example, `my-map-filter-panel.json` beside `my-map.json`).
3. The [default configuration](./default-config-filter-panel.json), which has no layers.

The selected object replaces the default configuration: properties are not merged and schema defaults are not filled in. The object is validated against [`schema.json`](./schema.json); validation errors are only logged to the console. See [Package Configuration](../../docs/guide/config/configuration-reference.md#package-configuration) for the general mechanism.

Prefer `corePackagesConfig`. The core filter panel state reads `defaultValues`, `defaultCollapsed`, and the `filterMissingDomainValues` map filter directly from `corePackagesConfig`, so these settings are ignored when the configuration comes from a separate file.

## Properties

### Panel

| Property  | Type    | Default           | Description                                                                                                                                        |
| --------- | ------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isOpen`  | boolean | `false`           | Opens the panel when the map loads.                                                                                                                |
| `title`   | string  | `"Filter Layers"` | Panel title, displayed as written in every language. When omitted, the translated default title is used (_Filter Layers_ / _Filtrer les couches_). |
| `version` | string  | `"1.0"`           | Configuration version. Not used by the package.                                                                                                    |
| `layers`  | array   | —                 | Layer sections, in display order. Always provide it, even empty (see [Known issues](#known-issues)).                                               |

### Layers

| Property                    | Type    | Default | Description                                                                                                                  |
| --------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `layers[].layerPath`        | string  | —       | **Required.** Layer path of a layer in the map configuration.                                                                |
| `layers[].filterName`       | string  | —       | Section title. When omitted, the layer name is used.                                                                         |
| `layers[].enabled`          | boolean | `true`  | Set to `false` to hide the section. Set it to `true` explicitly (see [Known issues](#known-issues)).                         |
| `layers[].defaultCollapsed` | boolean | `false` | Starts the section collapsed.                                                                                                |
| `layers[].attributes`       | array   | —       | Filter controls, in display order. Each item is one of the attribute types below, chosen by `filterType`. Always provide it. |

### Attributes (all filter types)

| Property                              | Type    | Default | Description                                                                                                     |
| ------------------------------------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `layers[].attributes[].fieldName`     | string  | —       | **Required.** Field name in the layer's feature data.                                                           |
| `layers[].attributes[].displayLabel`  | string  | —       | **Required.** Control label. Must contain at least one non-whitespace character.                                |
| `layers[].attributes[].filterType`    | string  | —       | **Required.** One of `"select"`, `"multiselect"`, `"range"`, `"date"`.                                          |
| `layers[].attributes[].enabled`       | boolean | `true`  | Set to `false` to hide the control. `defaultValues` is applied only when `enabled` is explicitly `true`.        |
| `layers[].attributes[].defaultValues` | varies  | —       | Initial filter value; its shape depends on `filterType` (see below). Omit it or use `null` to start unfiltered. |

The paths below are relative to `layers[].attributes[]`.

### Select attributes

| Property                    | Type                     | Default | Description                                                                         |
| --------------------------- | ------------------------ | ------- | ----------------------------------------------------------------------------------- |
| `defaultValues`             | string \| number \| null | —       | Initially selected value.                                                           |
| `domain`                    | array                    | —       | Labels for coded values (see [Domain mapping](#domain-mapping)).                    |
| `domain[].value`            | string \| number         | —       | **Required.** Raw value in the layer. Must match the field type.                    |
| `domain[].label`            | string                   | —       | **Required.** Label displayed for the value.                                        |
| `filterMissingDomainValues` | boolean                  | `false` | When `true`, lists only domain values and hides features whose value is not listed. |

### Multiselect attributes

| Property                    | Type                            | Default | Description                                                 |
| --------------------------- | ------------------------------- | ------- | ----------------------------------------------------------- |
| `defaultValues`             | array of string \| number, null | —       | Initially checked values, for example `["ON", "QC"]`.       |
| `domain`                    | array                           | —       | Same as for select attributes.                              |
| `domain[].value`            | string \| number                | —       | **Required.** Same as for select attributes.                |
| `domain[].label`            | string                          | —       | **Required.** Same as for select attributes.                |
| `filterMissingDomainValues` | boolean                         | `false` | Same as for select attributes.                              |
| `searchable`                | boolean                         | `false` | Shows a search box that filters the checkbox list by label. |

### Range attributes

| Property            | Type                       | Default    | Description                                                                                                                                                                                                     |
| ------------------- | -------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValues`     | object \| null             | —          | Initial range, for example `{ "min": 0, "max": 100 }`. Provide both keys.                                                                                                                                       |
| `defaultValues.min` | number \| null             | —          | Lower bound; `null` for no lower bound.                                                                                                                                                                         |
| `defaultValues.max` | number \| null             | —          | Upper bound; `null` for no upper bound.                                                                                                                                                                         |
| `rangeStep`         | number                     | `1`        | Slider step and arrow-key increment. Use a positive number suited to the data, for example `1000` for 0–100000 or `0.01` for 0.0–1.0.                                                                           |
| `numberFormat`      | `"number"` \| `"currency"` | `"number"` | Format of the displayed values, based on the display language (`1,234.56` in English, `1 234,56` in French). `"number"` uses thousand separators and two decimal places; `"currency"` adds the currency symbol. |
| `currency`          | string                     | `"CAD"`    | [ISO 4217](https://en.wikipedia.org/wiki/ISO_4217) code used when `numberFormat` is `"currency"`, for example `"CAD"`, `"USD"`, `"EUR"` or `"JPY"`.                                                             |

### Date attributes

| Property              | Type           | Default | Description                                                                                                                                                                                    |
| --------------------- | -------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValues`       | object \| null | —       | Initial date range, for example `{ "start": "2020-01-01", "end": "2020-12-31" }`. Provide both keys.                                                                                           |
| `defaultValues.start` | string \| null | —       | Start date in `YYYY-MM-DD` format; `null` for no start bound.                                                                                                                                  |
| `defaultValues.end`   | string \| null | —       | End date in `YYYY-MM-DD` format; `null` for no end bound.                                                                                                                                      |
| `dateStep`            | string         | `"day"` | Arrow-key increment for the slider handles: `"second"`, `"minute"`, `"hour"`, `"day"`, `"week"`, `"month"`, or `"year"`. Month and year steps follow the calendar (month lengths, leap years). |

### Domain mapping

Use `domain` on select and multiselect attributes when the layer stores codes (such as `"RES"`) and users should see labels (such as _Residential_):

- The control shows the domain label instead of the raw value. Values not in the domain are shown as raw values.
- Values are listed in the order of the `domain` array, not alphabetically. Values not in the domain follow, in alphabetical order.
- With `filterMissingDomainValues: true`, only domain values are listed, and the layer always keeps a filter that hides features whose value is not in the domain, even when no value is selected.
- `domain` is ignored for range and date attributes.

## Examples

Minimal configuration with one layer and one filter:

```json
{
  "corePackagesConfig": [
    {
      "filter-panel": {
        "layers": [
          {
            "layerPath": "cities-layer",
            "enabled": true,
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
}
```

Complete configuration using every filter type and property:

```json
{
  "corePackagesConfig": [
    {
      "filter-panel": {
        "isOpen": true,
        "title": "Filter Layers",
        "version": "1.0",
        "layers": [
          {
            "layerPath": "land-use/0",
            "filterName": "Land Use",
            "enabled": true,
            "defaultCollapsed": false,
            "attributes": [
              {
                "fieldName": "use_code",
                "displayLabel": "Land Use Type",
                "filterType": "select",
                "enabled": true,
                "defaultValues": null,
                "domain": [
                  { "value": "RES", "label": "Residential" },
                  { "value": "COM", "label": "Commercial" },
                  { "value": "AGR", "label": "Agricultural" }
                ],
                "filterMissingDomainValues": true
              },
              {
                "fieldName": "priority",
                "displayLabel": "Priority Level",
                "filterType": "multiselect",
                "enabled": true,
                "defaultValues": [1, 2],
                "domain": [
                  { "value": 1, "label": "Critical" },
                  { "value": 2, "label": "High" },
                  { "value": 3, "label": "Medium" },
                  { "value": 4, "label": "Low" }
                ],
                "filterMissingDomainValues": false,
                "searchable": true
              }
            ]
          },
          {
            "layerPath": "properties",
            "filterName": "Properties",
            "enabled": true,
            "defaultCollapsed": true,
            "attributes": [
              {
                "fieldName": "assessed_value",
                "displayLabel": "Assessed Value",
                "filterType": "range",
                "enabled": true,
                "rangeStep": 10000,
                "numberFormat": "currency",
                "currency": "CAD",
                "defaultValues": { "min": 100000, "max": null }
              },
              {
                "fieldName": "listing_date",
                "displayLabel": "Listed",
                "filterType": "date",
                "enabled": true,
                "dateStep": "month",
                "defaultValues": { "start": "2020-01-01", "end": null }
              },
              {
                "fieldName": "internal_code",
                "displayLabel": "Internal Code",
                "filterType": "select",
                "enabled": false
              }
            ]
          }
        ]
      }
    }
  ]
}
```

## API

The core `FilterPanelController` holds the filter logic. It is available on the map viewer when the package is loaded, and is `undefined` otherwise:

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const filterPanelController = mapViewer.controllers.filterPanelController;

// Check only Ontario and Quebec, then apply the filter to the layer
filterPanelController?.updateLayerFieldFilter('cities-layer', 'province', ['ON', 'QC']);
filterPanelController?.applyLayerFilter('cities-layer');
```

| Method                                                                             | Description                                                                                                                             |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `updateLayerFieldFilter(layerPath, fieldName, value)`                              | Sets one attribute's filter value. The panel controls show the new value.                                                               |
| `setFilterState(filterState)`                                                      | Replaces the filter values of all layers (`{ [layerPath]: { [fieldName]: value } }`).                                                   |
| `applyLayerFilter(layerPath)`, `applyAllFilters()`                                 | Builds the filter from the current values and applies it to the layer (or to every layer with values). Skips layers that are not ready. |
| `buildFilterExpression(layerPath)`                                                 | Returns the filter expression without applying it.                                                                                      |
| `clearLayerFilters(layerPath)`, `clearAllFilters()`                                | Resets the filter values and removes the panel filter from the layer (or all layers).                                                   |
| `hasActiveFilters(layerPath)`                                                      | Returns whether the layer has a non-empty filter value.                                                                                 |
| `zoomToFilteredExtent(layerPath)`                                                  | Zooms to the features that match the layer's active filters.                                                                            |
| `ensureLayerQueried(layerPath)`, `getLayerFieldUniqueValues(layerPath, attribute)` | Queries the layer's features if needed, and returns the values listed for an attribute.                                                 |

Filter values use the same shapes as `defaultValues`: a string or number for select, an array for multiselect, `{ min, max }` for range, and `{ start, end }` with `YYYY-MM-DD` dates for date filters.

Other useful entry points:

- `mapViewer.getPlugin('filter-panel').getConfig()` returns the configuration the package loaded.
- `mapViewer.controllers.uiController.setActiveAppBarTab('filter-panel', true, false)` opens the panel.
- Applying a panel filter calls the layer's `setLayerFiltersPanel()` and emits the layer's `onLayerFilterApplied` event with `filterCategory` set to `'panel'`. Read the current expression with `layer.getLayerFilters().getPanelFilter()`, where `layer` comes from `mapViewer.layer.getGeoviewLayerRegular(layerPath)`. See [Layer Filter Architecture](../../docs/development/architecture/layer-filters.md#layer-api).

## Notes

- `layerPath` must match a layer in the map configuration, and `fieldName` must match a field in that layer's features. A section shows _Loading layer..._ until its layer is ready; a missing layer keeps this message.
- When the layer returns no usable values, multiselect, range, and date controls show _No values available_, _No numeric values available_, or _No date values available_, and select controls are disabled. Layers without feature data cannot be filtered.
- Value lists are built from a query of all the layer's features, so large layers can take time to load.
- **Zoom to filtered** works with vector and ESRI Dynamic layers. For other layer types, the error is only logged.
- Date filter values have day precision (`YYYY-MM-DD`), so `dateStep` values shorter than `"day"` do not move the handles.
- Keyboard: arrow keys move the slider handles by `rangeStep` or `dateStep`. Collapse toggles, **Clear**, **Zoom to filtered**, slider handles, and search boxes have accessible labels that include the layer or attribute name.
- How the panel filter combines with the other filter sources and how each layer type applies it is described in [Layer Filter Architecture](../../docs/development/architecture/layer-filters.md).

### Disclaimer / Future Improvements

The Filter Panel does not currently sync with other components like the layer list / legend and the data table.

- **Layer List / Legend**: When a layer uses the filtered attribute for its unique value style, the value still shows as enabled in the layer list and legend. Disabling a class in the layer list or legend does not remove it from the filter panel.
- **Data Table**: Rows filtered out by the Filter Panel are hidden in the data table. However, a data table filter on a field that is also in the Filter Panel does not update the values listed in the Filter Panel.

### Known issues

- The schema does not require `layers` or `layers[].attributes`, but the panel fails to render without them. Always provide both arrays.
- Values are only loaded for a layer when `layers[].enabled` is explicitly `true`. When it is omitted, the controls stay in the loading state.
- `defaultValues` is applied only when the attribute's `enabled` is explicitly `true`.
- Range and date `defaultValues` must contain both keys (`min`/`max`, `start`/`end`); use `null` for an open bound. A missing key produces an invalid filter expression.
- The default configuration file contains `id` and `enabled` at the top level, which the schema rejects, so loading the package without a configuration logs validation errors.
- Once a value is selected, the select control shows the raw value instead of its domain label.
