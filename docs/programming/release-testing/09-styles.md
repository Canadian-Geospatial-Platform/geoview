# 09 — Styles

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-09-styles.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-09-styles.html) — Map 1 (GeoJSON polygons + CSO classBreaks + GeoCore layer), Map 2 (feature visual variables), Map 3 (complex classifications), Map 4 (symbol shapes & fill patterns), Map 5 (configured feature labels).
>
> **Navigator configs** (for detailed visual tests): `layers/geojson.json` ([Layers Navigator](https://canadian-geospatial-platform.github.io/geoview/public/layers-navigator.html)), `demos/26-feature-visual-variables.json`, `demos/27-complex-classifications.json`, `demos/29-symbol-shapes-fill-patterns.json`, `demos/25-configured-feature-labels.json` ([Demos Navigator](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html))

> **Blocked:** rt-09 Maps 2–5 still load the old `demos/25-feature-visual-variables.json`, `demos/26-complex-classifications.json`, `demos/28-symbol-shapes-fill-patterns.json`, and `demos/24-configured-feature-labels.json` file names, which no longer exist. Until the page is fixed, run those checks from the [Demos Navigator](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html) with the option named in each section.

Style rendering, visual variables, classification, symbol shapes, fill patterns, and feature labels.

## Polygon GeoJSON

Config: `configs/navigator/layers/geojson.json` (GeoJSON polygons layer `polygons.json` in EPSG:3978); rt-09 Map 1 loads the same `polygons.json` in EPSG:3978

| Test             | Description            | Steps                                                                           | Expected Result                                            | Auto |
| ---------------- | ---------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---- |
| Ontario polygons | Polygon styles visible | 1. On Map 1 (or load **GeoJSON** in the Layers Navigator)<br>2. Zoom to Ontario | 2 polygon styles visible in Ontario (check legend and map) | M    |

## Visual Variables

Config: `configs/navigator/demos/26-feature-visual-variables.json` — Demos Navigator **Feature Visual Variables from Renderer** (rt-09 Map 2 is blocked). Two esriFeature layers: **Wind Direction with rotation** (NOAA METAR; visual variables come from the service renderer) and **Variable Size Opacity and Color by field value** (historical-flood; `colorInfo`, `sizeInfo`, `opacityInfo` mapped to `OBJECTID`)

| Test               | Description                     | Steps                                                                                                            | Expected Result                                                                                              | Auto |
| ------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---- |
| Size variation     | Features vary by attribute      | 1. Load **Feature Visual Variables from Renderer** in the Demos Navigator<br>2. Check the historical-flood layer | Features vary in size based on `OBJECTID` (8 to 16)                                                          | M    |
| Color variation    | Color gradient applied          | 1. Check the historical-flood layer                                                                              | Features vary in color from red to blue based on `OBJECTID`                                                  | M    |
| Opacity variation  | Opacity gradient applied        | 1. Check the historical-flood layer                                                                              | Features vary in opacity from 0.5 to 1.0 based on `OBJECTID`                                                 | M    |
| Rotation variation | Symbols rotate by attribute     | 1. Check the **Wind Direction with rotation** layer                                                              | Wind symbols point in different directions, following the rotation visual variable from the service renderer | M    |
| Legend accuracy    | Legend matches visual variables | 1. Open the legend panel                                                                                         | Legend accurately represents the visual variable ranges                                                      | M    |

## Complex Classifications

Config: `configs/navigator/demos/27-complex-classifications.json` — Demos Navigator **Complex Classifications** (rt-09 Map 3 is blocked). WMS/WFS function styles, esriDynamic/esriFeature valueExpression, uniqueValue by century: 1600s–2000s

| Test                     | Description                     | Steps                                                                                         | Expected Result                                                                          | Auto |
| ------------------------ | ------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---- |
| Unique value style       | Distinct symbols per category   | 1. Load **Complex Classifications** in the Demos Navigator<br>2. Check the ESRI Feature layer | Layers with uniqueValue classification render distinct symbols per category (by century) | M    |
| Value expression         | Expression-based classification | 1. Check the ESRI Dynamic layer                                                               | Layer with valueExpression classification renders correctly                              | M    |
| Function style (WMS/WFS) | Filter functions applied        | 1. Check the WMS and WFS layers                                                               | Layers with function-style filters render correctly                                      | M    |

## Symbol Shapes & Fill Patterns

Config: `configs/navigator/demos/29-symbol-shapes-fill-patterns.json` — Demos Navigator **Symbol Shapes, Fill Patterns, Line & Icon Styles** (rt-09 Map 4 is blocked). Point layers: classBreaks by `Red` field (circle, diamond, square) plus simple triangle, star, plus (+), and X layers; **Custom Icon Markers**; **Lines with Various Styles** (uniqueValue by `Province`); 8 polygon fill patterns: solid, backwardDiagonal, cross, diagonalCross, forwardDiagonal, horizontal, vertical, null

| Test          | Description             | Steps                                                                                                            | Expected Result                                                                                                                               | Auto |
| ------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Shape symbols | All shapes render       | 1. Load **Symbol Shapes, Fill Patterns, Line & Icon Styles** in the Demos Navigator<br>2. Check each point layer | All symbol shapes render correctly (circle, diamond, square, triangle, star, plus, X)                                                         | M    |
| Icon symbols  | Custom markers render   | 1. Check the icon symbol layer                                                                                   | Custom icon markers render from `icon_points.json`                                                                                            | M    |
| Line styles   | Line dash styles render | 1. Check the **Lines with Various Styles** layer<br>2. Compare legend and map                                    | Quebec lines render blue dash-dot-dot, Ontario lines render red short-dash, and other provinces use the grey solid **Other Province** default | M    |
| Fill patterns | Polygon fills render    | 1. Check each polygon layer                                                                                      | All 8 fill patterns render correctly (solid, backwardDiagonal, cross, diagonalCross, forwardDiagonal, horizontal, vertical, null)             | M    |

## Style Item Visibility

> Tested in [07 — Legend](programming/release-testing/07-legend.md#style-classes-visibility) and [08 — Layers](programming/release-testing/08-layers.md#style-classes-visibility).

## WMS Legend Images

> Tested in [07 — Legend](programming/release-testing/07-legend.md#wms-legend-images) (legend images and lightbox) and [08 — Layers](programming/release-testing/08-layers.md#wms-layer-settings) (right panel images).

## Feature Labels

Config: `configs/navigator/demos/25-configured-feature-labels.json` — Demos Navigator **Layer Text / Label Settings** (rt-09 Map 5 is blocked). The **Toronto Neighbourhoods** layer labels `AREA_NA7` (Arial 12px bold italic, white 2px halo, background box with padding, wrapping, offset, declutter, zoom 5–19); the **U2 Tour Locations** layer uses a multi-segment text array with `declutterMode: obstacle`. For each `layerText` property, see [Layer Text Configuration](app/config/configuration-reference.md#layer-text-configuration).

> Label toggle on/off tested in [08 — Layers](programming/release-testing/08-layers.md#text-labelling).

| Test                        | Description                       | Steps                                                                                   | Expected Result                                                                                                                                                                   | Auto |
| --------------------------- | --------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Labels render from config   | Text labels on features           | 1. Load **Layer Text / Label Settings** in the Demos Navigator                          | Text labels appear on map features at appropriate positions                                                                                                                       | M    |
| Label field                 | Correct field displayed           | 1. Compare label text with the `AREA_NA7` field value                                   | Label displays the correct field value (Toronto neighbourhood area name)                                                                                                          | M    |
| Label styling               | Font/halo/color applied           | 1. Inspect label appearance                                                             | Font size (12px), bold italic, white halo outline match the config                                                                                                                | M    |
| Label box and wrapping      | Background, padding, wrap, offset | 1. Zoom in on the **Toronto Neighbourhoods** layer<br>2. Find a long neighbourhood name | Labels sit 15px above the feature anchor in a semi-transparent box with a thin black border and padding; long names wrap onto at most 3 lines                                     | M    |
| Rich text and obstacle mode | Multi-segment labels stay visible | 1. Zoom to level 6 or more on the **U2 Tour Locations** layer<br>2. Rotate the map      | Each label shows the tour name in bold with the date (`YYYY-MM`) on the next line; labels rotate with the map and stay visible where they overlap (`obstacle` does not hide them) | M    |
| Labels at zoom levels       | Readable across zooms             | 1. Zoom in/out                                                                          | Labels remain readable, declutter prevents excessive overlap                                                                                                                      | M    |
