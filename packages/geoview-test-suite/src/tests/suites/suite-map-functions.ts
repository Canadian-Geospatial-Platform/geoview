import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { MapTester } from '../testers/map-tester';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';

/**
 * The GeoView Test Suite.
 */
export class GVTestSuiteMapFunctions extends GVAbstractTestSuite {
  /** The Map Tester used in this Test Suite */
  #mapTester: MapTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);

    // Create the Map tester
    this.#mapTester = new MapTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#mapTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Map Functions Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests runtime map navigation, projection, basemap, and UI controller operations:<br/>
      <b>Map state</b> — Initial state verification<br/>
      <b>Crosshair</b> — Keyboard crosshair coordinates with padding, rotation and stale mouse positions<br/>
      <b>Navigation</b> — Zoom operations, projection/extent switching between EPSG:3978 and EPSG:3857<br/>
      <b>Measurement</b> — Line length and polygon perimeter/area remain geodesically consistent across projection switches; sketches stop<br/>
      <b>Navigation</b> — Extent and coordinate navigation<br/>
      <b>Basemap</b> — Runtime basemap creation and activation<br/>
      <b>North arrow</b> — Rotation computation under LCC projection<br/>
      <b>North pole and arrow</b> — LCC pole/arrow transitions and direction; Web Mercator and polar projection visibility<br/>
      <b>Vector tiles</b> — Projection warning<br/>
      <b>Geometry</b> — Geometry group z-index updates<br/>
      <b>Language</b> — Runtime language flag<br/>
      <b>UI tabs</b> — Footer bar selection, app bar selection, then footer bar tab creation<br/>
      <b>UI</b> — Details panel guide Top anchor<br/>
      <b>UI</b> — Footer-height getter for non-React consumers<br/>
      <b>Guide access</b> — Open Guide from Legend, Layers, Data Table, and Details; verify it persists across panel switches<br/>
      <b>Geolocator</b> — Live searches and loading; province/type filters and French results; Tab navigation; click and Enter result zooms<br/>
      <b>Fullscreen</b> — Restore the original view without interaction; preserve the current view after interaction<br/>
      <b>Notifications</b> — Badge and panel; Message severity icons and snackbar auto-dismissal; notification-only delivery;<br/>
      &nbsp;&nbsp;repetition stacking, individual/bulk removal and close/reopen persistence on this viewer<br/>
      <b>Map rotation</b> — Rendered LCC and Web Mercator arrow direction, reset, and Fix North<br/>
      <b>Map interaction</b> — Pan, wheel/button/pinch/double-click zoom, touch pan and click marker alignment<br/>
      <b>Projections</b> — Select LCC, Web Mercator and North Pole LAEA; verify reprojected GeoJSON coordinates and rendered feature survival<br/>
      <b>Language inventory</b> — French then English navigation, Settings/About/Export labels, configured core-panel tabs, and actual tooltips<br/>
      <b>Share URL</b> — Button presence with data-shared; readonly dialog, current map state and loaded GeoCore UUID keys<br/>
      <b>Page scrolling</b> — Partially visible, transitioning, already visible, and oversized map sections, run with exclusive page access`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 65;
  }

  /**
   * Overrides the debug hook for running a subset of tests during development.
   *
   * GV DEBUG SECTION TO NOT HAVE TO TEST EVERYTHING EVERYTIME, search for DEBUG_RUN_ONLY_DEBUG_FUNCTION for the flag.
   *
   * @returns A promise that resolves when the debug tests are completed
   */
  protected override onLaunchTestSuiteDEBUG(): Promise<unknown> {
    return Promise.resolve();
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    // Test the map state
    await this.#mapTester.testInitialMapState();

    // Crosshair checks mutate padding, rotation, and pointer state; keep them sequential.
    await this.#mapTester.testCrosshairCoordinates();

    // Test the zoom
    await this.#mapTester.testMapZoom(7);

    // Test projection switch and zoom to initial extent
    await this.#mapTester.testSwitchProjectionAndExtent(3978, 3857, 1);

    // Test line and polygon measurements follow a projection switch with the same geodesic values
    await this.#mapTester.testMeasurementReprojection('LineString', 3978, 3857);
    await this.#mapTester.testMeasurementReprojection('Polygon', 3978, 3857);

    // Test zoom to extent. The expected extent reflects the corrected fixed-height map shell after collapsed footer sizing is applied.
    await this.#mapTester.testZoomToExtent([-87, 51, -84, 53], [-88, 50, -82, 53]);

    // Test zoom to coordinate
    await this.#mapTester.testZoomToCoordinate([-80, 50]);

    // Test create and set basemap
    await this.#mapTester.testCreateAndSetBasemap();

    // Test map rotation: programmatic bearing, rendered arrow direction, and the rotation panel controls
    await this.#mapTester.testMapRotation('lcc-bearing');
    await this.#mapTester.testMapRotation('lcc-arrow');
    await this.#mapTester.testMapRotation('wm-arrow');
    await this.#mapTester.testMapRotation('reset');
    await this.#mapTester.testMapRotation('fix-north');

    // Pointer gestures are synthetic events on this viewer's viewport and restore the view afterwards, so no page lock is needed.
    await this.#mapTester.testMapInteraction('pan');
    await this.#mapTester.testMapInteraction('button-zoom');
    await this.#mapTester.testMapInteraction('pinch-zoom');
    await this.#mapTester.testMapInteraction('double-click');
    await this.#mapTester.testMapInteraction('click-marker');

    // View and projection changes must finish before the following map tests use this viewer.
    await this.#mapTester.testNorthPoleAndArrow(3978);
    await this.#mapTester.testNorthPoleAndArrow(3857);
    await this.#mapTester.testNorthPoleAndArrow(3573);

    // Test vector tile projection warning
    await this.#mapTester.testVectorTileProjectionWarning();

    // Make sure the map is reset in its initial extent after the zooms
    await this.zoomToInitialExtent();

    // Test geometry z-index, not awaiting on it, it can happen at the same time as the rest
    const pZIndex = this.#mapTester.testGeometryGroupZIndex();

    // Test set language
    const pSetLanguage = this.#mapTester.testSetLanguage();

    // Finish remaining map tests before the UI tests change the active app-bar tab
    await Promise.all([pZIndex, pSetLanguage]);

    // Test footer bar select tab
    await this.#mapTester.testFooterBarSelectTab();

    // Test app bar select tab
    await this.#mapTester.testAppBarSelectTab();

    // Test footer bar create tab
    await this.#mapTester.testFooterBarCreateTab();

    // Make sure the map is reset in its initial extent after the zooms
    await this.zoomToInitialExtent();

    // Test UIController.getFooterHeight from a non-React consumer
    await this.#mapTester.testControllerGetFooterHeight();

    // Test details panel guide and Top anchor
    await this.#mapTester.testGuideDetailsPanelTopAnchor();

    // Test Guide entry points across panels and persistence when switching away and back
    await this.#mapTester.testGuideAccessAcrossPanels();

    // Keep these tests sequential within this viewer: they reuse its Geolocator input and change its map view.
    await this.#mapTester.testGeolocatorSearch('name');
    await this.#mapTester.testGeolocatorSearch('postal');
    await this.#mapTester.testGeolocatorSearch('coordinates');
    await this.#mapTester.testGeolocatorFiltersAndLanguage();

    // Test Geolocator empty results message
    await this.#mapTester.testGeolocatorNoResults();

    await this.#mapTester.testGeolocatorResultZoom(false);
    await this.#mapTester.testGeolocatorResultZoom(true);

    // Test fullscreen view restoration and interaction preservation
    await this.#mapTester.testFullscreenViewRestoration();

    // Notification history, popovers and snackbar queues belong to this viewer, so these cases need no page lock.
    // Keep them sequential within this suite because they share its notification history and delivery queue.
    await this.#mapTester.testNotificationPanel('badge');
    await this.#mapTester.testNotificationPanel('open');
    await this.#mapTester.testNotificationMessage('success', true);
    await this.#mapTester.testNotificationMessage('info', true);
    await this.#mapTester.testNotificationMessage('warning', true);
    await this.#mapTester.testNotificationMessage('error', true);
    await this.#mapTester.testNotificationMessage('info', false);
    await this.#mapTester.testNotificationPanel('stacking');
    await this.#mapTester.testNotificationPanel('remove');
    await this.#mapTester.testNotificationPanel('remove-all');
    await this.#mapTester.testNotificationPanel('persistence');

    // All earlier parallel work is settled. Own the page through the remaining portal/scroll tests and suite cleanup.
    // Other suites requesting the lock queue safely; newly launched suites cannot enter until this suite unlocks.
    await this.lockPageExclusivityForSuiteExecution();

    // Wheel zoom requires focusing the map and touch pan requires blurring it: both change document focus, so they need the lock.
    await this.#mapTester.testMapInteraction('scroll-zoom');
    await this.#mapTester.testMapInteraction('touch-pan');

    // Projection state is map-scoped, but the selector focuses buttons and cleanup restores document focus.
    // Keep these cases after the page lock so they cannot steal focus from another suite's focus assertions.
    // Each execution restores this viewer's incoming projection/view and removes only its own GeoJSON fixture.
    await this.#mapTester.testProjectionRendering(3978);
    await this.#mapTester.testProjectionRendering(3857);
    await this.#mapTester.testProjectionRendering(3573);

    // Language state is map-scoped, but the tooltip helper searches for newly opened tooltips across the document.
    // Keep these cases after the page lock so another viewer's body-portal tooltip cannot be mistaken for this one's.
    await this.#mapTester.testLanguageSwitchUI('fr');
    await this.#mapTester.testLanguageSwitchUI('en');

    // Share uses a body-portal modal; retain page exclusivity so other viewers cannot interfere with focus or dialog lookup.
    await this.#mapTester.testShareButtonVisibility(true);
    await this.#mapTester.testShareUrl('dialog');
    await this.#mapTester.testShareUrl('state');
    await this.#mapTester.testShareUrl('layers');

    // Map-section scrolling tests require page exclusivity and sequential execution to avoid interference with other UI elements.
    await this.#mapTester.testMapSectionScroll('partial');
    await this.#mapTester.testMapSectionScroll('transitions');
    await this.#mapTester.testMapSectionScroll('visible');
    await this.#mapTester.testMapSectionScroll('oversized');

    return;
  }
}
