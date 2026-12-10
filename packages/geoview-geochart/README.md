# geoview-geochart

## Overview

The GeoChart package draws charts from the features that users click on the map. Each chart configuration is linked to one or more layers. The Chart panel lists the layers that have a chart and, after a map click, draws the chart of the selected layer from its clicked features.

Charts are drawn with the [GeoChart library](https://github.com/Canadian-Geospatial-Platform/geochart), which is based on [Chart.js](https://www.chartjs.org/).

Features:

- Line, bar, pie and doughnut charts
- Chart data read from the clicked features, fetched from an Esri, OGC API Features or GeoJSON source for the clicked feature, or provided in the configuration
- Linear, logarithmic, category, time and time series axes
- Categories that split the data into datasets, shown in the chart legend
- Optional sliders on the X and Y axes to filter the displayed range, drop-downs to switch the step type and the axis scale, a reset button, a description and a download button
- A chart button on the features of the Details panel that opens the chart of their layer
- Charts added automatically for GeoCore layers that include a chart configuration

## Loading

The package id is `geochart`. See [Loading Packages](../../docs/app/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "geochart": { ... } }]` in the map configuration.
2. **File fallback:** Without a `geochart` entry, a map loaded with `data-config-url` checks for `<map-config-name>-geochart.json` beside the map configuration (for example, `my-map-geochart.json` beside `my-map.json`).
3. The default configuration, [default-config-geochart.json](./default-config-geochart.json), which has no charts.

The selected object replaces the default configuration; it is not merged with it. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console. See [Package Configuration](../../docs/app/config/configuration-reference.md#package-configuration) for general details.

[schema.json](./schema.json) requires each chart to have a `layers` array, with a `layerId` for each layer. The GeoChart library validates chart inputs when a chart is drawn, against its [inputs schema](https://github.com/Canadian-Geospatial-Platform/geochart/blob/develop/schema-inputs.json); errors are shown as an error notification on the map.

## Properties

### Package properties

| Property              | Type             | Default | Description                                                              |
| --------------------- | ---------------- | ------- | ------------------------------------------------------------------------ |
| `charts` **required** | array of objects | `[]`    | Chart configurations. See [Chart properties](#chart-properties).         |
| `version`             | string           | —       | Version of the configuration schema. The only accepted value is `"1.0"`. |

### Chart properties

GeoView uses `layers` to associate each `charts[]` item with map layers. For the chart options themselves, see the [GeoChart configuration properties](https://github.com/Canadian-Geospatial-Platform/geochart/blob/develop/schema-inputs.json). Paths below are relative to each chart item; **required** marks properties required by GeoView or GeoChart.

| Property                                                                               | Type                                                                  | Default                                | Description                                                                                                                            |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `layers` **required**                                                                  | array of objects                                                      | —                                      | Layers that use this chart.                                                                                                            |
| `layers[].layerId` **required**                                                        | string                                                                | —                                      | Complete [layer path](../../docs/programming/terminology.md) of the layer, for example `"myLayerId/0"`.                                |
| `layers[].propertyValue`                                                               | string                                                                | —                                      | Feature attribute that identifies each clicked feature when `query` is set. Required with `query`.                                     |
| `layers[].propertyDisplay`                                                             | string                                                                | —                                      | Feature attribute shown in the feature drop-down when `query` is set. Without it, features are named `Feature`.                        |
| `chart` **required**                                                                   | `"line"`, `"bar"`, `"pie"` or `"doughnut"`                            | —                                      | Chart type.                                                                                                                            |
| `title`                                                                                | string                                                                | Layer name                             | Chart title.                                                                                                                           |
| `query`                                                                                | object                                                                | —                                      | Fetches the chart data of the clicked feature from a table or service. See [Chart data](#chart-data).                                  |
| `query.type` **required**                                                              | `"esriRegular"`, `"ogcAPIFeatures"` or `"json"`                       | —                                      | Kind of source.                                                                                                                        |
| `query.url` **required**                                                               | string                                                                | —                                      | URL of an Esri service layer or table, an OGC API Features collection, or a GeoJSON `.json` file.                                      |
| `query.queryOptions.whereClauses`                                                      | array of objects                                                      | —                                      | Filters applied to the source. All clauses must match.                                                                                 |
| `query.queryOptions.whereClauses[].field` **required**                                 | string                                                                | —                                      | Source field to filter on.                                                                                                             |
| `query.queryOptions.whereClauses[].valueFrom`                                          | string                                                                | —                                      | Attribute of the clicked feature that provides the value. Use either `valueFrom` or `valueIs`.                                         |
| `query.queryOptions.whereClauses[].valueIs`                                            | string                                                                | —                                      | Literal value. Use either `valueFrom` or `valueIs`.                                                                                    |
| `query.queryOptions.whereClauses[].prefix`, `query.queryOptions.whereClauses[].suffix` | string                                                                | —                                      | Text added before and after the value, for example `"'"` to quote a string value.                                                      |
| `query.queryOptions.orderByField`                                                      | string                                                                | —                                      | Source field used to sort the results.                                                                                                 |
| `geochart` **required**                                                                | object                                                                | —                                      | Chart layout.                                                                                                                          |
| `geochart.xAxis` **required**                                                          | object                                                                | —                                      | X axis.                                                                                                                                |
| `geochart.xAxis.property` **required**                                                 | string                                                                | —                                      | Attribute that provides the X values.                                                                                                  |
| `geochart.xAxis.type`                                                                  | `"linear"`, `"logarithmic"`, `"category"`, `"time"` or `"timeseries"` | `"linear"`                             | Axis scale.                                                                                                                            |
| `geochart.xAxis.label`                                                                 | string                                                                | —                                      | Axis label.                                                                                                                            |
| `geochart.xAxis.grid.display`                                                          | boolean                                                               | `true`                                 | Shows the grid lines and the tick lines of the axis. Applied to line charts with a `time` or `timeseries` X axis only.                 |
| `geochart.xAxis.grid.drawOnChartArea`                                                  | boolean                                                               | `true`                                 | Shows the grid lines on the chart area. The tick lines stay visible. Applied to line charts with a `time` or `timeseries` X axis only. |
| `geochart.xAxis.timeFormat`                                                            | string, or object with `en` and `fr` strings                          | Short display date format of the layer | Format of the dates on a time axis, for example `"MMM dd, yyyy"` or `{ "en": "MMM dd, yyyy", "fr": "d MMM yyyy" }`.                    |
| `geochart.xAxis.timeIANA`                                                              | string                                                                | Display time zone of the map           | [IANA time zone](https://www.iana.org/time-zones) of the dates, for example `"America/Toronto"`.                                       |
| `geochart.xAxis.ticksRule`                                                             | `"auto"` or `"data"`                                                  | `"auto"`                               | `auto` calculates the ticks; `data` places them on the data values. Applied to line charts with a `time` or `timeseries` X axis only.  |
| `geochart.xAxis.usePalette`                                                            | boolean                                                               | `false`                                | Uses the GeoChart color palette.                                                                                                       |
| `geochart.xAxis.paletteBackgrounds`                                                    | array of strings                                                      | —                                      | `rgba()` colors used for backgrounds.                                                                                                  |
| `geochart.xAxis.paletteBorders`                                                        | array of strings                                                      | —                                      | `rgb()` colors used for borders.                                                                                                       |
| `geochart.yAxis` **required**                                                          | object                                                                | —                                      | Y axis. Same properties as `xAxis` except `timeFormat`, `timeIANA` and `ticksRule`; `yAxis.property` is **required**.                  |
| `geochart.yAxis.tooltipSuffix`                                                         | string                                                                | —                                      | Text added after the values in the chart tooltip, for example a unit.                                                                  |
| `geochart.borderWidth`                                                                 | number                                                                | —                                      | Width of the borders, or of the lines in a line chart.                                                                                 |
| `geochart.useSteps`                                                                    | `"before"`, `"after"`, `"middle"` or `false`                          | `false`                                | Draws a line chart as steps.                                                                                                           |
| `geochart.tension`                                                                     | number                                                                | —                                      | Curve tension of the lines in a line chart.                                                                                            |
| `category`                                                                             | object                                                                | —                                      | Splits the data into datasets, shown in the legend.                                                                                    |
| `category.property` **required**                                                       | string                                                                | —                                      | Attribute used to group the records.                                                                                                   |
| `category.usePalette`, `category.paletteBackgrounds`, `category.paletteBorders`        | boolean, array of strings, array of strings                           | `false`, —, —                          | Same as the axis palette properties.                                                                                                   |
| `datasources`                                                                          | array of objects                                                      | Built from the clicked features        | Static chart data. See [Chart data](#chart-data).                                                                                      |
| `datasources[].display` **required**                                                   | string                                                                | —                                      | Name shown in the feature drop-down.                                                                                                   |
| `datasources[].value`                                                                  | string or number                                                      | —                                      | Value that identifies the data source when `display` is not unique.                                                                    |
| `datasources[].sourceItem`                                                             | object                                                                | —                                      | Attributes read by `whereClauses[].valueFrom`.                                                                                         |
| `datasources[].items`                                                                  | array of objects                                                      | —                                      | Records to chart. When set, nothing is fetched from `query.url`.                                                                       |
| `ui.xSlider`, `ui.ySlider`                                                             | object                                                                | —                                      | Slider that filters the displayed range of an axis: `display` (boolean, **required**), `step`, `min` and `max` (numbers).              |
| `ui.stepsSwitcher`                                                                     | boolean, or array of `"before"`, `"after"`, `"middle"` and `false`    | `false`                                | Shows a drop-down to change `useSteps`. An array limits the choices.                                                                   |
| `ui.scalesSwitcher`                                                                    | boolean, or array of axis scales                                      | `false`                                | Shows a drop-down to change the axis scale. An array limits the choices.                                                               |
| `ui.resetStates`                                                                       | boolean                                                               | `false`                                | Shows a button that resets the chart controls.                                                                                         |
| `ui.description`                                                                       | string                                                                | —                                      | Text shown under the chart.                                                                                                            |
| `ui.download`                                                                          | boolean                                                               | `false`                                | Shows a download button.                                                                                                               |
| `chartjsOptions`                                                                       | object                                                                | —                                      | Additional [Chart.js options](https://www.chartjs.org/docs/latest/general/options.html).                                               |

## Examples

Replace the layer paths below with layer paths from your own map configuration.

### Minimal

A bar chart of the clicked features of one layer, with one bar per feature:

```json
{
  "corePackagesConfig": [
    {
      "geochart": {
        "charts": [
          {
            "layers": [{ "layerId": "myLayerId/0" }],
            "chart": "bar",
            "geochart": {
              "xAxis": { "property": "name", "type": "category" },
              "yAxis": { "property": "population" }
            }
          }
        ]
      }
    }
  ]
}
```

### Complete

A time series of the measurements of the clicked monitoring station, fetched from an Esri table and split by radionuclide. This chart comes from the [GeoChart demo configuration](../geoview-core/public/configs/navigator/demos/13-package-geochart.json), which also includes the matching layer:

```json
{
  "corePackagesConfig": [
    {
      "geochart": {
        "version": "1.0",
        "charts": [
          {
            "layers": [
              {
                "layerId": "airborne_radioactivity/1",
                "propertyValue": "OBJECTID",
                "propertyDisplay": "Location_Emplacement"
              }
            ],
            "chart": "line",
            "title": "Airborne radioactivity",
            "query": {
              "type": "esriRegular",
              "url": "https://maps-cartes.services.geo.ca/server_serveur/rest/services/HC/airborne_radioactivity_en/MapServer/3",
              "queryOptions": {
                "whereClauses": [
                  {
                    "field": "Location_Emplacement",
                    "prefix": "'",
                    "valueFrom": "Location_Emplacement",
                    "suffix": "'"
                  }
                ],
                "orderByField": "CollectionStart_DebutPrelevement"
              }
            },
            "geochart": {
              "xAxis": {
                "type": "time",
                "property": "CollectionStart_DebutPrelevement",
                "label": "Collected date",
                "grid": { "drawOnChartArea": false },
                "timeFormat": { "en": "MMM dd, yyyy", "fr": "d MMM yyyy" }
              },
              "yAxis": {
                "type": "linear",
                "property": "Activity_Activite_mBqm3",
                "label": "Activity (mBqm3)",
                "grid": { "drawOnChartArea": false },
                "tooltipSuffix": "mBqm3"
              },
              "borderWidth": 1
            },
            "category": {
              "property": "Radionuclide_Radionucleide",
              "usePalette": false
            },
            "ui": {
              "xSlider": { "display": true },
              "ySlider": { "display": true },
              "stepsSwitcher": true,
              "scalesSwitcher": ["linear", "logarithmic"],
              "resetStates": true,
              "description": "This is a description text",
              "download": true
            }
          }
        ]
      }
    }
  ]
}
```

## API

Get the plugin with `cgpv.api.getMapViewer('<mapId>').plugins['geochart']` or `mapViewer.getPlugin('geochart')`. Its `redrawChart()` method redraws the chart, for example after the size of its container changed.

The charts are managed by the core `GeoChartController`, available as `mapViewer.controllers.geoChartController` when the package is loaded:

| Method                                      | Description                                                                        |
| ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `initCharts(charts)`                        | Replaces all chart configurations. Each layer of `layers[]` gets the chart.        |
| `addChart(layerPath, chart)`                | Adds or replaces the chart of a layer.                                             |
| `removeChart(layerPath, callbackWhenEmpty)` | Removes the chart of a layer. `callbackWhenEmpty` is called when no chart remains. |
| `setSelectedLayerPath(layerPath)`           | Selects the layer whose chart is shown. Use `''` to clear the selection.           |

These methods do not show or hide the Chart tab. `mapViewer.controllers` is a legacy accessor and the controller is `undefined` when the package is not loaded.

To read the package state, use `mapViewer.stateApi.getPluginState('geochart', state)` with `state` set to `'geochartChartsConfig'` (charts by layer path), `'selectedLayerPath'` or `'layerDataArray'` (latest feature query results of the map layers).

```typescript
const mapViewer = cgpv.api.getMapViewer('map1');

