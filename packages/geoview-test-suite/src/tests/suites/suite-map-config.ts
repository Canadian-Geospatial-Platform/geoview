import { GVAbstractTestSuite } from './abstract-gv-test-suite';
import { MapConfigTester } from '../testers/map-config-tester';
import { MapTester } from '../testers/map-tester';
import { TestConstants } from '../testers/constants';
import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';

/**
 * The GeoView Test Suite for Map Configuration.
 */
export class GVTestSuiteMapConfig extends GVAbstractTestSuite {
  /** The Map Config Tester used in this Test Suite */
  #mapConfigTester: MapConfigTester;

  /** The Map Tester inspecting this suite's viewer before configuration replacement. */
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

    // Create the Map Config tester
    this.#mapConfigTester = new MapConfigTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#mapConfigTester);
    this.#mapTester = new MapTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#mapTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Map Config Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests isolated map configuration overrides, viewport calculations, and feature-info presentation:<br/>
      <b>Share and layout</b> — Hide the Share button without data-shared; retain the requested fixed height without a footer and within
      one pixel with collapsed footer chrome<br/>
      <b>Details</b> — Query Ontario, hide and restore its layer, toggle the Alberta legend class, and zoom to a feature;
      inspect configured nameField, summary and alias values in query results<br/>
      <b>Footer and app bar</b> — Preselect Data Table in each bar, resolve a GeoCore UUID to its first selected layer,
      check loaded table data, default and empty tab lists, and duplicate-panel removal with one warning<br/>
      <b>Navigation and initial view</b> — Compare omitted nav-bar defaults with an empty controls array. In static mode,
      verify inactive interactions, no zoom buttons or click marker, and unchanged center/resolution after gestures.
      Fit and center the initial extent on configured layer IDs; check Ottawa and Toronto point markers<br/>
      <b>View settings</b> — Clamp zoom to 6-8, distinguish initial zoom 7 from home zoom 4 and check home coordinates.
      Check 45-degree rotation, radians in runtime/store, exported degrees, controls and interaction constraints across projections<br/>
      <b>Basemap</b> — Verify labels-only tile origin, extent, resolutions, zoom limits and attribution across projections;
      check a configured map renders exactly one label layer<br/>
      <b>Coordinate info and initial click</b> — Check disabled-by-default state, visible/hidden switch and initialized layer for all
      combinations; enable, disable and re-enable before the first click, then query coordinates. Verify initial clicks process
      without trapping focus and preserve a configured selected tab<br/>
      <b>Components</b> — Check overview-map presence and absence, hiding below zoom 7 and showing above it across reprojections;
      check north-arrow configuration, store state and rendered SVG<br/>
      <b>Initial layer settings</b> — Verify all-false controls retain feature-info registrations; compare visible, opacity,
      queryable and hoverable states in runtime/store. Enabled query/hover controls can coexist with disabled states and registrations.
      Check inherited remove controls, child overrides and effective visibility under a hidden parent<br/>
      <b>Initial group settings</b> — Cap child opacity at 0.5 under a 0.5 parent, retain a lower 0.3 child opacity,
      and propagate runtime parent changes; check collapsed legend state, inherited controls and subgroup overrides<br/>
      <b>Initial filters</b> — Verify configured filter expressions are stored on the layer and in the legend for GeoJSON,
      OGC Feature, WFS, Esri Dynamic and Esri Feature; these tests do not check rendered filtering<br/>
      <b>Feature information</b> — Verify queried nameField, summary:false field exclusion and a Province field alias<br/>
      <b>Viewport fitting</b> — Verify midpoint containment, rotation and unmodified input in LCC and Web Mercator, including resize,
      projection and antimeridian cases; check pixel round trips where compatible. Reject incorrect counts, nonfinite coordinates,
      invalid latitude, coincident or misordered points without changing the view, plus cancelled and unavailable-map fits<br/>
      <b>Viewport boundaries</b> — Check LCC and Web Mercator samples, rotation, static and antimeridian cases, padding and resize,
      and unavailable-map errors`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 75;
  }

  /**
   * Overrides the debug hook for running a subset of tests during development.
   *
   * GV DEBUG SECTION TO NOT HAVE TO TEST EVERYTHING EVERYTIME, search for DEBUG_RUN_ONLY_DEBUG_FUNCTION for the flag.
   *
   * @returns A promise that resolves when the debug tests are completed
   */
  protected override async onLaunchTestSuiteDEBUG(): Promise<unknown> {
    // Test DEBUG
    await this.#mapConfigTester.testNoFooterBarAppBarConfigHasDefaults();
    await this.#mapConfigTester.testViewSettingsInitialViewVsHomeView();

    // Resolve when all
    return;
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    // Inspect this suite's own unshared fixture before the configuration tests replace its viewer.
    await this.#mapTester.testShareButtonVisibility(false);

    // Test fixed-height map layout without footer bar
    await this.#mapConfigTester.testFixedHeightWithoutFooterBar();

    // Test fixed-height map layout with collapsed footer bar
    await this.#mapConfigTester.testFixedHeightWithCollapsedFooterBar();

    // Test Details queries and feature-info overrides with the default config fixture.
    await this.#mapConfigTester.testDetailsForGeoJSONOntarioAlberta();

    // Test data table pre-loaded in footer bar
    await this.#mapConfigTester.testDataTableSelectedTabFooterBar();

    // Test data table pre-loaded in app bar
    await this.#mapConfigTester.testDataTableSelectedTabAppBar();

    // Test selectedLayersLayerPath referencing a GeoCore layer by UUID resolves to its first layer path (#3633)
    await this.#mapConfigTester.testSelectedLayersLayerPathGeoCoreResolution();

    // Test no footerBar/appBar config has defaults
    await this.#mapConfigTester.testNoFooterBarAppBarConfigHasDefaults();

    // Test empty footerBar/appBar tabs has no footer or app bar
    await this.#mapConfigTester.testEmptyFooterBarAppBarTabsHasNoFooter();

    // Test panels declared in both appBar and footerBar are removed from the footer bar
    await this.#mapConfigTester.testDuplicatedPanelsRemovedFromFooter();

    // Test navBar with null has defaults
    await this.#mapConfigTester.testNoNavBarHasDefaults();

    // Test navBar with empty components has zoom and rotate
    await this.#mapConfigTester.testEmptyNavBarHasZoomRotate();

    // Test static interaction ignores pan and zoom gestures
    await this.#mapConfigTester.testStaticMapBlocksInput();

    // Test initial view with layerIds sets extent
    await this.#mapConfigTester.testInitialViewLayerIdsSetExtent();

    // Test overlay objects with point markers
    await this.#mapConfigTester.testOverlayObjectsPointMarkers();

    // Test view settings zoom constraints
    await this.#mapConfigTester.testViewSettingsZoomConstraints();

    // Test initial view vs home view (zoom difference)
    await this.#mapConfigTester.testViewSettingsInitialViewVsHomeView();

    // Test home button navigates to homeView center coordinates
    await this.#mapConfigTester.testViewSettingsHomeButtonNavigatesToHomeView();

    // Test the configured 45 degree rotation, its constraints and controls across projections for both enabled states
    await this.#mapConfigTester.testViewSettingsRotation(false);
    await this.#mapConfigTester.testViewSettingsRotation(true);

    // Test labels-only basemap metadata and attribution in LCC, Web Mercator, and polar projections
    await this.#mapConfigTester.testNoGeometryBasemapLabels();

    // Test a map configured with a labels-only basemap renders exactly its label layer
    await this.#mapConfigTester.testNoGeometryBasemapLabelsFromConfig();

    // Test coordinate info defaults (disabled, switch visible) and manual activation before any map click
    await this.#mapConfigTester.testCoordinateInfoConfig();
    await this.#mapConfigTester.testCoordinateInfoManualActivationBeforeClick();

    // Test every explicit coordinate info initial state and switch visibility combination
    await this.#mapConfigTester.testCoordinateInfoConfig(false, false);
    await this.#mapConfigTester.testCoordinateInfoConfig(false, true);
    await this.#mapConfigTester.testCoordinateInfoConfig(true, false);
    await this.#mapConfigTester.testCoordinateInfoConfig(true, true);

    // Test a configured initial click opens Details at startup, and keeps the panel chosen by a configured selectedTab
    await this.#mapConfigTester.testInitialClickCoordinateOpensDetails();
    await this.#mapConfigTester.testInitialClickCoordinateOpensDetails('legend');

    // Test overview map is present when configured
    await this.#mapConfigTester.testOverviewMapPresent();

    // Test overview map is absent when not configured
    await this.#mapConfigTester.testOverviewMapAbsent();

    // Test overview map hideOnZoom behavior
    await this.#mapConfigTester.testOverviewMapHideOnZoom();

    // Test overview map hideOnZoom with reprojection
    await this.#mapConfigTester.testOverviewMapHideOnZoomWithReprojection();

    // Test north arrow is present when configured
    await this.#mapConfigTester.testNorthArrowPresent();

    // Test north arrow is absent when not configured
    await this.#mapConfigTester.testNorthArrowAbsent();

    // Test initialSettings all controls set to false
    await this.#mapConfigTester.testInitialSettingsControlsAllFalse();

    // Test initialSettings states
    await this.#mapConfigTester.testInitialSettingsStateVisibleFalse();

    await this.#mapConfigTester.testInitialSettingsStateOpacity();

    await this.#mapConfigTester.testInitialSettingsStateQueryableFalse();

    await this.#mapConfigTester.testInitialSettingsStateHoverableFalse();

    // Test initialSettings controls + states combo
    await this.#mapConfigTester.testInitialSettingsComboQueryControlTrueStateQueryableFalse();

    await this.#mapConfigTester.testInitialSettingsComboHoverControlTrueStateHoverableFalse();

    // Test controls.remove cascading through group hierarchy
    await this.#mapConfigTester.testInitialSettingsControlRemoveCascadingToDescendants();

    // Test states.visible cascading through group hierarchy
    await this.#mapConfigTester.testInitialSettingsStateVisibleCascadingToDescendants();

    // Test opacity cascading with parent/child layers
    await this.#mapConfigTester.testInitialSettingsOpacityCascadingChildCappedByParent();

    await this.#mapConfigTester.testInitialSettingsOpacityCascadingChildBelowParent();

    await this.#mapConfigTester.testInitialSettingsOpacityCascadingRuntimeParentChange();

    // Test legend collapsed initial state
    await this.#mapConfigTester.testInitialSettingsLegendCollapsed();

    // Test parent controls cascade to children (all controls)
    await this.#mapConfigTester.testInitialSettingsControlsCascadeToChildren();

    // Test group-level control override
    await this.#mapConfigTester.testInitialSettingsControlsGroupOverride();

    // Test initial filter on GeoJSON layer
    await this.#mapConfigTester.testInitialSettingsFilters();

    // Test initial filter on OGC Feature layer
    await this.#mapConfigTester.testInitialSettingsFiltersOgcFeature();

    // Test initial filter on WFS layer
    await this.#mapConfigTester.testInitialSettingsFiltersWfs();

    // Test initial filter on Esri Dynamic layer
    await this.#mapConfigTester.testInitialSettingsFiltersEsriDynamic();

    // Test initial filter on Esri Feature layer
    await this.#mapConfigTester.testInitialSettingsFiltersEsriFeature();

    // Tests that recreate the map with custom featureInfo config (sequential)
    await this.#mapConfigTester.testNameFieldAsLabel();
    await this.#mapConfigTester.testSummaryFalseHidesField();
    await this.#mapConfigTester.testFieldAliasRenamesField();

    // Viewport tests replace this suite's map, never the map-functions suite's configured layers.
    await this.#mapConfigTester.testFitViewportToMidpointsLonLat(3978, Math.PI / 4, 'dynamic', 'none', false, undefined, false);
    await this.#mapConfigTester.testFitViewportToMidpointsLonLat(3857, 0, 'dynamic', 'none', true, undefined, false);
    await this.#mapConfigTester.testFitViewportToMidpointsLonLat(3978, Math.PI / 4);
    await this.#mapConfigTester.testFitViewportToMidpointsLonLat(3978, Math.PI / 4, 'dynamic', 'resize');
    await this.#mapConfigTester.testFitViewportToMidpointsLonLat(3978, Math.PI / 4, 'dynamic', 'projection');
    await this.#mapConfigTester.testFitViewportToMidpointsLonLat(
      3857,
      0,
      'dynamic',
      'none',
      true,
      TestConstants.VIEWPORT_ANTIMERIDIAN_LONLAT
    );
    await this.#mapConfigTester.testInvalidViewportMidpoints();
    await this.#mapConfigTester.testErrorFitViewportMidpointsCancelled();
    await this.#mapConfigTester.testErrorFitViewportUnavailable();
    await this.#mapConfigTester.testViewportBoundaryLonLat(3978);
    await this.#mapConfigTester.testViewportBoundaryLonLat(3978, Math.PI / 4);
    await this.#mapConfigTester.testViewportBoundaryLonLat(3857);
    await this.#mapConfigTester.testViewportBoundaryLonLat(3978, 0, 'static');
    await this.#mapConfigTester.testViewportBoundaryLonLat(3857, 0, 'dynamic', TestConstants.VIEWPORT_ANTIMERIDIAN_LONLAT);
    await this.#mapConfigTester.testViewportBoundaryPaddingAndResize();
    await this.#mapConfigTester.testViewportBoundaryUnavailable();

    return;
  }
}
