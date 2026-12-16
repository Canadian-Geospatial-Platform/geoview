# Test Catalog

> **Auto-maintained** — This file must be updated each time a test is added, removed, or renamed in the `geoview-test-suite` package.

This catalog lists every test by group, suite, and tester. Each entry gives the method name, test type (`test` for happy-path, `testError` for true-negative), and runtime description. Use the automated checklist to track suite pass status.

---

## Table of Contents

- [1. Core / Utility](#_1-core-utility)
  - [1.1 Core (EPSG: 3978)](#_11-core-epsg-3978)
  - [1.2 Config Validation](#_12-config-validation)
    - [1.2.1 Esri Dynamic](#_121-esri-dynamic)
    - [1.2.2 Esri Feature](#_122-esri-feature)
    - [1.2.3 Esri Image](#_123-esri-image)
    - [1.2.4 WMS](#_124-wms)
    - [1.2.5 WFS](#_125-wfs)
    - [1.2.6 GeoJSON](#_126-geojson)
    - [1.2.7 CSV](#_127-csv)
    - [1.2.8 OGC Feature](#_128-ogc-feature)
    - [1.2.9 WKB](#_129-wkb)
    - [1.2.10 KML](#_1210-kml)
    - [1.2.11 GeoTIFF](#_1211-geotiff)
    - [1.2.12 Geocore](#_1212-geocore)
    - [1.2.13 Config Validation Edge Cases](#_1213-config-validation-edge-cases)
    - [1.2.14 Settings Cascade](#_1214-settings-cascade)
  - [1.3 Utilities](#_13-utilities)
    - [1.3.1 UtilitiesCoreTester](#_131-utilitiescoretester)
    - [1.3.2 UtilitiesDateTester](#_132-utilitiesdatetester)
    - [1.3.3 UtilitiesGeoTester](#_133-utilitiesgeotester)
    - [1.3.4 UtilitiesProjectionTester](#_134-utilitiesprojectiontester)
- [2. Layers](#_2-layers)
  - [2.1 Layers (EPSG: 3978 & 3857)](#_21-layers-epsg-3978-amp-3857)
    - [2.1.1 Esri Dynamic — Lifecycle](#_211-esri-dynamic-lifecycle)
    - [2.1.2 Esri Feature — Lifecycle](#_212-esri-feature-lifecycle)
    - [2.1.3 Esri Image — Lifecycle](#_213-esri-image-lifecycle)
    - [2.1.4 WMS — Lifecycle](#_214-wms-lifecycle)
    - [2.1.5 WFS — Lifecycle](#_215-wfs-lifecycle)
    - [2.1.6 GeoJSON — Lifecycle](#_216-geojson-lifecycle)
    - [2.1.7 GeoTIFF — Lifecycle](#_217-geotiff-lifecycle)
    - [2.1.8 CSV — Lifecycle](#_218-csv-lifecycle)
    - [2.1.9 OGC Feature — Lifecycle](#_219-ogc-feature-lifecycle)
    - [2.1.10 WKB — Lifecycle](#_2110-wkb-lifecycle)
    - [2.1.11 KML — Lifecycle](#_2111-kml-lifecycle)
    - [2.1.12 Initial Settings](#_2112-initial-settings)
    - [2.1.13 Domain Fields](#_2113-domain-fields)
    - [2.1.14 Domain Field Query (sequential)](#_2114-domain-field-query-suite-layer-functions-sequential)
    - [2.1.15 Group Layer Visibility](#_2115-group-layer-visibility-suite-layer-functions)
    - [2.1.16 ESRI Dynamic Junction Geometry Pairing](#_2116-esri-dynamic-junction-geometry-pairing-suite-layer-functions)
    - [2.1.17 WMS Group Layer Name Resolution](#_2117-wms-group-layer-name-resolution)
  - [2.2 Layer Functions (EPSG: 3857)](#_22-layer-functions-epsg-3857)
    - [2.2.1 Layer Path Resolution](#_221-layer-path-resolution)
    - [2.2.2 Zoom To Extent](#_222-zoom-to-extent-sequential)
    - [2.2.3 Feature Query](#_223-feature-query-sequential)
    - [2.2.4 Layer Reload](#_224-layer-reload-sequential)
    - [2.2.5 GeoJSON Injection](#_225-geojson-injection-sequential)
    - [2.2.6 Layer Visibility](#_226-layer-visibility-sequential)
    - [2.2.7 Layer Naming](#_227-layer-naming-sequential)
    - [2.2.8 Layer Opacity](#_228-layer-opacity-sequential)
    - [2.2.9 Queryable and Hoverable](#_229-queryable-and-hoverable-sequential)
    - [2.2.10 Text Visibility](#_2210-text-visibility-sequential)
    - [2.2.11 WMS Styles and Class Filtering](#_2211-wms-styles-and-class-filtering-sequential)
- [3. Map](#_3-map)
  - [3.1 Map Functions](#_31-map-functions)
  - [3.2 Map Config](#_32-map-config)
    - [Fixed-height Layout](#fixed-height-layout)
    - [Share Configuration](#share-configuration)
    - [Viewport Boundary and Fitting](#viewport-boundary-and-fitting)
    - [3.2.1 Footer Bar / App Bar / Nav Bar](#_321-footer-bar-app-bar-nav-bar)
    - [Feature Info Configuration](#feature-info-configuration)
    - [3.2.2 Initial View](#_322-initial-view)
    - [3.2.3 Overlay Objects](#_323-overlay-objects)
    - [3.2.4 View Settings](#_324-view-settings)
    - [3.2.5 Overview Map](#_325-overview-map)
    - [3.2.6 North Arrow](#_326-north-arrow)
    - [3.2.7 Initial Settings — Controls](#_327-initial-settings-controls)
    - [3.2.8 Initial Settings — States](#_328-initial-settings-states)
    - [3.2.9 Initial Settings — Opacity Cascading](#_329-initial-settings-opacity-cascading)
    - [3.2.10 Initial Settings — Cascading (Controls & Visibility)](#_3210-initial-settings-cascading-controls-amp-visibility)
    - [3.2.11 Initial Settings — Combo Tests](#_3211-initial-settings-combo-tests)
    - [3.2.12 Initial Settings — Legend Collapsed](#_3212-initial-settings-legend-collapsed)
    - [3.2.13 Initial Settings — Controls Cascading (All Controls)](#_3213-initial-settings-controls-cascading-all-controls)
    - [3.2.14 Initial Settings — Filters](#_3214-initial-settings-filters)
    - [3.2.15 Selected Layer Path Resolution](#_3215-selected-layer-path-resolution)
- [4. Components](#_4-components)
  - [4.1 Details](#_41-details)
  - [4.2 Data Table](#_42-data-table)
- [5. Packages](#_5-packages)
  - [5.1 Geochart](#_51-geochart)
  - [5.2 Swiper](#_52-swiper)
  - [5.3 Time Slider](#_53-time-slider)
- [6. A11Y and UX](#_6-a11y-and-ux)
  - [6.1 Keyboard Navigation](#_61-keyboard-navigation)
- [Summary](#summary)

---

### Summary

| Group             | Suite                   | Tester(s)                                                                                       | Execution                     |
| ----------------- | ----------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------- |
| 1. Core / Utility | `suite-core`            | `CoreTester`                                                                                    | Parallel, then registration   |
| 1. Core / Utility | `suite-config`          | `ConfigTester`                                                                                  | Parallel                      |
| 1. Core / Utility | `suite-utilities`       | `UtilitiesCoreTester`, `UtilitiesDateTester`, `UtilitiesGeoTester`, `UtilitiesProjectionTester` | Parallel                      |
| 2. Layers         | `suite-layer`           | `LayerTester`                                                                                   | Parallel                      |
| 2. Layers         | `suite-layer-functions` | `LayerTester`                                                                                   | Sequential                    |
| 3. Map            | `suite-map`             | `MapTester`                                                                                     | Complex mixed; UI checks last |
| 3. Map            | `suite-map-config`      | `MapConfigTester`, `MapTester`                                                                  | Fully sequential              |
| 4. Components     | `suite-details`         | `DetailsTester`                                                                                 | Guarded sequential            |
| 4. Components     | `suite-data-table`      | `DataTableTester`                                                                               | Guarded sequential            |
| 5. Packages       | `suite-geochart`        | `GeochartTester`                                                                                | Guarded sequential            |
| 5. Packages       | `suite-swiper`          | `SwiperTester`                                                                                  | Guarded sequential            |
| 5. Packages       | `suite-time-slider`     | `TimeSliderTester`                                                                              | Guarded sequential            |
| 6. A11Y and UX    | `suite-a11y-ux`         | `A11yUxTester`, `A11yEntryTester`                                                               | Sequential                    |

---

## 1. Core / Utility

[↑ Back to top](#table-of-contents)

### 1.1 Core (EPSG: 3978)

[↑ Back to top](#table-of-contents)

**Suite:** `suite-core` · **File:** `tests/suites/suite-core.ts` · **Tester:** `CoreTester` (`tests/testers/core-tester.ts`)
**Execution:** Parallel (`Promise.all`), followed by sequential map-owned registration failure checks · **Guard:** None

| Method                                  | Type      | Description                                                                                                             |
| --------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------- |
| `testSimplePingValidReachable`          | test      | Test validateAndPingUrl (simple) with a directly reachable URL...                                                       |
| `testSimplePingXyzTileUrl`              | test      | Test validateAndPingUrl (simple) with an XYZ tile URL template...                                                       |
| `testSimplePingXyzTileUrlUnauthorized`  | test      | Test validateAndPingUrl (simple) with an XYZ tile URL returning 401...                                                  |
| `testValidateAndPingUrlInvalidFormat`   | test      | Test validateAndPingUrl with an invalid URL format...                                                                   |
| `testValidateAndPingUrlUnreachable`     | test      | Test validateAndPingUrl with an unreachable URL...                                                                      |
| `testValidateAndPingUrlWmsService`      | test      | Test validateAndPingUrl with a WMS service URL...                                                                       |
| `testGeometryCollectionLegendStyles`    | test      | Test GeometryCollection legend style generation...                                                                      |
| `testEsriPictureFillLegendStyles`       | test      | Test ESRI picture fill legend style generation...                                                                       |
| `testDrawerStyleHistoryClone`           | test      | Test Drawer history clones preserve drawing styles...                                                                   |
| `testStarSketchUndoGeometry`            | test      | Test Star sketch geometry survives undoing its first point...                                                           |
| `testWfsStyleWithTextOnlyRule`          | test      | Test WFS SLD conversion with a text-only rule...                                                                        |
| `testProxyGetWMSServiceMetadata`        | test      | Test GeoUtilities.getWMSServiceMetadata with Forest Burn (proxy fallback)...                                            |
| `testProxyGetWMSServiceMetadataBadUrl`  | testError | Test GeoUtilities.getWMSServiceMetadata with bad URL...                                                                 |
| `testProxyGetWFSServiceMetadata`        | test      | Test GeoUtilities.getWFSServiceMetadata with Belgium WFS (proxy fallback)...                                            |
| `testProxyGetWFSServiceMetadataBadUrl`  | testError | Test GeoUtilities.getWFSServiceMetadata with bad URL...                                                                 |
| `testProxyGetWMTSServiceMetadata`       | test      | Test GeoUtilities.getWMTSServiceMetadata with Taiwan WMTS service (proxy fallback)...                                   |
| `testProxyGetWMTSServiceMetadataBadUrl` | testError | Test GeoUtilities.getWMTSServiceMetadata with bad URL...                                                                |
| `testFetchJsonWithProxyFallbackBadUrl`  | testError | Test GeoUtilities.fetchJsonWithProxyFallback with bad URL...                                                            |
| `testLayerRegistrationErrorRejection`   | test      | Test map-owned registration failures reject before and during waits; runs after parallel tests and removes its fixtures |

---

### 1.2 Config Validation

[↑ Back to top](#table-of-contents)

**Suite:** `suite-config` · **File:** `tests/suites/suite-config.ts` · **Tester:** `ConfigTester` (`tests/testers/config-tester.ts`)
**Execution:** Fully parallel (`Promise.all`) · **Guard:** None

#### 1.2.1 Esri Dynamic

[↑ Back to top](#table-of-contents)

| Method                                   | Type      | Description                                                                                       |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `testInitEsriDynamicWithHistoricalFlood` | test      | Test an Esri Dynamic with Historical Flood Events                                                 |
| `testInitEsriDynamicWithCESI`            | test      | Test an Esri Dynamic with CESI                                                                    |
| `testInitEsriDynamicBadUrl`              | testError | Test an EsriDynamic config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |
| `testProcessEsriDynamicHistoricalFlood`  | test      | Process the Historical Flood Events Esri Dynamic configuration                                    |

#### 1.2.2 Esri Feature

[↑ Back to top](#table-of-contents)

| Method                                            | Type      | Description                                                                                       |
| ------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `testInitEsriFeatureWithTorontoNeighbourhoods`    | test      | Test an Esri Feature with Toronto Neighbourhoods                                                  |
| `testInitEsriFeatureWithHistoricalFloodEvents`    | test      | Test an Esri Feature with Historical Flood Events                                                 |
| `testInitEsriFeatureWithForestIndustry`           | test      | Test an Esri Feature with Forest Industry                                                         |
| `testInitEsriFeatureBadUrl`                       | testError | Test an EsriFeature config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |
| `testProcessEsriFeatureWithTorontoNeighbourhoods` | test      | Process the Toronto Neighbourhoods Esri Feature configuration                                     |

#### 1.2.3 Esri Image

[↑ Back to top](#table-of-contents)

| Method                           | Type      | Description                                                                                     |
| -------------------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `testInitEsriImageWithElevation` | test      | Test an Esri Image with Elevation                                                               |
| `testInitEsriImageBadUrl`        | testError | Test an EsriImage config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |

#### 1.2.4 WMS

[↑ Back to top](#table-of-contents)

| Method                                             | Type      | Description                                                                              |
| -------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------- |
| `testInitWMSLayerWithOWSTerrestris`                | test      | Test a WMS with OWS Terrestris                                                           |
| `testInitWMSLayerWithOWSTerrestrisNoFullSubLayers` | test      | Test a WMS with OWS Terrestris no full sub layers                                        |
| `testInitWMSLayerWithDatacubeMSI`                  | test      | Test a WMS with Datacube MSI                                                             |
| `testInitWMSLayerWithDatacubeMSINoFullSubLayers`   | test      | Test a WMS with Datacube MSI                                                             |
| `testInitWMSBadUrl`                                | testError | Test a WMS config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |
| `testWmsLayerRestrictionFixture`                   | test      | Test WMS LAYERS URL restrictions scope discovered and final Add Layer entries            |
| `testProcessWMSAirborneRadioactivity`              | test      | Process the Airborne Radioactivity WMS configuration (VPN-aware)                         |

#### 1.2.5 WFS

[↑ Back to top](#table-of-contents)

| Method                                        | Type      | Description                                                                                     |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `testInitWFSLayerWithGeometCurrentConditions` | test      | Test a WFS with Geomet Current Conditions                                                       |
| `testInitWFSBadUrl`                           | testError | Test a WFS config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_        |
| `testInitWFSOkayUrlNoCap`                     | testError | Test a WFS config with a okay url but no capabilities... _(expects `LayerNoCapabilitiesError`)_ |
| `testOgcLayerRestrictionFixtures`             | test      | Test WFS LAYERS URL parsing, discovery scoping, and final Add Layer configuration               |
| `testOgcLayerRestrictionUnknownId`            | testError | Test an unadvertised WFS LAYERS identifier raises validation feedback                           |
| `testOgcLayerRestrictionEmptyId`              | testError | Test an empty WFS LAYERS identifier is rejected                                                 |
| `testProcessWFSGeomet`                        | test      | Process the Geomet WFS configuration                                                            |

#### 1.2.6 GeoJSON

[↑ Back to top](#table-of-contents)

| Method                              | Type      | Description                                                                                                   |
| ----------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| `testGeojsonWithMetadataMeta`       | test      | Test a Geojson with metadata.meta file                                                                        |
| `testGeojsonWithGeometryCollection` | test      | Test a Geojson with GeometryCollection sample file                                                            |
| `testGeoJSONBadUrlExpectSkip`       | test      | Test a GeoJSON config with a bad url expecting a skip...                                                      |
| `testGeoJSONBadUrlExpectError`      | testError | Test a GeoJSON config with a bad url expecting a fail... _(expects `LayerServiceMetadataUnableToFetchError`)_ |
| `testProcessGeoJsonPolygons`        | test      | Process the polygon GeoJSON configuration                                                                     |

#### 1.2.7 CSV

[↑ Back to top](#table-of-contents)

| Method                    | Type | Description                                          |
| ------------------------- | ---- | ---------------------------------------------------- |
| `testCSVWithStationList`  | test | Test a CSV with CSV file                             |
| `testCSVBadUrlExpectSkip` | test | Test a CSV config with a bad url expecting a skip... |

#### 1.2.8 OGC Feature

[↑ Back to top](#table-of-contents)

| Method                 | Type      | Description                                                                                       |
| ---------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `testOGCFeatureLakes`  | test      | Test an OGC Feature with Pygeoapi                                                                 |
| `testOGCFeatureBadUrl` | testError | Test an OGC Feature config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |

#### 1.2.9 WKB

[↑ Back to top](#table-of-contents)

| Method                    | Type      | Description                                                                              |
| ------------------------- | --------- | ---------------------------------------------------------------------------------------- |
| `testWKBWithSouthAfrica`  | test      | Test a WKB with South Africa                                                             |
| `testWKBBadUrlExpectFail` | testError | Test a WKB config with a bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |

#### 1.2.10 KML

[↑ Back to top](#table-of-contents)

| Method                    | Type | Description                                          |
| ------------------------- | ---- | ---------------------------------------------------- |
| `testKMLWithTornado`      | test | Test a KML with Tornado file                         |
| `testKMLBadUrlExpectSkip` | test | Test a KML config with a bad url expecting a skip... |

#### 1.2.11 GeoTIFF

[↑ Back to top](#table-of-contents)

| Method                        | Type | Description                                              |
| ----------------------------- | ---- | -------------------------------------------------------- |
| `testGeoTIFFWithVegetation`   | test | Test a GeoTIFF with Vegetation                           |
| `testGeoTIFFBadUrlExpectSkip` | test | Test a GeoTIFF config with a bad url expecting a skip... |

#### 1.2.12 Geocore

[↑ Back to top](#table-of-contents)

| Method                                       | Type | Description                                                                                                          |
| -------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------- |
| `testStandaloneGeocoreWithAirborne`          | test | Test Geocore with Airborne                                                                                           |
| `testInitGeocoreEsriFeaturePreservesLayerId` | test | Test Add Layer GeoCore initialization produces the expected configuration with only the selected FeatureServer layer |
| `testGeocoreMissingOrEmptyEntriesFallback`   | test | Test missing and empty GeoCore sublayer lists use resolved entries and retain overrides                              |
| `testDuplicateGeoCoreLayerIdsAreSuffixed`    | test | Test duplicate GeoCore layer identifiers are suffixed during config validation                                       |

#### 1.2.13 Config Validation Edge Cases

[↑ Back to top](#table-of-contents)

| Method                                  | Type | Description                                                                               |
| --------------------------------------- | ---- | ----------------------------------------------------------------------------------------- |
| `testInvalidGeoviewLayerTypeIsFiltered` | test | Test an invalid geoviewLayerType is reported and filtered while a valid entry is retained |

#### 1.2.14 Settings Cascade

[↑ Back to top](#table-of-contents)

| Method                           | Type | Description                        |
| -------------------------------- | ---- | ---------------------------------- |
| `testSettingsCascadeToSublayers` | test | Test Settings Cascade to Sublayers |

---

### 1.3 Utilities

[↑ Back to top](#table-of-contents)

**Suite:** `suite-utilities` · **File:** `tests/suites/suite-utilities.ts` · **Guard:** None
**Execution:** Parallel (`Promise.all`), followed by sequential projection definition-request observation

#### 1.3.1 UtilitiesCoreTester

[↑ Back to top](#table-of-contents)

**File:** `tests/testers/utilities-core-tester.ts`

| Method                            | Type | Description                                                                                                     |
| --------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------- |
| `testRange`                       | test | Test range() generates correct sequences...                                                                     |
| `testCamelCase`                   | test | Test camelCase() converts strings...                                                                            |
| `testDeepEqual`                   | test | Test deepEqual() compares values...                                                                             |
| `testDeepClone`                   | test | Test deepClone() creates independent copies...                                                                  |
| `testDeepMerge`                   | test | Test deepMerge() merges objects...                                                                              |
| `testShallowEquals`               | test | Test shallowObjectEqual() and shallowArrayEqual()...                                                            |
| `testIsNumeric`                   | test | Test isNumeric() validates numeric strings...                                                                   |
| `testIsObjectEmpty`               | test | Test isObjectEmpty() checks empty objects...                                                                    |
| `testGenerateIdAndIsValidUUID`    | test | Test generateId() and isValidUUID()...                                                                          |
| `testSetAlphaColor`               | test | Test setAlphaColor() modifies alpha channel...                                                                  |
| `testIsJsonString`                | test | Test isJsonString() validates JSON strings...                                                                   |
| `testJsonParsing`                 | test | Test removeCommentsFromJSON() and parseJSONConfig()...                                                          |
| `testEscapeRegExp`                | test | Test escapeRegExp() escapes regex characters...                                                                 |
| `testIsImage`                     | test | Test isImage() detects image URLs...                                                                            |
| `testStringify`                   | test | Test stringify() handles null/undefined/values...                                                               |
| `testSafeStringify`               | test | Test safeStringify() handles circular references...                                                             |
| `testDeepMergeObjects`            | test | Test deepMergeObjects() merges multiple objects...                                                              |
| `testFindPropertyByRegexPath`     | test | Test findPropertyByRegexPath() finds nested properties...                                                       |
| `testFormatMeasurements`          | test | Test formatMeasurementValue(), formatLength(), formatArea()...                                                  |
| `testNormalizeDatacubeAccessPath` | test | Test normalizeDatacubeAccessPath() transforms URLs...                                                           |
| `testEnsureHttpsOnSecurePage`     | test | Test metadata HTTP URLs upgrade only on HTTPS pages without changing paths, queries, or other URL schemes...    |
| `testSanitizeHtmlContent`         | test | Check HTML sanitization and linkification preserve comparisons, markup, and links while removing unsafe content |
| `testEnhanceLinksAccessibility`   | test | Test enhanceLinksAccessibility() adds screen reader text...                                                     |
| `testTransformMarkdownIds`        | test | Test guide anchor IDs and hrefs are prefixed consistently...                                                    |
| `testGetLocalizedMessage`         | test | Test getLocalizedMessage() returns translated strings...                                                        |

#### 1.3.2 UtilitiesDateTester

[↑ Back to top](#table-of-contents)

**File:** `tests/testers/utilities-date-tester.ts`

| Method                      | Type | Description                                               |
| --------------------------- | ---- | --------------------------------------------------------- |
| `testFormatDate`            | test | Test DateMgt.formatDate() formats dates...                |
| `testFormatDateISOShort`    | test | Test DateMgt.formatDateISOShort() returns short ISO...    |
| `testConvertToMilliseconds` | test | Test DateMgt.convertToMilliseconds() converts to epoch... |
| `testTryParseDate`          | test | Test DateMgt.tryParseDate() parses valid dates...         |
| `testHasTimeComponents`     | test | Test DateMgt.hasTimeComponents() detects time tokens...   |
| `testIsValidTimezone`       | test | Test DateMgt.isValidTimezone() validates timezones...     |
| `testCreateRangeOGC`        | test | Test DateMgt.createRangeOGC() parses OGC time values...   |
| `testDateConstants`         | test | Test DateMgt static constants are defined...              |
| `testParseDateToDayjs`      | test | Test DateMgt.parseDateToDayjs() parses date inputs...     |
| `testDatesEpochTimestamps`  | test | Test Dates from Epoch Timestamps and Dates...             |
| `testDatesUSStandard`       | test | Test Dates from US Standards...                           |
| `testDatesSpecialFormats`   | test | Test Dates from Custom Formats...                         |

#### 1.3.3 UtilitiesGeoTester

[↑ Back to top](#table-of-contents)

**File:** `tests/testers/utilities-geo-tester.ts`

| Method                                             | Type | Description                                                                                    |
| -------------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------- |
| `testGetBaseUrl`                                   | test | Test GeoUtilities.getBaseUrl() extracts base URL...                                            |
| `testGetMapServerUrl`                              | test | Test GeoUtilities.getMapServerUrl() truncates at MapServer...                                  |
| `testCoordFormatDMS`                               | test | Test GeoUtilities.coordFormatDMS() converts decimal degrees...                                 |
| `testIsPointInExtent`                              | test | Test GeoUtilities.isPointInExtent() checks containment...                                      |
| `testGetExtentUnion`                               | test | Test GeoUtilities.getExtentUnion() computes union...                                           |
| `testIsExtentLonLat`                               | test | Test GeoUtilities.isExtentLonLat() validates lon/lat...                                        |
| `testBufferExtent`                                 | test | Test GeoUtilities.bufferExtent() expands extent...                                             |
| `testIsGeoJSONObject`                              | test | Test GeoUtilities.isGeoJSONObject() detects GeoJSON...                                         |
| `testGeometryTypeConversions`                      | test | Test geometry type conversions...                                                              |
| `testEnsureServiceRequestUrl`                      | test | Test GeoUtilities.ensureServiceRequestUrl() normalizes params...                               |
| `testGetExtentIntersection`                        | test | Test GeoUtilities.getExtentIntersection() computes intersection...                             |
| `testReadFeaturesFromGeoJSONProjectionObject`      | test | Test GeoJSON reader transforms features using an OpenLayers source projection...               |
| `testReadFeaturesFromGeoJSONEmbeddedCRSPrecedence` | test | Test embedded GeoJSON CRS overrides a conflicting source projection...                         |
| `testReadFeaturesFromEsriJSONProjectionObject`     | test | Test EsriJSON reader accepts an OpenLayers source projection...                                |
| `testGeodesicMeasuresAcrossProjections`            | test | Test GeoUtilities.getLength(), getArea() and calculateDistance() are projection independent... |
| `testGeometryMeasurementLabelSanitization`         | test | Test geometry measurement labels sanitize HTML and preserve canvas text...                     |

#### 1.3.4 UtilitiesProjectionTester

[↑ Back to top](#table-of-contents)

**File:** `tests/testers/utilities-projection-tester.ts`

| Method                             | Type | Description                                                                                          |
| ---------------------------------- | ---- | ---------------------------------------------------------------------------------------------------- |
| `testProjectionNames`              | test | Test Projection.PROJECTION_NAMES contains expected entries...                                        |
| `testReadEPSGNumber`               | test | Test Projection.readEPSGNumber() extracts EPSG codes...                                              |
| `testGetProjectionLonLat`          | test | Test Projection.getProjectionLonLat() returns EPSG:4326...                                           |
| `testTransformPoints`              | test | Test Projection.transformPoints() transforms coordinates...                                          |
| `testTransformExtentFromProj`      | test | Test Projection.transformExtentFromProj() transforms extents...                                      |
| `testGetProjectionFromString`      | test | Test Projection.getProjectionFromString() resolves projections...                                    |
| `testAddProjectionIfMissingInputs` | test | Test addProjectionIfMissing accepts projection objects, identifiers and metadata without fetching... |

---

## 2. Layers

[↑ Back to top](#table-of-contents)

### 2.1 Layers (EPSG: 3978 & 3857)

[↑ Back to top](#table-of-contents)

**Suite:** `suite-layer` · **File:** `tests/suites/suite-layer.ts` · **Tester:** `LayerTester` (`tests/testers/layer-tester.ts`)
**Execution:** Parallel layer-add and loading-error tests · **Guard:** None

> **Note:** This suite runs on two separate maps — one with EPSG: 3978 and one with EPSG: 3857 — executing the same tests under both projections.

Successful layer-add tests also verify mounted entries in the Legend and Layers panels, including grouped fixtures.
The shared store assertion additionally checks that the Layers panel's primary label matches the supplied expected layer name.
These checks do not require activating either panel or changing layer visibility.

Layer bad-URL tests also check that the corresponding localized error reaches the map's notification store.
This includes `testAddWMTSBadUrl`, `testAddXYZTilesBadUrl`, and `testAddVectorTilesBadUrl`.
For file-based layers, the notification identifies the underlying source-load failure rather than the status error returned by the waiter.

#### 2.1.1 Esri Dynamic — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                                               | Type      | Description                                                                                                                               |
| ---------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `testAddEsriDynamicHistoFloodEvents`                 | test      | Test Adding Esri Dynamic Histo Flood Events on map...                                                                                     |
| `testAddEsriDynamicAnnotation`                       | test      | Test adding an Esri Dynamic annotation group, its three sublayers, and panel entries                                                      |
| `testAddEsriDynamicCaseSensitiveExport`              | test      | Test GeoCore UUID `31f841b6-a544-47f9-93fb-b111a46fc654` exports with canonical bbox/size keys and returns the requested image dimensions |
| `testAddEsriDynamicBadUrl`                           | testError | Test Adding Esri Dynamic with bad URL and verify the typed failure appears in the notification panel                                      |
| `testAddEsriDynamicMissingSublayerKeepsValidSibling` | test      | Test a missing CESI sublayer reaches error while its valid sibling and root layer load                                                    |

#### 2.1.2 Esri Feature — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                              | Type      | Description                                                                                   |
| ----------------------------------- | --------- | --------------------------------------------------------------------------------------------- |
| `testAddEsriFeatureForestIndustry`  | test      | Test Adding Esri Feature Forest Industry on map...                                            |
| `testAddEsriFeatureBadUrl`          | testError | Test Adding Esri Feature with bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |
| `testAddEsriFeatureInvalidGeometry` | test      | Test Adding 'Yukon Low head' on map...                                                        |

#### 2.1.3 Esri Image — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                          | Type      | Description                                                                                 |
| ------------------------------- | --------- | ------------------------------------------------------------------------------------------- |
| `testAddEsriImageWithElevation` | test      | Test Adding Esri Image Elevation on map...                                                  |
| `testAddEsriImageWithUSA`       | test      | Test Adding Esri Image USA on map...                                                        |
| `testAddEsriImageBadUrl`        | testError | Test Adding Esri Image with bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |

#### 2.1.4 WMS — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                                           | Type      | Description                                                                          |
| ------------------------------------------------ | --------- | ------------------------------------------------------------------------------------ |
| `testAddWMSLayerWithOWSTerrestris`               | test      | Test Adding WMS Terrestris on map...                                                 |
| `testAddWMSLayerWithDatacubeMSI`                 | test      | Test Adding WMS Datacube MSI on map...                                               |
| `testAddWMSLayerWithDatacubeRingOfFire`          | test      | Test Adding WMS Datacube Ring of Fire XML Halifax on map...                          |
| `testAddWMSLayerLandcoverGroupDimension`         | test      | Test Adding WMS Landcover group with a group time dimension...                       |
| `testAddWMSLayerLandcoverGroupDimensionNegative` | test      | Test Adding WMS Landcover sub-layers without a group time dimension...               |
| `testAddWMSNonna`                                | test      | Test the Nonna WMS CORS proxy fallback                                               |
| `testAddWMSCitiesWithWFS`                        | test      | Test Cities WMS addition with WFS-backed toggleable legend class items               |
| `testAddWMSCitiesWithoutWFS`                     | test      | Test Cities WMS without external WFS uses a service legend image                     |
| `testAddWMSBadUrl`                               | testError | Test Adding WMS with bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |

#### 2.1.5 WFS — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                                           | Type      | Description                                                                             |
| ------------------------------------------------ | --------- | --------------------------------------------------------------------------------------- |
| `testAddWFSLayerWithWithGeometCurrentConditions` | test      | Test Adding WFS with Geomet Current Conditions layer on map...                          |
| `testAddWFSBadUrl`                               | testError | Test Adding WFS with bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_    |
| `testAddWFSOkayUrlNoCap`                         | testError | Test Adding WFS with okay url no capabilities... _(expects `LayerNoCapabilitiesError`)_ |

#### 2.1.6 GeoJSON — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                               | Type      | Description                                                             |
| ------------------------------------ | --------- | ----------------------------------------------------------------------- |
| `testAddGeoJSONWithMetadataPolygons` | test      | Test Adding GeoJSON with Metadata layer on map...                       |
| `testAddGeoJSONBadUrl`               | testError | Test Adding GeoJSON with bad url... _(expects `LayerStatusErrorError`)_ |

#### 2.1.7 GeoTIFF — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                                      | Type      | Description                                                             |
| ------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `testAddGeotiffLayerWithDatacubeVegetation` | test      | Test Adding GeoTIFF Datacube Vegetation on map...                       |
| `testAddGeoTIFFWithBadUrl`                  | testError | Test Adding GeoTIFF with bad url... _(expects `LayerStatusErrorError`)_ |

#### 2.1.8 CSV — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                      | Type      | Description                                                         |
| --------------------------- | --------- | ------------------------------------------------------------------- |
| `testAddCSVWithStationList` | test      | Test Adding a CSV with Station List layer on map...                 |
| `testAddCSVWithBadUrl`      | testError | Test Adding CSV with bad url... _(expects `LayerStatusErrorError`)_ |

#### 2.1.9 OGC Feature — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                        | Type      | Description                                                                                  |
| ----------------------------- | --------- | -------------------------------------------------------------------------------------------- |
| `testAddOGCFeatureLakes`      | test      | Test Adding an OGC Feature with Pygeoapi layer on map...                                     |
| `testAddOGCFeatureWithBadUrl` | testError | Test Adding OGC Feature with bad url... _(expects `LayerServiceMetadataUnableToFetchError`)_ |

#### 2.1.10 WKB — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                      | Type      | Description                                                         |
| --------------------------- | --------- | ------------------------------------------------------------------- |
| `testAddWKBWithSouthAfrica` | test      | Test Adding a WKB with South Africa layer on map...                 |
| `testAddWKBWithBadUrl`      | testError | Test Adding WKB with bad url... _(expects `LayerStatusErrorError`)_ |

#### 2.1.11 KML — Lifecycle

[↑ Back to top](#table-of-contents)

| Method                  | Type      | Description                                                         |
| ----------------------- | --------- | ------------------------------------------------------------------- |
| `testAddKMLWithTornado` | test      | Test Adding a KML with Tornado layer on map...                      |
| `testAddKMLWithBadUrl`  | testError | Test Adding KML with bad url... _(expects `LayerStatusErrorError`)_ |

#### 2.1.12 Initial Settings

[↑ Back to top](#table-of-contents)

| Method                       | Type | Description                   |
| ---------------------------- | ---- | ----------------------------- |
| `testInitialSettingsCascade` | test | Test initial settings cascade |

**GeoCore inline overrides:** `testAddGeocoreWithInlineLandCoverEntryOverride` adds UUID
`c688b87f-e85f-4842-b0e1-a8f79ebf1133` with the `landcover-2010` entry and verifies its
custom name, hidden visibility, and collapsed legend state.
`testAddGeocoreWithInlineCesiGroupOverrides` verifies the CESI record's two named groups,
their selected children, and the configured child and group visibility and collapsed state.
`testAddGeocoreWithInlineIAACGroupOverride` verifies the IAAC Projects group and the
visibility and collapsed states of children `0`, `1`, and `2`.
`testAddGeocoreWithInlineListOfLayerEntryConfigOverride` and
`testAddGeocoreWithSimplifiedInlineLayerNameOverride` verify the full and simplified inline overrides.

**Tile layers:** `testAddWMTSWorldTimezones`, `testAddXYZTilesOSM`, and
`testAddVectorTilesCBMT` cover successful additions alongside their bad-URL tests.

**Loading failures:**

| Method                      | Type      | Description                                                                 |
| --------------------------- | --------- | --------------------------------------------------------------------------- |
| `testAddImageStaticBadUrl`  | testError | Verifies a bad static image directory causes a layer error and notification |
| `testAddImageStaticBadFile` | testError | Verifies a bad static image filename causes a layer error and notification  |
| `testAddGeoCoreNoLayers`    | test      | Verifies a GeoCore record with no layers is reported and not added          |

#### 2.1.13 Domain Fields

[↑ Back to top](#table-of-contents)

| Method                              | Type | Description                                                         |
| ----------------------------------- | ---- | ------------------------------------------------------------------- |
| `testAddEsriDynamicWithDomainField` | test | Test Adding Esri Dynamic Water Network and checking domain field... |
| `testAddEsriFeatureWithDomainField` | test | Test Adding Esri Feature Water Network and checking domain field... |

#### 2.1.14 Domain Field Query (suite-layer-functions, sequential)

[↑ Back to top](#table-of-contents)

| Method                                 | Type | Description                                                             |
| -------------------------------------- | ---- | ----------------------------------------------------------------------- |
| `testEsriDynamicDomainFieldQueryValue` | test | Test Esri Dynamic Water Network domain field query value translation... |
| `testEsriFeatureDomainFieldQueryValue` | test | Test Esri Feature Water Network domain field query value translation... |

#### 2.1.15 Group Layer Visibility (suite-layer-functions)

[↑ Back to top](#table-of-contents)

| Method                                | Type | Description                                                                                        |
| ------------------------------------- | ---- | -------------------------------------------------------------------------------------------------- |
| `testSetLayerVisibleIncludingParents` | test | Test hidden-by-parent child and setLayerVisibleIncludingParents parent crawl (hidden/available)... |

#### 2.1.16 ESRI Dynamic Junction Geometry Pairing (suite-layer-functions)

[↑ Back to top](#table-of-contents)

| Method                                   | Type | Description                                                                                                        |
| ---------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------ |
| `testEsriDynamicJunctionGeometryPairing` | test | Test ESRI Dynamic junction: each returned feature's geometry pairs to its own OBJECTID, not a neighbour (#3636)... |

#### 2.1.17 WMS Group Layer Name Resolution

[↑ Back to top](#table-of-contents)

| Method                                        | Type | Description                                                          |
| --------------------------------------------- | ---- | -------------------------------------------------------------------- |
| `testAddWMSZpegtGroupWithSiblingLayer`        | test | Test WMS ZPEGT metadata names with a sibling layer...                |
| `testAddWMSZpegtGroupWithGeoviewLayerName`    | test | Test WMS ZPEGT group name with a configured GeoView layer name...    |
| `testAddWMSZpegtGroupWithoutGeoviewLayerName` | test | Test WMS ZPEGT group name without a configured GeoView layer name... |

---

### 2.2 Layer Functions (EPSG: 3857)

[↑ Back to top](#table-of-contents)

**Suite:** `suite-layer-functions` · **File:** `tests/suites/suite-layer-functions.ts` · **Tester:** `LayerTester` (`tests/testers/layer-tester.ts`)
**Execution:** Sequential layer function tests, including zoom, query, projection, and rendered class filtering checks · **Guard:** None

> **Note:** This suite runs on a single map with EPSG: 3857, testing layer controller functions and feature-query behavior.

`testLegendToLayersShortcut` clicks the fixture's Legend settings shortcut and verifies that Layers opens with the correct layer selected. It restores the original panels and removes the fixture.

`testGeocoreLanguageSwitch` reloads the bilingual commemorative GeoCore fixture through `setLanguage(language, true)`.
It verifies English/French/English names agree across the runtime layer, legend store, and rendered Layers label,
waiting for replacement configurations rather than accepting a stale loaded layer.

`testAddGeoJSONWithGeometryCollection` loads the GeometryCollection fixture.
`testAddGeocoreWithGroupDefaultVisibilityFalse` checks GeoCore group visibility when heavy tests are enabled.

#### 2.2.1 Layer Path Resolution

[↑ Back to top](#table-of-contents)

| Method                          | Type | Description                                                                                                          |
| ------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------- |
| `testAddWMSDuplicateGroupNames` | test | Test WMS with duplicate nested group names loads without ambiguous paths or recursion loops (#3521)...               |
| `testGetGeoviewLayerByRootId`   | test | Test getGeoviewLayerByRootId resolves the first layer under a root id (e.g. a GeoCore UUID) for selection (#3633)... |

#### 2.2.2 Zoom To Extent (sequential)

[↑ Back to top](#table-of-contents)

| Method                                              | Type | Description                                                                                                                    |
| --------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------ |
| `testZoomExtentWithOneFeature`                      | test | Test zoom to extent of a layer with only one point feature...                                                                  |
| `testGetExtentOfMultipleLayers`                     | test | Check the union of GeoJSON, Esri Feature, Esri Dynamic GNWT Boundaries and Halifax WMS bounds with layer paths and root IDs... |
| `testZoomExtentWithoutFeatures`                     | test | Test zoom to extent of a layer without features...                                                                             |
| `testZoomExtentWithoutFeaturesWithConfiguredExtent` | test | Test zoom to extent falls back to the configured extent when empty...                                                          |

#### 2.2.3 Feature Query (sequential)

[↑ Back to top](#table-of-contents)

| Method                                                  | Type | Description                                                                   |
| ------------------------------------------------------- | ---- | ----------------------------------------------------------------------------- |
| `testFeatureHasGeometryWhenOutfieldsHasNoGeometryField` | test | Test feature query still retrieves geometry when outfields omit geometry...   |
| `testQueryWMSLayerForWFSFeaturesCities`                 | test | Test WMS layer retrieves feature results via its associated WFS (Cities)...   |
| `testQueryWMSLayerForWFSFeaturesAirborne`               | test | Test WMS layer retrieves feature results via its associated WFS (Airborne)... |

#### 2.2.4 Layer Reload (sequential)

[↑ Back to top](#table-of-contents)

| Method                             | Type | Description                                                                                     |
| ---------------------------------- | ---- | ----------------------------------------------------------------------------------------------- |
| `testReloadLayerPreservesPosition` | test | Test reloading a layer rebuilds it from scratch and keeps it at the same layer order (#3666)... |

#### 2.2.5 GeoJSON Injection (sequential)

[↑ Back to top](#table-of-contents)

| Method                                   | Type | Description                                                                         |
| ---------------------------------------- | ---- | ----------------------------------------------------------------------------------- |
| `testSetGeojsonSourceReplacesFeatures`   | test | Test public GeoJSON object injection and JSON-string replacement...                 |
| `testSetGeojsonSourceReprojectsFeatures` | test | Test public GeoJSON replacement features reproject after a map projection change... |

---

#### 2.2.6 Layer Visibility (sequential)

[↑ Back to top](#table-of-contents)

| Method                                      | Type | Description                                                                                                                                                                          |
| ------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `testSetOrToggleLayerVisibility`            | test | Test explicit visibility values and no-argument toggles through `LayerApi.setOrToggleLayerVisibility`                                                                                |
| `testToggleEsriDynamicAnnotationVisibility` | test | Test toggling an Esri Dynamic annotation group off and on in runtime and store                                                                                                       |
| `testCrossPanelLayerVisibility`             | test | Test hiding and showing through the Layers eye button updates Legend styling, Data Table and Details availability/content, query results, cached features, and rendered map features |

#### 2.2.7 Layer Naming (sequential)

[↑ Back to top](#table-of-contents)

| Method             | Type | Description                                                                                                   |
| ------------------ | ---- | ------------------------------------------------------------------------------------------------------------- |
| `testSetLayerName` | test | Test repeated `LayerApi.setLayerName` calls update runtime, legend store, and the rendered Layers panel label |

#### 2.2.8 Layer Opacity (sequential)

[↑ Back to top](#table-of-contents)

| Method                | Type | Description                                                                                                                              |
| --------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `testSetLayerOpacity` | test | Test parent-to-child opacity propagation, independent child updates, parent caps, legend-store limits, and restoration from transparency |

---

#### 2.2.9 Queryable and Hoverable (sequential)

[↑ Back to top](#table-of-contents)

| Method                  | Type | Description                                                                                |
| ----------------------- | ---- | ------------------------------------------------------------------------------------------ |
| `testSetLayerQueryable` | test | Test public queryable transitions and repeated assignments synchronize runtime/store flags |
| `testSetLayerHoverable` | test | Test public hoverable transitions and repeated assignments synchronize runtime/store flags |

#### 2.2.10 Text Visibility (sequential)

[↑ Back to top](#table-of-contents)

| Method                       | Type | Description                                                                                                        |
| ---------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------ |
| `testSetLayerTextVisibility` | test | Test controller text-visibility transitions and repeated assignments synchronize the runtime flag and legend store |

#### 2.2.11 WMS Styles and Class Filtering (sequential)

[↑ Back to top](#table-of-contents)

| Method                               | Type | Description                                                                                                                                          |
| ------------------------------------ | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testSetLayerWmsStyle`               | test | Test named/repeated WMS style assignments synchronize runtime, source STYLES, and legend store; undefined/empty selections preserve the active style |
| `testAddWMSCitiesClassFilterCheck`   | test | Test toggling a Cities legend class filters Toronto from the rendered WMS layer                                                                      |
| `testAddEsriDynamicClassFilterCheck` | test | Test toggling the freshet legend class filters flood events from the rendered Esri Dynamic layer                                                     |
| `testAddEsriFeatureClassFilterCheck` | test | Test toggling the freshet legend class hides rendered Esri Feature flood events                                                                      |

## 3. Map

[↑ Back to top](#table-of-contents)

### 3.1 Map Functions

[↑ Back to top](#table-of-contents)

**Suite:** `suite-map` · **File:** `tests/suites/suite-map-functions.ts` · **Tester:** `MapTester` (`tests/testers/map-tester.ts`)
**Execution:** Complex mixed — sequential `await` for state-modifying tests · **Guard:** None

| Method                                                                                                                     | Type | Description                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testInitialMapState`                                                                                                      | test | Test projection                                                                                                                                                                                                                                       |
| `testMapZoom`                                                                                                              | test | Test zoom                                                                                                                                                                                                                                             |
| `testSwitchProjectionAndExtent`                                                                                            | test | Test switch projection back and forth, zoom and zoom to initial extent                                                                                                                                                                                |
| `testMeasurementReprojection('LineString' / 'Polygon')`                                                                    | test | Switch projections with active line and polygon measurement sketches; verify sketches stop and geographic coordinates and geodesic length, perimeter and area are preserved.                                                                          |
| `testProjectionRendering(3978 / 3857 / 3573)`                                                                              | test | Use the real projection selector on the assigned viewer; verify view/store/selection state, GeoJSON reinjection coordinates, layer identity and rendered feature hit detection; restore incoming projection/view and remove the fixture.              |
| `testGeometryGroupZIndex`                                                                                                  | test | Test geometry group z-index get/set operations                                                                                                                                                                                                        |
| `testZoomToExtent`                                                                                                         | test | Test zoom to lon/lat extent                                                                                                                                                                                                                           |
| `testZoomToCoordinate`                                                                                                     | test | Test zoom to lon/lat coordinate                                                                                                                                                                                                                       |
| `testFooterBarSelectTab`                                                                                                   | test | Test footer bar select tab                                                                                                                                                                                                                            |
| `testAppBarSelectTab`                                                                                                      | test | Test app bar select tab                                                                                                                                                                                                                               |
| `testFooterBarCreateTab`                                                                                                   | test | Test footer bar create custom tab                                                                                                                                                                                                                     |
| `testSetLanguage`                                                                                                          | test | Test set language to French                                                                                                                                                                                                                           |
| `testLanguageSwitchUI('fr')`                                                                                               | test | Switch English to French and verify the defined control/tab label inventory plus actual button tooltips.                                                                                                                                              |
| `testLanguageSwitchUI('en')`                                                                                               | test | Switch French to English using the same inventory; restore the incoming language and remove the fixture.                                                                                                                                              |
| `testCreateAndSetBasemap`                                                                                                  | test | Test create and set basemap                                                                                                                                                                                                                           |
| `testMapRotation('lcc-bearing' / 'lcc-arrow' / 'wm-arrow' / 'polar-rotation' / 'reset' / 'fix-north')`                     | test | Check arrow direction in LCC and Web Mercator, the polar map transform in both rotation directions, and Reset and Fix North on the rotation panel.                                                                                                    |
| `testMapInteraction('pan' / 'touch-pan' / 'scroll-zoom' / 'button-zoom' / 'pinch-zoom' / 'double-click' / 'click-marker')` | test | Dispatch synthetic pointer/wheel gestures on the viewport and check the point under the pointer stays put, navbar buttons zoom half a level, and the click marker tip sits at the click; restore view and focus.                                      |
| `testNorthPoleAndArrow(3978 / 3857 / 3573)`                                                                                | test | Check rendered LCC pole/arrow transitions and direction, and indicator visibility in two Web Mercator and polar views; restore the incoming projection and view.                                                                                      |
| `testNonQueryableLayerNotInDetails`                                                                                        | test | Test non-queryable layer not in details after map click                                                                                                                                                                                               |
| `testLayerHoverableState`                                                                                                  | test | Test layer hoverable state in hoverFeatureInfoLayerSet                                                                                                                                                                                                |
| `testVectorTileProjectionWarning`                                                                                          | test | Test vector tile projection warning on projection switch                                                                                                                                                                                              |
| `testFullscreenViewRestoration`                                                                                            | test | Test exact view restoration without interaction and current view retention after interaction                                                                                                                                                          |
| `testGuideDetailsPanelTopAnchor`                                                                                           | test | Test selecting the Details panel and verifying the guide’s Top anchor behavior                                                                                                                                                                        |
| `testGuideAccessAcrossPanels`                                                                                              | test | Test Guide access from Legend, Layers, Data Table, and Details, then verify persistence across panel switches.                                                                                                                                        |
| `testGeolocatorSearch('name' / 'postal' / 'coordinates' / 'address' / 'nts')`                                              | test | Live Toronto, lowercase/spaced H2X 1Y4 postal input, 24 Sussex Drive address and Ottawa 031G05 NTS mapsheet results, plus injected coordinates; check postal normalization and loading.                                                               |
| `testGeolocatorFiltersAndLanguage`                                                                                         | test | Live province/type filters independently narrow results; switching to French refreshes results and filter options.                                                                                                                                    |
| `testGeolocatorNoResults`                                                                                                  | test | Live gibberish search displays the localized empty message, not a service error.                                                                                                                                                                      |
| `testGeolocatorResultZoom(false / true)`                                                                                   | test | Click zoom; consecutive native result tab stops and Tab/Shift+Tab handling with simulated default focus movement, followed by Enter activation and coordinate-result bounding-box zoom.                                                               |
| `testShareButtonVisibility(true)`                                                                                          | test | Verify data-shared, initialized shared mode and Share button presence on this suite's enabled Map 4.                                                                                                                                                  |
| `testShareUrl('dialog' / 'state' / 'layers')`                                                                              | test | Open the real readonly Share dialog; verify projection, zoom, lon/lat center and basemap values, then valid unique UUID roots including a live GeoCore fixture. Cancel and remove the fixture; clipboard and new-tab restoration remain manual.       |
| `testNotificationPanel('badge' / 'open' / 'stacking' / 'remove' / 'remove-all' / 'persistence')`                           | test | Verify the assigned viewer's badge, real panel, grouped repetition count, individual/bulk removal and close/reopen identity; restore incoming history and UI.                                                                                         |
| `testNotificationMessage(type, snackbar)`                                                                                  | test | Send all four Message severities; verify real snackbar appearance/natural dismissal and persistent severity icons/color classes. Send info notification-only and verify no snackbar event, queue entry or popup. Multi-map comparison remains manual. |
| `testControllerGetFooterHeight`                                                                                            | test | Test `UIController.getFooterHeight()` from a non-React consumer                                                                                                                                                                                       |
| `testCrosshairCoordinates`                                                                                                 | test | Test SVG artwork center alignment, stale pointer reset, and Enter/Space drawing with padding, panning, and rotation                                                                                                                                   |
| `testMapSectionScroll('partial' / 'transitions' / 'visible' / 'oversized')`                                                | test | Exercise app-bar, footer and map-info scrolling on the assigned viewer with temporary sibling clearance and viewer resizing; restore layout, view, panels, focus and page scroll without creating another map.                                        |

> **TODO:** Add back `testPageScrollLock` (two cases, release newest/oldest first) in `MapTester` and register it in this suite (then update `getTestsTotalFinal()`). It checks that overlapping `DomHelper.lockPageScroll` locks keep the page locked until the last release, that repeated releases are harmless, and that the original overflow styles are restored. It was removed to avoid conflicts with the ongoing testing refactor; the implementation is in commit `a65be1b9ea` (#3742).

---

### 3.2 Map Config

[↑ Back to top](#table-of-contents)

**Suite:** `suite-map-config` · **File:** `tests/suites/suite-map-config.ts` · **Testers:** `MapConfigTester` (`tests/testers/map-config-tester.ts`), `MapTester` (`tests/testers/map-tester.ts`)
**Execution:** Sequential (`await` each test); configuration tests replace the assigned viewer in its existing container using `replaceMap()`, without appending maps to the runner page · **Guard:** None

Before configuration replacement, `MapTester.testShareButtonVisibility(false)` verifies the host
attribute, initialized shared mode and absence of Share on this suite's own unshared Map 6.

#### Fixed-height Layout

| Method                                  | Type | Description                                                                                |
| --------------------------------------- | ---- | ------------------------------------------------------------------------------------------ |
| `testFixedHeightWithoutFooterBar`       | test | Verifies the requested map height without footer chrome.                                   |
| `testFixedHeightWithCollapsedFooterBar` | test | Verifies the requested map height is maintained while collapsed footer chrome is rendered. |

#### Share Configuration

| Method                             | Type | Description                                                                                          |
| ---------------------------------- | ---- | ---------------------------------------------------------------------------------------------------- |
| `testShareButtonVisibility(false)` | test | Verifies the unshared Map 6 host configuration does not expose Share before config tests replace it. |

#### Viewport Boundary and Fitting

These 16 executions use `MapTester` with the map-config lifecycle. Each validation group shares
one fixture across five conditions; unexpected errors propagate, and every condition must produce
its expected error. Finalizers restore the host width, map target, and usable viewport.

| Method                                                           | Type      | Description                                                                                                        |
| ---------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------ |
| `testFitViewportToMidpointsLonLat` (LCC, rotation disabled)      | test      | Preserves rotation while tightly fitting without animation                                                         |
| `testFitViewportToMidpointsLonLat` (Mercator, rotation disabled) | test      | Preserves rotation during animated fitting                                                                         |
| `testFitViewportToMidpointsLonLat(3978, PI/4)`                   | test      | Restores rotated LCC center, resolution, orientation, and input                                                    |
| `testFitViewportToMidpointsLonLat` (resize)                      | test      | Fits after an aspect-ratio change with asymmetric padding                                                          |
| `testFitViewportToMidpointsLonLat` (projection)                  | test      | Fits LCC samples in Web Mercator with balanced WSEN alignment                                                      |
| `testFitViewportToMidpointsLonLat` (animated antimeridian)       | test      | Restores Mercator samples while preserving unwrapped longitudes                                                    |
| `testInvalidViewportMidpoints`                                   | test      | Rejects count, non-finite, latitude, coincident, and orientation errors without changing the view                  |
| `testErrorFitViewportMidpointsCancelled`                         | testError | Rejects interrupted animated rotation                                                                              |
| `testErrorFitViewportUnavailable`                                | testError | Rejects fitting a zero-sized viewport                                                                              |
| `testViewportBoundaryLonLat(3978)`                               | test      | Checks default Canada LCC geometry, dynamic padding, and fresh snapshots                                           |
| `testViewportBoundaryLonLat(3978, PI/4)`                         | test      | Checks rotated LCC against independent geometry and CSS pixels                                                     |
| `testViewportBoundaryLonLat(3857)`                               | test      | Checks midpoint sides against corner sides in Web Mercator                                                         |
| `testViewportBoundaryLonLat(3978, 0, 'static')`                  | test      | Uses the full canvas bottom in static mode                                                                         |
| `testViewportBoundaryLonLat` (antimeridian)                      | test      | Preserves longitude beyond 180 degrees                                                                             |
| `testViewportBoundaryPaddingAndResize`                           | test      | Checks map-info height changes, four-sided padding, and resizing                                                   |
| `testViewportBoundaryUnavailable`                                | test      | Rejects zero/non-finite size, excessive/negative padding, and detached viewport; restores state between conditions |

#### 3.2.1 Footer Bar / App Bar / Nav Bar

[↑ Back to top](#table-of-contents)

| Method                                    | Type | Description                                                                                                             |
| ----------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------- |
| `testDataTableSelectedTabFooterBar`       | test | Test DataTable in footer bar with selectedDataTableLayerPath                                                            |
| `testDataTableSelectedTabAppBar`          | test | Test DataTable in app bar with selectedDataTableLayerPath                                                               |
| `testNoFooterBarAppBarConfigHasDefaults`  | test | Test no footerBar or app bar config creates default tabs (layers, data-table) and (geolocator, legend, details, export) |
| `testEmptyFooterBarAppBarTabsHasNoFooter` | test | Test footerBar with empty tabs array has no footer bar                                                                  |
| `testDuplicatedPanelsRemovedFromFooter`   | test | Check duplicate panels are removed from footer components and reported in one warning                                   |
| `testNoNavBarHasDefaults`                 | test | Test no navBar config value creates default navigation controls                                                         |
| `testEmptyNavBarHasZoomRotate`            | test | Test navBar with empty array has only zoom and rotate                                                                   |
| `testStaticMapBlocksInput`                | test | Test static map interaction ignores pan and zoom gestures                                                               |

#### Feature Info Configuration

| Method                                          | Type | Description                                                                                                                                                 |
| ----------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testDetailsForGeoJSONOntarioAlberta`           | test | Test Ontario/Alberta Details queries, layer/item visibility, feature zoom and nameField/summary/alias configuration                                         |
| `testNameFieldAsLabel`                          | test | Verifies `nameField` supplies the display label in query results.                                                                                           |
| `testSummaryFalseHidesField`                    | test | Verifies fields configured with `summary: false` are excluded from query results.                                                                           |
| `testFieldAliasRenamesField`                    | test | Verifies a configured output-field alias appears in query results.                                                                                          |
| `testCoordinateInfoConfig`                      | test | Default settings and all initial-state/switch combinations; verifies the entry is rendered when enabled                                                     |
| `testCoordinateInfoManualActivationBeforeClick` | test | Enables coordinate info before a click, checks rendered entry/placeholders, verifies off removes it, then checks a post-click feature                       |
| `testInitialClickCoordinateOpensDetails`        | test | A configured `initialClickCoordinate` is queried at startup and opens Details without a focus trap; a configured app bar `selectedTab` stays active instead |

#### 3.2.2 Initial View

[↑ Back to top](#table-of-contents)

| Method                             | Type | Description                                                     |
| ---------------------------------- | ---- | --------------------------------------------------------------- |
| `testInitialViewLayerIdsSetExtent` | test | Test initial view with layerIds sets map extent to layer extent |

#### 3.2.3 Overlay Objects

[↑ Back to top](#table-of-contents)

| Method                           | Type | Description                                       |
| -------------------------------- | ---- | ------------------------------------------------- |
| `testOverlayObjectsPointMarkers` | test | Test overlayObjects with pointMarkers are created |

#### 3.2.4 View Settings

[↑ Back to top](#table-of-contents)

| Method                                          | Type | Description                                                                                                                                                                      |
| ----------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testViewSettingsZoomConstraints`               | test | Test viewSettings minZoom and maxZoom constraints                                                                                                                                |
| `testViewSettingsInitialViewVsHomeView`         | test | Test initialView sets zoom = 7, zoomToInitialExtent() changes zoom to 4 (homeView)                                                                                               |
| `testViewSettingsHomeButtonNavigatesToHomeView` | test | Test zoomToInitialExtent() navigates center to homeView coordinates ≈ [-95, 60] with tolerance                                                                                   |
| `testViewSettingsRotation`                      | test | Rotation of 45° applied as π/4 radians (map info label and exported config in degrees), controls and view constraints with rotation enabled and disabled, including reprojection |
| `testNoGeometryBasemapLabels`                   | test | Labels-only basemaps and tile metadata/attribution in LCC, Web Mercator, and North Pole LAEA; no labels when disabled                                                            |
| `testNoGeometryBasemapLabelsFromConfig`         | test | A map configured with a labels-only no-geometry basemap renders its label layer and attribution                                                                                  |

#### 3.2.5 Overview Map

[↑ Back to top](#table-of-contents)

| Method                                      | Type | Description                                                           |
| ------------------------------------------- | ---- | --------------------------------------------------------------------- |
| `testOverviewMapPresent`                    | test | Test overview map is present when configured in components            |
| `testOverviewMapAbsent`                     | test | Test overview map is absent when not in components                    |
| `testOverviewMapHideOnZoom`                 | test | Test overview map hideOnZoom hides at low zoom, shows above threshold |
| `testOverviewMapHideOnZoomWithReprojection` | test | Test overview map hideOnZoom with reprojection preserves visibility   |

#### 3.2.6 North Arrow

[↑ Back to top](#table-of-contents)

| Method                  | Type | Description                                               |
| ----------------------- | ---- | --------------------------------------------------------- |
| `testNorthArrowPresent` | test | Test north arrow is present when configured in components |
| `testNorthArrowAbsent`  | test | Test north arrow is absent when not in components         |

#### 3.2.7 Initial Settings — Controls

[↑ Back to top](#table-of-contents)

| Method                                | Type | Description                                  |
| ------------------------------------- | ---- | -------------------------------------------- |
| `testInitialSettingsControlsAllFalse` | test | Test initialSettings all controls = false... |

#### 3.2.8 Initial Settings — States

[↑ Back to top](#table-of-contents)

| Method                                   | Type | Description                                      |
| ---------------------------------------- | ---- | ------------------------------------------------ |
| `testInitialSettingsStateVisibleFalse`   | test | Test initialSettings states.visible = false...   |
| `testInitialSettingsStateOpacity`        | test | Test initialSettings states.opacity = 0.5...     |
| `testInitialSettingsStateQueryableFalse` | test | Test initialSettings states.queryable = false... |
| `testInitialSettingsStateHoverableFalse` | test | Test initialSettings states.hoverable = false... |

#### 3.2.9 Initial Settings — Opacity Cascading

[↑ Back to top](#table-of-contents)

| Method                                                   | Type | Description                                                                   |
| -------------------------------------------------------- | ---- | ----------------------------------------------------------------------------- |
| `testInitialSettingsOpacityCascadingChildCappedByParent` | test | Test opacity cascading: child (1.0) capped by parent (0.5) = effective 0.5... |
| `testInitialSettingsOpacityCascadingChildBelowParent`    | test | Test opacity cascading: child (0.3) below parent (0.5) = effective 0.3...     |
| `testInitialSettingsOpacityCascadingRuntimeParentChange` | test | Test opacity cascading: runtime parent change cascades to children...         |

#### 3.2.10 Initial Settings — Cascading (Controls & Visibility)

[↑ Back to top](#table-of-contents)

| Method                                                   | Type | Description                                                                                                      |
| -------------------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------- |
| `testInitialSettingsControlRemoveCascadingToDescendants` | test | Test controls.remove cascading: parent false cascades unless child explicitly overrides with true...             |
| `testInitialSettingsStateVisibleCascadingToDescendants`  | test | Test states.visible cascading: parent false hides all descendants on map, children keep visible true in store... |

#### 3.2.11 Initial Settings — Combo Tests

[↑ Back to top](#table-of-contents)

| Method                                                        | Type | Description                                                              |
| ------------------------------------------------------------- | ---- | ------------------------------------------------------------------------ |
| `testInitialSettingsComboQueryControlTrueStateQueryableFalse` | test | Test initialSettings controls.query = true + states.queryable = false... |
| `testInitialSettingsComboHoverControlTrueStateHoverableFalse` | test | Test initialSettings controls.hover = true + states.hoverable = false... |

#### 3.2.12 Initial Settings — Legend Collapsed

[↑ Back to top](#table-of-contents)

| Method                               | Type | Description                                                          |
| ------------------------------------ | ---- | -------------------------------------------------------------------- |
| `testInitialSettingsLegendCollapsed` | test | Test initialSettings states.legendCollapsed = true on group layer... |

#### 3.2.13 Initial Settings — Controls Cascading (All Controls)

[↑ Back to top](#table-of-contents)

| Method                                         | Type | Description                                                                                                                |
| ---------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------- |
| `testInitialSettingsControlsCascadeToChildren` | test | Test parent controls { highlight: false, zoom: false, hover: false, query: false } cascade to children...                  |
| `testInitialSettingsControlsGroupOverride`     | test | Test group-level override: parent { highlight: false, zoom: false }, subgroup overrides { highlight: true, zoom: true }... |

#### 3.2.14 Initial Settings — Filters

[↑ Back to top](#table-of-contents)

| Method                                  | Type | Description                                                             |
| --------------------------------------- | ---- | ----------------------------------------------------------------------- |
| `testInitialSettingsFilters`            | test | Test GeoJSON layerFilter is stored and accessible after loading...      |
| `testInitialSettingsFiltersOgcFeature`  | test | Test OGC Feature layerFilter is stored and accessible after loading...  |
| `testInitialSettingsFiltersWfs`         | test | Test WFS layerFilter is stored and accessible after loading...          |
| `testInitialSettingsFiltersEsriDynamic` | test | Test Esri Dynamic layerFilter is stored and accessible after loading... |
| `testInitialSettingsFiltersEsriFeature` | test | Test Esri Feature layerFilter is stored and accessible after loading... |

#### 3.2.15 Selected Layer Path Resolution

[↑ Back to top](#table-of-contents)

| Method                                         | Type | Description                                                                                                       |
| ---------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------- |
| `testSelectedLayersLayerPathGeoCoreResolution` | test | Test selectedLayersLayerPath with a GeoCore UUID resolves to the first layer path (`uuid/0`) in the store (#3633) |

---

## 4. Components

[↑ Back to top](#table-of-contents)

---

### 4.1 Details

[↑ Back to top](#table-of-contents)

**Suite:** `suite-details` · **File:** `tests/suites/suite-details.ts` · **Tester:** `DetailsTester` (`tests/testers/details-tester.ts`)
**Execution:** Sequential · **Guard:** `details` must be in the app bar

| Method                                               | Type | Description                                                                                                                                           |
| ---------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testClearAllHighlights`                             | test | Test Clear all highlights on layer _{layerPath}_ ...                                                                                                  |
| `testPolygonFeatureDetailsTable`                     | test | Check polygon Details field labels, values, images, and map-configured date formatting using a temporary fixture...                                   |
| `testFeatureDetailsHtmlValues`                       | test | Query polygon field values containing comparisons, safe HTML and escaped markup, and inspect the rendered Details table                               |
| `testDateLanguageSwitch`                             | test | Keep a queried polygon feature selected while switching English/French/English; compare the rendered creation date with the selected locale's format. |
| `testAirborneFeatureDetailsTable`                    | test | Check rendered Airborne WMS/WFS location, province, and string date fields; requires VPN and restores the map extent...                               |
| `testCitiesFeatureDetailsTable`                      | test | Check rendered Cities WMS/WFS name and population using a temporary fixture...                                                                        |
| `testCitiesFeatureWithoutWFSDetailsTable`            | test | Check rendered Cities WMS feature details without WFS                                                                                                 |
| `testShowCoordinateInfoToggle`                       | test | Toggle coordinate information, check decimal and DMS values after map clicks, hide content while disabled, and re-enable for the latest location...   |
| `testZoomToResultsGroupExtent`                       | test | Test group-result zoom using its own polygon fixture; removes the fixture and restores the map extent...                                              |
| `testZoomToFeatureBoundAndPan`                       | test | Test bounded feature zoom and navigation using its own polygon fixture; removes the fixture and restores the map extent...                            |
| `testZoomToFeatureWithPanelOffset`                   | test | Verify feature zoom keeps the feature visible beside the open app-bar panel                                                                           |
| `testZoomToResultsButtonUnavailableUntilViewChanges` | test | Test zoom-button availability using its own polygon fixture; removes the fixture and restores the map extent...                                       |
| `testLayerSelectionPersistence`                      | test | Test Details layer selection persistence across map clicks using added GeoJSON polygons and Top Projects fixtures...                                  |

---

### 4.2 Data Table

[↑ Back to top](#table-of-contents)

**Suite:** `suite-data-table` · **File:** `tests/suites/suite-data-table.ts` · **Tester:** `DataTableTester` (`tests/testers/data-table-tester.ts`)

`testDataTableHtmlValues` checks rendered comparison values, safe HTML and escaped markup using injected GeoJSON features.
**Execution:** Sequential · **Guard:** `data-table` must be in `footerBar.tabs.core`

| Method                                        | Type | Description                                                                                                                                                                                                                              |
| --------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testAddGeoJsonCheckDataTablePopulated`       | test | Test GeoJSON population, hidden geoviewID, column visibility changes, row-count updates, default/disabled map filtering, province/date/global filters, Ontario extent filtering, and temporary row-zoom highlight expiry...              |
| `testAddCommemorativeCheckDataTablePopulated` | test | Test the 600-feature Esri layer populates the store and rendered table, visible cells contain loaded feature values, the localized summary reports 600 features, empty range filters are excluded, and clearing resets column filters... |
| `testEmptyFieldNameDoesNotCrashDataTable`     | test | Test a layer with an empty field name renders the data table without crashing...                                                                                                                                                         |
| `testCitiesNameFilterCount`                   | test | Test Cities name filter for "mo" returns 30; population minimum 1,000,000 returns 6; maximum 1,750,000 returns 3...                                                                                                                      |
| `testFilterByExtentUnavailableForEsriDynamic` | test | Test filter-by-extent toggle absent for Esri Dynamic layer...                                                                                                                                                                            |
| `testFilterByExtentAvailableForVector`        | test | Test filter-by-extent toggle is available for vector layers                                                                                                                                                                              |
| `testShowUnsymbolizedFeaturesTrue`            | test | Test the table includes unsymbolized features when enabled                                                                                                                                                                               |
| `testShowUnsymbolizedFeaturesFalse`           | test | Test showUnsymbolizedFeatures false pre-filters data table...                                                                                                                                                                            |
| `testLayersToDataTableShortcut`               | test | Click the Layers shortcut and verify Data Table opens with the fixture layer selected; restore panels and remove the fixture.                                                                                                            |
| `testConfigDisabledDataTableShortcut`         | test | Compare enabled and controls.table=false fixtures; clicking the disabled shortcut must leave both panels and table selection unchanged.                                                                                                  |

---

## 5. Packages

[↑ Back to top](#table-of-contents)

### 5.1 Geochart

[↑ Back to top](#table-of-contents)

**Suite:** `suite-geochart` · **File:** `tests/suites/suite-geochart.ts` · **Tester:** `GeochartTester` (`tests/testers/geochart-tester.ts`)
**Execution:** Sequential · **Guard:** `geochart` must be in `footerBar.tabs.core`

| Method                                       | Type | Description                                                                                                                                           |
| -------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testGeochartPolygonsClick`                  | test | Test Geochart on the polygon layer ...                                                                                                                |
| `testAddGeocoreLayerUUIDForGeochartAirborne` | test | Test Geochart (Geocore Airborne)                                                                                                                      |
| `testDetailsToGeochartShortcut`              | test | Query a polygon fixture, click its Details chart shortcut, and verify GeoChart opens with that layer selected; restore panels and remove the fixture. |

---

### 5.2 Swiper

[↑ Back to top](#table-of-contents)

**Suite:** `suite-swiper` · **File:** `tests/suites/suite-swiper.ts` · **Tester:** `SwiperTester` (`tests/testers/swiper-tester.ts`)
**Execution:** Sequential · **Guard:** `swiper` must be in `corePackages` and swiper controller must exist

| Method                              | Type | Description                                                                              |
| ----------------------------------- | ---- | ---------------------------------------------------------------------------------------- |
| `testSwiperRenderIsolation`         | test | Test Swiper rendering isolation with a higher-level layer selector...                    |
| `testSwiperLifecycle`               | test | Test Swiper lifecycle: activate, deactivate, multi-layer, orientation, deactivate all... |
| `testSwiperPerLayerSides`           | test | Test Swiper per-layer side semantics...                                                  |
| `testSwiperProgressiveRegistration` | test | Test Swiper progressive layer registration...                                            |
| `testSwiperConfigPersistence`       | test | Test Swiper interactive configuration persistence...                                     |
| `testSwiperHoverSuppression`        | test | Test Swiper hover-query suppression over the bar and handle...                           |
| `testSwiperSettingsGating`          | test | Test Swiper settings-panel gating...                                                     |
| `testSwiperActivationSides`         | test | Test Swiper activation defaults and repeated side changes update interactive settings... |

---

### 5.3 Time Slider

[↑ Back to top](#table-of-contents)

**Suite:** `suite-time-slider` · **File:** `tests/suites/suite-time-slider.ts` · **Tester:** `TimeSliderTester` (`tests/testers/time-slider-tester.ts`)
**Execution:** Sequential · **Guard:** `time-slider` must be in `footerBar.tabs.core` and time-slider controller must exist

| Method                                     | Type | Description                                                                                                                                            |
| ------------------------------------------ | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `testGroupedLayerSelection`                | test | Test Time Slider selects the main slider for additional layer paths...                                                                                 |
| `testFooterTabLifecycle`                   | test | Check footer visibility through removal, undo, and re-addition using synthetic temporal GeoJSON fixtures on an empty map                               |
| `testResetValues`                          | test | Test Time Slider reset restores registered default values...                                                                                           |
| `testConstrainValues`                      | test | Test Time Slider prevents dual-handle overlap for discrete and continuous ranges...                                                                    |
| `testWMSLayerLandcoverGroupDimensionFlags` | test | Test WMS Landcover group dimension flags are set in the store on the group and its sub-layers...                                                       |
| `testLayersToTimeSliderShortcut`           | test | Click the temporal layer's Layers shortcut and verify Time Slider opens with that layer selected; restore panels and remove the fixture.               |
| `testDateLanguageSwitch`                   | test | Switch English/French/English on the selected temporal fixture; verify thumb timestamps remain unchanged and accessible dates use the selected locale. |

---

## 6. A11Y and UX

[↑ Back to top](#table-of-contents)

### 6.1 Keyboard Navigation

**Suite:** `suite-a11y-ux` · **File:** `tests/suites/suite-a11y-ux.ts` · **Testers:** `A11yUxTester` (`tests/testers/a11y-ux-tester.ts`), `A11yEntryTester` (`tests/testers/a11y-entry-tester.ts`)
**Execution:** Sequential on the dedicated map · **Guard:** Details must be available in the app bar and the map14 companion viewer must be ready

The two-viewer entry cases use `A11yEntryTester` (`tests/testers/a11y-entry-tester.ts`) and share the same suite.
Launch Group 6 outside browser fullscreen, with both viewers visible and the document focused. The first case uses
the launch button's user activation to enter real navBar fullscreen; it skips without activation, but fails if the browser rejects the request.
The existing fullscreen overlay cases use modal dialogs, not the Fullscreen API. The cases dispatch input events automatically.
All Group 6 tests are reported as skipped in the hidden Run All view or when the document is not focused. Native traversal and wrapping
are checked separately in the [manual WCAG plan](programming/release-testing/21-wcag-accessibility.md#tab-order).

| Method                                               | Type | Description                                                                                                                                        |
| ---------------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `testFullscreenPopoverFocusReturn`                   | test | Enter navBar fullscreen; check Resize Close and pointer-commit focus return, the committed value, and fullscreen-exit focus                        |
| `testSettingsDoesNotScrollPage`                      | test | Open Settings on a scrollable page with the map clipped and verify the page position does not change                                               |
| `testSettingsPointerClickAway`                       | test | Dispatch a Layers press with the Settings switch focused; verify Settings closes without opener focus before mouseup, then click opens Layers      |
| `testLayersSubPanelYieldsToSettings`                 | test | Select a layer; verify Settings retains mousedown focus before mouseup, then opens and keeps focus on its keyboard-navigation switch               |
| `testKeyboardQueryMapFocusReturn`                    | test | Test Ctrl+M closes query-opened Details, returns focus to the map, and allows Enter to query again                                                 |
| `testKeyboardShortcutClosesPanelsAndPreservesFooter` | test | Test Ctrl+M closes app-bar panels and map popovers while preserving the open footer panel                                                          |
| `testNavbarPanelFocusOwnership`                      | test | Verify Basemap and Rotation preserve content across focus ownership changes, use distinct owners and callbacks, and return focus on Escape         |
| `testCrosshairDetailsEscapeReturnsToMap`             | test | Test Escape closes the feature sub-panel and focuses its layer item, then closes Details and returns to the map                                    |
| `testDetailsSubPanelCloseFocus`                      | test | Test guide-only Details Close focuses the panel close button and layer-opened Close returns focus to its layer                                     |
| `testDetailsSubPanelEscapeFocus`                     | test | Test guide-only Details Escape from Close selection and guide content returns focus to panel Close, then to the map on a second Escape             |
| `testDetailsEscapeOwnershipCancellation`             | test | Test two-level Escape after mouse cancellation, mouse-open Details, and Close preserve existing focus behavior                                     |
| `testDetailsEscapeFocusLeaveCancellation`            | test | Test focus can leave query-opened Details' feature sub-panel, stays on Layers, and cancels its Escape focus return                                 |
| `testKeyboardShortcutIgnoredForExportModal`          | test | Test Ctrl+M is ignored while Export is open and no map keyboard events are forwarded                                                               |
| `testKeyboardShortcutIgnoredForShareModal`           | test | Test Ctrl+M leaves Share open and focused without notifying the map                                                                                |
| `testKeyboardShortcutIgnoredForOverlay`              | test | Test modal keyboard notification suppression, Ctrl+M from landing and escaped focus, and Tab/entry and Ctrl+Q behavior in both fullscreen variants |
| `testModalShortcutViewerIsolation`                   | test | Test a modal in the companion viewer does not block Ctrl+M in the focused viewer                                                                   |
| `testDetailsSubPanelReopensAfterDismissal`           | test | Test reopening Details preserves its feature sub-panel and selected layer/feature after app-bar and Ctrl+M dismissal                               |
| `testSettingsEntryGuard`                             | test | Verify the per-viewer Settings switch, initial Tab guard, and repeatable boundary prompt                                                           |
| `testForwardEntryEnable`                             | test | Verify the top-link Tab handler, Enable, and activation of the first viewer’s map skip link                                                        |
| `testStaticEntryEnable`                              | test | Verify Enable focuses the static companion viewer's shell without activating its crosshair, then restores its interaction mode                     |
| `testForwardAndReverseEntrySkip`                     | test | Verify Skip focuses the opposite outer link in each direction and the destination ends up visible in the viewport                                  |
| `testReverseEntryEnableRevealsMapLink`               | test | Verify reverse Enable focuses and reveals the map skip link; skips in windows where the page ends before the above-viewport setup can be reached   |
| `testSkipKeepsFocusUnderStationaryPointer`           | test | Verify a still pointer leaves Skip focus on the bottom outer link, and hover focus (moved, repeated, or without keyboard focus) lets arrows pan    |
| `testFooterPanelReopensWithFocus`                    | test | Keyboard and pointer variants: Exit leaves the footer open and returns to its tab; collapse releases ownership; reopening focuses Exit             |
| `testTwoMapKeyboardShortcuts`                        | test | Verify crosshair blur and Ctrl+M/Ctrl+Q affect only the appropriate viewer                                                                         |
| `testUnansweredPromptStaysOpenOnMouseMove`           | test | Verify mouse movement on the dialog overlay does not dismiss the unanswered prompt                                                                 |