mapViewer.controllers.geoChartController?.setSelectedLayerPath('myLayerId/0');
const selectedLayerPath = mapViewer.stateApi.getPluginState('geochart', 'selectedLayerPath');
```

See [Geochart Plugin](../../docs/app/events/controllers.md#geochart-plugin) in the Controllers API. The package has no package-specific events.

## Notes

### Chart data

The chart data depends on the chart configuration:

- **No `query` and no `datasources`**: the chart uses the attributes of the clicked features of the layer, so `xAxis.property`, `yAxis.property` and `category.property` are feature attribute names.
- **`query`**: each clicked feature becomes an entry of the feature drop-down, named with its `propertyDisplay` attribute. For the selected feature, the records are fetched from `query.url`, filtered with `whereClauses`, where `valueFrom` reads an attribute of the clicked feature. Axis and category properties are field names of the queried source.
- **`datasources`**: the first data source is shown once for each clicked feature, as `Feature 1`, `Feature 2` and so on. Use it for static or test data.

### Chart panel

- The Chart tab is hidden until at least one chart configuration exists, from the package configuration or from a GeoCore layer.
- The panel lists the layers that have a chart and are in their visible scale range. Layers hidden on the map are listed but disabled, and a selected layer is deselected when it is hidden.
- After a map click with no selected layer, the first listed layer with features is selected.
- In the Details panel, a chart button opens the chart of the feature's layer. It appears when the layer has a chart and the click returned features. It is hidden on small screens and in [keyboard navigation mode](../../docs/app/accessibility.md#keyboard-navigation-mode).
- `footerBar.selectedGeochartLayerPath` selects a layer, not a feature. To populate its chart without a map click, also set `map.viewSettings.initialClickCoordinate` to a point on a queryable feature of that layer. See [footerBar](../../docs/app/config/configuration-reference.md#footerbar-optional).
- A GeoCore layer whose metadata includes a chart configuration adds its chart when the layer is added, from the map configuration or from the Add Layer panel. Removing the layer removes its chart, and the Chart tab is hidden when no chart remains.
- When a map configuration is created from the current map state, the `geochart` entry of `corePackagesConfig` is replaced with the current charts, and `footerBar.selectedGeochartLayerPath` receives the selected layer.

### Known issues

- A chart without `layers` still stops the package from loading its charts. Schema validation logs the missing property, but the invalid configuration is still passed to the package.
- When a map configuration is created from the map state, a chart linked to several layers is written once for each layer.
