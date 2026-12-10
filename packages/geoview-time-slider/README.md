# geoview-time-slider

## Overview

The Time Slider package adds a **Time Slider** tab that filters time-aware layers by date. Each slider controls one layer, or several linked layers, and updates their temporal filter as the user moves the handles or plays the animation.

Features:

- Automatic sliders for layers whose service metadata has a valid time dimension (OGC WMS and ESRI Dynamic, Feature and Image layers). See [Service Standards](../../docs/programming/time-dimension.md#service-standards).
- Configured sliders for any layer, including layers without time metadata, through `sliders[].timeDimension`.
- Discrete mode (snap to listed dates) and continuous mode (free movement with a calendar step). See [Nearest Values Modes](../../docs/programming/time-dimension.md#nearest-values-modes).
- Single-handle (one date) or dual-handle (date range) selection. See [Slider Handle Modes](../../docs/programming/time-dimension.md#slider-handle-modes).
- One slider can filter several layers (`layerPaths`). Direct sibling layers of a grouped WMS time dimension are linked automatically. See [Grouped WMS Dimensions](../../docs/programming/time-dimension.md#grouped-wms-dimensions).
- Panel controls: filter on/off switch, play/pause, step back/forward, reset to the initial values, lock (dual handle only), reverse direction, animation delay (0.5 to 5 seconds) and, for non-discrete sliders, a step unit (hour, day, week, month or year).
- Per-slider date display format, time zone and temporal mode.

The panel lists one entry per slider, keyed by its first layer path. An entry is hidden when none of the slider's layers is visible on the map or within its visible scale range. The tab is shown while at least one layer is registered with the time slider. Permanently removing the last registered layer hides the tab, and adding a temporal layer shows it again. Undoing a pending layer deletion keeps the layer and its slider.

## Loading

The package id is `time-slider`. See [Loading Packages](../../docs/app/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

GeoView takes the package configuration from the first source found:

1. **Recommended:** Set `"corePackagesConfig": [{ "time-slider": { ... } }]` in the map configuration.
2. **File fallback:** Without a `time-slider` entry, a map loaded with `data-config-url` checks for `<map-config-name>-time-slider.json` beside the map configuration (for example, `my-map-time-slider.json` beside `my-map.json`).
3. The default configuration, [`default-config-time-slider-panel.json`](./default-config-time-slider-panel.json) (`{ "sliders": [] }`).

The selected object replaces the default configuration; it is not merged with it. GeoView validates it against [`schema.json`](./schema.json) and only logs validation errors to the console. With the default configuration, layers with a time dimension in their metadata still get a slider; add a `sliders` entry only to override metadata values or to add a slider to a layer without time metadata.

Time slider configurations from GeoCore records are appended to `corePackagesConfig` when the layer is added. See [Package Configuration](../../docs/app/config/configuration-reference.md#package-configuration) for the general package configuration rules.

## Properties

The [schema](./schema.json) is authoritative. `sliders[].timeDimension` values override the time dimension read from the layer metadata; see [Plugin Config Override](../../docs/programming/time-dimension.md#plugin-config-override).

| Property                                          | Type                       | Default                    | Description                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------- | -------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sliders`                                         | array                      | `[]`                       | **Required.** Slider definitions. No other root property is allowed.                                                                                                                                                                                                                                                           |
| `sliders[].layerPaths`                            | string[]                   | —                          | **Required.** Layer paths filtered by the slider (at least one). The first path is the main layer listed in the panel; the other layers are filtered with it.                                                                                                                                                                  |
| `sliders[].fields`                                | string[]                   | —                          | Date field for each layer, by position in `layerPaths`. The main layer uses `timeDimension.field` instead (see [Known issues](#known-issues)).                                                                                                                                                                                 |
| `sliders[].title`                                 | string                     | Layer name                 | Title shown in the panel. When omitted, the panel shows the layer name and the names of linked layers. Sliders of a grouped WMS dimension use the parent layer name. The schema default (`Time slider title`) is not applied.                                                                                                  |
| `sliders[].description`                           | string                     | —                          | Text shown under the slider. When omitted, the names of linked layers are shown, if any. The schema default (`Time slider description`) is not applied.                                                                                                                                                                        |
| `sliders[].delay`                                 | number                     | `1000`                     | Animation delay in milliseconds. One of `500`, `750`, `1000`, `1500`, `2000`, `3000`, `5000`.                                                                                                                                                                                                                                  |
| `sliders[].filtering`                             | boolean                    | `true`                     | Whether the slider filters its layers when it is created. Users can change it with the filter switch.                                                                                                                                                                                                                          |
| `sliders[].locked`                                | boolean                    | `false`                    | Dual handle only. During playback, keeps the start handle fixed (the end handle when `reversed`) so the selected range grows.                                                                                                                                                                                                  |
| `sliders[].reversed`                              | boolean                    | `false`                    | Plays the animation backward.                                                                                                                                                                                                                                                                                                  |
| `sliders[].timeDimension`                         | object                     | Layer metadata             | Time dimension override. Required for layers without time metadata. Only the properties below are allowed.                                                                                                                                                                                                                     |
| `sliders[].timeDimension.field`                   | string                     | Metadata field             | Date field used in the filter of the main layer. For linked layers, it is used only when the layer has no metadata field or when the field exists in the layer's outfields.                                                                                                                                                    |
| `sliders[].timeDimension.default`                 | string[]                   | Metadata default           | Initial date (one value, one handle) or range (two values, two handles), as ISO 8601 strings. Without a value, a single-handle slider starts at the last date and a dual-handle slider covers the full range. See [Default Values and Handle Count](../../docs/programming/time-dimension.md#default-values-and-handle-count). |
| `sliders[].timeDimension.displayDateFormat`       | object (`en`, `fr`)        | Layer display format       | Date format, using Day.js tokens (for example `MMM D, YYYY`), for the selected value and panel labels.                                                                                                                                                                                                                         |
| `sliders[].timeDimension.displayDateFormatShort`  | object (`en`, `fr`)        | `displayDateFormat`        | Date format for the marks under the slider. Falls back to the layer short format, then to `displayDateFormat`.                                                                                                                                                                                                                 |
| `sliders[].timeDimension.displayDateTimezone`     | string                     | Layer or map time zone     | IANA time zone (for example `America/Toronto` or `UTC`) or `local`. Falls back to the layer setting, then to the map display time zone (`local` by default). It only shifts dates in `instant` mode.                                                                                                                           |
| `sliders[].timeDimension.serviceDateTemporalMode` | `calendar` \| `instant`    | Layer temporal mode        | `calendar` displays dates as calendar dates and ignores time zones; `instant` treats them as moments in time. The schema default is `calendar`, but when omitted the slider uses the layer temporal mode.                                                                                                                      |
| `sliders[].timeDimension.rangeItems`              | object                     | Metadata range             | Available dates. Only `type` and `range` are allowed. See [Range Types](../../docs/programming/time-dimension.md#range-types).                                                                                                                                                                                                 |
| `sliders[].timeDimension.rangeItems.type`         | string                     | —                          | Range shape (`discrete`, `relative` or `none`). Informational: the slider behaviour comes from `nearestValues`.                                                                                                                                                                                                                |
| `sliders[].timeDimension.rangeItems.range`        | string[]                   | —                          | ISO 8601 dates in ascending order. The first and last values are the slider limits; in discrete mode the handles snap to these values. A slider is created only when the configured or metadata range is not empty.                                                                                                            |
| `sliders[].timeDimension.nearestValues`           | `discrete` \| `continuous` | Metadata value             | `discrete` snaps to `range` values; `continuous` allows any date between the limits and shows the step unit selector. Set it for layers without time metadata.                                                                                                                                                                 |
| `sliders[].timeDimension.singleHandle`            | boolean                    | Metadata value, or `false` | Single handle (`true`) or dual handle (`false`). See [Handle Resolution Priority](../../docs/programming/time-dimension.md#handle-resolution-priority).                                                                                                                                                                        |
| `sliders[].timeDimension.unitSymbol`              | string                     | —                          | Accepted for compatibility with the OGC time dimension. Not used by the slider.                                                                                                                                                                                                                                                |

## Examples

Minimal: rename the slider of a layer whose time dimension comes from its metadata.

```json
{
  "corePackagesConfig": [
    {
      "time-slider": {
        "sliders": [
          {
            "layerPaths": ["historical-flood/0"],
            "title": "Historical flood events"
          }
        ]
      }
    }
  ]
}
```

Complete: a discrete single-handle slider with a configured range, and a continuous dual-handle slider that filters two layers.

```json
{
  "corePackagesConfig": [
    {
      "time-slider": {
        "sliders": [
          {
            "layerPaths": ["census/0"],
            "title": "Census years",
            "description": "Population by census year",
            "delay": 2000,
            "filtering": true,
            "timeDimension": {
              "field": "Year",
              "default": ["2021-01-01T00:00:00Z"],
              "nearestValues": "discrete",
              "singleHandle": true,
              "serviceDateTemporalMode": "calendar",
              "displayDateFormat": { "en": "YYYY", "fr": "YYYY" },
              "rangeItems": {
                "type": "discrete",
                "range": ["2006-01-01T00:00:00Z", "2011-01-01T00:00:00Z", "2016-01-01T00:00:00Z", "2021-01-01T00:00:00Z"]
              }
            }
          },
          {
            "layerPaths": ["fire-progression/0", "fire-perimeters/1"],
            "fields": ["DATE_", "PERIMETER_DATE"],
            "title": "Fire progression and perimeters",
            "description": "Fire progression and perimeters for the 2023 season",
            "delay": 1000,
            "filtering": true,
            "locked": true,
            "reversed": false,
            "timeDimension": {
              "field": "DATE_",
              "default": ["2023-05-01T00:00:00Z", "2023-06-30T00:00:00Z"],
              "nearestValues": "continuous",
              "singleHandle": false,
              "serviceDateTemporalMode": "instant",
              "displayDateTimezone": "America/Toronto",
              "displayDateFormat": { "en": "MMM D, YYYY", "fr": "D MMM YYYY" },
              "displayDateFormatShort": { "en": "MMM YYYY", "fr": "MMM YYYY" },
              "rangeItems": {
                "type": "relative",
                "range": ["2023-04-19T00:00:00Z", "2023-09-15T00:00:00Z"]
              }
            }
          }
        ]
      }
    }
  ]
}
```

## API

### Package instance

Get the package from the map viewer with `cgpv.api.getMapViewer(mapId).getPlugin('time-slider')` (see [MapViewer](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html)).

| Method                                         | Description                                                                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `setDisplayDateFormat(layerPath, format)`      | Sets the display date format of a slider. `format` is `{ en, fr }` or one string used for both languages.                        |
| `setDisplayDateFormatShort(layerPath, format)` | Sets the date format of the slider marks.                                                                                        |
| `setDisplayDateTimezone(layerPath, timezone)`  | Sets the display time zone of a slider (IANA identifier or `local`). Throws `InvalidTimezoneError` for an unsupported time zone. |
| `getConfig()`                                  | Returns the package configuration in use.                                                                                        |

```js
const timeSlider = cgpv.api.getMapViewer('map1').getPlugin('time-slider');
timeSlider.setDisplayDateFormat('historical-flood/0', { en: 'MMM D, YYYY @ HH:mm', fr: 'D MMM YYYY @ HH:mm' });
timeSlider.setDisplayDateTimezone('historical-flood/0', 'America/Toronto');
```

### Time slider controller

The core time slider controller is available at `cgpv.api.getMapViewer(mapId).controllers.timeSliderController` only when the package is loaded. `MapViewer.controllers` is a legacy accessor; prefer the package methods above when they are enough.

| Method                                                | Description                                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| `setSelectedLayerPathTimeSlider(layerPath)`           | Selects a slider in the panel. A linked layer path selects its main slider.     |
| `updateTimeSliderValues(layerPath, values)`           | Sets the handle values (timestamps in milliseconds) and re-applies the filters. |
| `resetValues(layerPath)`                              | Restores the initial values.                                                    |
| `updateTimeSliderFiltering(layerPath, filtering)`     | Turns filtering on or off and re-applies the filters.                           |
| `setDelay`, `setLocked`, `setReversed`, `setStepUnit` | Change the corresponding slider setting.                                        |

### State

`cgpv.api.getMapViewer(mapId).stateApi.getPluginState('time-slider', 'timeSliderLayers')` returns the registered sliders keyed by layer path, including their current `values` and `filtering` state. Code inside the monorepo can also use the getters in `geoview-core/core/stores/states/time-slider-state` (for example `getStoreTimeSliderLayers` and `getStoreTimeSliderFilters`). These getters throw when the package is not loaded; check `isStoreTimeSliderInitialized(mapId)` first.

The package does not emit its own events.

`cgpv.api.getMapViewer(mapId).createMapConfigFromMapState()` writes the current sliders back to `corePackagesConfig`, with the current handle positions as `timeDimension.default`.

## Notes

- **Time dimension concepts.** Range types, handle count, handle priority and filter syntax are described in [Time Dimension Architecture](../../docs/programming/time-dimension.md), including [Filter Generation](../../docs/programming/time-dimension.md#filter-generation).
- **Opting out.** A layer with time metadata gets a slider unless its layer configuration sets `isTimeAware: false` (see [isTimeAware](../../docs/app/config/configuration-reference.md#istimeaware-optional)). A layer listed in `sliders[].layerPaths` is registered regardless of `isTimeAware`. Layer-level date settings are described in [Temporal Configuration](../../docs/app/config/configuration-reference.md#temporal-configuration).
- **Layers without time metadata.** Set `timeDimension.field`, `timeDimension.rangeItems.range` and `timeDimension.nearestValues`.
- **Initial selection.** `footerBar.selectedTimeSliderLayerPath` selects the slider shown when the tab opens (see [footerBar](../../docs/app/config/configuration-reference.md#footerbar-optional)).
- **Choosing a mode.** Use discrete mode for data at fixed dates (yearly, monthly, census years, imagery acquisition dates, sparse or irregular dates). Use continuous mode for dense data (hourly or daily measurements, real-time data) where users choose a time window.
- **Animation.** Single-handle playback moves through the `range` dates in discrete mode and advances by the step unit in continuous mode. Dual-handle playback moves the selected window, or extends it when `locked` is `true`. Playback restarts at the other end of the range.
- **Labels.** Discrete sliders, and single-handle sliders with four or more `range` values, show a labelled mark for every `range` value. With many values, use a short `displayDateFormatShort` (for example `YYYY`) to limit overlap.

### Known issues

- `fields[0]` is ignored: the main layer always uses `timeDimension.field` or its metadata field. Keep `fields[0]` equal to `timeDimension.field`.
- Sliders provided only through a `<map-config-name>-time-slider.json` file may not be applied: the core registers each layer when it first loads, using only the sliders in the map configuration `corePackagesConfig`. Prefer `corePackagesConfig`.
- The schema does not require `layerPaths` on a slider, but a slider without it breaks layer registration.
- Configurations created with `createMapConfigFromMapState()` can include time dimension properties that `schema.json` rejects (`isValid`, `rangeItems.durationInterval`); the configuration still loads, but validation errors are logged.
- Time slider configurations from GeoCore are not validated against `schema.json`.
