import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { CoreTester } from '../testers/core-tester';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';

/**
 * The GeoView Test Suite.
 */
export class GVTestSuiteCore extends GVAbstractTestSuite {
  /** The Tester used in this Test Suite */
  #coreTester: CoreTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);

    // Create the Geochart tester
    this.#coreTester = new CoreTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#coreTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Core Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests URL reachability, service metadata fetching, legend/style regressions, and layer registration:<br/>
      <b>URL validation</b> — Ping a reachable URL, XYZ tiles and an unauthorized XYZ endpoint; check invalid formats,
      unreachable URLs and a WMS service. A 401 tile response is valid but unreachable<br/>
      <b>Legends</b> — Check GeometryCollection canvases have dimensions and an Esri picture-fill legend renders its loaded pattern<br/>
      <b>Drawer styles and geometry</b> — Preserve independent text and icon styles through history cloning;
      keep a Star sketch reusable after undoing its first point<br/>
      <b>WMS and WFS metadata</b> — Fetch GetCapabilities through the proxy, verify Capability and FeatureTypeList respectively,
      and check bad-URL failures<br/>
      <b>WFS style</b> — Convert an SLD with a text-only rule and retain its line style<br/>
      <b>WMTS metadata and proxy fallback</b> — Fetch GetCapabilities through the proxy and verify Contents; check a bad URL
      and expect JSON fetching with proxy fallback to fail on a bad URL<br/>
      <b>Layer registration</b> — After parallel tests settle, verify failed map-owned configs reject with a layer-status error
      both before and during registration waits`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 19;
  }

  /**
   * Overrides the debug hook for running a subset of tests during development.
   *
   * GV DEBUG SECTION TO NOT HAVE TO TEST EVERYTHING EVERYTIME, search for DEBUG_RUN_ONLY_DEBUG_FUNCTION for the flag.
   *
   * @returns A promise that resolves when the debug tests are completed
   */
  protected override async onLaunchTestSuiteDEBUG(): Promise<unknown> {
    await this.#coreTester.testProxyGetWMTSServiceMetadata();

    return;
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    // Test validateAndPingUrl (simple)
    const pSimplePingValid = this.#coreTester.testSimplePingValidReachable();

    const pSimplePingXyz = this.#coreTester.testSimplePingXyzTileUrl();

    const pSimplePingXyz401 = this.#coreTester.testSimplePingXyzTileUrlUnauthorized();

    const pPingInvalidFormat = this.#coreTester.testValidateAndPingUrlInvalidFormat();

    const pPingUnreachable = this.#coreTester.testValidateAndPingUrlUnreachable();

    const pPingWmsService = this.#coreTester.testValidateAndPingUrlWmsService();

    const pGeometryCollectionLegendStyles = this.#coreTester.testGeometryCollectionLegendStyles();

    const pEsriPictureFillLegendStyles = this.#coreTester.testEsriPictureFillLegendStyles();

    const pDrawerStyleHistoryClone = this.#coreTester.testDrawerStyleHistoryClone();

    const pStarSketchUndoGeometry = this.#coreTester.testStarSketchUndoGeometry();

    const pWmsMetadata = this.#coreTester.testProxyGetWMSServiceMetadata();

    const pWmsMetadataBadUrl = this.#coreTester.testProxyGetWMSServiceMetadataBadUrl();

    const pWfsMetadata = this.#coreTester.testProxyGetWFSServiceMetadata();

    const pWfsMetadataBadUrl = this.#coreTester.testProxyGetWFSServiceMetadataBadUrl();

    const pWfsStyleWithTextOnlyRule = this.#coreTester.testWfsStyleWithTextOnlyRule();

    const pWmtsMetadata = this.#coreTester.testProxyGetWMTSServiceMetadata();

    const pWmtsMetadataBadUrl = this.#coreTester.testProxyGetWMTSServiceMetadataBadUrl();

    const pFetchJsonProxyBadUrl = this.#coreTester.testFetchJsonWithProxyFallbackBadUrl();

    // Resolve when all parallel tests are done
    await Promise.all([
      pSimplePingValid,
      pSimplePingXyz,
      pSimplePingXyz401,
      pPingInvalidFormat,
      pPingUnreachable,
      pPingWmsService,
      pGeometryCollectionLegendStyles,
      pEsriPictureFillLegendStyles,
      pDrawerStyleHistoryClone,
      pStarSketchUndoGeometry,
      pWmsMetadata,
      pWmsMetadataBadUrl,
      pWfsMetadata,
      pWfsMetadataBadUrl,
      pWfsStyleWithTextOnlyRule,
      pWmtsMetadata,
      pWmtsMetadataBadUrl,
      // pFetchJsonProxy,
      pFetchJsonProxyBadUrl,
    ]);

    // Registration failures use the map's shared layer domain and must not overlap other tests.
    return this.#coreTester.testLayerRegistrationErrorRejection();
  }
}
