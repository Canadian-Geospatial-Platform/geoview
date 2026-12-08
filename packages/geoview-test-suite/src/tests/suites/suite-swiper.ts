import type { API } from 'geoview-core/api/api';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { ControllerRegistry } from 'geoview-core/core/controllers/base/controller-registry';
import { TestSuiteCannotExecuteError } from '../core/exceptions';
import { SwiperTester } from '../testers/swiper-tester';
import { GVAbstractTestSuite } from './abstract-gv-test-suite';

/**
 * Test Suite for Swiper plugin functionality.
 */
export class GVTestSuiteSwiper extends GVAbstractTestSuite {
  /** The Swiper Tester used in this Test Suite. */
  #swiperTester: SwiperTester;

  /**
   * Constructs the Test Suite.
   *
   * @param api - The shared api
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry for the map viewer
   */
  constructor(api: API, mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(api, mapViewer, controllerRegistry);

    // Create the Swiper tester
    this.#swiperTester = new SwiperTester(api, mapViewer, controllerRegistry);
    this.addTester(this.#swiperTester);
  }

  /**
   * Returns the name of the Test Suite.
   *
   * @returns The name of the Test Suite
   */
  override getName(): string {
    return 'Swiper Test Suite';
  }

  /**
   * Returns the description of the Test Suite.
   *
   * @returns The description of the Test Suite
   */
  override getDescriptionAsHtml(): string {
    return `Tests Swiper layer selection, rendering isolation, and interactive settings:<br/>
      <b>Rendering isolation</b> — Restrict render handlers to the selected layer-path descendants, avoid CSS container clipping,
      and restore handler counts after cleanup<br/>
      <b>Lifecycle</b> — Activate and deactivate a layer, reactivate with two layers, change orientation and deactivate all<br/>
      <b>Clipping sides</b> — Check left/right and up/down clipping per layer<br/>
      <b>Registration</b> — Check that selected layers independently receive render handlers<br/>
      <b>Persistence</b> — Export interactive mode and per-layer sides in the swiper configuration<br/>
      <b>Hover</b> — Suppress map hover only over the swiper bar and handle regions<br/>
      <b>Settings</b> — Check the layer settings control is exposed in interactive mode<br/>
      <b>Activation sides</b> — Keep default and repeated activation sides synchronized with interactive settings in both orientations`;
  }

  /**
   * Gets the number of active tests launched by the full suite.
   *
   * @returns The number of active full-suite tester calls, excluding debug-only calls
   */
  override getTestsTotalFinal(): number {
    return 8;
  }

  /**
   * Overrides the check if the Test Suite can be executed.
   *
   * @returns A promise that resolves to true when the Test Suite can be launched for the given map
   */
  protected override onCanExecuteTestSuite(): Promise<boolean> {
    // Check if the swiper plugin is part of the corePackages on the testing map
    const corePackages = this.getMapViewer().mapFeaturesConfig.corePackages || [];
    if (!corePackages.includes('swiper'))
      throw new TestSuiteCannotExecuteError('To run this Test Suite, the swiper plugin has to be loaded in the corePackages array.');

    // Check if the swiper controller is available
    if (!this.getControllersRegistry().swiperController)
      throw new TestSuiteCannotExecuteError('To run this Test Suite, the swiper controller must be initialized.');

    // All good
    return Promise.resolve(true);
  }

  /**
   * Overrides the implementation to perform the tests for this Test Suite.
   *
   * @returns A promise that resolves when tests are completed
   */
  protected override async onLaunchTestSuite(): Promise<unknown> {
    // Run sequentially because both tests modify shared swiper state
    await this.#swiperTester.testSwiperRenderIsolation();
    await this.#swiperTester.testSwiperLifecycle();

    // TODO: CHECK - This test was omitted from being called, normal?
    // await this.#swiperTester.testSwiperHoverSuppression();

    await this.#swiperTester.testSwiperPerLayerSides();
    await this.#swiperTester.testSwiperProgressiveRegistration();
    await this.#swiperTester.testSwiperConfigPersistence();
    await this.#swiperTester.testSwiperHoverSuppression();
    await this.#swiperTester.testSwiperSettingsGating();
    await this.#swiperTester.testSwiperActivationSides();

    return;
  }
}
