import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';
import { ConfigTester } from '../testers/config-tester';

/**
 * The GeoView Test Suite.
 */
export class GVTestSuiteConfig extends GVAbstractTestSuite {
  /** The Config Tester used in this Test Suite */
  #configTester: ConfigTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);

    // Create the Config tester
    this.#configTester = new ConfigTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#configTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Config Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests layer configuration initialization, metadata processing, and validation:<br/>
      <b>Esri Dynamic</b> — Initialize Historical Flood and CESI, reject a bad URL, and process Historical Flood metadata<br/>
      <b>Esri Feature</b> — Initialize Toronto Neighbourhoods, Historical Flood Events and Forest Industry; reject a bad URL and process Toronto metadata<br/>
      <b>Esri Image</b> — Initialize Elevation and reject a bad URL<br/>
      <b>WMS</b> — Initialize Terrestris and Datacube with full and partial sublayer configurations, checking entry types and hierarchy; reject a bad URL;
      restrict discovered and final entries using LAYERS; process Airborne metadata when VPN access is available<br/>
      <b>WFS and OGC restrictions</b> — Initialize Current Conditions, handle a bad URL and missing capabilities;
      check OGC LAYERS case, namespaces, URL decoding, group/leaf selection and unrestricted discovery, including unknown and empty IDs;
      process Geomet metadata<br/>
      <b>OGC Feature</b> — Initialize Lakes and its two entries and reject a bad URL<br/>
      <b>GeoJSON</b> — Initialize metadata and GeometryCollection examples, distinguish bad-URL skip and error behavior, and process Polygons metadata<br/>
      <b>CSV, WKB, KML and GeoTIFF</b> — Check single-entry Station List, South Africa, Tornado and Vegetation configs;
      expect bad-URL skips for CSV, KML and GeoTIFF and an error for WKB<br/>
      <b>GeoCore</b> — Resolve Airborne by UUID; preserve a selected FeatureServer layer; use resolved entries when lists are missing or empty;
      preserve non-empty inline selections and supplied group settings; suffix duplicate UUIDs during validation<br/>
      <b>Validation and settings</b> — Report and filter invalid layer types while retaining valid entries; cascade controls from root to group and child`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 46;
  }

  /**
   * Overrides the debug hook for running a subset of tests during development.
   *
   * GV DEBUG SECTION TO NOT HAVE TO TEST EVERYTHING EVERYTIME, search for DEBUG_RUN_ONLY_DEBUG_FUNCTION for the flag.
   *
   * @returns A promise that resolves when the debug tests are completed
   */
  protected override onLaunchTestSuiteDEBUG(): Promise<unknown> {
    // Test DEBUG
    const pDevTest0 = this.#configTester.testProcessEsriDynamicHistoricalFlood();
    const pDevTest1 = this.#configTester.testProcessEsriFeatureWithTorontoNeighbourhoods();
    const pDevTest2 = this.#configTester.testProcessWMSAirborneRadioactivity(this.getIsRunningOnVPN());
    const pDevTest3 = this.#configTester.testProcessWFSGeomet();
    const pDevTest4 = this.#configTester.testProcessGeoJsonPolygons();

    // Resolve when all
    return Promise.all([pDevTest0, pDevTest1, pDevTest2, pDevTest3, pDevTest4]);
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override onLaunchTestSuite(): Promise<unknown> {
    // Test EsriDynamic HistoricalFlood config
    const pInitEsriDynamicHistoFlood = this.#configTester.testInitEsriDynamicWithHistoricalFlood();

    // Test EsriDynamic CESI config
    const pInitEsriDynamicCESI = this.#configTester.testInitEsriDynamicWithCESI();

    // Test a true negative
    const pInitEsriDynamicBadUrl = this.#configTester.testInitEsriDynamicBadUrl();

    // Process the EsriDynamic Historical Flood
    const pProcessEsriDynamicHistoFlood = this.#configTester.testProcessEsriDynamicHistoricalFlood();

    // Test EsriFeature TorontoNeighbourhoods config
    const pEsriFeatureToronto = this.#configTester.testInitEsriFeatureWithTorontoNeighbourhoods();

    // Test EsriFeature HistoricalFloodEvents config
    const pEsriFeatureHisto = this.#configTester.testInitEsriFeatureWithHistoricalFloodEvents();

    // Test EsriFeature Forest Industry config
    const pEsriFeatureForest = this.#configTester.testInitEsriFeatureWithForestIndustry();

    // Test a true negative
    const pEsriFeatureBadUrl = this.#configTester.testInitEsriFeatureBadUrl();

    // Process the EsriFeature Toronto Neighbourhoods
    const pProcessEsriFeatureToronto = this.#configTester.testProcessEsriFeatureWithTorontoNeighbourhoods();

    // Test EsriImage Elevation config
    const pInitEsriImage = this.#configTester.testInitEsriImageWithElevation();

    // Test a true negative
    const pInitEsriImageBadUrl = this.#configTester.testInitEsriImageBadUrl();

    // Test WMS OWSTerrestris config
    const pWMSTerrestris = this.#configTester.testInitWMSLayerWithOWSTerrestris();

    // Test WMS OWSTerrestris config no full sub layers
    const pWMSTerrestrisNoFullSubLayers = this.#configTester.testInitWMSLayerWithOWSTerrestrisNoFullSubLayers();

    // Test WMS DatacubeMSI config
    const pWMSDatacubeMSI = this.#configTester.testInitWMSLayerWithDatacubeMSI();

    // Test WMS DatacubeMSI config
    const pWMSDatacubeMSINoFullSubLayers = this.#configTester.testInitWMSLayerWithDatacubeMSINoFullSubLayers();

    // Test a true negative
    const pWMSBadUrl = this.#configTester.testInitWMSBadUrl();

    // Test deterministic WMS LAYERS URL restrictions
    const pWmsLayerRestriction = this.#configTester.testWmsLayerRestrictionFixture();

    // Process the WMS Airborne Radioactivity
    const pProcessWMSAirborneRadioactivity = this.#configTester.testProcessWMSAirborneRadioactivity(this.getIsRunningOnVPN());

    // Test WFS CurrentCondition config
    const pWFSCurrentConditions = this.#configTester.testInitWFSLayerWithGeometCurrentConditions();

    // Test a true negative
    const pWFSBadUrl = this.#configTester.testInitWFSBadUrl();

    // Test a true negative
    const pWFSOkayUrlNoCap = this.#configTester.testInitWFSOkayUrlNoCap();

    // Test deterministic OGC LAYERS URL restrictions
    const pOgcLayerRestriction = this.#configTester.testOgcLayerRestrictionFixtures();
    const pOgcLayerRestrictionUnknownId = this.#configTester.testOgcLayerRestrictionUnknownId();
    const pOgcLayerRestrictionEmptyId = this.#configTester.testOgcLayerRestrictionEmptyId();

    // Process the WFS Geomet
    const pWFSGeomet = this.#configTester.testProcessWFSGeomet();

    // Test OGC Feature config
    const pOGcFeature = this.#configTester.testOGCFeatureLakes();

    // Test a true negative
    const pOgcFeatureBadUrl = this.#configTester.testOGCFeatureBadUrl();

    // Test a GeoJSON Metadata.meta config
    const pGeoJson = this.#configTester.testGeojsonWithMetadataMeta();

    // Test a GeoJSON GeometryCollection sample config
    const pGeoJsonGeometryCollection = this.#configTester.testGeojsonWithGeometryCollection();

    // Test a skip
    const pGeoJsonBadUrlSkip = this.#configTester.testGeoJSONBadUrlExpectSkip();

    // Test a true negative
    const pGeoJsonBadUrlFail = this.#configTester.testGeoJSONBadUrlExpectError();

    // Process the Geojson Polygons
    const pGeoJsonPolygons = this.#configTester.testProcessGeoJsonPolygons();

    // Test a CSV file
    const pCSV = this.#configTester.testCSVWithStationList();

    // Test a skip
    const pCSVBadUrlSkip = this.#configTester.testCSVBadUrlExpectSkip();

    // Test a WKB file
    const pWKB = this.#configTester.testWKBWithSouthAfrica();

    // Test a true negative
    const pWKBBadUrlFail = this.#configTester.testWKBBadUrlExpectFail();

    // Test a KML file
    const pKMLTornado = this.#configTester.testKMLWithTornado();

    // Test a skip
    const pKMLSkip = this.#configTester.testKMLBadUrlExpectSkip();

    // Test a KML file
    const pLayerGeoTIFFVegetation = this.#configTester.testGeoTIFFWithVegetation();

    // Test a skip
    const pGeoTIFFSkip = this.#configTester.testGeoTIFFBadUrlExpectSkip();

    // Test a Geocore
    const pGeocoreAirborne = this.#configTester.testStandaloneGeocoreWithAirborne();
    const pGeocoreEsriFeature = this.#configTester.testInitGeocoreEsriFeaturePreservesLayerId();
    const pGeocoreMissingOrEmptyEntries = this.#configTester.testGeocoreMissingOrEmptyEntriesFallback();

    // Test duplicate GeoCore UUIDs are disambiguated during config validation.
    const pDuplicateGeoCoreLayerIds = this.#configTester.testDuplicateGeoCoreLayerIdsAreSuffixed();

    // Test invalid layer types are reported and filtered from an otherwise valid configuration.
    const pInvalidGeoviewLayerType = this.#configTester.testInvalidGeoviewLayerTypeIsFiltered();

    // Test settings cascade to sublayers
    const pSettingsCascadeToSublayers = this.#configTester.testSettingsCascadeToSublayers();

    // Resolve when all parallel tests are done
    return Promise.all([
      pInitEsriDynamicHistoFlood,
      pInitEsriDynamicCESI,
      pInitEsriDynamicBadUrl,
      pProcessEsriDynamicHistoFlood,
      pEsriFeatureToronto,
      pEsriFeatureHisto,
      pEsriFeatureForest,
      pEsriFeatureBadUrl,
      pProcessEsriFeatureToronto,
      pInitEsriImage,
      pInitEsriImageBadUrl,
      pWMSTerrestris,
      pWMSTerrestrisNoFullSubLayers,
      pWMSDatacubeMSI,
      pWMSDatacubeMSINoFullSubLayers,
      pWMSBadUrl,
      pWmsLayerRestriction,
      pProcessWMSAirborneRadioactivity,
      pWFSCurrentConditions,
      pWFSBadUrl,
      pWFSOkayUrlNoCap,
      pOgcLayerRestriction,
      pOgcLayerRestrictionUnknownId,
      pOgcLayerRestrictionEmptyId,
      pWFSGeomet,
      pOGcFeature,
      pOgcFeatureBadUrl,
      pGeoJson,
      pGeoJsonGeometryCollection,
      pGeoJsonBadUrlSkip,
      pGeoJsonBadUrlFail,
      pGeoJsonPolygons,
      pCSV,
      pCSVBadUrlSkip,
      pWKB,
      pWKBBadUrlFail,
      pKMLTornado,
      pKMLSkip,
      pLayerGeoTIFFVegetation,
      pGeoTIFFSkip,
      pGeocoreAirborne,
      pGeocoreEsriFeature,
      pGeocoreMissingOrEmptyEntries,
      pDuplicateGeoCoreLayerIds,
      pInvalidGeoviewLayerType,
      pSettingsCascadeToSublayers,
    ]);
  }
}
