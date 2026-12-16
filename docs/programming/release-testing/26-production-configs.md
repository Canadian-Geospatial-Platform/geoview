# 26 — Production Config Smoke Tests

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-26-production-configs.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-26-production-configs.html) — Links to all production demo pages.
>
> **Blocked:** The demo links on rt-26 use a `../` path and do not open. Use the direct demo link in each section.

Smoke tests for production-like configurations. These are real-world configs used by partner organizations. The goal is to verify no regressions — layers load, panels open, and no crashes occur.

## GeoDiscovery + Geochart

Demo: [demo-geodiscovery-geochart.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-geodiscovery-geochart.html)

| Test                  | Description              | Steps                                                                                       | Expected Result                                                 | Auto |
| --------------------- | ------------------------ | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---- |
| Config dropdown loads | Dropdown lists entries   | 1. Load `demo-geodiscovery-geochart.html`<br>2. Open the configuration dropdown             | All GeoDiscovery entries listed (EN/FR pairs)                   | M    |
| Load EN config        | English config renders   | 1. Select an English config (e.g., "Radionuclide Releases - Nuclear Processing Facilities") | Map loads with layers and geochart configured                   | M    |
| Load FR config        | French config renders    | 1. Select the French equivalent                                                             | Layers load with French names/labels                            | M    |
| Geochart interaction  | Chart from feature click | 1. Click a feature on the map<br>2. Check geochart panel                                    | Geochart panel shows chart data for the selected feature        | M    |
| Switch configs        | Clean reinitialization   | 1. Select a different config from dropdown without page reload                              | Map cleanly reinitializes with the new config (no stale layers) | M    |

## OSDP (Open Science Data Platform)

Demo pages: `demo-osdp-*.html`, for example [demo-osdp-air.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-osdp-air.html)

Spot-check a representative subset. The biodiversity, economy, health, land and society pages are not part of the spot check.

| Test                | Description            | Steps                                                          | Expected Result                                | Auto |
| ------------------- | ---------------------- | -------------------------------------------------------------- | ---------------------------------------------- | ---- |
| OSDP Air            | Air demo loads         | 1. Load `demo-osdp-air.html`<br>2. Check console               | Layers render, no console errors               | M    |
| OSDP Water          | Water demo loads       | 1. Load `demo-osdp-water.html`<br>2. Check console             | Layers render, no console errors               | M    |
| OSDP Climate        | Climate demo loads     | 1. Load `demo-osdp-climate.html`<br>2. Check console           | Layers render, no console errors               | M    |
| OSDP Non-curated    | Uncurated data sources | 1. Load `demo-osdp-non-currated.html`                          | Uncurated data sources load without crashes    | M    |
| Layer interactivity | Feature click on OSDP  | 1. On any OSDP page, click a feature<br>2. Check details panel | Details panel shows attributes                 | M    |
| Legend populated    | All layers in legend   | 1. Open legend panel on any OSDP page                          | All configured layers shown with correct names | M    |

Demo: [demo-osdp-integration.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-osdp-integration.html) — one map (`Map1`) with the swiper package and controls that mimic the OSDP integration.

| Test               | Description            | Steps                                                                                                                                                   | Expected Result                                                                                                                                           | Auto |
| ------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| OSDP Integration   | Integration page loads | 1. Load `demo-osdp-integration.html`                                                                                                                    | `Map1` loads in French with no layers and no console errors                                                                                               | M    |
| Add layers         | GeoCore layers added   | 1. Click **Add Layers** with the default UUIDs<br>2. Select "CESI" in the custom config list<br>3. Click **Add Layers With Custom Config**              | The default GeoCore layers load; the CESI layer loads with the listed custom layer entries                                                                | M    |
| Stored config      | Config from map state  | 1. Click **Update Config With Current Map State** with each **Override Geocore Service Names** value (true, false, hybrid)<br>2. Click **Change Names** | The stored config text area shows the current map state (with false, GeoCore layer names are removed); **Change Names** swaps the listed layer name pairs | M    |
| Delete and refresh | Map recreated          | 1. Click **Delete map div**<br>2. Click **Change `data-lang` Attribute**<br>3. Click **Refresh map**                                                    | The map is removed, then recreated from the stored config in English with the "Map language changed" warning                                              | M    |

## Open Maps

Demo: [demo-open-maps.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-open-maps.html) — two maps (`MapEN`, `MapFR`) with the same config. The config has no layers: the page adds the GeoCore UUIDs from the URL hash (`#uuid1,uuid2`). The page lists sample UUIDs (click one to copy it).

| Test               | Description          | Steps                                                                                                                         | Expected Result                                                                          | Auto |
| ------------------ | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---- |
| Open Maps load     | Page renders         | 1. Load `demo-open-maps.html` with no hash<br>2. Observe both maps                                                            | `MapEN` (English) and `MapFR` (French) render with no layers                             | M    |
| Layers from hash   | GeoCore UUIDs loaded | 1. Load `demo-open-maps.html#21b821cf-0f1c-40ee-8925-eab12d357668,fe83a604-aa5a-4e46-903c-685f8b0cc33c`<br>2. Change the hash | Both maps add the GeoCore layers; changing the hash reloads the page with the new layers | M    |
| Invalid UUID       | Hash validation      | 1. Load `demo-open-maps.html#not-a-uuid`                                                                                      | An alert lists the invalid UUID; the maps are not created                                | M    |
| Panel interactions | No crashes on use    | 1. With layers from the hash, open legend<br>2. Click features<br>3. Open data table, geochart and time slider                | No crashes during panel interactions                                                     | M    |

