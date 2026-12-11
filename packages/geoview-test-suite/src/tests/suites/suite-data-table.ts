import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { TestSuiteCannotExecuteError } from '../core/exceptions';
import { DataTableTester } from '../testers/data-table-tester';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';

/**
 * Test Suite for Data Table component tests.
 */
export class GVTestSuiteDataTable extends GVAbstractTestSuite {
  /** The Data Table Tester used in this Test Suite. */
  #dataTableTester: DataTableTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);

    // Create the Data Table tester
    this.#dataTableTester = new DataTableTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#dataTableTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Data Table Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests Data Table population, store settings, and visible filtering behavior in the footer panel:<br/>
      <b>GeoJSON</b> — Load four features, hide columns and update row-count state; check cumulative province/date filters (2, 2, then 1 row),
      global filtering and its disabled map-filter switch, Ontario extent filtering and restored summary, and row-zoom highlight expiry<br/>
      <b>HTML field values</b> — Preserve comparisons, safe markup and escaped markup in rendered cells<br/>
      <b>Commemorative</b> — Check 600 queried features, rendered values and summary; set and clear column filters in the store
      and exclude an empty range from those stored filters (not a rendered row-count test)<br/>
      <b>Empty field name</b> — GeoPackage field renders without crashing<br/>
      <b>Cities filters</b> — Check 30 name matches, then 6 and 3 rows after cumulative minimum and maximum population filters<br/>
      <b>Extent filter</b> — Check that the toggle is unavailable for Esri Dynamic and available for a vector layer<br/>
      <b>Style filter</b> — Check the total-feature summary when showUnsymbolizedFeatures is enabled and the filtered/total summary when disabled<br/>
      <b>Layers shortcut</b> — Click the Layers data-table shortcut and verify Data Table opens with that layer selected<br/>
      <b>Disabled shortcut</b> — Configuration-disabled Data Table shortcut rejects activation without changing panels or selection`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 11;
  }

  /**
   * Overrides the check if the Test Suite can be executed.
   *
   * @returns A promise that resolves to true when the Test Suite can be launched for the given map
   */
  protected override onCanExecuteTestSuite(): Promise<boolean> {
    // Check if data-table is part of the footerBar tabs core
    const plugins = this.getMapViewer().mapFeaturesConfig.footerBar?.tabs?.core || [];
    if (!plugins.includes('data-table'))
      throw new TestSuiteCannotExecuteError(
        'To run this Test Suite, the data-table tab has to be loaded in the footerBar tabs core array.'
      );

    // All good
    return Promise.resolve(true);
  }

  /**
   * Overrides the debug hook for running a subset of tests during development.
   *
   * GV DEBUG SECTION TO NOT HAVE TO TEST EVERYTHING EVERYTIME, search for DEBUG_RUN_ONLY_DEBUG_FUNCTION for the flag.
   *
   * @returns A promise that resolves when the debug tests are completed
   */
  protected override async onLaunchTestSuiteDEBUG(): Promise<unknown> {
    await this.#dataTableTester.testFilterByExtentAvailableForVector();

    // Resolve
    return;
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    // Sequential — tests interact with shared data table state
    await this.#dataTableTester.testAddGeoJsonCheckDataTablePopulated();
    await this.#dataTableTester.testDataTableHtmlValues();
    await this.#dataTableTester.testAddCommemorativeCheckDataTablePopulated();
    await this.#dataTableTester.testEmptyFieldNameDoesNotCrashDataTable();
    await this.#dataTableTester.testCitiesNameFilterCount();
    await this.#dataTableTester.testFilterByExtentUnavailableForEsriDynamic();
    await this.#dataTableTester.testFilterByExtentAvailableForVector();
    await this.#dataTableTester.testShowUnsymbolizedFeaturesTrue();
    await this.#dataTableTester.testShowUnsymbolizedFeaturesFalse();
    await this.#dataTableTester.testLayersToDataTableShortcut();
    await this.#dataTableTester.testConfigDisabledDataTableShortcut();

    // Done
    return;
  }
}
