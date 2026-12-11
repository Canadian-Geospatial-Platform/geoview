import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { TestSuiteCannotExecuteError } from '../core/exceptions';
import { TimeSliderTester } from '../testers/time-slider-tester';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';

/** Test Suite for Time Slider plugin functionality. */
export class GVTestSuiteTimeSlider extends GVAbstractTestSuite {
  /** The Time Slider Tester used in this Test Suite. */
  #timeSliderTester: TimeSliderTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);
    this.#timeSliderTester = new TimeSliderTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#timeSliderTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Time Slider Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests Time Slider controller values and WMS group-dimension registration:<br/>
      <b>Grouped selection</b> — Additional layer paths select their main slider; standalone selection and clearing are preserved<br/>
      <b>Footer lifecycle</b> — On an empty slider registry, keep the tab through non-temporal and partial temporal removal and deletion undo;
      hide after permanent removal of the final temporal layer and show after re-addition (otherwise this case is skipped)<br/>
      <b>Reset</b> — Restore registered slider defaults without changing the saved default values<br/>
      <b>Overlap constraints</b> — Move overlapping discrete handles to adjacent timestamps and check stepped continuous values
      for both active-thumb directions<br/>
      <b>Group dimension</b> — Verify WMS group and sublayer flags and slider store entries for all three sublayers, with VPN-aware execution<br/>
      <b>Layers shortcut</b> — Click the temporal layer shortcut and verify Time Slider opens with that layer selected<br/>
      <b>Language</b> — Reformat unchanged slider timestamps in English, French, and English again`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 7;
  }

  /**
   * Overrides the check if the Test Suite can be executed.
   *
   * @returns A promise that resolves to true when the Test Suite can be launched for the given map
   */
  protected override onCanExecuteTestSuite(): Promise<boolean> {
    const plugins = this.getMapViewer().mapFeaturesConfig.footerBar?.tabs?.core || [];
    if (!plugins.includes('time-slider'))
      throw new TestSuiteCannotExecuteError(
        'To run this Test Suite, the time-slider plugin has to be loaded in the footerBar tabs core array.'
      );

    if (!this.getControllersRegistry().timeSliderController)
      throw new TestSuiteCannotExecuteError('To run this Test Suite, the time-slider controller must be initialized.');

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
    await this.#timeSliderTester.testWMSLayerLandcoverGroupDimensionFlags(this.getIsRunningOnVPN());

    // Resolve when all
    return;
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    await this.#timeSliderTester.testGroupedLayerSelection();
    await this.#timeSliderTester.testFooterTabLifecycle();
    await this.#timeSliderTester.testResetValues();
    await this.#timeSliderTester.testConstrainValues();
    await this.#timeSliderTester.testWMSLayerLandcoverGroupDimensionFlags(this.getIsRunningOnVPN());
    await this.#timeSliderTester.testLayersToTimeSliderShortcut();
    await this.#timeSliderTester.testDateLanguageSwitch();

    return;
  }
}
