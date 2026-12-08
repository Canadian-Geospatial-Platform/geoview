import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';
import { LayerTester } from '../testers/layer-tester';

/**
 * The GeoView Test Suite.
 */
export class GVTestSuiteLayer extends GVAbstractTestSuite {
  /** The Layer Tester used in this Test Suite */
  #layerTester: LayerTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);

    // Create the Geocore tester
    this.#layerTester = new LayerTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#layerTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Layer Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests layer addition, rendered Legend and Layers entries, loading failures and notifications, selected legend icons, and configuration overrides:<br/>
      <b>Esri Dynamic</b> — Check Historical Flood's config callback path-based name before metadata and loaded metadata name;
      load a case-sensitive export service and a three-sublayer annotation group, report a bad URL,
      and retain a valid sibling when a CESI sublayer is missing<br/>
      <b>Esri Feature and Image</b> — Add Forest Industry, Elevation and USA layers; exercise bad URLs and invalid Feature geometry<br/>
      <b>WMS</b> — Add Terrestris, Datacube and Ring of Fire; check land-cover group dimensions with VPN-aware execution,
      NONNA CORS/proxy handling, Cities with WFS class-toggle icons and without WFS service-image legends,
      and ZPEGT metadata and configured names; report a bad URL<br/>
      <b>WFS</b> — Add Geomet Current Conditions and handle a bad URL or a service without capabilities<br/>
      <b>GeoJSON, CSV and OGC Feature</b> — Add Polygons, Station List and Lakes examples and report bad URLs<br/>
      <b>WKB, KML and GeoTIFF</b> — Add South Africa, Tornado and Vegetation examples and report bad URLs<br/>
      <b>WMTS and tiles</b> — Add World Timezones, OSM XYZ and CBMT Vector Tiles and report bad URLs<br/>
      <b>Settings and GeoCore</b> — Cascade initialSettings; check inline entries and simplified names, land-cover visibility/collapse,
      and nested CESI and IAAC group overrides<br/>
      <b>Esri domains</b> — Add Dynamic and Feature layers and check their coded-value domains contain values<br/>
      <b>Additional failures</b> — Report Static Image bad directory and filename errors and a GeoCore record that resolves to no layers`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 55;
  }

  /**
   * Overrides the debug hook for running a subset of tests during development.
   *
   * GV DEBUG SECTION TO NOT HAVE TO TEST EVERYTHING EVERYTIME, search for DEBUG_RUN_ONLY_DEBUG_FUNCTION for the flag.
   *
   * @returns A promise that resolves when the debug tests are completed
   */
  protected override async onLaunchTestSuiteDEBUG(): Promise<unknown> {
    // Test geocore custom inline override scenarios
    await this.#layerTester.testAddGeocoreWithInlineListOfLayerEntryConfigOverride();

    // Test geocore simplified inline layer name override
    // await this.#layerTester.testAddGeocoreWithSimplifiedInlineLayerNameOverride();

    // Test the land-cover entry's custom name and collapsed/hidden initial states.
    // await this.#layerTester.testAddGeocoreWithInlineLandCoverEntryOverride();

    // Test the CESI group hierarchy and nested visibility/collapse overrides.
    // await this.#layerTester.testAddGeocoreWithInlineCesiGroupOverrides();

    // Test the IAAC group and each child's visibility/collapse overrides.
    // await this.#layerTester.testAddGeocoreWithInlineIAACGroupOverride();

    // Resolve
    return;
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    // Test adding layer
    const pLayerEsriDynamicHistoFloods = this.#layerTester.testAddEsriDynamicHistoFloodEvents();

    // Test canonical export parameters against the case-sensitive Quebec service.
    const pLayerEsriDynamicCaseSensitive = this.#layerTester.testAddEsriDynamicCaseSensitiveExport();

    // Test adding layer EsriDynamic with Raster Layer inside, via Geocore UUID
    // GV Commented out for now, because the layer uuid has changed and the NRCan catalog is broken to go find the new uuid for this test
    // const pLayerEsriDynamicWithRasterLayersViaGeocore = this.#layerTester.testAddEsriDynamicWithRasterLayersViaGeocore();

    // Test adding an annotation layer.
    const pLayerEsriDynamicAnnotation = this.#layerTester.testAddEsriDynamicAnnotation();

    // Test true negative
    const pLayerEsriDynamicBadUrl = this.#layerTester.testAddEsriDynamicBadUrl();

    // Test a missing CESI sublayer does not prevent its valid sibling from loading.
    const pLayerEsriDynamicMissingSublayer = this.#layerTester.testAddEsriDynamicMissingSublayerKeepsValidSibling();

    // Test adding layer
    const pLayerEsriFeatureForestIndustry = this.#layerTester.testAddEsriFeatureForestIndustry();

    // Test true negative
    const pLayerEsriFeatureBadUrl = this.#layerTester.testAddEsriFeatureBadUrl();

    // Test adding layer
    const playerEsriFeatureInvalidGeometry = this.#layerTester.testAddEsriFeatureInvalidGeometry();

    // Test adding layer
    const pLayerEsriImageElevation = this.#layerTester.testAddEsriImageWithElevation();

    // Test adding layer
    const pLayerEsriImageUSA = this.#layerTester.testAddEsriImageWithUSA();

    // Test true negative
    const pLayerEsriImageBadUrl = this.#layerTester.testAddEsriImageBadUrl();

    // Test adding layer OWS Terrestris
    const pLayerWMSOWSTerrestris = this.#layerTester.testAddWMSLayerWithOWSTerrestris();

    // Test adding layer
    const pLayerWMSDatacubeOWSMSI = this.#layerTester.testAddWMSLayerWithDatacubeMSI();

    // Test adding layer
    const pLayerWMSDatacubeRingFireHalifax = this.#layerTester.testAddWMSLayerWithDatacubeRingOfFire();

    // Test adding layer
    const pLayerWMSLandcoverGroupDimension = this.#layerTester.testAddWMSLayerLandcoverGroupDimension(this.getIsRunningOnVPN());

    // Test adding layer
    const pLayerWMSLandcoverGroupDimensionNegative = this.#layerTester.testAddWMSLayerLandcoverGroupDimensionNegative(
      this.getIsRunningOnVPN()
    );

    // Test adding layer
    const pLayerNonnaWithCors = this.#layerTester.testAddWMSNonna();

    // Test adding Cities WMS with and without WFS
    const pLayerWMSCitiesWithWFS = this.#layerTester.testAddWMSCitiesWithWFS();
    const pLayerWMSCitiesWithoutWFS = this.#layerTester.testAddWMSCitiesWithoutWFS();

    // Test WMS metadata and configured names for the ZPEGT group with aeroport sibling
    const pLayerZpegtSibling = this.#layerTester.testAddWMSZpegtGroupWithSiblingLayer();

    // Test WMS metadata and configured names for the ZPEGT group with Geoview layer name
    const pLayerZpegtGVLayerName = this.#layerTester.testAddWMSZpegtGroupWithGeoviewLayerName();

    // Test WMS metadata and configured names for the ZPEGT group without Geoview layer name
    const pLayerZpegtGVLayerNameMissing = this.#layerTester.testAddWMSZpegtGroupWithoutGeoviewLayerName();

    // Test true negative
    const pLayerWMSBadUrl = this.#layerTester.testAddWMSBadUrl();

    // Test adding layer
    const pLayerWFSWithGeometCurrentConditions = this.#layerTester.testAddWFSLayerWithWithGeometCurrentConditions();

    // Test true negative
    const pLayerWFSBadUrl = this.#layerTester.testAddWFSBadUrl();

    // Test true negative
    const pLayerWFSOkayUrlNoCap = this.#layerTester.testAddWFSOkayUrlNoCap();

    // Test adding layer
    const pLayerGeoJSONWithPolygons = this.#layerTester.testAddGeoJSONWithMetadataPolygons();

    // Test true negative
    const pLayerGeoJSonBadUrl = this.#layerTester.testAddGeoJSONBadUrl();

    // Test adding layer
    const pLayerCSVStationList = this.#layerTester.testAddCSVWithStationList();

    // Test true negative
    const pLayerCSVBadUrl = this.#layerTester.testAddCSVWithBadUrl();

    // Test adding layer
    const pLayerOGCFeatureLakes = this.#layerTester.testAddOGCFeatureLakes();

    // Test true negative
    const pLayerOGCFeatureBadUrl = this.#layerTester.testAddOGCFeatureWithBadUrl();

    // Test adding layer
    const pLayerWKBWithSouthAfrica = this.#layerTester.testAddWKBWithSouthAfrica();

    // Test true negative
    const pLayerWKBBadUrl = this.#layerTester.testAddWKBWithBadUrl();

    // Test adding layer
    const pLayerKMLWithTornado = this.#layerTester.testAddKMLWithTornado();

    // Test true negative
    const pLayerKMLBadUrl = this.#layerTester.testAddKMLWithBadUrl();

    // Test adding layer
    const pLayerGeoTIFFVegetation = this.#layerTester.testAddGeotiffLayerWithDatacubeVegetation();

    // Test true negative
    const pLayerGeoTIFFBadUrl = this.#layerTester.testAddGeoTIFFWithBadUrl();

    // Test adding layer
    const pLayerWMTSWorldTimezones = this.#layerTester.testAddWMTSWorldTimezones();

    // Test true negative
    const pLayerWMTSBadUrl = this.#layerTester.testAddWMTSBadUrl();

    // Test adding layer
    const pLayerXYZTilesOSM = this.#layerTester.testAddXYZTilesOSM();

    // Test true negative
    const pLayerXYZTilesBadUrl = this.#layerTester.testAddXYZTilesBadUrl();

    // Test adding layer
    const pLayerVectorTilesCBMT = this.#layerTester.testAddVectorTilesCBMT();

    // Test true negative
    const pLayerVectorTilesBadUrl = this.#layerTester.testAddVectorTilesBadUrl();

    // Test initial settings cascade
    const pInitialSettingsCascade = this.#layerTester.testInitialSettingsCascade();

    // Test geocore custom inline override scenarios
    const pGeocoreInlineListOverride = this.#layerTester.testAddGeocoreWithInlineListOfLayerEntryConfigOverride();

    // Test geocore simplified inline layer name override
    const pGeocoreSimplifiedNameOverride = this.#layerTester.testAddGeocoreWithSimplifiedInlineLayerNameOverride();

    // Test the land-cover entry's custom name and collapsed/hidden initial states.
    const pGeocoreLandCoverOverride = this.#layerTester.testAddGeocoreWithInlineLandCoverEntryOverride();

    // Test the CESI group hierarchy and nested visibility/collapse overrides.
    const pGeocoreCesiOverride = this.#layerTester.testAddGeocoreWithInlineCesiGroupOverrides();

    // Test the IAAC group and each child's visibility/collapse overrides.
    const pGeocoreIaacOverride = this.#layerTester.testAddGeocoreWithInlineIAACGroupOverride();

    // Test domain fields
    const pEsriDynamicDomainField = this.#layerTester.testAddEsriDynamicWithDomainField();

    // Test domain fields
    const pEsriFeatureDomainField = this.#layerTester.testAddEsriFeatureWithDomainField();

    // Test static image source failures without changing the map view.
    const pImageStaticBadUrl = this.#layerTester.testAddImageStaticBadUrl();
    const pImageStaticBadFile = this.#layerTester.testAddImageStaticBadFile();

    // Test a GeoCore record that resolves to no layers.
    const pGeoCoreNoLayers = this.#layerTester.testAddGeoCoreNoLayers();

    // Resolve when all parallel tests are done
    await Promise.all([
      pLayerEsriDynamicHistoFloods,
      pLayerEsriDynamicCaseSensitive,
      // pLayerEsriDynamicWithRasterLayersViaGeocore,
      pLayerEsriDynamicAnnotation,
      pLayerEsriDynamicBadUrl,
      pLayerEsriDynamicMissingSublayer,
      pLayerEsriFeatureForestIndustry,
      pLayerEsriFeatureBadUrl,
      playerEsriFeatureInvalidGeometry,
      pLayerEsriImageElevation,
      pLayerEsriImageUSA,
      pLayerEsriImageBadUrl,
      pLayerWMSOWSTerrestris,
      pLayerWMSDatacubeOWSMSI,
      pLayerWMSDatacubeRingFireHalifax,
      pLayerWMSLandcoverGroupDimension,
      pLayerWMSLandcoverGroupDimensionNegative,
      pLayerNonnaWithCors,
      pLayerWMSCitiesWithWFS,
      pLayerWMSCitiesWithoutWFS,
      pLayerZpegtSibling,
      pLayerZpegtGVLayerName,
      pLayerZpegtGVLayerNameMissing,
      pLayerWMSBadUrl,
      pLayerWFSWithGeometCurrentConditions,
      pLayerWFSBadUrl,
      pLayerWFSOkayUrlNoCap,
      pLayerGeoJSONWithPolygons,
      pLayerGeoJSonBadUrl,
      pLayerCSVStationList,
      pLayerCSVBadUrl,
      pLayerOGCFeatureLakes,
      pLayerOGCFeatureBadUrl,
      pLayerWKBWithSouthAfrica,
      pLayerWKBBadUrl,
      pLayerKMLWithTornado,
      pLayerKMLBadUrl,
      pLayerGeoTIFFVegetation,
      pLayerGeoTIFFBadUrl,
      pLayerWMTSWorldTimezones,
      pLayerWMTSBadUrl,
      pLayerXYZTilesOSM,
      pLayerXYZTilesBadUrl,
      pLayerVectorTilesCBMT,
      pLayerVectorTilesBadUrl,
      pInitialSettingsCascade,
      pGeocoreInlineListOverride,
      pGeocoreSimplifiedNameOverride,
      pGeocoreLandCoverOverride,
      pGeocoreCesiOverride,
      pGeocoreIaacOverride,
      pEsriDynamicDomainField,
      pEsriFeatureDomainField,
      pImageStaticBadUrl,
      pImageStaticBadFile,
      pGeoCoreNoLayers,
    ]);

    // Done
    return;
  }
}
