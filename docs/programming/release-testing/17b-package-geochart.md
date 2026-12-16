# 17b — Geochart

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-17b-geochart.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-17b-geochart.html) — Map 1 (Airborne GeoCore with geochart in footer bar).
>
> **Navigator config:** `demos/13-package-geochart.json`

Geochart plugin for chart visualizations. The geochart is a core package plugin (`geoview-geochart`) that appears in the footer bar and renders Chart.js charts linked to map features.

## Chart Types

Config: `configs/navigator/demos/13-package-geochart.json`

| Test       | Description                  | Steps                                                                                       | Expected Result                                                                                   | Auto |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| Line chart | Line chart renders correctly | 1. Load the config<br>2. Click an Airborne Radioactivity point (`airborne_radioactivity/1`) | Line chart renders with data points, time x-axis and the "This is a description text" description | M    |
| Bar chart  | Bar chart renders correctly  | 1. Click a lake (`ogcFeatureLakes/lakes`)                                                   | Bar chart renders with correct bars and labels                                                    | M    |
| Pie chart  | Pie chart renders correctly  | 1. Click a polygon (`geojsonLYR5/base-group/polygons.json`)                                 | Pie chart renders with correct segments                                                           | M    |

## Interaction

Config: `configs/navigator/demos/13-package-geochart.json`

| Test           | Description                        | Steps                                                                                                                                                                      | Expected Result                                                                                                                                                                                 | Auto |
| -------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Click feature  | Chart updates on map click         | 1. Click on a feature on the map                                                                                                                                           | Geochart updates to show data for that feature. Opening the chart tab and selecting the queried layer is automated in `testGeochartPolygonsClick` (suite-geochart); the chart content is manual | C    |
| Slider         | Chart updates on slider drag       | 1. On the Airborne Radioactivity line chart, drag the x and y sliders                                                                                                      | Chart updates to reflect the slider position                                                                                                                                                    | M    |
| Stepper        | Chart updates on step              | 1. On the Airborne Radioactivity line chart, use the steps switcher                                                                                                        | Chart updates for each step                                                                                                                                                                     | M    |
| Scale switcher | Axis scale changes                 | 1. On the Airborne Radioactivity line chart, switch between linear and logarithmic                                                                                         | The y-axis redraws with the selected scale                                                                                                                                                      | M    |
| Download chart | Chart exported as image            | 1. Click the download button                                                                                                                                               | Chart is exported as an image file                                                                                                                                                              | M    |
| Lock chart     | Chart options kept across features | 1. Change the slider positions or uncheck a dataset/category<br>2. Click the lock button<br>3. Select another feature in the chart<br>4. Unlock and select another feature | While locked, the chart shows the new feature but keeps the slider positions and checkboxes; after unlocking, they reset on the next feature                                                    | M    |

## Geochart with CDTK

Config: `configs/navigator/demos/13-package-geochart-cdtk.json`

| Test          | Description                 | Steps                            | Expected Result                       | Auto |
| ------------- | --------------------------- | -------------------------------- | ------------------------------------- | ---- |
| CDTK geochart | CDTK-style geochart renders | 1. Load the CDTK geochart config | CDTK-style geochart renders correctly | M    |

## Shortcut from Details

Config: `configs/navigator/demos/13-package-geochart.json` (with details panel available)

| Test                     | Description                    | Steps                                                                            | Expected Result                                                                                                              | Auto |
| ------------------------ | ------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---- |
| Details → Chart shortcut | Chart opens from details panel | 1. Open Details panel<br>2. Click the chart shortcut on a geochart-enabled layer | The Geochart footer tab opens with the Details layer selected (automated in `testDetailsToGeochartShortcut`, suite-geochart) | A    |

## Geocore Auto-Creation

Map: rt-17b Map 1 (Airborne GeoCore layer). Demo page for adding other UUIDs: `templates/demos/add-layers.html`

| Test                  | Description                        | Steps                                                                                                             | Expected Result                                                                                                                                                                                                                               | Auto |
| --------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Geocore with geochart | Geochart auto-creates from geocore | 1. Open `add-layers.html` demo page<br>2. Add a geocore UUID with geochart metadata (e.g., Airborne geocore UUID) | Geochart auto-creates for the layer based on VCS package config. The chart config from GeoCore and the chart tab selection are automated in `testAddGeocoreLayerUUIDForGeochartAirborne` (suite-geochart); the add-layers page flow is manual | C    |
