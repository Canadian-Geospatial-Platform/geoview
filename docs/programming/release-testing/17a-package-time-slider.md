# 17a — Time Slider

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-17a-time-slider.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-17a-time-slider.html) — Map 1 (GeoCore HFE + NAPL with time slider in footer bar); Map 2 is an empty viewer for manual checks.
>
> **Navigator configs:** `demos/11-package-time-slider.json`, `demos/12-package-time-slider-custom.json`

Time slider plugin for time-aware layers. The time slider is a core package plugin (`geoview-time-slider`) that appears in the footer bar for layers with time dimension metadata.

## Layer Types

Config: `configs/navigator/demos/11-package-time-slider.json`

| Test                    | Description                                    | Steps                                                                                         | Expected Result                                                             | Auto |
| ----------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---- |
| WMS time-aware layer    | Time slider loads for WMS                      | 1. Load the config<br>2. Check a WMS layer with time dimension                                | Time slider appears in footer bar for that layer                            | M    |
| Esri Dynamic time-aware | Time slider follows registered temporal layers | 1. Check an Esri Dynamic layer with time info<br>2. Perform the footer lifecycle checks below | Correct time range; tab remains available only while temporal layers remain | C    |
| Esri Feature time-aware | Time slider loads for Esri Feat                | 1. Check an Esri Feature layer with time info                                                 | Time slider appears and shows correct time range                            | M    |
| Esri Image time-aware   | Time slider loads for Esri Image               | 1. Check an Esri Image layer with time info                                                   | Time slider appears and shows correct time range                            | M    |

### Footer lifecycle

For manual checks, use Map 1 of the test page or the navigator's `layers/esri-dynamic.json` configuration.
For automated coverage, run the Time Slider suite on Map 12 of the [automated test page](programming/release-testing/00-automated-suite.md).
Its footer lifecycle test starts with an empty map and uses GeoJSON fixtures with a synthetic temporal dimension,
not the service-backed Esri Dynamic layer.

- Delete a non-temporal layer while a temporal layer remains; keep Time Slider visible. With two
  temporal layers, deleting the first keeps the tab visible; deleting the final one hides it after
  the undo window expires. Add a temporal layer again and confirm that the tab returns.
- Undo deletion of the final temporal layer; the layer and Time Slider remain available.
- With GeoChart enabled, delete the final temporal layer while a separate chart layer remains.
  Time Slider hides immediately after deletion completes, GeoChart stays visible, and deleting the
  final chart layer then hides GeoChart independently.

## Custom Time Slider

Config: `configs/navigator/demos/12-package-time-slider-custom.json`

| Test                 | Description                               | Steps                                                                                                                                                   | Expected Result                                                                                           | Auto |
| -------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---- |
| Custom slider config | Custom range/defaults and shortcuts apply | 1. Load the custom time slider config<br>2. In Layers, use the time-slider shortcut for `fire_perimeters/1`, `floods_canada/1` and `historical-flood/0` | Each shortcut selects "Progression and Perimeters of Fires and Floods" with its configured range/defaults | M    |
| Custom description   | Custom text appears                       | 1. Check the time slider panel for custom description                                                                                                   | Custom description text appears below or above the slider                                                 | M    |

## Slider Controls

Config: `configs/navigator/demos/11-package-time-slider.json`

| Test                  | Description                     | Steps                                                                        | Expected Result                                              | Auto |
| --------------------- | ------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------ | ---- |
| Drag slider thumb     | Map updates on drag             | 1. Drag the slider thumb(s)                                                  | Map updates to show features at the selected time            | M    |
| Single handle         | One thumb for single time value | 1. Check a layer with a single time value (WMS with `default` attribute)     | One thumb appears on the slider                              | M    |
| Dual handles (range)  | Two thumbs for time range       | 1. Check a layer with time range (Esri layers or WMS without `default`)      | Two thumbs appear for start/end time selection               | M    |
| Play button           | Animation plays forward         | 1. Click play                                                                | Slider animates through time steps; map updates at each step | M    |
| Pause button          | Animation stops                 | 1. Click pause during animation                                              | Animation stops at the current position                      | M    |
| Step forward/backward | Single time step increment      | 1. Use step buttons to move one time step                                    | Slider moves exactly one time step; map updates              | M    |
| Reverse direction     | Animation plays backward        | 1. Toggle reverse direction<br>2. Click play                                 | Animation plays backward through time steps                  | M    |
| Lock handles          | Handles move in sync            | 1. For dual-handle sliders, lock both handles together<br>2. Drag one handle | Both handles move in sync maintaining the range width        | M    |
| Speed control         | Animation rate changes          | 1. Change animation speed                                                    | Animation rate changes accordingly                           | M    |

## Time Filtering

Config: `configs/navigator/demos/11-package-time-slider.json`

| Test                    | Description                   | Steps                                        | Expected Result                                                            | Auto |
| ----------------------- | ----------------------------- | -------------------------------------------- | -------------------------------------------------------------------------- | ---- |
| Filter applied to map   | Map shows time-filtered data  | 1. Move the slider to a specific time        | Map only shows features within the selected time range                     | M    |
| Filter applied to table | Table shows filtered features | 1. Move the slider<br>2. Open the data table | Data table shows only time-filtered features                               | M    |
| Filtering toggle off    | Filter cleared                | 1. Toggle the filter switch off              | Time filter is cleared; all features display regardless of slider position | M    |
| Filtering toggle on     | Filter re-applies             | 1. Toggle the filter switch back on          | Time filter re-applies based on the current slider position                | M    |

## Geocore Auto-Creation

Demo page: `templates/demos/add-layers.html`

| Test                     | Description                           | Steps                                                                                                                        | Expected Result                                                    | Auto |
| ------------------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---- |
| Geocore with time slider | Time slider auto-creates from geocore | 1. Open `add-layers.html` demo page<br>2. Add a geocore UUID with time slider metadata (e.g., Wireless Network geocore UUID) | Time slider auto-creates for the layer based on VCS package config | M    |