Demo: [demo-open-maps-wet.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-open-maps-wet.html) — same config and hash loading as `demo-open-maps.html`, in a WET page.

| Test               | Description          | Steps                                                                                | Expected Result                                   | Auto |
| ------------------ | -------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------- | ---- |
| WET integration    | Map renders in WET   | 1. Load `demo-open-maps-wet.html` with a UUID hash<br>2. Observe map within WET page | GeoView map renders within the WET page framework | M    |
| No style conflicts | UI components intact | 1. Check buttons, panels, fonts in the GeoView map                                   | WET CSS does not break GeoView UI components      | M    |

## Arctic SDI

Demo: [demo-arctic-sdi.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-arctic-sdi.html)

| Test              | Description             | Steps                                                            | Expected Result                                                                                                                       | Auto |
| ----------------- | ----------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Wetlands layer    | GeoCore layer renders   | 1. Load `demo-arctic-sdi.html`<br>2. Check Map 1 ("1. Wetlands") | The GeoCore layer `8b83fd58-5953-4b80-8009-94d44ff89844` loads and renders                                                            | M    |
| Sea Ice Extent    | Historical layers load  | 1. Check Map 2 ("2. Sea Ice Extent (1979-2016)") in legend       | The two WMS layers "Average September sea ice extent 1979" and "… 2016" load                                                          | M    |
| Custom basemap    | WMTS basemap            | 1. Observe the basemap on both maps<br>2. Zoom out               | The `arctic-sdi` WMTS layer (`useAsBasemap: true`, `basemapId: 'nogeom'`) is the basemap; the map does not zoom out past `minZoom: 3` | M    |
| Arctic projection | High-latitude rendering | 1. Observe map projection and rendering                          | Map uses Arctic-appropriate projection, renders correctly at high latitudes                                                           | M    |
| Layer interaction | Feature query           | 1. Click features on the map<br>2. Check details panel           | Details panel shows attributes for Arctic layers                                                                                      | M    |

## GSC (Geological Survey of Canada)

Demo: [demo-gsc.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-gsc.html)

| Test            | Description              | Steps                                              | Expected Result                                                           | Auto |
| --------------- | ------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------- | ---- |
| GSC layers load | Geological layers render | 1. Load `demo-gsc.html`<br>2. Observe map          | Geological Survey layers render on the map                                | M    |
| Initial view    | Configured zoom/center   | 1. Observe map extent on load                      | Map zooms to configured initial view (`zoomAndCenter: [10, [-87, 65.7]]`) | M    |
| Feature query   | Click GSC features       | 1. Click on GSC features<br>2. Check details panel | Attributes display in the details panel                                   | M    |

## CGDI Water Resources

Demo: [demo-cgdi.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-cgdi.html)

| Test             | Description            | Steps                                            | Expected Result                                                                              | Auto |
| ---------------- | ---------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- | ---- |
| CGDI layers load | Water resources render | 1. Load `demo-cgdi.html`<br>2. Observe map       | Water resources layers render (the "Hydrometric Monitoring Stations" GeoJSON and WMS layers) | M    |
| Multi-service    | Multiple endpoints     | 1. Check layers from different service endpoints | Layers from different service endpoints all render simultaneously                            | M    |
| Legend display   | All layers listed      | 1. Open legend panel                             | All layers appear with correct names                                                         | M    |

## World of Maps / NTS Search

Demo: [demo-world-of-maps.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-world-of-maps.html)

| Test              | Description           | Steps                                                  | Expected Result                                                                  | Auto |
| ----------------- | --------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------- | ---- |
| Page loads        | Demo renders          | 1. Load `demo-world-of-maps.html`                      | Page renders without errors                                                      | M    |
| NTS grid          | Grid at zoom levels   | 1. Zoom in and out on the "NTS" layer                  | The NTS 50K, 250K and 1M sublayers display at the zoom levels set by the service | M    |
| Layer interaction | Feature info returned | 1. Click features on the map<br>2. Check details panel | Feature info is returned                                                         | M    |

## Flood Demo (EGS)

Demo: [demo-flood.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-flood.html)

The French map (`map2`, `data-lang="fr"`) is tested in [23 — Config Loading Methods](programming/release-testing/23-config-loading-methods.md#config-from-div-parameters).

| Test              | Description     | Steps                                                      | Expected Result                                                                | Auto |
| ----------------- | --------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------ | ---- |
| English map       | EN flood layers | 1. Load `demo-flood.html`<br>2. Check map1 (English)       | English floods map loads and renders flood extent layers                       | M    |
| Layer types       | Flood layers    | 1. Observe layers on both maps                             | The ESRI Dynamic flood products and river ice products layers render correctly | M    |
| No console errors | Clean load      | 1. Open browser console<br>2. Check for errors during load | No JavaScript errors in the console                                            | M    |
