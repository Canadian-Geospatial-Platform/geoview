# 18 — Global Settings

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-18-global-settings.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-18-global-settings.html) — Map 1 (geo.ca theme, no `globalSettings`), Map 2 (dark theme), Map 3 (light theme), Map 4 (Canada.ca theme), Map 5 (red highlight color, Details panel), Map 6 (ISO date display mode).

Global settings that affect all layers and panels. The keys, accepted values and defaults are described in the configuration reference: [globalSettings](guide/config/configuration-reference.md#globalsettings-optional) and [serviceUrls](guide/config/configuration-reference.md#serviceurls-optional).

Config: `configs/navigator/demos/20-global-settings.json` (`canRemoveSublayers: false`, most layer types disabled, `showUnsymbolizedFeatures: false`, `showLayerHighlightLayerBbox: false`, `coordinateInfoEnabled: true`, `hideCoordinateInfoSwitch: true`, `displayDateMode: "iso"`)

## Coord Info Toggle

Keys: `globalSettings.coordinateInfoEnabled` (initial state) and `globalSettings.hideCoordinateInfoSwitch` (hides the "Show coordinate info" switch in Details without changing the state).

| Test                     | Description                               | Steps                                                                                                                                                                                                  | Expected Result                                                                                                                                                                                        | Auto |
| ------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| Coord info default true  | Coordinate info enabled on load           | 1. Open [sandbox.html](https://canadian-geospatial-platform.github.io/geoview/public/sandbox.html) and add `"globalSettings": { "coordinateInfoEnabled": true }`<br>2. Create the map and open Details | The "Show coordinate info" switch is on and the Coordinate Info entry is listed before any click. Automated in `testCoordinateInfoConfig(true, false)` (suite-map-config)                              | A    |
| Coord info toggle off    | Coordinates stop appearing                | 1. On Map 5, open Details, turn on "Show coordinate info" and click the map<br>2. Turn the switch off and click the map again                                                                          | Coordinates stop appearing. Automated in `testShowCoordinateInfoToggle` (suite-details)                                                                                                                | A    |
| Coord info toggle on     | Coordinates reappear                      | 1. Turn the switch back on                                                                                                                                                                             | Coordinates reappear for the last clicked location. Automated in `testShowCoordinateInfoToggle` (suite-details)                                                                                        | A    |
| Coord info default false | Coordinate info off on load               | 1. On Map 5 (no `coordinateInfoEnabled`), open Details                                                                                                                                                 | The switch is off and no Coordinate Info entry is listed. Automated in `testCoordinateInfoConfig()` and `testCoordinateInfoConfig(false, false)` (suite-map-config)                                    | A    |
| Enable before a click    | Switch works before any map click         | 1. Reload Map 5 and open Details without clicking the map<br>2. Turn on the switch<br>3. Click the map                                                                                                 | The switch is usable before a click; coordinate values show `-` until the click, then the clicked coordinates display. Automated in `testCoordinateInfoManualActivationBeforeClick` (suite-map-config) | A    |
| Hidden switch, enabled   | Coordinate info stays on without a switch | 1. Load `20-global-settings.json` (`coordinateInfoEnabled: true`, `hideCoordinateInfoSwitch: true`)<br>2. Open Details and click the map                                                               | No switch is shown and coordinate info still displays for the clicked location. Automated in `testCoordinateInfoConfig(true, true)` (suite-map-config)                                                 | A    |

## Unsymbolized Features

Key: `globalSettings.showUnsymbolizedFeatures` (default `true`). It controls whether features that match no style class are listed in the data table and Details; it does not change what the map draws. Layer: Permafrost GeoCore layer `4baa66ad-aa29-4233-a6a8-7f5cbefb5ea8`, which is in `20-global-settings.json`.

| Test                | Description                            | Steps                                                                                                                                                         | Expected Result                                                                                                                        | Auto |
| ------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Unsymbolized shown  | All features listed by default         | 1. On Map 1 (no `showUnsymbolizedFeatures`), add the Permafrost GeoCore layer from the layers panel (Add Layer)<br>2. Make it visible and open its data table | The summary shows all features (213 feature(s)). Automated in `testShowUnsymbolizedFeaturesTrue` (suite-data-table)                    | A    |
| Unsymbolized hidden | Unsymbolized features are filtered out | 1. Load `20-global-settings.json` (`showUnsymbolizedFeatures: false`)<br>2. Make the Permafrost layer visible and open its data table                         | The summary shows fewer features than the total (68 of 213 total). Automated in `testShowUnsymbolizedFeaturesFalse` (suite-data-table) | A    |

## Sublayer Removal

Key: `globalSettings.canRemoveSublayers` (default `true`). A sublayer's own `initialSettings.controls.remove` overrides it.

| Test                   | Description                           | Steps                                                                                                                                | Expected Result                                                                                              | Auto |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---- |
| Can remove sublayer    | Sublayers removable when allowed      | 1. Load `configs/navigator/layers/all-layers.json` (no `canRemoveSublayers`)<br>2. Open the GeoJSON Sample group in the layers panel | Sublayers can be removed                                                                                     | C    |
| Cannot remove sublayer | Remove option disabled when prevented | 1. Load `20-global-settings.json` (`canRemoveSublayers: false`)<br>2. Open the GeoJSON Sample group in the layers panel              | Sublayers have no remove option, except Points 1 (`controls.remove: true`); root layers can still be removed | C    |

## Highlight Layer

Key: `globalSettings.showLayerHighlightLayerBbox` (default `true`).

| Test                   | Description                            | Steps                                                                                                                  | Expected Result                                                    | Auto |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---- |
| Highlight with no bbox | Layer highlight without a bounding box | 1. Load `20-global-settings.json` (`showLayerHighlightLayerBbox: false`)<br>2. Highlight a layer from the layers panel | The layer is highlighted without a bounding box and without errors | M    |

## Disabled Layer Types

Key: `globalSettings.disabledLayerTypes`.

| Test                   | Description                                     | Steps                                                     | Expected Result                                        | Auto |
| ---------------------- | ----------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------ | ---- |
| Disabled types setting | Disabled types cannot be added via Add Layer UI | 1. Load `20-global-settings.json`<br>2. Open Add Layer UI | The disabled types are not offered and cannot be added | C    |

## Theme

Theme is set via config property `"theme"`: `"geo.ca"` (default), `"light"`, `"dark"`, or `"canada.ca"`.

| Test            | Description                                               | Steps                                               | Expected Result                                                                  | Auto |
| --------------- | --------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- | ---- |
| geo.ca theme    | Branded geo.ca theme renders                              | 1. Look at Map 1 (`"theme": "geo.ca"`, the default) | Branded geo.ca theme renders (standard GeoView colors)                           | M    |
| Dark theme      | Dark backgrounds, light text, correct icons               | 1. Look at Map 2 (`"theme": "dark"`)                | Dark backgrounds, light text, correct icon colors                                | M    |
| Light theme     | Light backgrounds, dark text                              | 1. Look at Map 3 (`"theme": "light"`)               | Light backgrounds, dark text                                                     | M    |
| Canada.ca theme | Government of Canada colours and typography are available | 1. Look at Map 4 (`"theme": "canada.ca"`)           | `#26374a` main colour, black/white/grey styling, and Helvetica typography render | M    |

## Highlight Color

Config property: `map.highlightColor` — options: `aqua` (default), `black`, `white`, `red`, `green`.

| Test                   | Description                     | Steps                                                    | Expected Result                         | Auto |
| ---------------------- | ------------------------------- | -------------------------------------------------------- | --------------------------------------- | ---- |
| Default highlight      | Highlight uses default color    | 1. On Map 6 (no `highlightColor`), click a feature       | Highlight uses the default color (aqua) | M    |
| Custom highlight color | Highlight uses configured color | 1. On Map 5 (`"highlightColor": "red"`), click a feature | Highlight uses the configured color     | C    |

## Service URLs Override

Config property: `serviceUrls` — overrides default service endpoints. No test page sets it: edit the configuration in [sandbox.html](https://canadian-geospatial-platform.github.io/geoview/public/sandbox.html). The RCS endpoint (`rcsUrl`) is checked in [24 — CDTK, RCS, GeoCore Custom](testing/release/24-cdtk-rcs-geocore-custom.md).

| Test                     | Description                                | Steps                                                                                                                                                                        | Expected Result                                                                                                                         | Auto |
| ------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Custom geolocator        | Geolocator uses custom endpoint            | 1. Set `geolocatorUrl` to the actual URL but remove the API key, keeping only `locate`<br>2. Perform a search                                                                | Geolocator returns fewer results than default (missing key limits results)                                                              | M    |
| Custom geocore URL       | GeoCore loading uses custom endpoint       | 1. While on VPN, set `geocoreUrl` to `https://dev.geocore.api.geo.ca`<br>2. Add a GeoCore layer                                                                              | GeoCore layer loading uses the dev endpoint                                                                                             | M    |
| Custom proxy URL         | CORS-proxied requests use custom proxy     | 1. Set `proxyUrl` to `https://example.com/proxy`<br>2. Load a layer that requires CORS proxy (e.g., a WMS behind same-origin)                                                | Layer fails to load, proving the override is being used                                                                                 | M    |
| Coordinate info services | UTM zone, NTS sheet and altitude endpoints | 1. Set `utmZoneUrl`, `ntsSheetUrl` and `altitudeUrl` to `https://example.com/none` and `globalSettings.coordinateInfoEnabled` to `true`<br>2. Open Details and click the map | Latitude and longitude still display; the UTM, easting/northing, NTS and elevation fields have no value, proving the overrides are used | M    |

## Date Display Mode

Key: `globalSettings.displayDateMode`, `"iso"` or `"long"` (default `"long"`).

| Test                | Description               | Steps                                                                                                                                                                                                          | Expected Result                                                                           | Auto |
| ------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---- |
| ISO date format     | Dates show as ISO         | 1. On Map 6, click a feature with date fields<br>2. Check details panel and data table                                                                                                                         | Dates display in ISO format (e.g., `2024-01-15`)                                          | C    |
| Long date format    | Dates show in long format | 1. On [rt-17b Map 1](https://canadian-geospatial-platform.github.io/geoview/public/rt-17b-geochart.html) (same Airborne layer, no `displayDateMode`), click a feature<br>2. Check details panel and data table | Dates display in long format (e.g., `Jan 15, 2024` in English, `15 janv. 2024` in French) | C    |
| Date timezone local | Local timezone applied    | 1. On Map 6, check date values with time components                                                                                                                                                            | Times reflect the browser's local timezone                                                | M    |
