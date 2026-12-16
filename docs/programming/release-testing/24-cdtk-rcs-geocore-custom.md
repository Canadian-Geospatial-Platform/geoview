# 24 — CDTK, RCS & Geocore Custom Configs

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-24-cdtk-rcs-geocore-custom.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-24-cdtk-rcs-geocore-custom.html) — one map per config (Map 1 to Map 8, in the order of the sections below).
>
> **Blocked:** the rt-24 maps load their configs from `./../../configs/`, which resolves outside `/geoview/public/` on the deployed site. Until the page is fixed, load each config in the [Layers Navigator](https://canadian-geospatial-platform.github.io/geoview/public/layers-navigator.html). The Navigator marks the CDTK (`qgis-tst.cdtk.geogc.ca`) and RCS configs as VPN only.

Testing specialized service types: CDTK (Cloud Data Toolkit / QGIS), RCS (Remote Config Service), and Geocore with inline/VCS custom overrides.

> Layer type configs (Esri Dynamic groups, Vector Tiles, WKB, Shapefile, GeoJSON Multi) moved to [08 — Layers](programming/release-testing/08-layers.md#layer-type-configs).

## CDTK WMS Services

Config: `configs/navigator/layers/wms-cdtk-basic.json` (Map 1)

| Test                          | Description                  | Steps                                                                                    | Expected Result                                                                                                                                                                                      | Auto |
| ----------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| CDTK WMS basic load           | QGIS WMS layers load         | 1. Load the navigator with `wms-cdtk-basic.json`<br>2. Check layer panel                 | All CDTK layers load from `qgis-tst.cdtk.geogc.ca` (the config also has an OpenMaps BC layer and a local Landcover layer)                                                                            | M    |
| fetchVectorsExternally: false | Prevents WFS vector fetching | 1. With same config loaded<br>2. Click on a layer feature<br>3. Observe network requests | No WFS GetFeature requests are made; feature queries use WMS GetFeatureInfo only. Details without WFS are covered in `testCitiesFeatureWithoutWFSDetailsTable` (suite-details, Cities WMS, not CDTK) | C    |
| Layer renders                 | Raster tiles display         | 1. With same config loaded<br>2. Observe the map                                         | Raster tiles render correctly (Airborne, Major Projects, etc.)                                                                                                                                       | M    |

Config: `configs/navigator/layers/wms-cdtk.json` (Map 2). All layers are `ogcWms` layers that use their associated WFS; the config description lists the scenario of each layer.

| Test                      | Description             | Steps                                                                                                               | Expected Result                                                                                                                                                                      | Auto |
| ------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| CDTK WMS with WFS         | WMS layers load         | 1. Load the navigator with `wms-cdtk.json`<br>2. Check layer panel                                                  | All CDTK WMS layers load and appear in legend                                                                                                                                        | M    |
| Custom featureInfo config | nameField respected     | 1. Click on a feature in a layer with `nameField` config (e.g., "project_name_en")<br>2. Check details panel header | Feature name uses the configured `nameField` value                                                                                                                                   | M    |
| Out fields                | Limits displayed fields | **Blocked:** no CDTK config defines `outfields`; out fields are tested in 10 — Details (see the note below)         | —                                                                                                                                                                                    | M    |
| Different WFS layer id    | WMS linked to its WFS   | 1. Click a feature of "Charging Corridor" (`wfsLayerId` differs from the WMS `layerId`)<br>2. Open the data table   | Feature data comes from the WFS layer `Corridor_Public_Charging_Planning_Map`                                                                                                        | M    |
| WFS data without style    | Unsymbolized features   | 1. Open the data table for "Major Projects"<br>2. Click a Major Projects feature on the map                         | The data table has the WFS data; the details still show the feature, without a style symbol (GetStyles is not available; `globalSettings.showUnsymbolizedFeatures` defaults to true) | M    |
| No WFS for the WMS        | WMS works without WFS   | 1. Check "Stations" (no WFS available) and "Landcover" (WFS layer id not configured)                                | Both layers load and render as WMS layers without errors                                                                                                                             | M    |

> Core nameField/outfields behavior tested in [10 — Details](programming/release-testing/10-details.md#summary-amp-out-fields). This section verifies the same feature works with CDTK service configs. The config also documents a known issue: large icons of "Completed Inventory Custom Style" in the data table.

## CDTK WFS Services

Config: `configs/navigator/layers/wfs-cdtk-basic.json` (Map 3)

| Test                       | Description                 | Steps                                                                                                                    | Expected Result                                                               | Auto |
| -------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ---- |
| CDTK WFS basic load        | QGIS WFS layers load        | 1. Load the navigator with `wfs-cdtk-basic.json`<br>2. Check layer panel                                                 | All WFS layers load from `qgis-tst.cdtk.geogc.ca`                             | M    |
| fetchStylesOnWMS: false    | Prevents WMS style fetching | 1. With same config loaded<br>2. Observe network requests during load                                                    | No WMS GetStyles requests are made to build the WFS styles                    | M    |
| Custom inline style        | UniqueValue style renders   | 1. Check "Assessment Inventory Forced Style" (`layerStyle` uniqueValue on "project_cat_en")<br>2. Observe legend and map | Renders with correct symbols per category (Agriculture, Construction, Energy) | M    |
| Multiple entries per layer | Multiple sublayer entries   | 1. Expand "Assessment Inventory" and "Major Projects"<br>2. Check legend                                                 | All entries appear ("completed" and "terminated"; "mpi-point" and "mpi-line") | M    |

Config: `configs/navigator/layers/wfs-cdtk.json` (Map 4)

| Test                      | Description             | Steps                                                                                                        | Expected Result                                                                       | Auto |
| ------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ---- |
| CDTK WFS with featureInfo | nameField applied       | 1. Load the navigator with `wfs-cdtk.json`<br>2. Click on an "Assessment Inventory" or "Earthquakes" feature | Details panel header uses the configured `nameField` (`project_name_en`, `magnitude`) | M    |
| Query features            | Feature details display | 1. Click on different features across layers<br>2. Check details panel                                       | Correct field names and values shown as per config                                    | M    |

## RCS (Remote Config Service)

Config: `configs/navigator/layers/rcs-gcgeo.json` (Map 5)

An `rcs` layer resolves its UUID through the RCS service at `serviceUrls.rcsUrl` (default `https://gcgeo.gc.ca/geonetwork/srv/api/v2/docs`); a config can override it. The Layers Navigator lists this config as "gcGeo RCS - VPN". See [serviceUrls](app/config/configuration-reference.md#serviceurls-optional).

| Test            | Description                 | Steps                                                             | Expected Result                                                                     | Auto |
| --------------- | --------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---- |
| RCS layer type  | RCS resolves and renders    | 1. Load the navigator with `rcs-gcgeo.json`<br>2. Observe the map | Layer resolves from RCS service and renders on the map                              | M    |
| UUID resolution | RCS UUID lookup             | 1. With same config loaded<br>2. Observe network requests         | UUID `fe83a604-aa5a-4e46-903c-685f8b0cc33c` resolves to a valid layer configuration | M    |
| Legend display  | RCS layer in legend         | 1. Open legend panel                                              | RCS layer appears with correct name and icons                                       | M    |
| Feature query   | Click features on RCS layer | 1. Click on a feature<br>2. Check details panel                   | Feature information is displayed                                                    | M    |

## Geocore with Custom Inline Config

Config: `configs/navigator/layers/geocore-custom-inline-config.json` (Map 6)

| Test                        | Description               | Steps                                                                                                                                                    | Expected Result                                                                                                                                                                             | Auto |
| --------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| UUID with layer ID override | Custom sublayer selection | 1. Load the navigator with `geocore-custom-inline-config.json`<br>2. Check legend                                                                        | Geocore UUID resolves but only custom `listOfLayerEntryConfig` sublayers appear (not the default set)                                                                                       | M    |
| Custom groups               | Group structure in legend | 1. Expand the layer tree in legend                                                                                                                       | Custom group structure appears (e.g., "CESI - Water Quantity Group", "CESI - Water Quality Group"). Group names are automated in `testAddGeocoreWithInlineCesiGroupOverrides` (suite-layer) | A    |
| Custom initial settings     | Sublayer starts hidden    | 1. Check sublayers with `initialSettings.states.visible: false`<br>2. Observe legend visibility icons                                                    | Those sublayers start with visibility off (eye icon crossed). The hidden CESI entries are automated in `testAddGeocoreWithInlineCesiGroupOverrides` (suite-layer)                           | A    |
| Custom layer styles         | Style override applied    | 1. Check the GeoCore `ccc75c12-5acc-4a6a-959f-ef6f621147b9` entry (`layerStyle` uniqueValue on "SYMBOL_EN")<br>2. Observe map rendering and legend icons | Custom style overrides the default service style; the "First World War", "Korean War" and "Afghanistan" classes start hidden                                                                | M    |
| Custom layer names          | geoviewLayerName override | 1. Check the root layer name in legend                                                                                                                   | Displays "CESI" (custom name) instead of the geocore-resolved name                                                                                                                          | M    |

## Geocore with VCS Custom Config

Config: `configs/navigator/layers/geocore-custom.json` (Map 7)

| Test                    | Description                | Steps                                                                                           | Expected Result                                                                                                                            | Auto |
| ----------------------- | -------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| VCS override resolution | VCS customizations applied | 1. Load the navigator with `geocore-custom.json`<br>2. Check legend and plugins                 | Geocore UUIDs resolve with VCS-published customizations (time slider, geochart configs)                                                    | M    |
| Multiple geocore layers | All UUIDs load             | 1. Check legend panel                                                                           | The 3 UUID entries load independently and appear in legend                                                                                 | M    |
| VCS package configs     | Plugin initialization      | 1. If VCS response includes time-slider or geochart configs<br>2. Check corresponding plugin UI | Plugins initialize for those layers (time slider bar, geochart icon). Pending: the config footer lists only the layers and data-table tabs | M    |

## Geocore WMS

Config: `configs/navigator/layers/geocore-wms.json` (Map 8)

| Test                     | Description            | Steps                                                           | Expected Result                                               | Auto |
| ------------------------ | ---------------------- | --------------------------------------------------------------- | ------------------------------------------------------------- | ---- |
| Geocore resolving to WMS | UUID resolves as WMS   | 1. Load the navigator with `geocore-wms.json`<br>2. Observe map | Geocore UUID resolves to WMS layer type and renders correctly | M    |
| WMS legend image         | GetLegendGraphic shown | 1. Open legend panel<br>2. Expand the layer                     | Legend shows WMS GetLegendGraphic image                       | M    |
| WMS GetFeatureInfo       | Feature query via WMS  | 1. Click on the layer<br>2. Check details panel                 | Feature info returned via WMS GetFeatureInfo                  | M    |
