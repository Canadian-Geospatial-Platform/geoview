import type { Coordinate } from 'ol/coordinate';
import LineString from 'ol/geom/LineString';
import Polygon from 'ol/geom/Polygon';
import type { Size } from 'ol/size';
import type { Pixel } from 'ol/pixel';

import { TestConstants } from './constants';
import { TestError, TestSkippedError } from '../core/exceptions';
import { Test } from '../core/test';
import { GVAbstractTester } from './abstract-gv-tester';
import { delay, generateId, whenThisThen, getLocalizedMessage, isValidUUID } from 'geoview-core/core/utils/utilities';
import type {
  Extent,
  TypeBasemapId,
  TypeMapState,
  TypeMapMouseInfo,
  TypeValidMapProjectionCodes,
  TypeDisplayLanguage,
} from 'geoview-core/api/types/map-schema-types';
import type { TypeContainerBox } from 'geoview-core/core/types/global-types';
import { Draw } from 'geoview-core/geo/interaction/draw';
import { MEASURE_GROUP_KEY, NORTH_POLE_POSITION_LONLAT, PAGE_SCROLL_GAP_PX } from 'geoview-core/core/utils/constant';
import { DomHelper } from 'geoview-core/core/utils/dom-helper';
import { getStoreUIActiveAppBarTab, getStoreUIActiveFooterBarTab, getStoreUIFooterTabs } from 'geoview-core/core/stores/states/ui-state';
import {
  getStoreAppHeight,
  getStoreAppDisplayLanguage,
  getStoreAppIsCrosshairsActive,
  getStoreAppIsFullscreenActive,
  getStoreAppNotifications,
} from 'geoview-core/core/stores/states/app-state';
import {
  getStoreMapConfigViewSettingsProjection,
  getStoreMapPointerPosition,
  getStoreMapStateJson,
  getStoreMapCurrentBasemapOptions,
  setStoreMapPointerPosition,
} from 'geoview-core/core/stores/states/map-state';
import { getStoreLayerOrderedLayerPaths } from 'geoview-core/core/stores/states/layer-state';
import type { NotificationType } from 'geoview-core/core/components/notifications/notifications';
import type { GeolocatorSearchDelegate, GeolocatorSearchEvent } from 'geoview-core/core/controllers/map-controller';
import { cleanPostalCode } from 'geoview-core/core/components/geolocator/utilities';
import { getGeoViewStore } from 'geoview-core/core/stores/stores-managers';
import type { TypeGetStore } from 'geoview-core/core/stores/geoview-store';
import { Projection } from 'geoview-core/geo/utils/projection';
import type { MapViewer } from 'geoview-core/geo/map/map-viewer';
import type { GVGeoJSON } from 'geoview-core/geo/layer/gv-layers/vector/gv-geojson';
import { GeoUtilities } from 'geoview-core/geo/utils/utilities';

/**
 * Main Map testing class.
 *
 */
export class MapTester extends GVAbstractTester {
  // #region OVERRIDES

  /**
   * Returns the name of the Tester.
   *
   * @returns The name of the Tester
   */
  override getName(): string {
    return 'MapTester';
  }

  // #endregion OVERRIDES

  // #region PUBLIC METHODS - MAP FUNCTIONS

  /**
   * Tests the map state upon initial loading.
   *
   * @returns A promise that resolves with the Test containing the map state
   */
  testInitialMapState(): Promise<Test<TypeMapState>> {
    // Get the projection
    const projection = getStoreMapConfigViewSettingsProjection(this.getMapId());

    // The expected map state configuration including the current projection
    const expectedConfig: Record<string, unknown> = {
      currentProjection: projection,
    };

    // Test the map state
    return this.test(
      'Test projection',
      () => {
        // Return the map state
        return getStoreMapStateJson(this.getMapId());
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected projection config...');
        Test.assertJsonObject(result, expectedConfig);
      }
    );
  }

  /**
   * Tests keyboard crosshair coordinates with collapsed/expanded padding, rotation, and stale mouse positions.
   *
   * @returns A promise that resolves with the activation and drawing observations
   */
  testCrosshairCoordinates(): Promise<Test<TypeCrosshairCoordinateResult[]>> {
    const viewer = this.getMapViewer();
    const view = viewer.getView();
    const { mapController, uiController } = this.getControllersRegistry();
    const mapId = this.getMapId();
    const originalPadding = view.padding?.slice();
    const originalCenter = view.getCenter()?.slice();
    const originalRotation = view.getRotation();
    const originalPointer = getStoreMapPointerPosition(mapId);
    const originalActive = getStoreAppIsCrosshairsActive(mapId);
    const originalDraw = mapController.getActiveMeasurementDraw();
    const originalFocus = DomHelper.getActiveElement();
    const geometryGroupKey = generateId();
    const draw = new Draw({ mapViewer: viewer, geometryGroupKey, type: 'LineString' }, this.getGeometryApi());
    const coordinates: Coordinate[] = [];
    draw.appendCoordinates = (points: Coordinate[]): void => {
      coordinates.push(...points.map((point) => [...point]));
    };

    return this.test(
      'Test crosshair pixel coordinates for Enter/Space with view padding and rotation',
      async (test): Promise<TypeCrosshairCoordinateResult[]> => {
        const target = DomHelper.getMapTargetElement(mapId);
        const svg = DomHelper.queryGVSelector<SVGSVGElement>(mapId, 'svg[viewBox="0 0 275 275"]');
        if (!target || !svg) throw new TestError('Crosshair and map target must be mounted');
        const results: TypeCrosshairCoordinateResult[] = [];
        mapController.setActiveMeasurementDraw(draw);
        target.focus({ preventScroll: true });

        for (const rotation of [0, 0.65]) {
          // Return to collapsed padding after expansion to catch cached pixel/coordinate transforms.
          for (const bottom of [0, 35, 100, 35]) {
            test.addStep(`Testing bottom padding ${bottom}px at rotation ${rotation}...`);
            uiController.setCrosshairActive(false);

            // eslint-disable-next-line no-await-in-loop -- Each case must commit crosshair deactivation before reactivation.
            await DomHelper.waitForReactIdle();

            view.padding = [0, 0, bottom, 0];
            view.setRotation(rotation);
            const center = view.getCenter()!;
            view.setCenter([center[0] + view.getResolution()! * 20, center[1]]);
            viewer.map.renderSync();
            const stale = mapController.getMapPositionFromPixel([10, 10]);
            if (!stale) throw new TestError('Rendered map coordinate transform must be available');
            setStoreMapPointerPosition(mapId, stale);
            uiController.setCrosshairActive(true);

            // eslint-disable-next-line no-await-in-loop -- Observe the activation effect before dispatching this case's keys.
            await DomHelper.waitForReactIdle();

            const size = viewer.map.getSize()!;
            const mapRect = target.getBoundingClientRect();
            const artworkBounds = svg.getBBox();
            const screenTransform = svg.getScreenCTM();
            if (!screenTransform) throw new TestError('Crosshair screen transform must be available');
            const artworkCenter = new DOMPoint(
              artworkBounds.x + artworkBounds.width / 2,
              artworkBounds.y + artworkBounds.height / 2
            ).matrixTransform(screenTransform);
            const pixel = [
              ((artworkCenter.x - mapRect.left) * size[0]) / mapRect.width,
              ((artworkCenter.y - mapRect.top) * size[1]) / mapRect.height,
            ];
            const pointer = getStoreMapPointerPosition(mapId);
            const position = mapController.getMapPositionFromPixel(pixel);
            const expected = viewer.map.getCoordinateFromPixel(pixel);
            const viewportCenter = [size[0] / 2, size[1] / 2];
            const expectedCenter = viewer.map.getCoordinateFromPixel(viewportCenter);
            coordinates.length = 0;
            const prevented = ['Enter', ' '].map((key): boolean => {
              // Activation reset alone is insufficient: each key must resolve the current rendered pixel.
              setStoreMapPointerPosition(mapId, stale);

              // React-idle waits above yield to other suites, whose controls can take document focus.
              // dispatchEvent does not focus its target: the production handler correctly ignores keys
              // while an input is active, even if a synthetic event was dispatched on the map instead.
              // Reestablish the real keyboard prerequisite immediately before each synchronous dispatch.
              target.focus({ preventScroll: true });
              if (DomHelper.getActiveElement() !== target) {
                throw new TestError(
                  `Map target must own focus before ${key === ' ' ? 'Space' : key} at padding ${bottom}, rotation ${rotation}`
                );
              }
              const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
              target.dispatchEvent(event);
              return event.defaultPrevented;
            });

            // Record per-case delivery before the shared collection is reset by the next padding/rotation.
            // This distinguishes a missing keyboard action from a coordinate-conversion assertion failure.
            test.addStep(
              `Keyboard delivery at padding ${bottom}, rotation ${rotation}: ${coordinates.length}/2 points; prevented=${JSON.stringify(prevented)}`
            );
            results.push({
              pixel,
              viewportCenter,
              pointer,
              expected,
              expectedCenter,
              expectedLonLat: Projection.transformToLonLat(expected, viewer.getProjection()),
              position,
              drawnPixels: coordinates.map((coordinate) => viewer.map.getPixelFromCoordinate(coordinate)),
              prevented,
            });
          }
        }
        return results;
      },
      (test, results): void => {
        test.addStep('Verifying rendered alignment, activation reset, and both keyboard drawing coordinates...');
        Test.assertIsEqual(results.length, 8);

        for (const result of results) {
          Test.assertIsDefined('activation pointer', result.pointer);
          Test.assertIsDefined('converted position', result.position);
          Test.assertIsEqual(result.position.dragging, false);
          Test.assertIsEqual(result.drawnPixels.length, 2);
          Test.assertIsArrayEqual(result.prevented, [true, true]);
          for (const axis of [0, 1]) {
            Test.assertIsEqualWithinTolerance(result.pixel[axis], result.viewportCenter[axis], 0.01);
            Test.assertIsEqualWithinTolerance(result.pointer.pixel[axis], result.pixel[axis], 0.01);
            // The pointer comes from the viewport center; layout can leave the SVG a fraction of a pixel off, so compare that exact pixel.
            Test.assertIsEqualWithinTolerance(result.pointer.projected[axis], result.expectedCenter[axis], 0.01);
            Test.assertIsEqualWithinTolerance(result.position.projected[axis], result.expected[axis], 0.01);
            Test.assertIsEqualWithinTolerance(result.position.lonlat[axis], result.expectedLonLat[axis], 1e-9);
            for (const drawnPixel of result.drawnPixels) {
              Test.assertIsDefined('drawn pixel', drawnPixel);
              Test.assertIsEqualWithinTolerance(drawnPixel[axis], result.pixel[axis], 0.01);
            }
          }
        }
      },
      (): void => {
        uiController.setCrosshairActive(false);
        mapController.setActiveMeasurementDraw(originalDraw);
        draw.stopInteraction();
        this.getGeometryApi().deleteGeometryGroup(geometryGroupKey);
        view.padding = originalPadding;
        view.setRotation(originalRotation);
        view.setCenter(originalCenter);
        viewer.map.renderSync();
        setStoreMapPointerPosition(mapId, originalPointer ?? mapController.getMapCenterPosition());
        if (originalFocus instanceof HTMLElement && originalFocus.isConnected) originalFocus.focus({ preventScroll: true });
        uiController.setCrosshairActive(originalActive);
      }
    );
  }

  /**
   * Tests a zoom operation on the map.
   *
   * @param zoomEnd - The zoom target
   * @returns A promise that resolves with the Test containing the zoom destination
   */
  testMapZoom(zoomEnd: number): Promise<Test<number>> {
    // Get the current zoom
    const { currentZoom } = getStoreMapStateJson(this.getMapId());

    // Test the projection
    return this.test(
      'Test zoom',
      async (test) => {
        // Test the zoom value
        if (currentZoom === zoomEnd) throw new TestError(`False precondition, map zoom was already at zoom destination ${zoomEnd}`);

        // Perform a zoom
        test.addStep('Performing zoom...');
        await this.getControllersRegistry().mapController.zoomMap(zoomEnd, TestConstants.USE_ZOOM_ANIMATION);

        // Return the result
        return getStoreMapStateJson(this.getMapId()).currentZoom;
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected zoom in the store...');
        Test.assertIsEqual(result, zoomEnd);
      },
      async (test) => {
        // Unzooms to original position
        test.addStep('Unzooms to the original zoom...');
        await this.getControllersRegistry().mapController.zoomMap(currentZoom, TestConstants.USE_ZOOM_ANIMATION);
      }
    );
  }

  /**
   * Tests that fullscreen exit restores the original view when there was no interaction,
   * and keeps a changed center and resolution when the user interacted.
   *
   * Simulates browser fullscreen events and map size changes so the test does not depend
   * on transient user activation or an actual fullscreen browser window.
   * Renders synchronously to process view changes without waiting for map sources to finish loading.
   *
   * @returns A promise that resolves with the view states observed for each exit scenario
   */
  testFullscreenViewRestoration(): Promise<Test<TypeFullscreenViewRestorationResult>> {
    // Keep the original camera and map dimensions so synthetic fullscreen resizes can be undone.
    const { map } = this.getMapViewer();
    const view = this.getMapViewer().getView();
    const shellElement = DomHelper.getShellElement(this.getMapId());
    const originalSize = map.getSize();
    const originalCenter = view.getCenter();
    const originalResolution = view.getResolution();
    const originalRotation = view.getRotation();

    // Record the original fullscreen property descriptors before replacing the browser API for this test.
    // The local state emulates fullscreenchange without requiring a real browser fullscreen window.
    let originalFullscreenElementDescriptor: PropertyDescriptor | undefined;
    let originalExitFullscreenDescriptor: PropertyDescriptor | undefined;
    let originalRequestFullscreenDescriptor: PropertyDescriptor | undefined;
    const fullscreenState: { element: Element | null } = { element: null };
    let shouldRejectFullscreenRequest = false;

    return this.test(
      'Test fullscreen view restoration and interaction preservation',
      async (test) => {
        // A missing shell or incomplete view would make the fullscreen and restoration observations invalid.
        if (!shellElement) throw new TestError(`The map shell for '${this.getMapId()}' was not found.`);
        if (!originalSize || !originalCenter || originalResolution === undefined) {
          throw new TestError('The map size, center and resolution must be defined before testing fullscreen.');
        }

        // Preserve own-property descriptors so cleanup can restore them or remove the temporary overrides.
        originalFullscreenElementDescriptor = Object.getOwnPropertyDescriptor(document, 'fullscreenElement');
        originalExitFullscreenDescriptor = Object.getOwnPropertyDescriptor(document, 'exitFullscreen');
        originalRequestFullscreenDescriptor = Object.getOwnPropertyDescriptor(shellElement, 'requestFullscreen');

        // Simulate the browser's fullscreen APIs and events; the rejection switch exercises the failure path.
        Object.defineProperty(document, 'fullscreenElement', {
          configurable: true,
          get: () => fullscreenState.element,
        });
        Object.defineProperty(document, 'exitFullscreen', {
          configurable: true,
          value: (): Promise<void> => {
            MapTester.#dispatchFullscreenChange(fullscreenState, null);
            return Promise.resolve();
          },
        });
        Object.defineProperty(shellElement, 'requestFullscreen', {
          configurable: true,
          value: (): Promise<void> => {
            if (shouldRejectFullscreenRequest) return Promise.reject(new Error('Fullscreen request rejected.'));
            MapTester.#dispatchFullscreenChange(fullscreenState, shellElement);
            return Promise.resolve();
          },
        });

        // Use the incoming view as the baseline and make fullscreen large enough to trigger a meaningful resize.
        const initial = this.#getViewState();
        const fullscreenSize: Size = [Math.max(originalSize[0] * 2, 1200), Math.max(originalSize[1] * 0.75, 500)];

        // With no user interaction, exiting through the UI controller should restore the baseline camera.
        test.addStep('Entering fullscreen, changing map size, and exiting through the fullscreen API...');
        this.getControllersRegistry().uiController.setFullScreen(true, shellElement);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        this.#setMapSize(fullscreenSize);
        this.getControllersRegistry().uiController.setFullScreen(false);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        map.renderSync();
        const afterButtonExit = this.#getViewState();

        // A browser-driven fullscreenchange, like Escape, should restore the same untouched camera.
        test.addStep('Repeating fullscreen with an Esc-style fullscreenchange exit...');
        this.getControllersRegistry().uiController.setFullScreen(true, shellElement);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        this.#setMapSize(fullscreenSize);
        MapTester.#dispatchFullscreenChange(fullscreenState, null);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        map.renderSync();
        const afterEscExit = this.#getViewState();

        // Change center and resolution after entering fullscreen, then capture that camera before exit.
        // The exit must retain the user's changes rather than restoring the pre-fullscreen baseline.
        test.addStep('Changing the view while fullscreen, then exiting...');
        this.getControllersRegistry().uiController.setFullScreen(true, shellElement);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        this.#setMapSize(fullscreenSize);
        const centerBeforeInteraction = view.getCenter();
        const resolutionBeforeInteraction = view.getResolution();
        if (!centerBeforeInteraction || resolutionBeforeInteraction === undefined) {
          throw new TestError('The map view center and resolution must remain defined while fullscreen.');
        }
        view.setCenter([
          centerBeforeInteraction[0] + resolutionBeforeInteraction * 5,
          centerBeforeInteraction[1] + resolutionBeforeInteraction * 3,
        ]);
        view.setResolution(resolutionBeforeInteraction / 2);
        const expectedInteractiveView = this.#getViewState();
        MapTester.#dispatchFullscreenChange(fullscreenState, null);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        map.renderSync();
        const afterInteractiveExit = this.#getViewState();

        // Repeat the interaction with another resize before exit, as a footer change can resize the map.
        // This verifies the later resize does not cause exit to discard the interacted view.
        test.addStep('Changing the view while fullscreen, resizing again (e.g. footer resize), then exiting...');
        this.getControllersRegistry().uiController.setFullScreen(true, shellElement);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        this.#setMapSize(fullscreenSize);
        map.renderSync();
        const centerBeforeResizeInteraction = view.getCenter();
        const resolutionBeforeResizeInteraction = view.getResolution();
        if (!centerBeforeResizeInteraction || resolutionBeforeResizeInteraction === undefined) {
          throw new TestError('The map view center and resolution must remain defined while fullscreen.');
        }
        view.setCenter([
          centerBeforeResizeInteraction[0] - resolutionBeforeResizeInteraction * 5,
          centerBeforeResizeInteraction[1] - resolutionBeforeResizeInteraction * 3,
        ]);
        view.setResolution(resolutionBeforeResizeInteraction / 2);
        // Let the 'moveend' for the interaction fire before the next size change
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        map.renderSync();
        this.#setMapSize([fullscreenSize[0], fullscreenSize[1] - 100]);
        const expectedInteractiveResizeView = this.#getViewState();
        MapTester.#dispatchFullscreenChange(fullscreenState, null);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        map.renderSync();
        const afterInteractiveResizeExit = this.#getViewState();

        // A rejected browser request must leave the application's fullscreen state inactive.
        test.addStep('Rejecting a fullscreen request and verifying fullscreen state cleanup...');
        shouldRejectFullscreenRequest = true;
        this.getControllersRegistry().uiController.setFullScreen(true, shellElement);
        await delay(50); // TODO: Fix the delay call here, or explain it with a GV comment or use a defined shared constant value
        const rejectedRequestIsInactive = !getStoreAppIsFullscreenActive(this.getMapId());
        shouldRejectFullscreenRequest = false;

        return {
          initial,
          afterButtonExit,
          afterEscExit,
          expectedInteractiveView,
          afterInteractiveExit,
          expectedInteractiveResizeView,
          afterInteractiveResizeExit,
          rejectedRequestIsInactive,
        };
      },
      (test, result) => {
        // Compare all camera components, not just zoom: rotation and center must also survive each exit.
        const assertViewStateEqual = (label: string, actual: TypeFullscreenViewState, expected: TypeFullscreenViewState): void => {
          test.addStep(`Verifying ${label} center, resolution and rotation...`);
          Test.assertIsEqual(actual.center[0], expected.center[0]);
          Test.assertIsEqual(actual.center[1], expected.center[1]);
          Test.assertIsEqual(actual.resolution, expected.resolution);
          Test.assertIsEqual(actual.rotation, expected.rotation);
        };

        // Confirm the interaction really changed the camera before asserting that the changes were retained.
        test.addStep('Verifying the fullscreen interaction changed the center and resolution...');
        Test.assertIsNotEqual(result.expectedInteractiveView.center[0], result.initial.center[0]);
        Test.assertIsNotEqual(result.expectedInteractiveView.resolution, result.initial.resolution);

        // Both exit paths must restore the original camera when no interaction occurred.
        assertViewStateEqual('button exit without interaction restores the original', result.afterButtonExit, result.initial);
        assertViewStateEqual('Esc exit without interaction restores the original', result.afterEscExit, result.initial);

        // Once the user changes the camera, preserve that view through exit, including after another resize.
        assertViewStateEqual(
          'fullscreen exit after interaction keeps the current view',
          result.afterInteractiveExit,
          result.expectedInteractiveView
        );
        Test.assertIsNotEqual(result.expectedInteractiveResizeView.resolution, result.initial.resolution);
        assertViewStateEqual(
          'fullscreen exit after interaction then resize keeps the current view',
          result.afterInteractiveResizeExit,
          result.expectedInteractiveResizeView
        );

        // The rejection path must not leave the application reporting an active fullscreen session.
        Test.assertIsEqual(result.rejectedRequestIsInactive, true);
      },
      (test) => {
        // Exit simulated fullscreen first while the temporary APIs are still installed.
        test.addStep('Restoring fullscreen APIs, map size and view...');
        shouldRejectFullscreenRequest = false;
        if (fullscreenState.element) MapTester.#dispatchFullscreenChange(fullscreenState, null);
        if (getStoreAppIsFullscreenActive(this.getMapId())) this.getControllersRegistry().uiController.setFullScreen(false);

        // Restore the original browser API descriptors, deleting overrides that had no own-property predecessor.
        if (originalFullscreenElementDescriptor) {
          Object.defineProperty(document, 'fullscreenElement', originalFullscreenElementDescriptor);
        } else {
          Reflect.deleteProperty(document, 'fullscreenElement');
        }
        if (originalExitFullscreenDescriptor) {
          Object.defineProperty(document, 'exitFullscreen', originalExitFullscreenDescriptor);
        } else {
          Reflect.deleteProperty(document, 'exitFullscreen');
        }
        if (shellElement) {
          if (originalRequestFullscreenDescriptor) {
            Object.defineProperty(shellElement, 'requestFullscreen', originalRequestFullscreenDescriptor);
          } else {
            Reflect.deleteProperty(shellElement, 'requestFullscreen');
          }
        }

        // Restore size before the camera so the next test sees the original viewport and view state.
        if (originalSize) this.#setMapSize(originalSize);
        if (originalCenter && originalResolution !== undefined) {
          view.setRotation(originalRotation);
          view.setResolution(originalResolution);
          view.setCenter(originalCenter);
        }
        map.renderSync();
      }
    );
  }

  /**
   * Tests switching between projections, zooming, and returning to initial extent.
   *
   * This test performs the following operations:
   * 1. Switches projection to the second projection
   * 2. Zooms to a specified level
   * 3. Switches back to the initial projection
   * 4. Zooms back to the initial extent
   * 5. Verifies the map extent matches the original extent
   *
   * @param initialProjection - The initial projection code
   * @param secondProjection - The target projection code to switch to
   * @param zoomLevel - The zoom level to test during projection switch
   * @returns A promise that resolves with the Test containing the final map extent
   */
  async testSwitchProjectionAndExtent(
    initialProjection: TypeValidMapProjectionCodes,
    secondProjection: TypeValidMapProjectionCodes,
    zoomLevel: number
  ): Promise<Test<Extent>> {
    // Zoom to initial extent
    await this.getControllersRegistry().mapController.zoomToInitialExtent(TestConstants.USE_ZOOM_ANIMATION);

    // Get the current init extent
    const { mapExtent, currentProjection } = getStoreMapStateJson(this.getMapId());

    // Test the projection/initial extent
    return this.test(
      'Test switch projection back and forth, zoom and zoom to initial extent',
      async (test) => {
        // Test the projection value
        if (currentProjection === secondProjection)
          throw new TestError(`False precondition, map projection was already at projection destination ${secondProjection}`);

        // Perform a projection switch
        test.addStep(`Performing projection switch to ${secondProjection}...`);
        await this.getControllersRegistry().mapController.setProjection(secondProjection);

        // Update the step
        test.addStep(`Performing zoom to level ${zoomLevel}...`);

        // Perform a zoom
        await this.getControllersRegistry().mapController.zoomMap(zoomLevel, TestConstants.USE_ZOOM_ANIMATION);

        // Update the step
        test.addStep('Performing projection switch to original...');

        // Perform a projection switch
        await this.getControllersRegistry().mapController.setProjection(initialProjection);

        // Update the step
        test.addStep('Performing zomm to inital extent...');

        // Zoom to initial extent
        await this.getControllersRegistry().mapController.zoomToInitialExtent(TestConstants.USE_ZOOM_ANIMATION);

        // Wait for render
        await this.getMapViewer().waitForRender();

        // Return the result
        return getStoreMapStateJson(this.getMapId()).mapExtent;
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected map extent in the store...');
        Test.assertIsArrayEqual<number>(mapExtent, result, 0);
      }
    );
  }

  /**
   * Tests that line or polygon measurements follow a projection switch and keep their geodesic values.
   *
   * This test performs the following operations:
   * 1. Adds a line or polygon to the navbar measurement group and starts a matching measurement sketch
   * 2. Switches projection to the second projection
   * 3. Switches back to the initial projection
   * 4. Verifies the sketch stopped and the geometry kept its geographic position and geodesic measures
   *
   * @param geometryType - The geometry type to measure
   * @param initialProjection - The initial projection code
   * @param secondProjection - The target projection code to switch to
   * @returns A promise that resolves with the Test containing the measurement snapshots
   */
  testMeasurementReprojection(
    geometryType: TypeMeasurementGeometry,
    initialProjection: TypeValidMapProjectionCodes,
    secondProjection: TypeValidMapProjectionCodes
  ): Promise<Test<TypeMeasurementReprojectionResult>> {
    const featureId = `testMeasurement${geometryType}`;
    let isGroupCreatedByTest = false;

    return this.test(
      `Test ${geometryType} measurements follow a projection switch with the same geodesic values`,
      async (test) => {
        const { mapController } = this.getControllersRegistry();
        const geometryApi = this.getGeometryApi();

        // Test the projection value
        const currentProjection = this.getMapViewer().getProjection().getCode();
        if (currentProjection !== Projection.getProjectionFromStringOrNumber(initialProjection).getCode())
          throw new TestError(`False precondition, map projection ${currentProjection} is not the initial projection ${initialProjection}`);

        test.addStep(`Adding a ${geometryType} to the measurement group and starting a measurement sketch...`);

        // The measurement group can be shared with other map tests, so cleanup must only remove it when this test created it.
        isGroupCreatedByTest = !geometryApi.hasGeometryGroup(MEASURE_GROUP_KEY);
        mapController.createGeometryGroup(MEASURE_GROUP_KEY);

        // Add each fixture in longitude/latitude so its geographic coordinates are independent of the map projection.
        if (geometryType === 'LineString')
          geometryApi.addPolyline(TestConstants.MEASURE_LINE_LONLAT, { projection: 4326 }, featureId, MEASURE_GROUP_KEY);
        else geometryApi.addPolygon(TestConstants.MEASURE_POLYGON_LONLAT, { projection: 4326 }, featureId, MEASURE_GROUP_KEY);

        // Keep the matching draw interaction active while capturing the feature; changing projection should stop it.
        mapController.setActiveMeasurementDraw(mapController.initDrawInteractions(MEASURE_GROUP_KEY, geometryType, {}));
        const initial = this.#getMeasurementSnapshot(featureId);

        test.addStep(`Performing projection switch to ${secondProjection}...`);
        await mapController.setProjection(secondProjection);
        const switched = this.#getMeasurementSnapshot(featureId);

        // Record this before switching back, so the test observes the effect of the first projection change itself.
        const isSketchStopped = mapController.getActiveMeasurementDraw() === undefined;

        test.addStep('Performing projection switch to original...');
        await mapController.setProjection(initialProjection);
        const restored = this.#getMeasurementSnapshot(featureId);

        return { initial, switched, restored, isSketchStopped };
      },
      (test, result) => {
        // Use the EPSG:4326 fixture as a projection-independent reference for its coordinates and geodesic measures.
        const expectedCoordinates =
          geometryType === 'LineString' ? TestConstants.MEASURE_LINE_LONLAT.flat() : TestConstants.MEASURE_POLYGON_LONLAT[0].flat();
        const expectedLength =
          geometryType === 'LineString'
            ? GeoUtilities.getLength(new LineString(TestConstants.MEASURE_LINE_LONLAT), Projection.PROJECTION_NAMES.LONLAT)
            : GeoUtilities.getLength(new Polygon(TestConstants.MEASURE_POLYGON_LONLAT), Projection.PROJECTION_NAMES.LONLAT);

        test.addStep('Verifying the active measurement sketch stopped on projection switch...');
        Test.assertIsEqual(result.isSketchStopped, true);

        test.addStep('Verifying the measurement geometry is in each map projection...');
        Test.assertIsEqual(result.switched.projection, Projection.getProjectionFromStringOrNumber(secondProjection).getCode());
        Test.assertIsEqual(result.restored.projection, Projection.getProjectionFromStringOrNumber(initialProjection).getCode());

        test.addStep('Verifying the measurement kept its geographic position...');
        // Snapshots convert coordinates back to longitude/latitude; matching them proves reprojection preserved the geometry.
        Test.assertIsArrayEqualWithinTolerance(result.initial.lonLatCoordinates, expectedCoordinates, 1e-6);
        Test.assertIsArrayEqualWithinTolerance(result.switched.lonLatCoordinates, expectedCoordinates, 1e-6);
        Test.assertIsArrayEqualWithinTolerance(result.restored.lonLatCoordinates, expectedCoordinates, 1e-6);

        test.addStep(
          geometryType === 'LineString'
            ? 'Verifying the geodesic length is the same in every projection...'
            : 'Verifying the geodesic length and area are the same in every projection...'
        );
        Test.assertIsEqualWithinTolerance(result.initial.length, expectedLength, 0.01);
        Test.assertIsEqualWithinTolerance(result.switched.length, expectedLength, 0.01);
        Test.assertIsEqualWithinTolerance(result.restored.length, expectedLength, 0.01);

        if (geometryType === 'Polygon') {
          if (
            result.initial.geometryType !== 'Polygon' ||
            result.switched.geometryType !== 'Polygon' ||
            result.restored.geometryType !== 'Polygon'
          )
            throw new TestError('False result, polygon measurement snapshots did not contain polygon measurements');

          const expectedArea = GeoUtilities.getArea(new Polygon(TestConstants.MEASURE_POLYGON_LONLAT), Projection.PROJECTION_NAMES.LONLAT);
          Test.assertIsEqualWithinTolerance(result.initial.area, expectedArea, 10);
          Test.assertIsEqualWithinTolerance(result.switched.area, expectedArea, 10);
          Test.assertIsEqualWithinTolerance(result.restored.area, expectedArea, 10);
        } else if (
          result.initial.geometryType !== 'LineString' ||
          result.switched.geometryType !== 'LineString' ||
          result.restored.geometryType !== 'LineString'
        ) {
          throw new TestError('False result, line measurement snapshots did not contain line measurements');
        }
      },
      async (test) => {
        const { mapController } = this.getControllersRegistry();

        test.addStep('Cleaning up the measurement sketch and geometry...');
        // Stop the draw interaction before deleting its feature and remove only the group owned by this test.
        mapController.stopActiveMeasurement();
        this.getGeometryApi().deleteGeometry(featureId);
        if (isGroupCreatedByTest) this.getGeometryApi().deleteGeometryGroup(MEASURE_GROUP_KEY);

        // Restore the initial projection if the test failed between the switches
        const initialProjectionCode = Projection.getProjectionFromStringOrNumber(initialProjection).getCode();
        if (this.getMapViewer().getProjection().getCode() !== initialProjectionCode) {
          test.addStep('Restoring the initial projection...');
          await mapController.setProjection(initialProjection);
        }
      }
    );
  }

  /**
   * Tests the projection selector and actual feature rendering in one supported projection.
   *
   * @param projection - The destination selected through the navbar
   * @returns Named observations of projection, selection, coordinates and rendered feature survival
   */
  testProjectionRendering(projection: TypeValidMapProjectionCodes): Promise<Test<ProjectionRenderingCheck[]>> {
    const mapViewer = this.getMapViewer();
    const { mapController, layerController } = this.getControllersRegistry();
    const originalProjection = mapViewer.getProjectionNumber();
    const originalView = mapViewer.getView();
    const originalCenter = originalView.getCenter()?.slice();
    const originalResolution = originalView.getResolution();
    const originalRotation = originalView.getRotation();
    const originalFocus = DomHelper.getActiveElement();
    let rootLayerPath: string | undefined;
    let layer: GVGeoJSON | undefined;
    let loadedEvents = 0;
    let selectorWasOpen = false;
    const loaded = (): void => {
      loadedEvents += 1;
    };

    return this.test(
      `Test projection selector and rendered layer survival in EPSG:${projection}...`,
      async (test): Promise<ProjectionRenderingCheck[]> => {
        // A different starting projection guarantees that clicking the destination exercises a real transition.
        // All changes stay on this tester's assigned viewer; initialization coverage belongs to the config suite.
        await mapViewer.waitForMapReady();
        selectorWasOpen = !!DomHelper.getGVElementById(this.getMapId(), 'proj-3978');
        const startingProjection = projection === 3978 ? 3857 : 3978;
        test.addStep(`Preparing EPSG:${startingProjection} before selecting EPSG:${projection}...`);
        if (mapViewer.getProjectionNumber() !== startingProjection) await mapController.setProjection(startingProjection);

        // Inject a known point through the supported controller API. This gives every projection the same
        // geographic target and avoids accepting an empty layer, cached status or basemap canvas as rendering proof.
        layer = await this.addLayerGeoJSONBlank(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPath = rootPath;
          },
        });
        const layerPath = layer.getLayerPath();
        await layerController.setGeojsonSource(layerPath, {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              id: 'projection-rendering-point',
              properties: {},
              geometry: { type: 'Point', coordinates: [-73.5, 45.5] },
            },
          ],
        });
        layer.onLayerLoaded(loaded);
        const originalLayer = layer.getOLLayer();

        // Subscribe before clicking: reinjection can finish before the next React/polling turn.
        // The selector uses a fire-and-forget controller call, so its selected state alone is not completion.
        test.addStep(`Selecting EPSG:${projection} through the navbar and waiting for GeoJSON reinjection...`);
        const choice = await this.#openProjectionChoice(projection);
        choice.click();
        await whenThisThen((): boolean => mapViewer.getProjectionNumber() === projection && loadedEvents > 0);

        // Fit a small geographic neighbourhood after reinjection so the point has a predictable visible pixel.
        // zoomToExtent takes map units, not longitude/latitude: explicitly transform this WGS84 fixture extent.
        const extent = Projection.transformExtentFromProj([-74, 45, -73, 46], Projection.getProjectionLonLat(), mapViewer.getProjection());
        await mapController.zoomToExtent(extent, false);

        // Force a real completed frame before hit detection, rather than only testing the source's coordinates.
        await mapViewer.waitForRender();
        await DomHelper.waitForReactIdle();
        const coordinate = Projection.transformFromLonLat([-73.5, 45.5], mapViewer.getProjection());
        const pixel = mapViewer.map.getPixelFromCoordinate(coordinate);
        const size = mapViewer.map.getSize();
        const feature = layer.getOLLayer().getSource()?.getFeatureById('projection-rendering-point');
        const geometryExtent = feature?.getGeometry()?.getExtent();
        const renderedFeature = mapViewer.map.forEachFeatureAtPixel(
          pixel,
          (candidate): boolean => candidate.getId() === 'projection-rendering-point',
          { layerFilter: (candidate): boolean => candidate === originalLayer, hitTolerance: 3 }
        );

        // Read the current popover, reopening if necessary, to inspect accessible selection state.
        // Scope every control lookup to this viewer, including when several suites are present on the same page.
        const selected = await this.#openProjectionChoice(projection);
        const checks: ProjectionRenderingCheck[] = [
          { label: 'View projection matches destination', passed: mapViewer.getView().getProjection().getCode() === `EPSG:${projection}` },
          { label: 'Store projection matches destination', passed: getStoreMapStateJson(this.getMapId()).currentProjection === projection },
          { label: 'Selector acknowledges the destination', passed: selected.getAttribute('aria-pressed') === 'true' },
          { label: 'Layer identity survives the switch', passed: layer.getOLLayer() === originalLayer },
          { label: 'Layer finishes loaded and visible', passed: layer.getLayerStatus() === 'loaded' && originalLayer.getVisible() },
          {
            label: 'Feature coordinates are reprojected correctly',
            passed:
              !!geometryExtent && Math.abs(geometryExtent[0] - coordinate[0]) < 0.01 && Math.abs(geometryExtent[1] - coordinate[1]) < 0.01,
          },
          {
            label: 'Expected feature pixel is inside the viewport',
            passed: !!size && pixel.every(Number.isFinite) && pixel[0] >= 0 && pixel[0] < size[0] && pixel[1] >= 0 && pixel[1] < size[1],
          },
          { label: 'Surviving layer actually renders the point at its expected pixel', passed: renderedFeature === true },
        ];
        return checks;
      },
      (test, checks): void => {
        // Keep projection flags separate from rendering assertions: a changed EPSG value is not a rendered map.
        checks.forEach((check): void => {
          test.addStep(`Verifying ${check.label}...`);
          Test.assertIsEqual(check.passed, true);
        });
      },
      async (test): Promise<void> => {
        // Remove the fixture before restoring projection, avoiding unnecessary reinjection of a disposable layer.
        // Restore the newly created current View, not the pre-switch View object that OpenLayers has replaced.
        if (layer) layer.offLayerLoaded(loaded);
        try {
          if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
        } finally {
          if (mapViewer.getProjectionNumber() !== originalProjection) await mapController.setProjection(originalProjection);
          const restored = mapViewer.getView();
          restored.setRotation(originalRotation);
          if (originalResolution !== undefined) restored.setResolution(originalResolution);
          if (originalCenter) restored.setCenter(originalCenter);

          // Return the selector to its incoming open/closed state without manufacturing React or store events.
          const isOpen = !!DomHelper.getGVElementById(this.getMapId(), 'proj-3978');
          if (isOpen !== selectorWasOpen) {
            DomHelper.getGVElementById<HTMLButtonElement>(this.getMapId(), 'projection-navbar-button')?.click();
          }
          mapViewer.map.renderSync();
          await DomHelper.waitForReactIdle();
          if (originalFocus instanceof HTMLElement && originalFocus.isConnected) originalFocus.focus({ preventScroll: true });
        }
      }
    );
  }

  /**
   * Tests geometry group z-index operations.
   *
   * This test performs the following operations:
   * 1. Creates a circle geometry in a new test group
   * 2. Gets the initial z-index value
   * 3. Sets the z-index to 0
   * 4. Gets the z-index again
   * 5. Verifies both values match expectations
   *
   * @returns A promise that resolves with the Test containing the z-index values
   */
  testGeometryGroupZIndex(): Promise<Test<{ initialZIndex: number | undefined; finalZIndex: number | undefined }>> {
    const testGroupId = 'testZIndexGroup';
    const circleCoords: [number, number] = [-75.6972, 45.4215]; // Ottawa

    return this.test(
      'Test geometry group z-index get/set operations',
      (test) => {
        // Add a circle to a new geometry group
        test.addStep('Adding circle to test group...');
        this.getGeometryApi().addCircle(
          circleCoords,
          {
            projection: 4326,
            style: {
              radius: 5,
              fillColor: '#ff0000',
              fillOpacity: 0.3,
              strokeColor: '#ff0000',
              strokeWidth: 2,
            },
          },
          'testCircle',
          testGroupId
        );

        // Get the initial z-index
        test.addStep('Getting initial z-index...');
        const initialZIndex = this.getGeometryApi().getGeometryGroupZIndex(testGroupId);

        // Set z-index to 0
        test.addStep(`Initial z-index: ${initialZIndex}`);
        test.addStep('Setting z-index to 0...');
        this.getGeometryApi().setGeometryGroupZIndex(testGroupId, 0);

        // Get the z-index again
        test.addStep('Getting final z-index...');
        const finalZIndex = this.getGeometryApi().getGeometryGroupZIndex(testGroupId);

        // Return both values
        test.addStep(`Final z-index: ${finalZIndex}`);
        return { initialZIndex, finalZIndex };
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying initial z-index is 9999...');
        Test.assertIsEqual(result.initialZIndex, 9999);

        test.addStep('Verifying final z-index is 0...');
        Test.assertIsEqual(result.finalZIndex, 0);
      },
      (test) => {
        // Cleanup: remove the test group
        test.addStep('Cleaning up test geometry group...');
        this.getGeometryApi().deleteGeometryGroup(testGroupId);
      }
    );
  }

  /**
   * Tests zooming to a lon/lat extent using zoomToLonLatExtentOrCoordinate.
   *
   * Note: the map doesn't return to original extent after this test.
   *
   * @param extent - The extent to zoom to
   * @param expectedExtent - The expected extent after zooming (due to map restrictions)
   * @returns A promise that resolves with the Test containing the resulting map extent
   */
  testZoomToExtent(extent: Extent, expectedExtent: Extent): Promise<Test<Extent>> {
    return this.test(
      'Test zoom to lon/lat extent',
      async (test) => {
        // Zoom to extent
        test.addStep(`Zooming to extent ${extent.join(',')}...`);
        await this.getControllersRegistry().mapController.zoomToLonLatExtentOrCoordinate(extent, TestConstants.USE_ZOOM_ANIMATION);

        // Wait for render
        await this.getMapViewer().waitForRender();

        // Transform extent and handle potential undefined return
        return Projection.transformExtentFromProj(
          getStoreMapStateJson(this.getMapId()).mapExtent,
          this.getMapViewer().getProjection(),
          Projection.getProjectionLonLat()
        );
      },
      (test, result) => {
        // The map adjusts extent to fit viewport aspect ratio, compare with tolerance for aspect ratio adjustment
        test.addStep('Verifying map zoomed to extent (with aspect ratio tolerance)...');
        Test.assertIsArrayEqualWithinTolerance(result, expectedExtent, 1);
      }
    );
  }

  /**
   * Tests zooming to a lon/lat coordinate using zoomToLonLatExtentOrCoordinate.
   *
   * Note: the map doesn't return to original extent after this test.
   *
   * @param coordinates - The coordinates to zoom to
   * @returns A promise that resolves with the Test containing the resulting map extent
   */
  testZoomToCoordinate(coordinates: Coordinate): Promise<Test<Coordinate>> {
    return this.test(
      'Test zoom to lon/lat coordinate',
      async (test) => {
        test.addStep(`Zooming to coordinates ${coordinates.join(',')}...`);

        // Zoom to coordinate
        this.getMapViewer().setMapZoomLevel(8);
        await this.getControllersRegistry().mapController.zoomToLonLatExtentOrCoordinate(coordinates, TestConstants.USE_ZOOM_ANIMATION);

        // Wait for render
        await this.getMapViewer().waitForRender();

        // Transform coordinates
        return Promise.resolve(
          Projection.transformCoordinates(
            getStoreMapStateJson(this.getMapId()).mapCenterCoordinates,
            this.getMapViewer().getProjection().getCode(),
            'EPSG:4326'
          ) as Coordinate
        );
      },
      (test, result) => {
        test.addStep('Verifying map centered on coordinate...');
        Test.assertIsArrayEqual(result, coordinates, 0);
      }
    );
  }

  /**
   * Tests selecting a footer bar tab.
   *
   * @returns A promise that resolves with the Test containing the selected tab id
   */
  testFooterBarSelectTab(): Promise<Test<string>> {
    const targetTab = 'data-table';

    let rootLayerPath: string | undefined;
    return this.test(
      'Test footer bar select tab',
      async (test) => {
        // Making sure there's at least 1 layer with data, otherwise the footer bar tab might not be visible at all
        await this.addLayerEsriFeatureTopProjects(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPath = rootPath;
          },
        });

        // Selecting the footer bar tab
        test.addStep(`Selecting footer bar tab '${targetTab}'...`);

        // Select the tab
        await this.toggleFooterbarTab(test, targetTab, true);

        return targetTab;
      },
      (test, result) => {
        test.addStep('Verifying tab is selected...');
        const { tabId } = getStoreUIActiveFooterBarTab(this.getMapId());
        Test.assertIsEqual(tabId, result);
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
      }
    );
  }

  /**
   * Tests selecting an app bar tab.
   *
   * @returns A promise that resolves with the Test containing the selected tab id
   */
  testAppBarSelectTab(): Promise<Test<string>> {
    // Geolocator is a configured app-bar tab on the viewer assigned to this suite.
    const targetTab = 'geolocator';

    return this.test(
      'Test app bar select tab',
      async (test) => {
        test.addStep(`Selecting app bar tab '${targetTab}'...`);

        // Use the shared toggle helper so selection waits for the tab to open.
        await this.toggleAppbarTab(test, targetTab, true);

        return targetTab;
      },
      (test, result) => {
        // Read the active tab from the store to verify the app-bar selection actually changed.
        test.addStep('Verifying tab is selected...');
        const activeTab = getStoreUIActiveAppBarTab(this.getMapId());
        Test.assertIsEqual(activeTab?.tabId, result);
      }
    );
  }

  // #region GEOLOCATOR TESTS

  /**
   * Tests a live Geolocator search and its loading indicator.
   *
   * @param scenario - The search input variant to exercise
   * @returns Rendered result labels and input observations
   */
  testGeolocatorSearch(scenario: GeolocatorSearchScenario): Promise<Test<GeolocatorSearchResult>> {
    const restore = this.#preserveGeolocatorState();
    const terms: Record<GeolocatorSearchScenario, string> = {
      name: 'Toronto',
      postal: 'h2x 1y4',
      coordinates: '45.5,-73.5',
      address: '24 Sussex Drive',
      nts: '031G05',
    };
    const term = terms[scenario];
    return this.test(
      `Test live Geolocator ${scenario} search and loading indicator...`,
      async (test): Promise<GeolocatorSearchResult> => {
        // Use real input events so debounce, postal normalization, and coordinate injection run in the UI.
        return { labels: await this.#searchGeolocator(test, term), normalizedTerm: cleanPostalCode(term) };
      },
      (test, { labels, normalizedTerm }): void => {
        // The live service must return results, not just finish loading successfully.
        test.addStep('Verifying the live search returned the expected location...');
        Test.assertIsEqual(labels.length > 0, true);
        if (scenario === 'name') {
          // Check both the place and province to reject unrelated results.
          Test.assertIsEqual(
            labels.some((label): boolean => /Toronto/i.test(label) && /Ontario/i.test(label)),
            true
          );
        } else if (scenario === 'coordinates') {
          // Coordinates are injected by the client as the first result.
          Test.assertIsEqual(labels[0], '45.5,-73.5, Latitude/Longitude');
        } else if (scenario === 'postal') {
          // Require the postal prefix and category on the same result, plus a nearby Montréal/Québec result.
          Test.assertIsEqual(normalizedTerm, 'H2X1Y4');
          Test.assertIsEqual(
            labels.some((label): boolean => /^H2X,\s*(?:.*,\s*)?PostalCode$/i.test(label)),
            true
          );
          Test.assertIsEqual(
            labels.some((label): boolean => /Montr[eé]al/i.test(label) && /Qu[eé]bec/i.test(label)),
            true
          );
        } else if (scenario === 'address') {
          // Match the street number, street name and province in the same returned address.
          Test.assertIsEqual(
            labels.some((label): boolean => /\b24\b/.test(label) && /Sussex/i.test(label) && /Ontario/i.test(label)),
            true
          );
        } else {
          // The service can return unrelated results, so require the Ottawa NTS identifier and category together.
          Test.assertIsEqual(
            labels.some((label): boolean => /031G05\s+Ottawa/i.test(label) && /\bNTS\b/i.test(label)),
            true
          );
        }
      },
      restore
    );
  }

  /**
   * Tests live province/type filtering and translated results after a language switch.
   *
   * @returns Rendered filter and language observations
   */
  testGeolocatorFiltersAndLanguage(): Promise<Test<GeolocatorFiltersResult>> {
    const mapId = this.getMapId();

    // Capture the incoming search, filters, language and panel state before changing the shared viewer.
    const restore = this.#preserveGeolocatorState();
    return this.test(
      'Test live Geolocator province/type filters and language switching...',
      async (test): Promise<GeolocatorFiltersResult> => {
        // Establish an English baseline using Victoria, expected to yield multiple provinces and types.
        // The helper drives the real input, waits for loading, and rejects an explicit service error.
        await this.getMapViewer().setLanguage('en');
        const baseline = await this.#searchGeolocator(test, 'Victoria');

        // Filter index 0 is province. Pick a nonempty value and require multiple choices so a filter that
        // never narrows the results cannot pass because the response only contains one province.
        const provinces = await DomHelper.openGeolocatorFilter(mapId, 0);
        const province = provinces.find((value): boolean => value.length > 0);
        if (!province || provinces.length < 3) throw new TestError('The live Victoria results must contain multiple provinces');
        await DomHelper.selectGeolocatorFilterOption(mapId, province);
        const provinceLabels = this.#readGeolocatorLabels();

        // Clear province before selecting filter index 1 (type), so each filter is tested independently.
        // Again require multiple choices and keep the rendered labels for the assertion callback.
        await DomHelper.openGeolocatorFilter(mapId, 0);
        await DomHelper.selectGeolocatorFilterOption(mapId, '');
        const categories = await DomHelper.openGeolocatorFilter(mapId, 1);
        const category = categories.find((value): boolean => value.length > 0);
        if (!category || categories.length < 3) throw new TestError('The live Victoria results must contain multiple types');
        await DomHelper.selectGeolocatorFilterOption(mapId, category);
        const categoryLabels = this.#readGeolocatorLabels();

        // Remove the type filter before switching language, so French results can be compared with the
        // unfiltered English baseline instead of being restricted by an English category value.
        await DomHelper.openGeolocatorFilter(mapId, 1);
        await DomHelper.selectGeolocatorFilterOption(mapId, '');

        // Language changes must re-fetch the displayed query, not merely translate control labels.
        // Wait for changed labels because a cached response may finish loading before it can be observed.
        test.addStep('Switching the displayed search results to French...');
        await this.getMapViewer().setLanguage('fr');
        await DomHelper.waitForGeolocatorResultsChanged(mapId, baseline);
        const frenchLabels = this.#readGeolocatorLabels();
        this.#checkGeolocatorService();

        // Collect the translated options for each filter independently, closing each menu afterward.
        const frenchProvinces = await DomHelper.openGeolocatorFilter(mapId, 0);
        await DomHelper.selectGeolocatorFilterOption(mapId, '');
        const frenchCategories = await DomHelper.openGeolocatorFilter(mapId, 1);
        await DomHelper.selectGeolocatorFilterOption(mapId, '');
        const panel = DomHelper.getAppBarPanel(mapId, 'geolocator');

        // Return observations rather than asserting during execution, including the rendered filter labels.
        return {
          baseline,
          province,
          provinceLabels,
          category,
          categoryLabels,
          frenchLabels,
          provinces,
          categories,
          frenchProvinces,
          frenchCategories,
          frenchControls: panel?.querySelector('.geolocator-filters')?.textContent ?? '',
        };
      },
      (test, result): void => {
        // Each filter must retain at least one result, remove some baseline results, and match every label.
        // These checks catch both a no-op filter and an incorrectly filtered list.
        test.addStep('Verifying filters reduce the displayed results without changing their source data...');
        Test.assertIsEqual(result.provinceLabels.length > 0 && result.provinceLabels.length < result.baseline.length, true);
        Test.assertIsEqual(
          result.provinceLabels.every((label): boolean => label.includes(result.province)),
          true
        );
        Test.assertIsEqual(result.categoryLabels.length > 0 && result.categoryLabels.length < result.baseline.length, true);
        Test.assertIsEqual(
          result.categoryLabels.every((label): boolean => label.endsWith(result.category)),
          true
        );

        // The same query must have nonempty French results, changed option lists, and translated UI labels;
        // checking the options separately catches a UI that translates only its controls.
        test.addStep('Verifying translated results, province/type options, and filter labels...');
        Test.assertIsEqual(result.frenchLabels.length > 0, true);
        Test.assertIsEqual(JSON.stringify(result.frenchLabels) !== JSON.stringify(result.baseline), true);
        Test.assertIsEqual(JSON.stringify(result.frenchProvinces) !== JSON.stringify(result.provinces), true);
        Test.assertIsEqual(JSON.stringify(result.frenchCategories) !== JSON.stringify(result.categories), true);
        Test.assertIsEqual(result.frenchControls.includes(getLocalizedMessage('fr', 'geolocator.province')), true);
        Test.assertIsEqual(result.frenchControls.includes(getLocalizedMessage('fr', 'geolocator.category')), true);
      },
      // Restore the incoming language, search and filters before returning the original panel state.
      restore
    );
  }

  /**
   * Tests the live service's empty-result message.
   *
   * @returns The rendered empty-result message and result count
   */
  testGeolocatorNoResults(): Promise<Test<GeolocatorEmptyResult>> {
    const restore = this.#preserveGeolocatorState();
    return this.test(
      'Test live Geolocator empty results...',
      (_test): Promise<GeolocatorEmptyResult> => {
        // Untrue that it's returning empty results right now, skip it until the API is fixed, 2026-12-02
        throw new TestSkippedError('API not ready for this test. It still returns records right now instead of nothing.');

        // await this.#searchGeolocator(test, 'asdfghjklqwertyuiop');
        // return {
        //   text: DomHelper.getGeolocatorResultsRegion(this.getMapId())?.textContent ?? '',
        //   count: DomHelper.getGeolocatorResults(this.getMapId()).length,
        //   expected: getLocalizedMessage(getStoreAppDisplayLanguage(this.getMapId()), 'geolocator.noResult'),
        // };
      },
      (test, result): void => {
        test.addStep('Verifying an empty response shows No results rather than a service error...');
        Test.assertIsEqual(result.count, 0);
        Test.assertIsEqual(result.text.includes(result.expected), true);
      },
      restore
    );
  }

  /**
   * Tests result activation and the completed bounding-box zoom through the real UI.
   *
   * @param keyboard - Whether to check result tab order and activate with Enter instead of clicking
   * @returns The completed search event and rendered view geometry
   */
  testGeolocatorResultZoom(keyboard: boolean): Promise<Test<GeolocatorZoomResult>> {
    // Keep all UI lookups and controller operations scoped to this viewer, not other maps running tests on the page.
    const mapId = this.getMapId();
    const { mapController } = this.getControllersRegistry();
    const view = this.getMapViewer().map.getView();

    // Copy the incoming center so zooming cannot change the position that cleanup must restore.
    const center = view.getCenter()?.slice();
    const resolution = view.getResolution();

    // Result activation changes both the stored search area and the marker; preserve them independently of the search input.
    const store: { getState: TypeGetStore } = getGeoViewStore(mapId);
    const { geolocatorSearchArea, clickMarker } = store.getState().mapState;

    // The shared restoration helper also preserves filters, language, panel selection and keyboard mode.
    const restore = this.#preserveGeolocatorState();

    // Retain the subscription outside execution so cleanup can detach it even when activation or assertions fail.
    let delegate: GeolocatorSearchDelegate | undefined;
    return this.test(
      `Test live Geolocator result ${keyboard ? 'Tab navigation and Enter activation' : 'click'} and bounding-box zoom...`,
      async (test): Promise<GeolocatorZoomResult> => {
        // Use multiple live results to verify their consecutive positions in the native tab order.
        let navigation: boolean[] = [];
        if (keyboard) {
          // Keyboard mode bypasses the viewer's initial Tab-to-entry guard; cleanup restores the incoming mode.
          this.getControllersRegistry().uiController.setActiveTrapGeoView(true);
          await DomHelper.waitForReactIdle();
          await this.#searchGeolocator(test, 'Toronto');

          // Traversing results must only move focus; record the resolution to detect an accidental selection during Tab navigation.
          const navigationResolution = view.getResolution();
          navigation = this.#checkGeolocatorResultTabOrder();
          navigation.push(view.getResolution() === navigationResolution);
        }

        // Both activation variants use the same coordinate result, whose known bounds do not depend on live place geometry.
        await this.#searchGeolocator(test, '45.5,-73.5');

        // Coordinate searches inject the deterministic coordinate entry first; exercise that rendered button, not the controller directly.
        const result = DomHelper.getGeolocatorResults(mapId)[0];
        if (!result) throw new TestError('The coordinate result is not rendered');
        let event: GeolocatorSearchEvent | undefined;

        // The controller event fires after the zoom completes; register before activating the result.
        delegate = mapController.onGeolocatorSearch((_sender, payload): void => {
          event = payload;
        });

        // Capture layout at activation to diagnose a bad fit without relaxing the eventual viewport-containment assertion.
        const activationSize = this.getMapViewer().map.getSize()?.slice() ?? [];
        const activationPadding = view.padding?.slice() ?? [0, 0, 0, 0];
        const activationFitPadding = DomHelper.Map.getAppBarPanelFitPadding(mapId, 'geolocator', activationSize);
        test.addStep(
          `Before activation: map size ${JSON.stringify(activationSize)}, view padding ${JSON.stringify(activationPadding)}, ` +
            `panel fit padding ${JSON.stringify(activationFitPadding)}, rotation ${view.getRotation()}...`
        );

        test.addStep(`Activating the coordinate result with ${keyboard ? 'Enter' : 'a click'}...`);
        if (keyboard) {
          // Start at the preceding panel tab stop so the test checks entry into the coordinate result as well as Enter activation.
          const panel = DomHelper.getAppBarPanel(mapId, 'geolocator');
          if (!panel) throw new TestError('The Geolocator panel is not rendered');
          const tabOrder = DomHelper.getGVVisibleTabbable(mapId, panel);
          const previous = tabOrder[tabOrder.indexOf(result) - 1];
          if (!previous) throw new TestError('The coordinate result has no preceding tab stop');
          previous.focus();

          // Synthetic Tab has no browser default; reproduce its normal focus step only when handlers allow it.
          const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
          if (previous.dispatchEvent(tab)) result.focus();

          // Focus must land on the result without selecting it; defer verification of both observations to the assertion callback.
          navigation.push(DomHelper.getActiveElementWithinMap(mapId) === result, event === undefined);

          // Send both key phases through the real button handlers, which implement its native-style Enter activation.
          result.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          result.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
        } else result.click();

        // A click or key event alone does not prove the asynchronous controller zoom completed.
        await whenThisThen((): GeolocatorSearchEvent | undefined => event);
        if (!event?.bbox) throw new TestError('Result activation did not complete a bounding-box zoom');

        // Measure pixels only after rendering has caught up with the completed view change.
        await this.getMapViewer().waitForRender();
        test.addStep(
          `After zoom: map size ${JSON.stringify(this.getMapViewer().map.getSize())}, ` +
            `view padding ${JSON.stringify(view.padding)}, rotation ${view.getRotation()}...`
        );

        // The event bounds are longitude/latitude, but pixel conversion requires coordinates in the viewer's active projection.
        const extent = Projection.transformExtentFromProj(
          event.bbox,
          Projection.getProjectionLonLat(),
          this.getMapViewer().getProjection()
        );

        // Opposite corners of the projected extent expose a too-tight fit that checking only the selected center would miss.
        const pixels = [
          [extent[0], extent[1]],
          [extent[2], extent[3]],
        ].map((coordinate): Coordinate => this.getMapViewer().map.getPixelFromCoordinate(coordinate));

        // Return captured evidence rather than asserting during execution, keeping failures in the framework's verification phase.
        return {
          event,
          pixels,
          size: this.getMapViewer().map.getSize() ?? [],
          resolution: view.getResolution(),
          originalResolution: resolution,
          navigation,
        };
      },
      (test, result): void => {
        // Confirm the activated entry is the known coordinate result before interpreting its zoom geometry.
        test.addStep('Verifying the selected coordinates, bounding box, and rendered zoom...');
        Test.assertIsArrayEqual(result.event.coords, [-73.5, 45.5]);
        Test.assertIsArrayEqual(result.event.bbox ?? [], [-73.515, 45.485, -73.485, 45.515], 6);

        if (keyboard) {
          // Every recorded check must pass, including focus movement, absence of premature selection and unchanged navigation resolution.
          test.addStep('Verifying result tab order and keyboard focus...');
          Test.assertIsEqual(result.navigation.length > 0 && result.navigation.every((focused): boolean => focused), true);
        }

        // A completion event with an unchanged resolution would not demonstrate the expected zoom from the incoming view.
        test.addStep(`Verifying zoom resolution changed from ${result.originalResolution} to ${result.resolution}...`);
        Test.assertIsEqual(result.resolution !== result.originalResolution, true);

        // Allow only one pixel for rendering precision; an actual offscreen corner must still fail.
        test.addStep(`Verifying bounding-box corner pixels ${JSON.stringify(result.pixels)} fit within ${JSON.stringify(result.size)}...`);
        Test.assertIsEqual(
          result.pixels.every(
            (pixel): boolean => pixel[0] >= -1 && pixel[0] <= result.size[0] + 1 && pixel[1] >= -1 && pixel[1] <= result.size[1] + 1
          ),
          true
        );
      },
      async (): Promise<void> => {
        // Detach first so restoring the user's state cannot be observed as another result activation by this test.
        if (delegate) mapController.offGeolocatorSearch(delegate);

        // Remove the test's visual bounds and restore the stored selection; the prior bounds highlight itself is not recreated.
        this.getMapViewer().featureHighlight.removeBBoxHighlight();
        store.getState().mapState.actions.setGeolocatorSearchArea(geolocatorSearchArea);

        // Preserve whether a marker existed before the test, not just its coordinates when one was present.
        if (clickMarker) mapController.clickMarkerIconShow(clickMarker);
        else mapController.clickMarkerIconHide();

        // Return the map to its incoming view before restoring the search UI, keeping later tests independent of this zoom.
        if (center && resolution !== undefined) {
          view.setCenter(center);
          view.setResolution(resolution);
        }

        // Restore the input, filters, language, panels and keyboard mode even when the verification callback failed.
        await restore();
      }
    );
  }

  // #endregion GEOLOCATOR TESTS

  // #region PUBLIC METHODS - SHARE URL

  /**
   * Tests Share button presence against the host attribute and initialized shared mode.
   *
   * @param enabled - Whether the fixture should enable sharing
   * @returns The attribute, shared-mode and button-presence observations
   */
  testShareButtonVisibility(enabled: boolean): Promise<Test<ShareButtonResult>> {
    const mapId = this.getMapId();
    return this.test(
      `Test Share button ${enabled ? 'appears with' : 'is absent without'} data-shared on '${mapId}'...`,
      async (test): Promise<ShareButtonResult> => {
        // Inspect only this tester's assigned viewer; absence must not pass merely because it has not mounted.
        await this.getMapViewer().waitForMapReady();
        await DomHelper.waitForReactIdle();
        test.addStep('Reading the host attribute, initialized shared mode and app-bar button...');

        // Check both the host contract and its runtime result; do not enable sharing by mutating the store in this test.
        const root = DomHelper.getGVRootElement(mapId);
        const store: { getState: TypeGetStore } = getGeoViewStore(mapId);
        return {
          attribute: root.hasAttribute('data-shared'),
          sharedMode: store.getState().mapConfig?.sharedMode === true,
          button: !!DomHelper.getGVElementById(mapId, 'share-button'),
        };
      },
      (test, result): void => {
        // Presence, rather than screen intersection, remains meaningful when the runner hides this viewer's tab.
        test.addStep('Verifying data-shared controls whether the Share button is rendered...');
        Test.assertIsEqual(result.attribute, enabled);
        Test.assertIsEqual(result.sharedMode, enabled);
        Test.assertIsEqual(result.button, enabled);
      }
    );
  }

  /**
   * Tests the real Share dialog, current-state serialization or loaded GeoCore keys.
   *
   * @param scenario - The Share URL checklist behavior to verify
   * @returns The rendered URL and independently captured expected state
   */
  testShareUrl(scenario: 'dialog' | 'state' | 'layers'): Promise<Test<ShareUrlResult>> {
    const mapId = this.getMapId();

    // The dialog is a body portal; retain its actual element and the incoming focus for cleanup under page exclusivity.
    const originalFocus = DomHelper.getActiveElement();
    let dialog: HTMLElement | undefined;
    let fixtureRoot: string | undefined;
    const descriptions = { dialog: 'readonly dialog', state: 'current map state', layers: 'loaded GeoCore keys' };
    return this.test(
      `Test Share URL ${descriptions[scenario]}...`,
      async (test): Promise<ShareUrlResult> => {
        // Make the keys check non-vacuous with a real GeoCore fixture, using its assigned root for failure-safe removal.
        if (scenario === 'layers') {
          await this.addLayerCommemorativeViaGeocore(test, {
            onLayerPath: (root): void => {
              fixtureRoot = root;
            },
          });
        }

        // Let layer/store updates reach React before opening the dialog, which snapshots its URL only on activation.
        await this.getMapViewer().waitForMapReady();
        await DomHelper.waitForReactIdle();
        const view = this.getMapViewer().getView();
        const center = view.getCenter();
        const zoom = view.getZoom();
        if (!center || zoom === undefined) throw new TestError('Share URL requires a defined map center and zoom');

        // Read the actual view independently of the dialog, and express its center in the URL's longitude/latitude convention.
        const lonLat = Projection.transformToLonLat(center, view.getProjection());
        const basemap = getStoreMapCurrentBasemapOptions(mapId);
        const expectedKeys = [...new Set(getStoreLayerOrderedLayerPaths(mapId).map((path): string => path.split('/')[0]))].filter(
          isValidUUID
        );
        dialog = await this.#openShareDialog(test);

        // Multiline MUI fields include an aria-hidden sizing textarea; inspect only the user-facing readonly URL field.
        const input = dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>('textarea:not([aria-hidden="true"]), input');
        if (!input) throw new TestError('Share dialog must contain a URL field');
        return {
          url: input.value,
          readonly: input.readOnly,
          modal: dialog.getAttribute('aria-modal') === 'true',
          origin: window.location.origin,
          pathname: window.location.pathname,
          projection: view.getProjection().getCode().replace('EPSG:', ''),
          zoom,
          center: lonLat,
          basemap: `id:${basemap.basemapId},s:${basemap.shaded ? 'on' : 'off'},l:${basemap.labeled ? 'on' : 'off'}`,
          expectedKeys,
          fixtureRoot,
        };
      },
      (test, result): void => {
        // Every variant verifies a real readonly modal URL on the current host page, not a successful-looking empty query.
        test.addStep('Verifying the modal contains a readonly absolute URL for this page...');
        Test.assertIsEqual(result.modal, true);
        Test.assertIsEqual(result.readonly, true);
        const url = new URL(result.url);
        Test.assertIsEqual(url.origin, result.origin);
        Test.assertIsEqual(url.pathname, result.pathname);

        if (scenario === 'state') {
          // Verify values as well as parameter names, including projected-center conversion and each basemap flag.
          test.addStep('Verifying p, z, c and b match the current projection, zoom, lon/lat center and basemap...');
          Test.assertIsEqual(
            ['p', 'z', 'c', 'b'].every((key): boolean => url.searchParams.has(key)),
            true
          );
          Test.assertIsEqual(url.searchParams.get('p'), result.projection);
          Test.assertIsEqual(Number(url.searchParams.get('z')), result.zoom);
          Test.assertIsArrayEqual((url.searchParams.get('c') ?? '').split(',').map(Number), result.center, 6);
          Test.assertIsEqual(url.searchParams.get('b'), result.basemap);
        }
        if (scenario === 'layers') {
          // Compare the complete UUID-root inventory and require the live fixture to appear exactly once.
          test.addStep('Verifying keys contains valid, unique UUID roots including the added GeoCore layer...');
          const keys = (url.searchParams.get('keys') ?? '').split(',').filter((key): boolean => key.length > 0);
          Test.assertIsEqual(keys.length > 0 && keys.every(isValidUUID), true);
          Test.assertIsEqual(new Set(keys).size, keys.length);
          Test.assertIsArrayEqual([...keys].sort(), [...result.expectedKeys].sort());
          Test.assertIsEqual(keys.includes(result.fixtureRoot ?? ''), true);
        }
      },
      async (test): Promise<void> => {
        // Close via the real Cancel control, never Copy: clipboard writes are deliberately outside this automated coverage.
        try {
          await this.#closeShareDialog(dialog);
        } finally {
          // Remove even a partially added fixture, and restore focus without scrolling the host page.
          if (fixtureRoot) this.removeLayerConfigAndAssert(test, fixtureRoot);
          await DomHelper.waitForReactIdle();
          if (originalFocus instanceof HTMLElement && originalFocus.isConnected) originalFocus.focus({ preventScroll: true });
        }
      }
    );
  }

  // #endregion PUBLIC METHODS - SHARE URL

  // #region PUBLIC METHODS - NOTIFICATIONS

  /**
   * Tests notification badge, panel entry, repetition, removal or close/reopen persistence.
   *
   * @param scenario - The notification-panel behavior to exercise
   * @returns Named observations captured before cleanup restores incoming history
   */
  testNotificationPanel(scenario: NotificationPanelScenario): Promise<Test<NotificationCheck[]>> {
    // Unique text prevents existing warnings or another test's messages from satisfying the fixture checks.
    const message = `Notification panel test ${generateId(8)}`;
    const { uiController } = this.getControllersRegistry();
    return this.test(
      `Test Notifications Panel ${scenario}...`,
      async (test): Promise<NotificationCheck[]> => {
        // Start with isolated history on this assigned viewer, after existing snackbars have completed naturally.
        test.addStep('Waiting for map readiness and existing snackbars to finish before preparing Notifications Panel...');
        await this.#prepareNotifications();

        test.addStep('Adding a known error notification without relying on a failed external layer...');
        uiController.addNotification({ key: generateId(18), notificationType: 'error', message, count: 1 });
        await this.#waitForNotificationCount(message, 1);
        await DomHelper.waitForReactIdle();
        const checks: NotificationCheck[] = [];

        // Read the badge before opening: opening acknowledges notifications and resets its displayed count.
        if (scenario === 'badge') {
          checks.push({ label: 'Closed-panel badge displays one notification', passed: this.#getNotificationBadgeCount() === 1 });
        }

        const panel = await this.#openNotifications();
        checks.push({ label: 'Panel opens with the fixture entry', passed: this.#getNotificationRows(panel, message).length === 1 });

        if (scenario === 'stacking') {
          // Repeat the same severity/text via the real message path, not by manufacturing a count in the store.
          test.addStep('Sending the same Message twice more and waiting for its grouped repetition count...');
          uiController.addMessage('error', message);
          uiController.addMessage('error', message);
          await this.#waitForNotificationCount(message, 3);
          await DomHelper.waitForReactIdle();
          const rows = this.#getNotificationRows(panel, message);
          const count = rows[0]?.querySelector<HTMLElement>('span[aria-label]');
          checks.push(
            { label: 'Repeated messages have one row', passed: rows.length === 1 },
            { label: 'Repetition badge displays three', passed: count?.textContent?.trim() === '3' },
            { label: 'Notification badge reflects the repeated total', passed: this.#getNotificationBadgeCount() === 3 }
          );
        }

        if (scenario === 'remove' || scenario === 'remove-all') {
          // A second distinct entry makes individual removal distinguishable from clearing the entire list.
          test.addStep('Adding a second entry before exercising the real removal control...');
          const secondMessage = `${message} second`;
          uiController.addNotification({ key: generateId(18), notificationType: 'info', message: secondMessage, count: 1 });
          await this.#waitForNotificationCount(secondMessage, 1);
          await DomHelper.waitForReactIdle();
          if (scenario === 'remove') {
            const row = this.#getNotificationRows(panel, message).find((entry): boolean => !entry.textContent?.includes(secondMessage));
            const remove = row?.querySelector<HTMLButtonElement>('button[aria-describedby]');
            if (!remove) throw new TestError('The notification row must contain its Remove button');

            // Click the entry's own control and wait for both history and rendered list to update.
            remove.click();
            await whenThisThen(
              (): boolean => !getStoreAppNotifications(this.getMapId()).some((entry): boolean => entry.message === message)
            );
            await DomHelper.waitForReactIdle();
            checks.push(
              { label: 'Only the selected notification is removed', passed: getStoreAppNotifications(this.getMapId()).length === 1 },
              { label: 'Other notification remains rendered', passed: this.#getNotificationRows(panel, secondMessage).length === 1 },
              { label: 'Badge updates to one', passed: this.#getNotificationBadgeCount() === 1 }
            );
          } else {
            const removeAll = DomHelper.getGVElementById<HTMLButtonElement>(this.getMapId(), 'notification-remove-all-button');
            if (!removeAll) throw new TestError('Notifications Panel must contain Remove All');
            checks.push({ label: 'Remove All is enabled with entries', passed: !removeAll.disabled });

            // Verify the empty UI state as well as the cleared store; bulk removal must disable its own button.
            removeAll.click();
            await whenThisThen((): boolean => getStoreAppNotifications(this.getMapId()).length === 0);
            await DomHelper.waitForReactIdle();
            checks.push(
              { label: 'Remove All clears rendered rows', passed: panel.querySelectorAll('li').length === 0 },
              { label: 'Remove All disables when empty', passed: removeAll.disabled },
              { label: 'Badge clears when empty', passed: this.#getNotificationBadgeCount() === 0 }
            );
          }
        }
        if (scenario === 'persistence') {
          // Closing should acknowledge the panel, not delete its history or replace the entry identity.
          test.addStep('Closing and reopening Notifications Panel...');
          const key = getStoreAppNotifications(this.getMapId()).find((entry): boolean => entry.message === message)?.key;
          await this.#closeNotifications();
          const reopened = await this.#openNotifications();
          checks.push(
            { label: 'Notification survives close/reopen', passed: this.#getNotificationRows(reopened, message).length === 1 },
            {
              label: 'Entry identity and count survive close/reopen',
              passed: getStoreAppNotifications(this.getMapId()).some(
                (entry): boolean => entry.key === key && entry.message === message && entry.count === 1
              ),
            }
          );
        }
        return checks;
      },
      (test, checks): void => {
        // Each named observation is asserted separately so the failing control/state is visible in the test output.
        checks.forEach((check): void => {
          test.addStep(`Verifying ${check.label}...`);
          Test.assertIsEqual(check.passed, true);
        });
      }
    );
  }

  /**
   * Tests Message severity icons and natural snackbar dismissal, or notification-only delivery.
   *
   * @param type - The severity sent through the notification API
   * @param snackbar - Whether to use Message delivery instead of a panel-only notification
   * @returns Rendered icon, delivery and dismissal observations
   */
  testNotificationMessage(type: NotificationType, snackbar: boolean): Promise<Test<NotificationMessageResult>> {
    const message = `Notification message test ${type} ${generateId(8)}`;
    const { uiController } = this.getControllersRegistry();
    const { notifications } = this.getMapViewer();
    let observedOpen = 0;

    // Use the existing read-only event rather than replacing clipboard, timers, notification methods or globals.
    const onOpen: Parameters<typeof notifications.onSnackbarOpen>[0] = (): void => {
      observedOpen += 1;
    };
    return this.test(
      `Test ${snackbar ? 'Message' : 'Notification only'} ${type} icon and snackbar delivery...`,
      async (test): Promise<NotificationMessageResult> => {
        // Make incoming-queue waits visible before fixture delivery, rather than appearing to hang without a step.
        test.addStep('Waiting for map readiness and existing snackbars to finish before sending the fixture...');
        await this.#prepareNotifications();

        // Attach after old snackbars drain so unrelated startup warnings cannot count as this test's delivery.
        notifications.onSnackbarOpen(onOpen);
        test.addStep(`Sending ${type} through the ${snackbar ? 'Message' : 'notification-only'} API...`);
        if (snackbar) uiController.addMessage(type, message);
        else {
          // Exercise the public panel-only method family, not a fabricated store update.
          const addNotification = {
            success: (): void => notifications.addNotificationSuccess(message),
            info: (): void => notifications.addNotificationMessage(message),
            warning: (): void => notifications.addNotificationWarning(message),
            error: (): void => notifications.addNotificationError(message),
          };
          addNotification[type]();
        }
        await this.#waitForNotificationCount(message, 1);
        let popupObservation: NotificationMessageResult['popup'];
        if (snackbar) {
          // Observe the rendered popup before opening the panel; opening must not be mistaken for snackbar delivery.
          const popup = await whenThisThen((): HTMLElement | undefined => {
            const element = DomHelper.getGVElementById(this.getMapId(), 'snackbar');
            return element?.textContent?.includes(message) ? element : undefined;
          });
          if (!popup) throw new TestError('Message must render its snackbar');
          // Save rendered properties before the popup unmounts; assertions compare them after execution.
          popupObservation = {
            text: popup.textContent,
            classes: [...popup.classList],
            bottom: window.getComputedStyle(popup).bottom,
          };

          // Let production timers dismiss it; clicking Close would not verify auto-dismissal.
          test.addStep('Waiting for the real snackbar to auto-dismiss without clicking Close...');
          await this.#waitForSnackbarIdle();
        } else {
          // Store readiness and React idle settle the synchronous panel-only path; inspect event, queue and DOM absence together.
          await DomHelper.waitForReactIdle();
        }

        // Capture the queue and popup before opening the panel, so panel activity cannot affect delivery observations.
        const openCount = observedOpen;
        const queueLength = notifications.snackbarMessageQueue.length;
        const snackbarPresent = !!DomHelper.getGVElementById(this.getMapId(), 'snackbar');
        const panel = await this.#openNotifications();
        const rows = this.#getNotificationRows(panel, message);

        // Inspect the leading severity icon independently of its expected identity and semantic color.
        const icon = rows[0]?.querySelector<SVGElement>(':scope > svg');
        return {
          popup: popupObservation,
          openCount,
          queueLength,
          snackbarPresent,
          rowCount: rows.length,
          iconId: icon?.getAttribute('data-testid'),
          iconClasses: icon ? [...icon.classList] : [],
        };
      },
      (test, result): void => {
        if (snackbar) {
          // Confirm the observed popup belongs to this fixture and is anchored inside the viewer.
          test.addStep('Verifying Message renders its snackbar...');
          Test.assertIsEqual(result.popup?.text?.includes(message), true);
          test.addStep('Verifying Snackbar uses the bottom-center viewer anchor...');
          Test.assertIsEqual(result.popup?.classes.includes('MuiSnackbar-anchorOriginBottomCenter'), true);
          Test.assertIsEqual(result.popup?.bottom, '40px');

          // The open event is counted after natural dismissal, not synthesized by the test.
          test.addStep('Verifying Message emitted exactly one snackbar...');
          Test.assertIsEqual(result.openCount, 1);
        } else {
          // Panel-only delivery must not enqueue, open or render a transient popup.
          test.addStep('Verifying Notification-only delivery produces no snackbar...');
          Test.assertIsEqual(result.openCount, 0);
          Test.assertIsEqual(result.queueLength, 0);
          Test.assertIsEqual(result.snackbarPresent, false);
        }

        // Persistent delivery and severity rendering are independent from transient snackbar behavior.
        test.addStep('Verifying Delivery persists one panel entry...');
        Test.assertIsEqual(result.rowCount, 1);
        test.addStep(`Verifying ${type} has its correct icon and theme severity color...`);
        const icons = { success: 'CheckCircleIcon', info: 'InfoIcon', warning: 'WarningIcon', error: 'ErrorIcon' };
        Test.assertIsEqual(result.iconId, icons[type]);
        Test.assertIsEqual(result.iconClasses.includes(`MuiSvgIcon-color${type[0].toUpperCase()}${type.slice(1)}`), true);
      },
      (): void => {
        // Stop observing even if delivery or assertions fail.
        notifications.offSnackbarOpen(onOpen);
      }
    );
  }

  // #endregion PUBLIC METHODS - NOTIFICATIONS

  /**
   * Tests creating a custom footer bar tab.
   *
   * @returns A promise that resolves with the Test containing the created tab id
   */
  testFooterBarCreateTab(): Promise<Test<string>> {
    // Use a recognizable ID and content so the new custom tab can be found independently of built-in tabs.
    const customTabId = 'custom-test-tab';
    const customTabConfig = {
      id: customTabId,
      value: 0,
      label: 'My Custom Tab',
      content: '<br><div><ul><li>How to export map coordinate data to: GeoJSON, or CSV.</li></ul></div>',
    };

    return this.test(
      'Test footer bar create custom tab',
      (test) => {
        test.addStep('Creating custom footer bar tab...');

        // Create the tab through the public footer API, then return its configured ID for the store lookup.
        this.getMapViewer().footerBarApi.createTab(customTabConfig);

        return customTabId;
      },
      (test, result) => {
        // Check the store contains the created tab before comparing its identifier with the requested ID.
        test.addStep('Verifying custom tab exists in store...');
        const footerTabs = getStoreUIFooterTabs(this.getMapId());
        const customTab = footerTabs.find((tab) => tab.id === result);
        Test.assertIsDefined('customTab', customTab);

        test.addStep('Verifying custom tab id...');
        Test.assertIsEqual(customTab?.id, result);
      }
    );
  }

  /**
   * Tests changing the language.
   *
   * @returns A promise that resolves with the Test containing the new language
   */
  testSetLanguage(): Promise<Test<string>> {
    const targetLanguage = 'fr';
    const originalLanguage = 'en';

    return this.test(
      'Test set language to French',
      async (test) => {
        test.addStep(`Changing language to '${targetLanguage}'...`);

        // If either the domain or the store language is set to 'fr'.
        // We typically only need to check the domain, but in this test we can check both too as we'll be asserting the result in the store later.
        if (this.getMapViewer().getDisplayLanguage() === 'fr' || getStoreAppDisplayLanguage(this.getMapId()) === 'fr') {
          throw new TestError(`False precondition, language is already set to '${targetLanguage}'`);
        }

        // Set language
        await this.getMapViewer().setLanguage(targetLanguage);

        // Return the display language as read from the store
        return getStoreAppDisplayLanguage(this.getMapId());
      },
      (test, result) => {
        // The domain change should also propagate to the app store read during execution.
        test.addStep('Verifying language changed...');
        Test.assertIsEqual(result, targetLanguage);
      },
      async (test) => {
        // Restore original language
        test.addStep(`Restoring language to '${originalLanguage}'...`);
        await this.getMapViewer().setLanguage(originalLanguage);
      }
    );
  }

  /**
   * Tests rendered UI translations when switching between English and French.
   *
   * @param targetLanguage - The language to switch to from the opposite language
   * @returns The translated navigation labels and configured panel labels
   */
  testLanguageSwitchUI(targetLanguage: TypeDisplayLanguage): Promise<Test<LanguageSwitchUIResult>> {
    const mapId = this.getMapId();

    // Preserve the actual incoming locale and panels; each scenario starts in the opposite language.
    const originalLanguage = getStoreAppDisplayLanguage(mapId);
    const sourceLanguage = targetLanguage === 'fr' ? 'en' : 'fr';
    const restorePanels = this.preserveShortcutPanelState();
    let rootLayerPath: string | undefined;
    return this.test(
      `Test UI language switch ${sourceLanguage} to ${targetLanguage}...`,
      async (test): Promise<LanguageSwitchUIResult> => {
        // A queryable fixture exposes the configured Data Table tab for the inventory.
        await this.addLayerGeoJSONWithMetadataPolygons(test, {
          onLayerPath: (root): void => {
            rootLayerPath = root;
          },
        });

        // Establish the opposite language even when the runner initially uses French.
        test.addStep(`Preparing the ${sourceLanguage} UI...`);
        await this.getMapViewer().setLanguage(sourceLanguage);
        await DomHelper.waitForReactIdle();

        // Keep the source labels and tooltips so the assertions can detect a UI that never updated.
        const before = this.#readLanguageLabels();
        const sourceTooltips = await this.#readLanguageTooltips();

        // Observe rendered controls, not just the language flag or translation dictionary.
        test.addStep(`Switching the rendered UI to ${targetLanguage}...`);
        await this.getMapViewer().setLanguage(targetLanguage);
        const expected = this.#getLanguageLabelKeys().map((key) => getLocalizedMessage(targetLanguage, key));
        await whenThisThen(() => JSON.stringify(this.#readLanguageLabels()) === JSON.stringify(expected));

        // Wait for translated labels before opening tooltips, then capture the rendered destination text.
        const tooltips = await this.#readLanguageTooltips();
        return {
          before,
          after: this.#readLanguageLabels(),
          expected,
          language: getStoreAppDisplayLanguage(mapId),
          sourceTooltips,
          tooltips,
          expectedTooltips: this.#getLanguageControls().map(({ key }) => getLocalizedMessage(targetLanguage, key)),
        };
      },
      (test, result): void => {
        // Verify the store language and rendered labels match the target translations, and the label list changed.
        test.addStep('Verifying both translated navigation controls and the active language...');
        Test.assertIsEqual(result.language, targetLanguage);
        Test.assertIsArrayEqual(result.after, result.expected);
        Test.assertIsEqual(JSON.stringify(result.before) !== JSON.stringify(result.after), true);

        // Tooltip text must also change; translating only visible button labels is insufficient.
        test.addStep('Verifying actual tooltip text updates for every inventory button...');
        Test.assertIsArrayEqual(result.tooltips, result.expectedTooltips);
        Test.assertIsEqual(JSON.stringify(result.sourceTooltips) !== JSON.stringify(result.tooltips), true);
      },
      async (test): Promise<void> => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);

        // Restore the actual incoming language rather than assuming an English test page.
        test.addStep(`Restoring language to ${originalLanguage}...`);
        await this.getMapViewer().setLanguage(originalLanguage);
        await restorePanels();
      }
    );
  }

  /**
   * Test selecting details panel and finding the "Top" anchor in the guide container.
   *
   * @returns A promise that resolves when the test completes
   */
  testGuideDetailsPanelTopAnchor(): Promise<Test<HTMLAnchorElement | null>> {
    const mapId = this.getMapId();

    return this.test(
      'Test Details Panel - Select and Find Top Anchor',
      async (test) => {
        // Open Details and wait for the tab selection before looking for its Guide container.
        test.addStep('Selecting details panel and wait for the UI to refresh...');
        this.getControllersRegistry().uiController.setActiveAppBarTab('details', true, false);
        await DomHelper.waitForTabSelected(mapId, 'details', 'appBar');

        // A missing container is a setup failure, not evidence that the Top anchor is absent.
        test.addStep('Finding guide-container div...');
        const guideContainer = DomHelper.getGuideContainer(mapId);
        if (!guideContainer) throw new Error('guide-container div not found');

        // Inspect all anchors and return a matching element if one is rendered.
        test.addStep('Searching for "Top" anchor tag within guide-container...');
        const anchorElements = guideContainer.querySelectorAll('a');
        let foundTopAnchor: HTMLAnchorElement | null = null;

        for (let index = 0; index < anchorElements.length; index++) {
          const anchor = anchorElements[index];
          if (anchor.textContent?.trim() === 'Top') {
            foundTopAnchor = anchor;
            break;
          }
        }

        return foundTopAnchor;
      },
      (test, result) => {
        // This Guide should not include a Top anchor; a null observation proves no matching element was found.
        test.addStep('Verifying "Top" anchor tag was not found...');
        Test.assertIsEqual(result, null);
      }
    );
  }

  /**
   * Tests Guide access from the Legend, Layers, Data Table, and Details panels, including persistence across panel switches.
   *
   * @returns A promise that resolves with Guide visibility observations for each access path
   */
  testGuideAccessAcrossPanels(): Promise<Test<GuideAccessResult>> {
    const mapId = this.getMapId();

    // Preserve incoming panel and focus state before visiting several panels in sequence.
    const restorePanels = this.preserveShortcutPanelState();
    const sourcePanels: GuideSourcePanel[] = ['legend', 'layers', 'data-table', 'details'];
    let rootLayerPath: string | undefined;

    return this.test(
      'Test Guide access from panels and persistence across panel switches',
      async (test): Promise<GuideAccessResult> => {
        // A queryable fixture keeps the Data Table tab available throughout the panel navigation.
        await this.addLayerGeoJSONWithMetadataPolygons(test, {
          onLayerPath: (root): void => {
            rootLayerPath = root;
          },
        });

        // Exercise each source panel independently and capture whether its Guide contains rendered text.
        const accessResults = [
          await this.#openGuideFromPanel(test, 'legend'),
          await this.#openGuideFromPanel(test, 'layers'),
          await this.#openGuideFromPanel(test, 'data-table'),
          await this.#openGuideFromPanel(test, 'details'),
        ];

        // Open Layers Guide, leave it for Data Table, then return to see whether its open state persists.
        test.addStep('Opening the Layers Guide, switching panels, and returning to Layers...');
        const layersContainerType = await this.#selectGuidePanelTab(test, 'layers');
        const layersGuideButton = await DomHelper.waitForPanelGuideToggleButton(mapId, 'layers', layersContainerType);
        if (layersGuideButton.getAttribute('aria-pressed') !== 'true') layersGuideButton.click();
        await DomHelper.waitForPanelGuideContent(mapId, 'layers', layersContainerType);

        // Switching away and back exercises persistence rather than merely reopening the Guide directly.
        await this.#selectGuidePanelTab(test, 'data-table');
        await this.#selectGuidePanelTab(test, 'layers');
        const persistentGuideContent = await DomHelper.waitForPanelGuideContent(mapId, 'layers', layersContainerType);

        return {
          accessResults,
          guidePersisted: !!persistentGuideContent.textContent?.trim(),
        };
      },
      (test, result): void => {
        // Every configured source must yield nonempty Guide content; one successful panel is not enough.
        test.addStep('Verifying Guide content loaded from all four panels...');
        Test.assertIsEqual(result.accessResults.length, sourcePanels.length);
        Test.assertIsEqual(result.accessResults[0].hasContent, true);
        Test.assertIsEqual(result.accessResults[1].hasContent, true);
        Test.assertIsEqual(result.accessResults[2].hasContent, true);
        Test.assertIsEqual(result.accessResults[3].hasContent, true);

        // Check the separately observed Layers Guide after the round trip through another panel.
        test.addStep('Verifying the Guide remains open after switching away and back...');
        Test.assertIsEqual(result.guidePersisted, true);
      },
      async (test): Promise<void> => {
        // Remove the test-owned layer before restoring the original panel selection and focus.
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);

        // Restore the incoming panel selection and keyboard focus state after navigating through Guide.
        await restorePanels();
      }
    );
  }

  /**
   * Selects a source panel or the dedicated Guide tab, using whichever navigation container hosts it.
   *
   * @param test - The test recording each panel transition
   * @param tabId - The panel tab to select
   * @returns The container type that hosts the selected panel
   * @throws {Error} When the requested panel is not configured in either navigation container
   */
  async #selectGuidePanelTab(test: Test, tabId: GuideSourcePanel | 'guide'): Promise<TypeContainerBox> {
    const config = this.getMapViewer().mapFeaturesConfig;
    const footerTabs = config.footerBar?.tabs.core ?? [];
    const appBarTabs = config.appBar?.tabs.core ?? [];

    // The Guide tab is injected into the app bar only when there is no footer bar configuration.
    const useFooterBar = tabId === 'guide' ? !!config.footerBar : footerTabs.includes(tabId);
    if (useFooterBar && (tabId === 'guide' || footerTabs.includes(tabId))) {
      await this.toggleFooterbarTab(test, tabId, true);
      return 'footerBar';
    }

    if (appBarTabs.includes(tabId) || (tabId === 'guide' && !config.footerBar)) {
      await this.toggleAppbarTab(test, tabId, true);
      return 'appBar';
    }

    throw new Error(`The ${tabId} panel is not configured in the app bar or footer bar`);
  }

  /**
   * Opens Guide from a source panel and waits for its content to render.
   *
   * @param test - The test recording each panel transition
   * @param panelId - The source panel identifier
   * @returns Whether Guide content rendered for the selected panel
   */
  async #openGuideFromPanel(test: Test, panelId: GuideSourcePanel): Promise<GuideAccessObservation> {
    const mapId = this.getMapId();
    test.addStep(`Opening the Guide from the ${panelId} panel...`);

    if (panelId === 'legend') {
      await this.#selectGuidePanelTab(test, panelId);
      await this.#selectGuidePanelTab(test, 'guide');
      const guideContent = await DomHelper.waitForGuideContent(mapId);
      return { panelId, hasContent: !!guideContent.textContent?.trim() };
    }

    const containerType = await this.#selectGuidePanelTab(test, panelId);
    const guideButton = await DomHelper.waitForPanelGuideToggleButton(mapId, panelId, containerType);

    // A panel may already have opened its Guide automatically; only click when it is currently closed.
    if (guideButton.getAttribute('aria-pressed') !== 'true') guideButton.click();

    const guideContent = await DomHelper.waitForPanelGuideContent(mapId, panelId, containerType);
    return { panelId, hasContent: !!guideContent.textContent?.trim() };
  }

  /**
   * Test that a non-React consumer can read the footer height through the UI controller.
   *
   * @returns A promise that resolves when the test completes
   */
  testControllerGetFooterHeight(): Promise<Test<string>> {
    return this.test(
      'Test UIController.getFooterHeight (non-React consumer)',
      (test) => {
        // Read the footer height through the non-React DOM helper using the assigned viewer's app height.
        test.addStep('Calling getFooterHeight via the controller registry (non-React path)...');
        return DomHelper.getDataFooterHeight(this.getMapId(), getStoreAppHeight(this.getMapId()));
      },
      (test, result) => {
        // Consumers need a defined CSS length, not an empty or unitless value.
        test.addStep('Verifying a CSS length string was returned...');
        Test.assertIsDefined('footerHeight', result);
        Test.assertIsEqual(/(px|%)$/.test(result), true);
      }
    );
  }

  /**
   * Tests creating and setting a basemap.
   *
   * Note: The basemap stays changed after this test.
   *
   * @returns A promise that resolves with the Test containing the basemap id
   */
  testCreateAndSetBasemap(): Promise<Test<string>> {
    // The target must differ from the active basemap or a no-op could appear to succeed.
    const targetBasemapId: TypeBasemapId = 'simple';
    const originalBasemap = this.getMapViewer().basemap.activeBasemap;

    return this.test(
      'Test create and set basemap',
      async (test) => {
        test.addStep(`Creating basemap with id '${targetBasemapId}'...`);

        if (originalBasemap?.basemapId === targetBasemapId) {
          throw new TestError(`False precondition, basemap is already set to '${targetBasemapId}'`);
        }

        // Create the unshaded, unlabelled target basemap and activate it through the basemap API.
        const basemapOptions = { basemapId: targetBasemapId, shaded: false, labeled: false };
        const basemap = await this.getMapViewer().basemap.createCoreBasemap(basemapOptions);

        test.addStep('Setting the new basemap...');

        // Set the basemap
        this.getMapViewer().basemap.setBasemap(basemap);

        // Read the active basemap after setting it, rather than returning the requested ID as the result.
        const activeBasemapId = this.getMapViewer().basemap.activeBasemap?.basemapId;
        if (!activeBasemapId) {
          throw new TestError('Failed to get active basemap ID after setting basemap');
        }
        return activeBasemapId;
      },
      (test, result) => {
        // Verify the active basemap is the newly requested one.
        test.addStep('Verifying basemap changed...');
        Test.assertIsEqual(result, targetBasemapId);
      }
    );
  }

  /**
   * Tests rotation indicators or the rotation panel controls on the assigned viewer.
   *
   * 'lcc-bearing' checks the programmatic north arrow angle over British Columbia. The polar scenario
   * checks the rendered map transform because that projection hides the north indicators.
   *
   * @param scenario - The map rotation behavior to exercise
   * @returns Named observations made before restoring the incoming viewer state
   */
  testMapRotation(scenario: MapRotationScenario): Promise<Test<NorthIndicatorCheck[]>> {
    const viewer = this.getMapViewer();
    const { mapController } = this.getControllersRegistry();

    // Projection changes replace the OpenLayers View, so save its values rather than relying on the old object
    // still being attached. Copy the center and padding arrays to protect the snapshot from later changes.
    const originalProjection = viewer.getProjectionNumber();
    const originalView = viewer.getView();
    const originalCenter = originalView.getCenter()?.slice();
    const originalResolution = originalView.getResolution();
    const originalRotation = originalView.getRotation();
    const originalPadding = originalView.padding?.slice();

    // Fix North can rotate the map automatically, and the panel controls can move focus. Both must be
    // returned to their incoming states after the scenario, including when setup or an assertion fails.
    const store: { getState: TypeGetStore } = getGeoViewStore(this.getMapId());
    const originalFixNorth = store.getState().mapState.fixNorth;
    const originalFocus = DomHelper.getActiveElement();
    let panelInitiallyOpen = false;
    let panelObserved = false;

    return this.test(
      `Test map rotation: ${scenario}...`,
      async (test): Promise<NorthIndicatorCheck[]> => {
        // Wait for this suite's viewer to initialize before inspecting its navbar or changing the view.
        await viewer.waitForMapReady();
        const rotationButton = DomHelper.getGVElementById<HTMLButtonElement>(this.getMapId(), 'mapRotation-navbar-button');
        if (!rotationButton) throw new TestError('Map rotation tests require the rotation navbar control');

        // Record whether the panel was open before any helper can toggle it; only restore it if observed.
        panelInitiallyOpen = rotationButton.getAttribute('aria-expanded') === 'true';
        panelObserved = true;

        // Disable Fix North before switching projection so its automatic correction cannot compete with setup.
        // The panel and bearing cases use LCC; arrow and polar cases select their respective projections.
        mapController.setFixNorth(false);
        let projection: TypeValidMapProjectionCodes = 3978;
        if (scenario === 'wm-arrow') projection = 3857;
        if (scenario === 'polar-rotation') projection = 3573;
        if (viewer.getProjectionNumber() !== projection) await mapController.setProjection(projection);

        // Start every case at zero rotation with no padding and the same BC extent. In LCC this view is
        // away from the central meridian, giving the north direction a measurable nonzero angle.
        viewer.getView().padding = [0, 0, 0, 0];
        mapController.rotate(0, false);
        await mapController.zoomToLonLatExtentOrCoordinate([-139, 48, -114, 60], false);
        await DomHelper.waitForReactIdle();

        // Helpers return named observations rather than asserting immediately, so this test reports each
        // result in its assertion callback and always runs the shared restoration callback.
        switch (scenario) {
          case 'lcc-bearing':
            return this.#checkRotationLccBearing(test);
          case 'polar-rotation':
            return this.#checkRotationPolar(test);
          case 'lcc-arrow':
          case 'wm-arrow':
            return this.#checkRotationArrow(test, scenario, projection);
          case 'reset':
          case 'fix-north':
            return this.#checkRotationPanel(test, scenario, rotationButton, panelInitiallyOpen);
        }
      },
      (test, checks): void => {
        // Check each independent control or rendered-direction observation and show its name on failure.
        checks.forEach((check): void => {
          test.addStep(`Verifying ${check.label}...`);
          Test.assertIsEqual(check.passed, true);
        });
      },
      async (): Promise<void> => {
        // Stop Fix North and any animation before restoring the original projection; otherwise a pending
        // correction or animation can overwrite the saved camera state.
        try {
          mapController.setFixNorth(false);
          viewer.getView().cancelAnimations();
          if (viewer.getProjectionNumber() !== originalProjection) await mapController.setProjection(originalProjection);

          // Projection restoration may create another View, so apply the saved camera values to the current one.
          const view = viewer.getView();
          view.padding = originalPadding;
          view.setRotation(originalRotation);
          if (originalResolution !== undefined) view.setResolution(originalResolution);
          if (originalCenter) view.setCenter(originalCenter);
          viewer.map.renderSync();
          await DomHelper.waitForReactIdle();

          // Only restore panel visibility when setup successfully observed it. Reset may also have focused
          // its slider, so return focus to the incoming element if it is still connected.
          if (panelObserved) {
            const button = DomHelper.getGVElementById<HTMLButtonElement>(this.getMapId(), 'mapRotation-navbar-button');
            if (!button) throw new TestError('Rotation navbar control disappeared during cleanup');
            if ((button.getAttribute('aria-expanded') === 'true') !== panelInitiallyOpen) button.click();
            await DomHelper.waitForReactIdle();
          }
          if (originalFocus instanceof HTMLElement && originalFocus.isConnected) originalFocus.focus({ preventScroll: true });
        } finally {
          // Restore the original Fix North setting even if an earlier restoration step throws.
          mapController.setFixNorth(originalFixNorth);
        }
      }
    );
  }

  /**
   * Tests rendered north pole and arrow behavior across LCC, Web Mercator and polar projections.
   *
   * @param projection - The supported projection to exercise on this viewer
   * @returns Named observations of the rendered pole, arrow and viewport geometry
   */
  testNorthPoleAndArrow(projection: 3978 | 3857 | 3573): Promise<Test<NorthIndicatorCheck[]>> {
    const viewer = this.getMapViewer();
    const { mapController } = this.getControllersRegistry();
    const originalProjection = viewer.getProjectionNumber();
    const originalView = viewer.getView();
    const originalCenter = originalView.getCenter()?.slice();
    const originalResolution = originalView.getResolution();
    const originalRotation = originalView.getRotation();
    const originalPadding = originalView.padding?.slice();
    const store: { getState: TypeGetStore } = getGeoViewStore(this.getMapId());
    const originalFixNorth = store.getState().mapState.fixNorth;

    return this.test(
      `Test north pole and arrow in EPSG:${projection}...`,
      async (test): Promise<NorthIndicatorCheck[]> => {
        // A rendered map is essential: a projection flag alone cannot establish that an icon is on screen.
        // Disable Fix North so it cannot change the intended unrotated camera while these scenarios execute.
        await viewer.waitForMapReady();
        mapController.setFixNorth(false);
        if (viewer.getProjectionNumber() !== projection) await mapController.setProjection(projection);
        viewer.getView().setRotation(0);
        const checks: NorthIndicatorCheck[] = [];

        if (projection === 3978) {
          // Center near the pole and zoom out enough to place it comfortably within the viewport.
          // Check the actual overlay's screen location and visibility, not merely the stored north-visible flag.
          test.addStep('Zooming out near the pole and observing the visible marker and hidden arrow...');
          await mapController.zoomToLonLatExtentOrCoordinate([-110, 75, -80, 89], false);
          await mapController.zoomMap(3, false);
          let indicator = await this.#readNorthIndicator();
          checks.push(
            { label: 'Pole is inside the viewport when zoomed out', passed: indicator.poleInside },
            { label: 'Pole flag is rendered when visible', passed: indicator.poleRendered },
            { label: 'Arrow is hidden while the pole is visible', passed: !indicator.arrowVisible }
          );

          // The BC extent moves the pole outside the canvas and produces a nonzero screen-space bearing.
          // Comparing the rendered CSS transform with the pole pixel catches wrong arrow direction, not just visibility.
          test.addStep('Zooming to British Columbia and checking the visible arrow points toward the off-screen pole...');
          await mapController.zoomToLonLatExtentOrCoordinate([-139, 48, -114, 60], false);
          indicator = await this.#readNorthIndicator();
          checks.push(
            { label: 'Pole is outside the viewport when zoomed in', passed: !indicator.poleInside },
            { label: 'Pole flag is clipped outside the viewport', passed: !indicator.poleRendered },
            { label: 'North arrow is visible when the pole is outside', passed: indicator.arrowVisible },
            { label: 'North arrow points toward the off-screen pole', passed: indicator.arrowPointsToPole }
          );

          // Return to the same broad polar view: the transition back must restore the marker and hide the arrow.
          test.addStep('Zooming back out and observing the pole marker return...');
          await mapController.zoomToLonLatExtentOrCoordinate([-110, 75, -80, 89], false);
          await mapController.zoomMap(3, false);
          indicator = await this.#readNorthIndicator();
          checks.push(
            { label: 'Pole returns inside the viewport', passed: indicator.poleInside },
            { label: 'Pole flag returns after zooming out', passed: indicator.poleRendered },
            { label: 'Arrow hides again after zooming out', passed: !indicator.arrowVisible }
          );
        } else {
          // Test two geographically distinct views to avoid treating a single off-screen pole as projection-wide proof.
          // The marker is always hidden in both non-LCC projections even when a polar pixel falls inside the canvas.
          const extents: Extent[] = [[-110, 45, -80, 60], projection === 3573 ? [-110, 75, -80, 89] : [-110, 65, -80, 80]];
          for (const extent of extents) {
            test.addStep(`Checking indicator visibility in EPSG:${projection} at extent ${JSON.stringify(extent)}...`);
            // eslint-disable-next-line no-await-in-loop -- Each observation requires its own completed camera and React update.
            await mapController.zoomToLonLatExtentOrCoordinate(extent, false);
            if (projection === 3573 && extent[1] === 75) {
              // eslint-disable-next-line no-await-in-loop -- Make the polar center visible, not merely hidden outside the canvas.
              await mapController.zoomMap(3, false);
            }
            // eslint-disable-next-line no-await-in-loop -- Read each projection state after the preceding view has settled.
            const indicator = await this.#readNorthIndicator();
            checks.push(
              { label: `${extent[1]}° view hides the north pole flag even if on screen`, passed: !indicator.poleCssVisible },
              { label: `${extent[1]}° view has no rendered north pole flag`, passed: !indicator.poleRendered }
            );
            if (projection === 3857) {
              checks.push({
                label: `${extent[1]}° Web Mercator arrow exists and is hidden or points up without rotation`,
                passed: indicator.arrowPresent && (!indicator.arrowVisible || indicator.arrowPointsUp),
              });
            } else {
              checks.push({ label: `${extent[1]}° polar projection hides the north arrow`, passed: !indicator.arrowVisible });
              if (extent[1] === 75) {
                checks.push({
                  label: 'Polar projection hides the flag even with the pole inside the canvas',
                  passed: indicator.poleInside,
                });
              }
            }
          }
        }
        return checks;
      },
      (test, checks): void => {
        // Keep each expected UI behavior separately named so a failed transition or direction is diagnosable.
        checks.forEach((check): void => {
          test.addStep(`Verifying ${check.label}...`);
          Test.assertIsEqual(check.passed, true);
        });
      },
      async (): Promise<void> => {
        // Projection switches replace the View, so restore the current view only after restoring its projection.
        // Restore Fix North last; enabling it before the incoming camera is restored could rotate the test view.
        try {
          if (viewer.getProjectionNumber() !== originalProjection) await mapController.setProjection(originalProjection);
          const view = viewer.getView();
          view.padding = originalPadding;
          view.setRotation(originalRotation);
          if (originalResolution !== undefined) view.setResolution(originalResolution);
          if (originalCenter) view.setCenter(originalCenter);
          viewer.map.renderSync();
          await DomHelper.waitForReactIdle();
        } finally {
          mapController.setFixNorth(originalFixNorth);
        }
      }
    );
  }

  /**
   * Tests a pointer, wheel, touch or navbar interaction on the assigned viewer.
   *
   * Each gesture is dispatched on the OpenLayers viewport like a real device would, then checked through the rendered view:
   * a dragged, pinched, wheeled or double-clicked map keeps the geographic point under the pointer stationary, which holds
   * for any rotation or padding. Wheel zoom only works on a focused map and the touch pan scenario needs an unfocused one,
   * so those scenarios must run while this suite owns the page. The incoming view and focus are restored.
   *
   * @param scenario - The interaction to exercise
   * @returns Named observations made before restoring the incoming viewer state
   */
  testMapInteraction(scenario: MapInteractionScenario): Promise<Test<MapInteractionCheck[]>> {
    const viewer = this.getMapViewer();
    const view = viewer.getView();
    const mapId = this.getMapId();

    // Capture the incoming view and focus before test setup changes the camera or dispatches input.
    const context: TypeMapInteractionContext = {
      scenario,
      viewer,
      mapId,
      originalCenter: view.getCenter()?.slice(),
      originalResolution: view.getResolution(),
      originalRotation: view.getRotation(),
      originalFocus: DomHelper.getActiveElement(),
    };

    return this.test(
      `Test map interaction: ${scenario}...`,
      (test): Promise<MapInteractionCheck[]> => {
        // Dispatch directly from the caller while keeping each scenario's gesture implementation isolated.
        if (scenario === 'pan') return this.#runMapPanInteraction(context, test);
        else if (scenario === 'touch-pan') return this.#runMapTouchPanInteraction(context, test);
        else if (scenario === 'scroll-zoom') return this.#runMapScrollZoomInteraction(context, test);
        else if (scenario === 'button-zoom') return MapTester.#runMapButtonZoomInteraction(context, test);
        else if (scenario === 'pinch-zoom') return this.#runMapPinchZoomInteraction(context, test);
        else if (scenario === 'double-click') return this.#runMapDoubleClickInteraction(context, test);
        else if (scenario === 'click-marker') return this.#runMapClickMarkerInteraction(context, test);
        throw new TestError(`Unsupported map interaction scenario: ${scenario}`);
      },
      // Shared assertions interpret each scenario's observations; cleanup restores the captured camera and focus.
      MapTester.#assertMapInteraction.bind(MapTester),
      this.#restoreMapInteraction.bind(this, context)
    );
  }

  /**
   * Tests that switching projection with a vector tile layer loaded emits a warning notification.
   *
   * This test performs the following operations:
   * 1. Adds a vector tile layer (EPSG:3978) to the map
   * 2. Verifies the layer loads and appears in ordered layers
   * 3. Switches projection to 3857
   * 4. Verifies a warning notification about vector tiles was emitted
   * 5. Restores projection to 3978 and removes the layer
   *
   * @returns A promise that resolves with the Test containing the MapViewer instance
   */
  testVectorTileProjectionWarning(): Promise<Test<MapViewer>> {
    let rootLayerPath: string | undefined;
    let layerName = '';

    return this.test<MapViewer>(
      'Test vector tile projection warning on projection switch',
      async (test) => {
        // Ensure the map starts in 3978
        const { currentProjection } = getStoreMapStateJson(this.getMapId());
        if (currentProjection !== 3978) {
          test.addStep('Switching to LCC projection (3978) as precondition...');
          await this.getControllersRegistry().mapController.setProjection(3978);
        }

        // Add the vector tile layer (CBMT)
        const layer = await this.addLayerVectorTilesCBMT(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPath = rootPath;
          },
        });
        layerName = layer.getLayerName();

        // Verify the layer appears in ordered layers
        test.addStep('Verifying the layer is present in ordered layers...');
        const orderedLayersBefore = getStoreLayerOrderedLayerPaths(this.getMapId());
        const layerPresent = orderedLayersBefore.includes(layer.getLayerPath());

        if (!layerPresent) {
          throw new TestError(`Vector tile layer ${layer.getLayerPath()} was not found in ordered layers after adding.`);
        }

        // Switch projection to 3857
        test.addStep('Switching projection to Web Mercator (3857)...');
        await this.getControllersRegistry().mapController.setProjection(3857);

        // Wait for render after projection change
        await this.getMapViewer().waitForRender();

        // Return the map viewer for assertions
        return this.getMapViewer();
      },
      (test, _result) => {
        // Verify a warning notification was emitted about vector tiles
        test.addStep('Verifying warning notification was emitted about vector tiles...');
        const notificationsAfter = getStoreAppNotifications(this.getMapId());

        const expectedMessage = getLocalizedMessage(
          getStoreAppDisplayLanguage(this.getMapId()),
          'warning.layer.vectorTileUnsupportedProjection',
          { layerName }
        );
        const vtWarning = notificationsAfter.find(
          (notification) => notification.notificationType === 'warning' && notification.message === expectedMessage
        );
        Test.assertIsDefined('vtWarning', vtWarning);
      },
      async (test) => {
        // Cleanup: switch back to 3978 and remove the layer
        test.addStep('Restoring projection to LCC (3978)...');
        await this.getControllersRegistry().mapController.setProjection(3978);

        // Clear the fixture even if addition failed after its path was assigned.
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
      }
    );
  }

  /**
   * Exercises delegated scrolling through real controls on the assigned viewer.
   *
   * @param scenario - The viewport regression to exercise
   * @returns The test with preconditions and final browser geometry
   */
  testMapSectionScroll(scenario: TypeScrollScenario): Promise<Test<TypeScrollResult>> {
    const mapId = this.getMapId();
    const root = DomHelper.getGVRootElement(mapId);
    const originalStyle = root.style.cssText;
    const { uiController } = this.getControllersRegistry();
    const originalHeight = getStoreAppHeight(mapId);
    const originalFocus = DomHelper.getActiveElement();
    const restorePanels = this.preserveShortcutPanelState();
    const view = this.getMapViewer().getView();
    const originalCenter = view.getCenter()?.slice();
    const originalResolution = view.getResolution();
    const originalRotation = view.getRotation();

    // Keep the existing root and MapViewer in place. Only disposable sibling spacers provide scroll clearance.
    // Capturing page position before inserting them allows cleanup to restore the host application's layout.
    const originalScroll = { x: window.scrollX, y: window.scrollY };
    const before = document.createElement('div');
    const after = document.createElement('div');
    before.style.height = `${window.innerHeight}px`;
    after.style.height = `${window.innerHeight * 2}px`;

    return this.test(
      `Test map-section scroll - ${scenario}`,
      async (test): Promise<TypeScrollResult> => {
        // The suite holds the page lock because both sibling clearance and window scrolling affect the page.
        // Layers need not be removed: this regression concerns the existing shell, not network/source loading.
        test.addStep('Preparing scroll clearance and resizing the assigned viewer without recreating it...');
        await this.getMapViewer().waitForMapReady();
        root.before(before);
        root.after(after);
        uiController.disableFocusTrap('no-focus');
        uiController.setActiveAppBarTab('legend', false, false);
        uiController.setFooterBarIsOpen(false);

        // Exercise both fitting and oversized layouts through the same resize lifecycle used by applications.
        // Do not call Map.setSize directly: normal resize effects must keep the OpenLayers View size synchronized.
        const height = Math.round(window.innerHeight * (scenario === 'oversized' ? 1.5 : 0.7));

        // Host resize synchronization also measures authored CSS height. Constrain that measurement temporarily,
        // otherwise its observer can overwrite the controller height with the fixture page's fixed 800px CSS rule.
        root.style.minHeight = `${height}px`;
        root.style.maxHeight = `${height}px`;
        uiController.resizeMapHeight(height);
        await DomHelper.waitForReactIdle();

        // Locate the rendered controls and let the initial layout settle before touching anything
        const context = await MapTester.#createScrollContext(test, mapId);

        // Drive the scenario; it records preconditions and measurements on the context
        await MapTester.#runScrollScenario(context, scenario);

        // Return evidence only; every assertion lives in the verification callback
        return { preconditions: context.preconditions, measurements: context.measurements, viewportHeight: window.innerHeight };
      },
      (test, result): void => MapTester.#verifyScroll(test, scenario, result),
      async (): Promise<void> => {
        // Restore panel configuration while the extra clearance still exists; panel restoration can itself scroll.
        // Even a failed setup/assertion must remove both spacers and restore the original viewer geometry.
        try {
          await restorePanels();
        } finally {
          before.remove();
          after.remove();
          root.style.cssText = originalStyle;
          uiController.resizeMapHeight(originalHeight);
          await DomHelper.waitForReactIdle();
          await MapTester.#waitForScrollLayout(root);

          // Resizing can constrain the view. Restore the exact incoming camera only after layout has settled.
          view.setRotation(originalRotation);
          if (originalResolution !== undefined) view.setResolution(originalResolution);
          if (originalCenter) view.setCenter(originalCenter);
          this.getMapViewer().map.renderSync();
          if (originalFocus instanceof HTMLElement && originalFocus.isConnected) originalFocus.focus({ preventScroll: true });
          window.scrollTo({ left: originalScroll.x, top: originalScroll.y, behavior: 'instant' });
        }
      }
    );
  }

  // #endregion PUBLIC METHODS - MAP FUNCTIONS

  // #region PRIVATE METHODS - MEASUREMENT

  /**
   * Gets the projection, longitude/latitude coordinates and geodesic measures of a line or polygon measurement.
   *
   * @param featureId - The measurement feature id
   * @returns The measurement snapshot in the current map projection
   * @throws {TestError} When the feature is neither a line nor a polygon
   */
  #getMeasurementSnapshot(featureId: string): TypeMeasurementSnapshot {
    const projection = this.getMapViewer().getProjection().getCode();
    const geometry = this.getGeometryApi().getGeometry(featureId).getGeometry();

    if (geometry instanceof LineString) {
      return {
        geometryType: 'LineString',
        projection,
        lonLatCoordinates: geometry.clone().transform(projection, Projection.PROJECTION_NAMES.LONLAT).getCoordinates().flat(),
        length: GeoUtilities.getLength(geometry, projection),
      };
    }

    if (geometry instanceof Polygon) {
      return {
        geometryType: 'Polygon',
        projection,
        lonLatCoordinates: geometry.clone().transform(projection, Projection.PROJECTION_NAMES.LONLAT).getCoordinates()[0].flat(),
        length: GeoUtilities.getLength(geometry, projection),
        area: GeoUtilities.getArea(geometry, projection),
      };
    }

    throw new TestError(`Measurement feature ${featureId} is not a line or polygon`);
  }

  // #endregion PRIVATE METHODS - MEASUREMENT

  // #region PRIVATE METHODS - MAP INTERACTION

  /**
   * Prepares the assigned viewer and returns a stable, off-center gesture anchor.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report setup progress
   * @returns The prepared view, map target identity and gesture anchor
   */
  static async #prepareMapInteraction(
    context: TypeMapInteractionContext,
    test: Test<MapInteractionCheck[]>
  ): Promise<TypeMapInteractionFixture> {
    const { viewer, mapId } = context;

    // Let layer and layout setup complete before standardizing the camera for comparable gesture measurements.
    test.addStep('Waiting for the map to be ready and preparing the interaction view...');
    await viewer.waitForMapReady();

    const view = viewer.getView();
    view.cancelAnimations();
    view.setRotation(0);
    view.setZoom(5);
    viewer.map.updateSize();
    viewer.map.renderSync();

    // A non-zero viewport is required for client pixels to map to meaningful geographic coordinates.
    const size = viewer.map.getSize();
    if (!size || size[0] === 0 || size[1] === 0) throw new TestError('Map interaction tests need a rendered, visible map');

    // Keep the anchor away from the view center so center-based zooming cannot pass the pointer-anchor checks.
    const center: Pixel = [size[0] / 2, size[1] / 2];
    const anchor: Pixel = [center[0] + 120, center[1] - 80];
    return { viewer, mapId, view, anchor };
  }

  /**
   * Runs the mouse-pan checklist scenario.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  async #runMapPanInteraction(context: TypeMapInteractionContext, test: Test<MapInteractionCheck[]>): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    return this.#runMapDragInteraction(fixture, test, false);
  }

  /**
   * Runs the unfocused touch-pan checklist scenario.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  async #runMapTouchPanInteraction(context: TypeMapInteractionContext, test: Test<MapInteractionCheck[]>): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    return this.#runMapDragInteraction(fixture, test, true);
  }

  /**
   * Performs a drag using either mouse or touch input and records whether the grabbed point follows the pointer.
   *
   * @param fixture - The prepared map and gesture anchor
   * @param test - The active test used to report gesture progress
   * @param useTouch - Whether to dispatch the drag as a touch gesture
   * @returns The pan observations
   */
  async #runMapDragInteraction(
    fixture: TypeMapInteractionFixture,
    test: Test<MapInteractionCheck[]>,
    useTouch: boolean
  ): Promise<MapInteractionCheck[]> {
    const { viewer, mapId, view, anchor } = fixture;
    const checks: MapInteractionCheck[] = [];

    // Touch-pan intentionally begins with an unfocused target; mouse-pan does not impose that precondition.
    const target = DomHelper.getMapTargetElement(mapId);
    if (!target) throw new TestError('Map target must be mounted');

    if (useTouch) {
      target.blur();
      checks.push({
        label: 'Map is unfocused before the touch drag',
        passed: !target.contains(DomHelper.getActiveElement() ?? null),
      });
    }

    // Capture a geographic point, then verify the drag moves it to the pointer's destination.
    const to: Pixel = [anchor[0] - 150, anchor[1] + 60];
    const grabbed = viewer.map.getCoordinateFromPixel(anchor);
    test.addStep(`Dragging from [${anchor.join(', ')}] to [${to.join(', ')}]...`);
    await this.simulateMapDrag(anchor, to, useTouch ? 'touch' : 'mouse');
    await MapTester.#settleMapInteraction(viewer, view);

    checks.push({
      label: 'The grabbed point follows the pointer',
      passed: MapTester.#getMapInteractionDrift(viewer, grabbed, to) <= 3,
    });
    return checks;
  }

  /**
   * Runs the wheel zoom scenario in both directions and checks zoom anchoring.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  async #runMapScrollZoomInteraction(
    context: TypeMapInteractionContext,
    test: Test<MapInteractionCheck[]>
  ): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    const { viewer, mapId, view, anchor } = fixture;
    const checks: MapInteractionCheck[] = [];

    // OpenLayers accepts wheel input only when the map target owns focus; verify that precondition before dispatch.
    const target = DomHelper.getMapTargetElement(mapId);
    if (!target) throw new TestError('Map target must be mounted');

    const anchored = viewer.map.getCoordinateFromPixel(anchor);
    const initialResolution = MapTester.#getMapInteractionResolution(view);

    // Exercise both wheel directions sequentially so each result is measured after its own animation settles.
    for (const deltaY of [-100, 100]) {
      test.addStep(`Scrolling the wheel by ${deltaY}...`);
      const beforeResolution = MapTester.#getMapInteractionResolution(view);
      target.focus({ preventScroll: true });
      if (DomHelper.getActiveElement() !== target) throw new TestError('Map target must own focus before scrolling');

      this.simulateMapWheel(anchor, deltaY);

      // The reverse wheel input must start only after the first zoom and its debounce have settled.
      // eslint-disable-next-line no-await-in-loop -- Keep each wheel observation isolated from the next gesture.
      await MapTester.#settleMapInteraction(viewer, view);

      const currentResolution = MapTester.#getMapInteractionResolution(view);
      checks.push({
        label: deltaY < 0 ? 'Scrolling up zooms in' : 'Scrolling down zooms out',
        passed: deltaY < 0 ? currentResolution < beforeResolution : currentResolution > beforeResolution,
      });

      if (deltaY < 0) {
        checks.push({
          label: 'Wheel zoom stays anchored to the pointer',
          passed: MapTester.#getMapInteractionDrift(viewer, anchored, anchor) <= 3,
        });
      }
    }

    const finalResolution = MapTester.#getMapInteractionResolution(view);
    checks.push({
      label: 'Zooming in then out returns near the initial zoom',
      passed: Math.abs(finalResolution / initialResolution - 1) < 0.1,
    });
    return checks;
  }

  /**
   * Runs navbar zoom-in and zoom-out controls and checks their half-level steps.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  static async #runMapButtonZoomInteraction(
    context: TypeMapInteractionContext,
    test: Test<MapInteractionCheck[]>
  ): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    const { viewer, mapId, view } = fixture;
    const checks: MapInteractionCheck[] = [];

    // Navbar buttons derive their target zoom from the store; synchronize React with the prepared view first.
    const initialResolution = MapTester.#getMapInteractionResolution(view);
    await DomHelper.waitForReactIdle();

    const zoomButtons = [
      [DomHelper.getButtonZoomIn(mapId), 'zoom in', Math.SQRT1_2],
      [DomHelper.getButtonZoomOut(mapId), 'zoom out', 1],
    ] as const;

    // Verify each button independently after its animation before activating the opposite direction.
    for (const [button, name, expectedRatio] of zoomButtons) {
      if (!button) throw new TestError(`The navbar ${name} button must be rendered`);
      test.addStep(`Clicking the navbar ${name} button...`);
      button.click();

      // The second button's expected result depends on the first button having completed.
      // eslint-disable-next-line no-await-in-loop -- Keep each navbar zoom observation isolated.
      await MapTester.#settleMapInteraction(viewer, view);

      checks.push({
        label: `Navbar ${name} button moves half a zoom level`,
        passed: Math.abs(MapTester.#getMapInteractionResolution(view) / initialResolution - expectedRatio) < 0.02,
      });
    }
    return checks;
  }

  /**
   * Runs spreading and pinching gestures and verifies zoom, anchor and rotation behavior.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  async #runMapPinchZoomInteraction(context: TypeMapInteractionContext, test: Test<MapInteractionCheck[]>): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    const { viewer, view, anchor } = fixture;
    const checks: MapInteractionCheck[] = [];

    // The off-center anchor distinguishes a finger-centered pinch from an incorrect center-based zoom.
    const anchored = viewer.map.getCoordinateFromPixel(anchor);
    const initialRotation = view.getRotation();
    const pinchSpans: [number, number][] = [
      [40, 120],
      [120, 40],
    ];

    // Exercise spreading and pinching back in sequence, checking each resolution after the gesture settles.
    for (const [from, to] of pinchSpans) {
      test.addStep(`Pinching from a ${from * 2}px to a ${to * 2}px finger span...`);
      const beforeResolution = MapTester.#getMapInteractionResolution(view);

      // Each pinch must finish before the reverse span starts.
      // eslint-disable-next-line no-await-in-loop -- Keep the two pinch gestures sequential.
      await this.simulateMapPinch(anchor, from, to);
      // eslint-disable-next-line no-await-in-loop -- Wait for the current pinch before observing or starting the next.
      await MapTester.#settleMapInteraction(viewer, view);

      const currentResolution = MapTester.#getMapInteractionResolution(view);
      checks.push({
        label: to > from ? 'Spreading two fingers zooms in' : 'Pinching two fingers zooms out',
        passed: to > from ? currentResolution < beforeResolution : currentResolution > beforeResolution,
      });
    }

    // OpenLayers rounds the pinch anchor while fingers move; center-based zoom would drift substantially farther.
    checks.push({
      label: 'Pinch zoom stays anchored between the fingers',
      passed: MapTester.#getMapInteractionDrift(viewer, anchored, anchor) <= 15,
    });
    checks.push({
      label: 'A pure pinch does not rotate the map',
      passed: Math.abs(view.getRotation() - initialRotation) < 0.01,
    });
    return checks;
  }

  /**
   * Runs a double-click zoom and verifies its level and pointer anchor.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  async #runMapDoubleClickInteraction(
    context: TypeMapInteractionContext,
    test: Test<MapInteractionCheck[]>
  ): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    const { viewer, view, anchor } = fixture;
    const checks: MapInteractionCheck[] = [];

    // Capture the geographic point before dispatch to verify the zoom animation keeps it under the click location.
    const anchored = viewer.map.getCoordinateFromPixel(anchor);
    const initialResolution = MapTester.#getMapInteractionResolution(view);
    test.addStep(`Double-clicking at [${anchor.join(', ')}]...`);
    await this.simulateMapPointerClicks(anchor, 2);
    await MapTester.#settleMapInteraction(viewer, view);

    checks.push({
      label: 'Double-click zooms in one level',
      passed: Math.abs(MapTester.#getMapInteractionResolution(view) / initialResolution - 0.5) < 0.02,
    });
    checks.push({
      label: 'The double-clicked point stays under the pointer',
      passed: MapTester.#getMapInteractionDrift(viewer, anchored, anchor) <= 3,
    });
    return checks;
  }

  /**
   * Runs a singleclick and verifies the visible marker is aligned with the pointer.
   *
   * @param context - The assigned viewer and incoming state
   * @param test - The active test used to report gesture progress
   * @returns Named observations for the assertion phase
   */
  async #runMapClickMarkerInteraction(
    context: TypeMapInteractionContext,
    test: Test<MapInteractionCheck[]>
  ): Promise<MapInteractionCheck[]> {
    const fixture = await MapTester.#prepareMapInteraction(context, test);
    const { viewer, mapId, anchor } = fixture;
    const checks: MapInteractionCheck[] = [];

    // A prior singleclick may still be pending or debounced; clear that window before measuring this click.
    await GVAbstractTester.waitForMapClickMarkerDebounce();

    // Hide any previous marker so only this dispatched click can produce the element inspected below.
    this.getControllersRegistry().mapController.clickMarkerIconHide();
    await DomHelper.waitForReactIdle();
    test.addStep(`Clicking at [${anchor.join(', ')}]...`);
    await this.simulateMapPointerClicks(anchor, 1);

    // Wait until the marker is visibly rendered before measuring its position.
    const marker = await MapTester.#waitForVisibleClickMarker(mapId);
    viewer.map.renderSync();
    await GVAbstractTester.waitForMapClickMarkerPositioning();

    // The page can scroll after a click, so read the viewport's current client position after the marker appears.
    const rect = viewer.map.getViewport().getBoundingClientRect();
    const icon = marker.querySelector('svg')?.getBoundingClientRect();
    if (!icon) throw new TestError('The click marker must render its icon');

    // The icon's bottom tip should sit just below the pointer, while its center remains horizontally aligned.
    const clientX = rect.left + anchor[0];
    const clientY = rect.top + anchor[1];
    checks.push({
      label: 'Click marker is centered on the pointer horizontally',
      passed: Math.abs(icon.left + icon.width / 2 - clientX) <= 2,
    });
    checks.push({
      label: `Click marker tip is at the pointer vertically (tip ${Math.round(icon.bottom - clientY)}px below it, expected 0-10)`,
      passed: icon.bottom - clientY >= 0 && icon.bottom - clientY <= 10,
    });
    return checks;
  }

  /**
   * Adds each named interaction observation to the test and fails at the first incorrect result.
   *
   * @param test - The active test used to report assertion progress
   * @param checks - Named observations returned by the execution phase
   */
  static #assertMapInteraction(test: Test<MapInteractionCheck[]>, checks: MapInteractionCheck[]): void {
    // Keep individual checks visible in the report so failures identify the specific gesture behavior.
    for (const check of checks) {
      test.addStep(`Verifying ${check.label}...`);
      Test.assertIsEqual(check.passed, true);
    }
  }

  /**
   * Restores the view, click marker and browser focus captured before the interaction test.
   *
   * @param context - The incoming viewer and browser/view state captured before the test
   */
  #restoreMapInteraction(context: TypeMapInteractionContext): void {
    const { viewer, originalRotation, originalResolution, originalCenter, originalFocus } = context;
    const view = viewer.getView();

    // Stop any gesture animation before restoring the incoming camera values.
    view.cancelAnimations();
    view.setRotation(originalRotation);
    if (originalResolution !== undefined) view.setResolution(originalResolution);
    if (originalCenter) view.setCenter(originalCenter);
    viewer.map.renderSync();

    // Remove the test marker and return focus only when its original element still belongs to the page.
    this.getControllersRegistry().mapController.clickMarkerIconHide();
    if (originalFocus instanceof HTMLElement && originalFocus.isConnected) originalFocus.focus({ preventScroll: true });
  }

  /**
   * Waits for the map to finish its gesture animation and renders the settled frame.
   *
   * @param viewer - The map viewer being exercised
   * @param view - The view whose interaction and animation state must settle
   */
  static async #settleMapInteraction(viewer: MapViewer, view: TypeMapInteractionView): Promise<void> {
    // Allow OpenLayers' wheel debounce and gesture animation to begin before checking their state.
    await GVAbstractTester.waitForMapInteractionStart();
    await whenThisThen(MapTester.#isMapInteractionSettled.bind(MapTester, view));
    viewer.map.renderSync();
  }

  /**
   * Reports whether the given view has finished animating and interacting.
   *
   * @param view - The view being observed
   * @returns Whether it is ready for the next gesture
   */
  static #isMapInteractionSettled(view: TypeMapInteractionView): boolean {
    return !view.getAnimating() && !view.getInteracting();
  }

  /**
   * Returns the current resolution, failing explicitly if the view has none.
   *
   * @param view - The view being observed
   * @returns The current map resolution
   */
  static #getMapInteractionResolution(view: TypeMapInteractionView): number {
    const resolution = view.getResolution();
    if (resolution === undefined) throw new TestError('Map interaction tests need a defined view resolution');
    return resolution;
  }

  /**
   * Measures how far a geographic coordinate has moved from its expected pixel position.
   *
   * @param viewer - The map viewer used to convert the coordinate to pixels
   * @param coordinate - The geographic coordinate captured before the gesture
   * @param expected - The pixel position where the coordinate should remain
   * @returns The Euclidean pixel drift, or positive infinity when the coordinate cannot be rendered
   */
  static #getMapInteractionDrift(viewer: MapViewer, coordinate: Coordinate, expected: Pixel): number {
    const rendered = viewer.map.getPixelFromCoordinate(coordinate);
    return rendered ? Math.hypot(rendered[0] - expected[0], rendered[1] - expected[1]) : Number.POSITIVE_INFINITY;
  }

  /**
   * Returns the click marker once it is visibly rendered.
   *
   * @param mapId - The assigned map identifier
   * @returns The visible click marker element
   */
  static async #waitForVisibleClickMarker(mapId: string): Promise<HTMLElement> {
    const marker = await whenThisThen(MapTester.#getVisibleClickMarker.bind(MapTester, mapId));
    if (!marker) throw new TestError('The click marker did not become visible');
    return marker;
  }

  /**
   * Gets the click marker only while its visibility style is set to visible.
   *
   * @param mapId - The assigned map identifier
   * @returns The visible click marker, if it is rendered
   */
  static #getVisibleClickMarker(mapId: string): HTMLElement | undefined {
    const marker = DomHelper.getClickMarker(mapId);
    return marker && window.getComputedStyle(marker).visibility === 'visible' ? marker : undefined;
  }

  // #endregion PRIVATE METHODS - MAP INTERACTION

  // #region PRIVATE METHODS - NORTH INDICATORS

  /**
   * Measures the LCC north-arrow bearing in the prepared view.
   *
   * @param test - The test recording the observation
   * @returns Named bearing checks
   */
  async #checkRotationLccBearing(test: Test): Promise<NorthIndicatorCheck[]> {
    const viewer = this.getMapViewer();
    const checks: NorthIndicatorCheck[] = [];

    // Force OL to recalculate viewport dimensions (needed when the map tab is hidden, e.g., during "Run All Tests")
    // and finish rendering before measuring the angle from the prepared BC view.
    viewer.map.updateSize();
    await viewer.waitForRender();

    // getNorthArrowAngle returns a geographic bearing (0-360, 180 = north up); the arrow's CSS rotation is bearing - 180.
    const bearing = viewer.getNorthArrowAngle();
    const angle = Math.round(bearing - 180);
    test.addStep(`North arrow rotation: ${angle}° (bearing: ${bearing}°)`);

    // Expected north arrow angle over BC in LCC is 33° (±1)
    checks.push({ label: `Programmatic arrow angle ${angle}° is within 1° of 33° over BC`, passed: Math.abs(angle - 33) <= 1 });
    return checks;
  }

  /**
   * Measures rotation and indicator visibility in the polar projection.
   *
   * @param test - The test recording the observations
   * @returns Named polar rotation checks
   */
  async #checkRotationPolar(test: Test): Promise<NorthIndicatorCheck[]> {
    const viewer = this.getMapViewer();
    const { mapController } = this.getControllersRegistry();
    const checks: NorthIndicatorCheck[] = [];

    // Polar views hide the north arrow and flag, so measure the screen-space transform of a vector along
    // the projection's positive X axis instead. Test both rotation directions, not only the zero state.
    for (const rotation of [0.6, -0.5]) {
      test.addStep(`Checking the polar map transform at ${rotation} radians...`);
      mapController.rotate(rotation, false);

      // Wait for map rendering and indicator transitions before sampling pixels and visibility.
      // eslint-disable-next-line no-await-in-loop -- Each rotation requires a completed map render.
      const indicator = await this.#readNorthIndicator();

      // A 100-pixel projected offset gives two distinct points without assuming a particular map resolution.
      // Fail explicitly if the view or its coordinate-to-pixel transform cannot supply usable observations.
      const view = viewer.getView();
      const center = view.getCenter();
      const resolution = view.getResolution();
      if (!center || !resolution) throw new TestError('Polar rotation requires a valid map center and resolution');
      const origin = viewer.map.getPixelFromCoordinate(center);
      const east = viewer.map.getPixelFromCoordinate([center[0] + resolution * 100, center[1]]);
      if (!origin || !east || !origin.every(Number.isFinite) || !east.every(Number.isFinite)) {
        throw new TestError('Polar rotation requires finite rendered map pixels');
      }

      // Compare the normalized pixel vector against (cos(rotation), sin(rotation)). The dot-product
      // threshold checks its direction independently of length; also verify the view and hidden indicators.
      const dx = east[0] - origin[0];
      const dy = east[1] - origin[1];
      const distance = Math.hypot(dx, dy);
      checks.push(
        { label: `Polar view applies ${rotation} radians`, passed: Math.abs(view.getRotation() - rotation) < 0.001 },
        {
          label: `Polar map transform follows ${rotation} radians`,
          passed: distance > 0 && (dx * Math.cos(rotation) + dy * Math.sin(rotation)) / distance > 0.999,
        },
        {
          label: `Polar indicators remain hidden at ${rotation} radians`,
          passed: !indicator.arrowVisible && !indicator.poleCssVisible,
        }
      );
    }
    return checks;
  }

  /**
   * Measures rendered north-arrow direction in LCC or Web Mercator.
   *
   * @param test - The test recording the observations
   * @param scenario - The projection-specific arrow scenario
   * @param projection - The active projection
   * @returns Named arrow checks
   */
  async #checkRotationArrow(
    test: Test,
    scenario: 'lcc-arrow' | 'wm-arrow',
    projection: TypeValidMapProjectionCodes
  ): Promise<NorthIndicatorCheck[]> {
    const { mapController } = this.getControllersRegistry();
    const checks: NorthIndicatorCheck[] = [];

    // Check both directions of rotation rather than allowing a correct zero-angle arrow to mask a regression.
    for (const rotation of [0.6, -0.5]) {
      test.addStep(`Checking the rendered arrow at ${rotation} radians...`);
      mapController.rotate(rotation, false);

      // This helper waits for map rendering, React updates and the arrow's CSS transition before sampling.
      // eslint-disable-next-line no-await-in-loop -- Each direction needs its own completed render and CSS transition.
      const indicator = await this.#readNorthIndicator();

      // LCC is compared with the projected pole pixel. Web Mercator has no finite visible pole direction,
      // so compare its rendered CSS angle with the camera angle using a cosine tolerance.
      checks.push(
        { label: `Arrow is visible at ${rotation} radians`, passed: indicator.arrowVisible },
        {
          label: `Arrow follows ${rotation} radians in EPSG:${projection}`,
          passed:
            scenario === 'lcc-arrow'
              ? indicator.arrowPointsToPole
              : indicator.arrowRotation !== undefined && Math.cos(indicator.arrowRotation - rotation) > 0.999,
        }
      );
    }
    return checks;
  }

  /**
   * Exercises the rotation reset or Fix North panel control.
   *
   * @param test - The test recording the observations
   * @param scenario - The panel control to exercise
   * @param rotationButton - The navbar button opening the panel
   * @param panelInitiallyOpen - Whether the panel was already open
   * @returns Named control checks
   */
  async #checkRotationPanel(
    test: Test,
    scenario: 'reset' | 'fix-north',
    rotationButton: HTMLButtonElement,
    panelInitiallyOpen: boolean
  ): Promise<NorthIndicatorCheck[]> {
    const viewer = this.getMapViewer();
    const { mapController } = this.getControllersRegistry();
    const checks: NorthIndicatorCheck[] = [];

    // Open the real panel only if needed; clicking an already-open toggle would close it. Wait for React
    // to mount the reset button before looking up its associated Fix North switch.
    if (!panelInitiallyOpen) rotationButton.click();
    const reset = await DomHelper.waitForRotationResetButton(this.getMapId());
    const fixNorthSwitch = reset.parentElement?.querySelector<HTMLInputElement>('input[role="switch"]');
    if (!fixNorthSwitch) throw new TestError('LCC rotation panel must contain the Fix North switch');

    // Start from a known nonzero rotation with Fix North off. Wait for the reset button and switch to
    // reflect that state before activating either control, or a stale render could invalidate the test.
    mapController.rotate(0.7, false);
    await whenThisThen((): boolean => !reset.disabled && !fixNorthSwitch.checked);
    checks.push({ label: 'Rotated view enables reset and leaves Fix North off', passed: !reset.disabled && !fixNorthSwitch.checked });
    if (scenario === 'reset') {
      // Activate the real Reset button rather than setting rotation directly; the control is the subject.
      test.addStep('Clicking the rotation reset button...');
      reset.click();

      // Reset animates asynchronously and focuses the slider on the next frame. Require both the completed
      // zero rotation and the disabled button so a transient intermediate frame cannot pass.
      await whenThisThen(
        (): boolean => Math.abs(viewer.getView().getRotation()) < 0.001 && !viewer.getView().getAnimating() && reset.disabled
      );
      checks.push({ label: 'Reset restores zero map rotation', passed: Math.abs(viewer.getView().getRotation()) < 0.001 });
      checks.push({ label: 'Reset is disabled at the default orientation', passed: reset.disabled });
    } else {
      // Activate Fix North from the same rotated baseline; it should correct toward geographic north.
      test.addStep('Enabling Fix North in the rotation panel...');
      fixNorthSwitch.click();

      // The switch triggers an animated correction from the north-arrow hook. Wait for the view to
      // move and settle, then independently compare the projected pole direction with screen-up.
      await whenThisThen(
        (): boolean => fixNorthSwitch.checked && Math.abs(viewer.getView().getRotation() - 0.7) > 0.05 && !viewer.getView().getAnimating()
      );
      const indicator = await this.#readNorthIndicator();

      // Check the switch and reset state, that a correction occurred, and the independently measured
      // pole direction. A nonzero correction alone would not prove that north ended up at screen-up.
      checks.push({ label: 'Fix North is enabled and disables reset', passed: fixNorthSwitch.checked && reset.disabled });
      checks.push({ label: 'Fix North corrects the incoming rotation', passed: Math.abs(viewer.getView().getRotation()) > 0.05 });
      checks.push({ label: 'Projected north is within six degrees of screen-up', passed: indicator.polePointsUp });
    }
    return checks;
  }

  /**
   * Reads actual north indicator visibility and rendered direction after map and UI updates.
   *
   * @returns Pixel-space visibility and arrow-direction observations
   */
  async #readNorthIndicator(): Promise<NorthIndicatorSnapshot> {
    const viewer = this.getMapViewer();
    const mapId = this.getMapId();

    // Let move-end state propagate to React, then allow the arrow's CSS rotation transition to finish.
    // Reading the computed transform before the transition ends could report the previous view's direction.
    await viewer.waitForRender();
    await DomHelper.waitForReactIdle();
    await GVAbstractTester.waitForNorthArrowTransition();

    const target = DomHelper.getMapTargetElement(mapId);
    const pole = DomHelper.getNorthPole(mapId);
    const size = viewer.map.getSize();
    const poleCoordinate = Projection.transformFromLonLat(
      [NORTH_POLE_POSITION_LONLAT[1], NORTH_POLE_POSITION_LONLAT[0]],
      viewer.getProjection()
    );
    if (!target || !pole || !size || !poleCoordinate || size[0] <= 0 || size[1] <= 0) {
      throw new TestError('North indicator checks require a rendered map, pole overlay and nonzero viewport');
    }

    // Use the independently measured pole pixel and viewport rectangle for clipping, rather than the store flag.
    // A visible CSS flag outside the clipped map is not a visible pole marker.
    const pixel = viewer.map.getPixelFromCoordinate(poleCoordinate);
    if (!pixel || !pixel.every(Number.isFinite)) throw new TestError('North pole pixel must be finite');
    const poleInside = pixel[0] >= 0 && pixel[0] <= size[0] && pixel[1] >= 0 && pixel[1] <= size[1];
    const mapRect = target.getBoundingClientRect();
    const poleRect = pole.getBoundingClientRect();
    const poleCssVisible = window.getComputedStyle(pole).visibility === 'visible';
    const poleRendered =
      poleCssVisible &&
      poleRect.width > 0 &&
      poleRect.height > 0 &&
      poleRect.right > mapRect.left &&
      poleRect.left < mapRect.right &&
      poleRect.bottom > mapRect.top &&
      poleRect.top < mapRect.bottom;

    // The SVG points up before CSS rotation. Its transformed up-vector should align with the vector from
    // the viewport center to the pole; this remains valid away from the pole's geographic singularity.
    const arrow = DomHelper.getNorthArrowSVG(mapId)?.parentElement;
    const arrowVisible = !!arrow && window.getComputedStyle(arrow).visibility === 'visible' && arrow.checkVisibility();
    const matrix = arrow ? new DOMMatrixReadOnly(window.getComputedStyle(arrow).transform) : undefined;
    const dx = pixel[0] - size[0] / 2;
    const dy = pixel[1] - size[1] / 2;
    const distance = Math.hypot(dx, dy);
    const arrowPointsToPole = !!matrix && distance > 0 && (matrix.c * -dx + matrix.d * -dy) / distance > 0.995;
    const arrowPointsUp = !!matrix && Math.abs(matrix.c) < 0.01 && matrix.d > 0.999;
    const polePointsUp = distance > 0 && -dy / distance > 0.995;
    const arrowRotation = matrix ? Math.atan2(matrix.b, matrix.a) : undefined;
    return {
      poleInside,
      poleCssVisible,
      poleRendered,
      arrowPresent: !!arrow,
      arrowVisible,
      arrowPointsToPole,
      arrowPointsUp,
      polePointsUp,
      arrowRotation,
    };
  }

  // #endregion PRIVATE METHODS - NORTH INDICATORS

  // #region PRIVATE METHODS - PROJECTIONS

  /**
   * Opens the assigned viewer's projection selector and returns its requested choice.
   *
   * @param projection - The supported destination whose button is required
   * @returns The mounted choice button
   */
  async #openProjectionChoice(projection: TypeValidMapProjectionCodes): Promise<HTMLButtonElement> {
    const mapId = this.getMapId();
    const existing = DomHelper.getGVElementById<HTMLButtonElement>(mapId, `proj-${projection}`);
    if (existing) return existing;
    const button = DomHelper.getGVElementById<HTMLButtonElement>(mapId, 'projection-navbar-button');
    if (!button) throw new TestError('Projection rendering tests require the projection navbar control');
    button.click();
    const choice = await whenThisThen((): HTMLButtonElement | undefined =>
      DomHelper.getGVElementById<HTMLButtonElement>(mapId, `proj-${projection}`)
    );
    if (!choice) throw new TestError(`Projection selector must offer EPSG:${projection}`);
    return choice;
  }

  // #endregion PRIVATE METHODS - PROJECTIONS

  // #region PRIVATE METHODS - NOTIFICATIONS

  /**
   * Settles incoming UI activity and temporarily clears notification history for deterministic fixtures.
   *
   * @returns A promise resolving when the assigned viewer has empty settled history
   */
  async #prepareNotifications(): Promise<void> {
    await this.getMapViewer().waitForMapReady();
    await this.#waitForSnackbarIdle();
    await this.#closeNotifications();
    // An existing panel focus owner can immediately dismiss the notification popover; release it for this fixture.
    this.getControllersRegistry().uiController.disableFocusTrap('no-focus');
    this.getControllersRegistry().uiController.removeAllNotifications();
    await DomHelper.waitForReactIdle();
  }

  /**
   * Waits for the assigned viewer's snackbar queue and rendered popup to finish naturally.
   *
   * @returns A promise resolving when no snackbar remains
   */
  async #waitForSnackbarIdle(): Promise<void> {
    await whenThisThen(
      (): boolean =>
        this.getMapViewer().notifications.snackbarMessageQueue.length === 0 && !DomHelper.getGVElementById(this.getMapId(), 'snackbar')
    );
  }

  /**
   * Waits for a fixture message's persistent repetition count.
   *
   * @param message - The exact fixture text
   * @param count - The expected repetition count
   * @returns A promise resolving when the asynchronous controller/store operation has completed
   */
  async #waitForNotificationCount(message: string, count: number): Promise<void> {
    await whenThisThen((): boolean =>
      getStoreAppNotifications(this.getMapId()).some((entry): boolean => entry.message === message && entry.count === count)
    );
  }

  /**
   * Reads this viewer's visible notification badge count.
   *
   * @returns The numeric badge count, or zero when its empty badge is hidden
   */
  #getNotificationBadgeCount(): number {
    const button = DomHelper.getGVElementById(this.getMapId(), 'appBar-notifications-btn');
    if (!button) throw new TestError('The notification bell must be mounted');
    const badge = button.querySelector<HTMLElement>('.MuiBadge-badge');
    if (!badge) throw new TestError('The notification bell must contain its badge');
    return badge.classList.contains('MuiBadge-invisible') ? 0 : Number(badge.textContent);
  }

  /**
   * Finds rendered fixture rows within the assigned viewer's notification panel.
   *
   * @param panel - The assigned viewer's open panel
   * @param message - The fixture text to find
   * @returns Matching list rows
   */
  #getNotificationRows(panel: HTMLElement, message: string): HTMLElement[] {
    if (!DomHelper.getGVRootElement(this.getMapId()).contains(panel)) {
      throw new TestError('Notification rows must belong to the assigned viewer');
    }
    return [...panel.querySelectorAll<HTMLElement>('li')].filter((row): boolean => row.textContent?.includes(message) === true);
  }

  /**
   * Opens the assigned viewer's notification popover through its bell.
   *
   * @returns The mounted notification panel
   */
  async #openNotifications(): Promise<HTMLElement> {
    const mapId = this.getMapId();
    const existing = DomHelper.getGVElementById(mapId, 'notification-dialog');
    if (existing) return existing;
    const bell = DomHelper.getGVElementById<HTMLButtonElement>(mapId, 'appBar-notifications-btn');
    if (!bell) throw new TestError('The notification bell must be mounted');

    // The popover portal lives in this viewer's shell, so no page-wide dialog lookup is needed.
    bell.click();
    const panel = await whenThisThen((): HTMLElement | undefined => DomHelper.getGVElementById(mapId, 'notification-dialog'));
    if (!panel) throw new TestError('Notification panel did not open');
    await DomHelper.waitForReactIdle();
    return panel;
  }

  /**
   * Closes the assigned viewer's notification popover through its header control.
   *
   * @returns A promise resolving when the popover has unmounted
   */
  async #closeNotifications(): Promise<void> {
    const mapId = this.getMapId();
    if (!DomHelper.getGVElementById(mapId, 'notification-dialog')) return;
    const close = DomHelper.getGVElementById<HTMLButtonElement>(mapId, 'notification-close-button');
    if (!close) throw new TestError('The open notification panel must contain Close');
    close.click();
    await whenThisThen((): boolean => !DomHelper.getGVElementById(mapId, 'notification-dialog'));
  }

  // #endregion PRIVATE METHODS - NOTIFICATIONS

  // #region PRIVATE METHODS - SHARE URL

  /**
   * Opens this viewer's Share button and waits for its body-portal dialog.
   *
   * @param test - The test recording the UI interaction
   * @returns The opened Share dialog
   */
  async #openShareDialog(test: Test): Promise<HTMLElement> {
    const button = DomHelper.getGVElementById<HTMLButtonElement>(this.getMapId(), 'share-button');
    if (!button) throw new TestError('Share URL tests require a data-shared viewer with a mounted Share button');
    test.addStep('Opening the Share dialog through the app-bar button...');

    // Page exclusivity prevents another viewer's identically labelled Share portal from satisfying this wait.
    button.click();
    const dialog = await DomHelper.waitForDomElement(
      '[role="dialog"][aria-labelledby="share-dialog-title"][aria-modal="true"]',
      button.ownerDocument.body
    );
    if (!(dialog instanceof HTMLElement)) throw new TestError('Share must open an HTML dialog');
    return dialog;
  }

  /**
   * Cancels the captured Share dialog and waits for its exit transition.
   *
   * @param dialog - The dialog opened by this test, if opening succeeded
   * @returns A promise resolving when the dialog is removed
   */
  async #closeShareDialog(dialog: HTMLElement | undefined): Promise<void> {
    if (!dialog?.isConnected) return;
    const language = getStoreAppDisplayLanguage(this.getMapId());
    const cancelLabel = getLocalizedMessage(language, 'general.cancel');
    const cancel = [...dialog.querySelectorAll<HTMLButtonElement>('button')].find(
      (button): boolean => button.textContent?.trim() === cancelLabel
    );
    if (!cancel) throw new TestError('Share dialog must contain its localized Cancel button');

    // Wait for removal, not just React idle: the exiting modal still locks scrolling and focus during its transition.
    cancel.click();
    await whenThisThen((): boolean => !dialog.isConnected);
  }

  // #endregion PRIVATE METHODS - SHARE URL

  // #region PRIVATE METHODS - FULLSCREEN VIEW

  /**
   * Captures the current view for fullscreen restoration checks.
   *
   * @returns The view center, resolution and rotation
   */
  #getViewState(): TypeFullscreenViewState {
    const view = this.getMapViewer().getView();
    const center = view.getCenter();
    const resolution = view.getResolution();
    if (!center || resolution === undefined) throw new TestError('The map view center and resolution must be defined.');
    return { center: [...center], resolution, rotation: view.getRotation() };
  }

  /**
   * Simulates a resize without leaving the View's fit viewport at the last DOM-measured size.
   *
   * @param size - The simulated map and view viewport size
   */
  #setMapSize(size: Size): void {
    const { map } = this.getMapViewer();

    // Map.setSize does not update the View viewport; real Map.updateSize updates both.
    map.getView().setViewportSize([...size]);
    map.setSize([...size]);
  }

  // #endregion PRIVATE METHODS - FULLSCREEN VIEW

  // #region PRIVATE METHODS - LANGUAGE

  /**
   * Lists the configured panel labels covered by language-switch checks.
   *
   * @returns Panel identifiers and their hosting containers
   */
  #getLanguagePanels(): { tab: string; container: TypeContainerBox }[] {
    const config = this.getMapViewer().mapFeaturesConfig;
    return [
      ...(config.appBar?.tabs.core ?? [])
        .filter((tab) => ['details', 'legend', 'layers', 'data-table', 'guide', 'geolocator'].includes(tab))
        .map((tab) => ({ tab, container: 'appBar' as const })),
      ...(config.footerBar?.tabs.core ?? [])
        .filter((tab) => ['details', 'legend', 'layers', 'data-table', 'guide'].includes(tab))
        .map((tab) => ({ tab, container: 'footerBar' as const })),
    ];
  }

  /**
   * Lists navigation and app-bar controls in the language inventory.
   *
   * @returns Stable control identifiers paired with their translation keys
   */
  #getLanguageControls(): { suffix: string; key: string }[] {
    return [
      { suffix: 'button-zoom-in', key: 'mapnav.zoomIn' },
      { suffix: 'button-zoom-out', key: 'mapnav.zoomOut' },
      { suffix: 'button-home', key: 'mapnav.home' },
      { suffix: 'button-fullscreen', key: 'mapnav.fullscreen' },
      { suffix: 'appBar-settings-btn', key: 'appbar.settings' },
      { suffix: 'appBar-version-btn', key: 'appbar.version' },
      ...(this.getMapViewer().mapFeaturesConfig.appBar?.tabs.core.includes('export')
        ? [{ suffix: 'appBar-export-modal-btn', key: 'appbar.export' }]
        : []),
    ];
  }

  /**
   * Lists the expected translation keys in the rendered-label inventory's order.
   *
   * @returns Control keys followed by configured panel-title keys
   */
  #getLanguageLabelKeys(): string[] {
    return [
      ...this.#getLanguageControls().map(({ key }) => key),
      ...this.#getLanguagePanels().map(({ tab }) => `${tab === 'data-table' ? 'dataTable' : tab}.title`),
    ];
  }

  /**
   * Reads translated navigation and configured panel labels from the rendered map.
   *
   * @returns Labels in the language inventory's stable order
   */
  #readLanguageLabels(): string[] {
    const mapId = this.getMapId();
    return [
      ...this.#getLanguageControls().map(({ suffix }) => DomHelper.getGVElementById(mapId, suffix)?.getAttribute('aria-label') ?? ''),
      ...this.#getLanguagePanels().map(({ tab, container }) => DomHelper.getTabLabel(mapId, tab, container) ?? ''),
    ];
  }

  /**
   * Opens and reads each inventory button's tooltip, closing it before the next hover.
   *
   * @returns Rendered tooltip text in control-inventory order
   */
  async #readLanguageTooltips(): Promise<string[]> {
    const texts: string[] = [];
    for (const { suffix } of this.#getLanguageControls()) {
      const button = DomHelper.getGVElementById(this.getMapId(), suffix);
      if (!button) throw new Error(`Language inventory button '${suffix}' is not rendered`);
      try {
        // eslint-disable-next-line no-await-in-loop -- Tooltips share a portal and must be opened one at a time.
        const tooltip = await DomHelper.waitForButtonTooltip(button);
        texts.push(tooltip.textContent?.trim() ?? '');
      } finally {
        DomHelper.endButtonHover(button);
      }
    }
    return texts;
  }

  // #endregion PRIVATE METHODS - LANGUAGE

  // #region PRIVATE METHODS - GEOLOCATOR SEARCH

  /**
   * Checks consecutive result tab stops and forward/reverse Tab handling without selecting a location.
   *
   * @returns Tab-order and focus observations
   */
  #checkGeolocatorResultTabOrder(): boolean[] {
    const mapId = this.getMapId();
    const panel = DomHelper.getAppBarPanel(mapId, 'geolocator');
    const results = DomHelper.getGeolocatorResults(mapId);
    if (!panel || results.length < 2) throw new TestError('Keyboard navigation requires a panel and at least two live results');
    const tabOrder = DomHelper.getGVVisibleTabbable(mapId, panel);
    const firstIndex = tabOrder.indexOf(results[0]);
    const observations = results.map((result, index): boolean => firstIndex >= 0 && tabOrder[firstIndex + index] === result);
    results[0].focus();

    // Native Tab movement cannot be triggered by dispatchEvent; check handlers and emulate the browser's default step.
    [false, true].forEach((shiftKey): void => {
      const active = DomHelper.getActiveElementWithinMap(mapId);
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
      const next = tabOrder[firstIndex + (shiftKey ? 0 : 1)];
      if (active?.dispatchEvent(event)) next?.focus();
      observations.push(!event.defaultPrevented, DomHelper.getActiveElementWithinMap(mapId) === results[shiftKey ? 0 : 1]);
    });
    return observations;
  }

  /**
   * Reads accessible result labels without depending on responsive text truncation.
   *
   * @returns The rendered location, province, and category labels
   */
  #readGeolocatorLabels(): string[] {
    return DomHelper.getGeolocatorResults(this.getMapId()).map((result): string => result.getAttribute('aria-label') ?? '');
  }

  /**
   * Rejects service failures rather than accepting them as empty search results.
   */
  #checkGeolocatorService(): void {
    const message = getLocalizedMessage(getStoreAppDisplayLanguage(this.getMapId()), 'error.geolocator.noService');
    if (DomHelper.getGeolocatorResultsRegion(this.getMapId())?.textContent?.includes(message)) {
      throw new TestError(`The live Geolocator service failed: ${message}`);
    }
  }

  /**
   * Searches through the real input and waits for loading to start and finish.
   *
   * @param test - The test recording the request
   * @param term - The search input
   * @returns Rendered result labels after the request finishes
   */
  async #searchGeolocator(test: Test, term: string): Promise<string[]> {
    await this.getMapViewer().waitForMapReady();
    await this.toggleAppbarTab(test, 'geolocator', true);
    const input = DomHelper.getGeolocatorInput(this.getMapId());
    if (!input) throw new TestError('The Geolocator input is not rendered');

    // The hook also requests data on mount and language changes; finish that request before starting this one.
    await DomHelper.waitForReactIdle();
    await DomHelper.waitForGeolocatorLoading(this.getMapId(), false);

    // Clear previous filters/results before observing a new debounced request.
    DomHelper.setInputValue(input, '');
    await DomHelper.waitForReactIdle();
    test.addStep(`Searching the live Geolocator for '${term}' and observing its loading indicator...`);
    DomHelper.setInputValue(input, term);
    await DomHelper.waitForGeolocatorLoading(this.getMapId(), true);
    await DomHelper.waitForGeolocatorLoading(this.getMapId(), false);
    await DomHelper.waitForReactIdle();
    this.#checkGeolocatorService();
    return this.#readGeolocatorLabels();
  }

  /**
   * Preserves search input, filters, display language, and panel navigation for cleanup.
   *
   * @returns Cleanup that restores the incoming search and navigation state
   */
  #preserveGeolocatorState(): () => Promise<void> {
    const mapId = this.getMapId();
    const language = getStoreAppDisplayLanguage(mapId);
    const search = DomHelper.getGeolocatorInput(mapId)?.value ?? '';
    const filters = DomHelper.getGeolocatorFilterValues(mapId);
    const restorePanels = this.preserveShortcutPanelState();
    return async (): Promise<void> => {
      try {
        const languageChanged = getStoreAppDisplayLanguage(mapId) !== language;
        const previousLabels = this.#readGeolocatorLabels();
        await this.getMapViewer().setLanguage(language);

        // Observe the refreshed data rather than a progress bar that a cached response can finish before we inspect it.
        if (languageChanged && previousLabels.length > 0) {
          await DomHelper.waitForGeolocatorResultsChanged(mapId, previousLabels);
        }
        await DomHelper.waitForReactIdle();
        await DomHelper.waitForGeolocatorLoading(mapId, false);
        const restoredInput = DomHelper.getGeolocatorInput(mapId);
        if (!restoredInput) throw new TestError('The Geolocator input is missing during cleanup');
        DomHelper.setInputValue(restoredInput, '');
        await DomHelper.waitForReactIdle();
        DomHelper.setInputValue(restoredInput, search);
        if (search.length >= 3) {
          await DomHelper.waitForGeolocatorLoading(mapId, true);
          await DomHelper.waitForGeolocatorLoading(mapId, false);
          await DomHelper.waitForReactIdle();
          this.#checkGeolocatorService();
          if (filters[0]) {
            await DomHelper.openGeolocatorFilter(mapId, 0);
            await DomHelper.selectGeolocatorFilterOption(mapId, filters[0]);
          }
          if (filters[1]) {
            await DomHelper.openGeolocatorFilter(mapId, 1);
            await DomHelper.selectGeolocatorFilterOption(mapId, filters[1]);
          }
        }
      } finally {
        await restorePanels();
      }
    };
  }

  // #endregion PRIVATE METHODS - GEOLOCATOR SEARCH

  // #region STATIC PRIVATE METHODS - MAP SECTION SCROLL

  /**
   * Resolves the rendered controls once the viewer shell is ready.
   *
   * @param test - The running test, used to record steps
   * @param mapId - The assigned viewer ID
   * @returns A promise that resolves with the controls and empty evidence collections
   */
  static async #createScrollContext(test: Test, mapId: string): Promise<TypeScrollContext> {
    // The app-bar button only exists once the shell has rendered, so it doubles as the readiness signal
    const button = await DomHelper.waitForLegendPanelButton(mapId, 'appBar', TestConstants.UI_SCROLL_TIMEOUT_MS);

    // Fail fast with a clear message if any control is missing, rather than a null error mid-scenario
    const section = MapTester.#requireElement(mapId, 'map');
    const info = MapTester.#requireElement(mapId, 'mapInfo');
    const footer = MapTester.#requireElement(mapId, 'tabsContainer');

    // Measurements taken before the initial layout settles would be unstable
    await MapTester.#waitForScrollLayout(section);

    // Baseline preconditions: the map-info bar belongs to the section and the section is actually rendered
    const preconditions: boolean[] = [section.contains(info), section.getBoundingClientRect().height > 0];
    return { test, mapId, section, info, button, footer, preconditions, measurements: [] };
  }

  /**
   * Runs the scroll sequence matching the scenario.
   *
   * @param context - The rendered controls and evidence collections
   * @param scenario - The viewport regression to exercise
   * @returns A promise that resolves once the sequence has finished
   */
  static async #runScrollScenario(context: TypeScrollContext, scenario: TypeScrollScenario): Promise<void> {
    switch (scenario) {
      case 'partial':
        await MapTester.#runPartialScroll(context);
        break;
      case 'transitions':
        await MapTester.#runTransitionsScroll(context);
        break;
      case 'visible':
        await MapTester.#runVisibleScroll(context);
        break;
      default:
        // 'oversized'
        await MapTester.#runOversizedScroll(context);
    }
  }

  /**
   * Runs the partial scenario: a section shorter than the viewport with its map-info bar clipped below the fold.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the sequence has finished
   */
  static async #runPartialScroll(context: TypeScrollContext): Promise<void> {
    const { test, section, info, button, preconditions } = context;
    const { height } = section.getBoundingClientRect();

    // Push the section down so its top is on screen while the map-info bar at its bottom falls below the viewport
    await MapTester.#positionSection(context, window.innerHeight - height + 40);
    const buttonRect = button.getBoundingClientRect();
    preconditions.push(
      // The section must fit the viewport, otherwise this would be the oversized case
      height < window.innerHeight,
      // The app-bar button must be on screen so the click is a plausible user action
      buttonRect.top >= 0 && buttonRect.bottom <= window.innerHeight,
      // The map-info bar must be clipped, which is the condition the delegated scroll has to repair
      info.getBoundingClientRect().bottom > window.innerHeight
    );

    test.addStep('Activating a visible app-bar button with map-info clipped below the viewport...');

    // First click opens the panel and second closes it; the page must not move between the two activations
    await MapTester.#activateAppBar(context);
    await MapTester.#activateAppBar(context);

    // Clip the top of the section instead and activate again to cover the opposite edge
    await MapTester.#positionSection(context, -40);
    await MapTester.#activateAppBar(context);
  }

  /**
   * Runs the transitions scenario: footer tab, app bar from the footer view, then the map-info bar.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the sequence has finished
   */
  static async #runTransitionsScroll(context: TypeScrollContext): Promise<void> {
    const { test, section, footer, preconditions } = context;

    // Footer first: its tab scrolls the footer into view and leaves the map section clipped above
    await MapTester.#activateFooterTab(context);

    // Activate the app bar from that clipped position, which the delegated scroll must repair
    await MapTester.#activateAppBarFromClosed(context);

    test.addStep('Returning from the footer-view position through the app bar...');

    // Scroll until the section's bottom edge reaches the viewport top, i.e. the footer-view position
    await MapTester.#positionSection(context, -section.getBoundingClientRect().height);

    // The footer must still be on screen, otherwise this is not the footer-view position
    preconditions.push(footer.getBoundingClientRect().top >= -TestConstants.UI_SCROLL_TOLERANCE_PX);
    await MapTester.#activateAppBarFromClosed(context);

    // Last transition: the map-info bar while the map is clipped at the top
    await MapTester.#activateMapInfo(context);
  }

  /**
   * Runs the visible scenario: a section already fully on screen must not be moved.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the sequence has finished
   */
  static async #runVisibleScroll(context: TypeScrollContext): Promise<void> {
    const { section, info, preconditions, measurements } = context;

    // Place the whole section comfortably inside the viewport
    await MapTester.#positionSection(context, 60);

    // Baseline taken before any activation so the later measurements can be compared with an untouched page
    measurements.push(MapTester.#measureScroll(section, info));

    // Both edges of the section must be on screen, otherwise nothing proves the "no unnecessary scroll" behavior
    preconditions.push(measurements[0].top >= 0, measurements[0].bottom <= window.innerHeight);

    // Open then close the panel; the page must stay where it is
    await MapTester.#activateAppBar(context);
    await MapTester.#activateAppBar(context);
  }

  /**
   * Runs the oversized scenario: a section taller than the viewport is aligned to its top edge.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the sequence has finished
   */
  static async #runOversizedScroll(context: TypeScrollContext): Promise<void> {
    const { section, preconditions } = context;

    // Start slightly below the top so the delegated scroll has something to correct
    await MapTester.#positionSection(context, 40);

    // The section must really be taller than the viewport, otherwise it could not exercise the oversized path
    preconditions.push(section.getBoundingClientRect().height > window.innerHeight);

    // Open then close the panel; the top alignment must be stable across both activations
    await MapTester.#activateAppBar(context);
    await MapTester.#activateAppBar(context);
  }

  /**
   * Activates the layers footer tab while the footer sits inside the scroll helper's top clearance.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the footer has settled
   */
  static async #activateFooterTab(context: TypeScrollContext): Promise<void> {
    const { test, mapId, section, footer, preconditions } = context;
    // The footer header click uses the same gap as the map section top gap
    const helperOffset = PAGE_SCROLL_GAP_PX;

    // Keep the footer control visible but inside the helper's top clearance
    await MapTester.#positionSection(context, helperOffset / 2 - section.getBoundingClientRect().height);
    test.addStep('Activating a footer tab through its delegated click path...');
    const initialFooterRect = footer.getBoundingClientRect();

    // The footer must start inside the clearance zone, otherwise the activation would have nothing to scroll
    preconditions.push(initialFooterRect.top >= 0 && initialFooterRect.top < helperOffset);

    // Click the real tab so the delegated click handler, not a direct scroll call, performs the scroll
    MapTester.#requireElement(mapId, 'tab-layers').click();
    await MapTester.#waitForScrollLayout(footer);

    // Log the final footer bounds so a failed alignment check can be diagnosed from the report
    const footerRect = footer.getBoundingClientRect();
    test.addStep(`Footer bounds after activation: top=${footerRect.top}, bottom=${footerRect.bottom}, viewport=${window.innerHeight}`);

    // The helper must leave the footer's bottom edge at the viewport bottom minus its clearance
    preconditions.push(Math.abs(footerRect.bottom - (window.innerHeight - helperOffset)) <= TestConstants.UI_SCROLL_TOLERANCE_PX);
  }

  /**
   * Activates the map-info bar while the map is clipped at the top.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the geometry has been recorded
   */
  static async #activateMapInfo(context: TypeScrollContext): Promise<void> {
    const { test, section, info, preconditions, measurements } = context;

    test.addStep('Activating the map-info bar while the map is clipped at the top...');

    // Clip the top of the section; the bar itself stays on screen below it
    await MapTester.#positionSection(context, -40);

    // The bar must be fully visible, otherwise the click would not be the on-screen user action under test
    const infoRect = info.getBoundingClientRect();
    preconditions.push(infoRect.top >= 0 && infoRect.bottom <= window.innerHeight);

    // Map-info buttons (expand, attribution, position, scale) stop propagation by design; click the bar itself
    info.click();
    await MapTester.#waitForScrollLayout(section);
    measurements.push(MapTester.#measureScroll(section, info));
  }

  /**
   * Positions the section without smooth scrolling, then waits for browser layout.
   *
   * @param context - The rendered controls and evidence collections
   * @param top - Desired viewport top of the section
   * @returns A promise that resolves once the section layout has settled
   */
  static async #positionSection(context: TypeScrollContext, top: number): Promise<void> {
    const { section } = context;

    // Instant rather than smooth, so the next measurement is never taken mid-animation
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - top, behavior: 'instant' });
    await MapTester.#waitForScrollLayout(section);
  }

  /**
   * Activates the delegated app-bar callback and records the settled map geometry.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the geometry has been recorded
   */
  static async #activateAppBar(context: TypeScrollContext): Promise<void> {
    const { section, info, button, measurements } = context;

    // A real click exercises the delegated handler exactly as a user would
    button.click();

    // Measure only after scrolling and layout have settled, or the reading would be transient
    await MapTester.#waitForScrollLayout(section);
    measurements.push(MapTester.#measureScroll(section, info));
  }

  /**
   * Opens the app-bar panel from a clipped section, then closes it while the section is visible.
   *
   * @param context - The rendered controls and evidence collections
   * @returns A promise that resolves once the panel is closed and the section has settled
   */
  static async #activateAppBarFromClosed(context: TypeScrollContext): Promise<void> {
    const { section, button } = context;

    // Open the panel and record the geometry the delegated scroll produced
    await MapTester.#activateAppBar(context);

    // Close it again while the section is visible: closing restores focus to the toggle, and doing it
    // off-screen would let the browser's focus scroll re-center the button and override the scroll under test
    button.click();
    await MapTester.#waitForScrollLayout(section);
  }

  /**
   * Asserts the scenario preconditions, every recorded measurement and repeated-activation stability.
   *
   * @param test - The running test, used to record steps
   * @param scenario - The viewport regression that was exercised
   * @param result - The evidence returned by the scenario
   */
  static #verifyScroll(test: Test, scenario: TypeScrollScenario, result: TypeScrollResult): void {
    test.addStep('Verifying setup preconditions, final bounds and repeated-activation stability...');

    // A failed precondition means the fixture was not in the intended state, so fail before judging the geometry
    result.preconditions.forEach((condition, index): void => {
      if (!condition) Test.assertFail(`Scroll scenario "${scenario}" setup/transition check ${index + 1} failed.`);
    });

    // Every recorded measurement must satisfy the scenario's geometry rules
    result.measurements.forEach((measurement, index): void => {
      test.addStep(`Activation ${index + 1}: ${JSON.stringify(measurement)}, viewport=${result.viewportHeight}`);
      MapTester.#assertScrollMeasurement(scenario, measurement, result.viewportHeight);
    });

    // The second activation must not move the page; the transitions scenario scrolls between activations on purpose
    if (scenario !== 'transitions') {
      Test.assertIsEqualWithinTolerance(
        result.measurements[1].scrollY,
        result.measurements[0].scrollY,
        TestConstants.UI_SCROLL_TOLERANCE_PX
      );
    }
  }

  /**
   * Asserts one measurement against the geometry expected for the scenario.
   *
   * @param scenario - The viewport regression that was exercised
   * @param measurement - The geometry captured after an activation
   * @param viewportHeight - The viewport height when the test ran
   */
  static #assertScrollMeasurement(scenario: TypeScrollScenario, measurement: TypeScrollMeasurement, viewportHeight: number): void {
    const tolerance = TestConstants.UI_SCROLL_TOLERANCE_PX;
    const gap = PAGE_SCROLL_GAP_PX;

    // A section taller than the viewport cannot fit, so it is aligned with its top at the standard gap and nothing else applies
    if (scenario === 'oversized') {
      Test.assertIsEqualWithinTolerance(measurement.top, gap, tolerance);
      return;
    }

    // A section that was already visible keeps its position, so only the clipped scenarios assert an exact top offset
    if (scenario !== 'visible') {
      // The top lands at the standard gap, or at the remaining space when gap plus section height would overflow the viewport
      const expectedOffset = Math.min(gap, viewportHeight - (measurement.bottom - measurement.top));
      Test.assertIsEqualWithinTolerance(measurement.top, expectedOffset, tolerance);
    }

    // The whole section must end up inside the viewport...
    Test.assertIsEqual(measurement.top >= -tolerance, true);
    Test.assertIsEqual(measurement.bottom <= viewportHeight + tolerance, true);

    // ...and so must the map-info bar, which is the control that used to be clipped
    Test.assertIsEqual(measurement.infoTop >= -tolerance, true);
    Test.assertIsEqual(measurement.infoBottom <= viewportHeight + tolerance, true);
  }

  /**
   * Gets a required fixture element or fails explicitly when setup is incomplete.
   *
   * @param mapId - The isolated viewer ID
   * @param suffix - The element ID suffix
   * @returns The rendered element
   */
  static #requireElement(mapId: string, suffix: string): HTMLElement {
    const element = DomHelper.getGVElementById(mapId, suffix);
    if (!element) throw new Error(`Scroll fixture element not found: ${mapId}-${suffix}`);
    return element;
  }

  /**
   * Waits for page scrolling and the measured element's layout to remain stable, with a bounded timeout.
   *
   * @param element - The element whose geometry must settle
   * @returns A promise resolving after scrolling and layout settle
   */
  static async #waitForScrollLayout(element: HTMLElement): Promise<void> {
    let previous = '';
    let stableSince = performance.now();
    await whenThisThen(
      (): boolean => {
        const rect = element.getBoundingClientRect();
        const current = `${window.scrollY},${rect.top},${rect.height}`;
        if (current !== previous) {
          previous = current;
          stableSince = performance.now();
        }
        return performance.now() - stableSince >= TestConstants.UI_SCROLL_SETTLE_MS;
      },
      TestConstants.UI_SCROLL_TIMEOUT_MS,
      50
    );
  }

  /**
   * Captures the map section and map-info viewport bounds after an activation.
   *
   * @param section - The complete map section
   * @param info - The map-info bar contained in the section
   * @returns Geometry and page scroll measurements
   */
  static #measureScroll(section: HTMLElement, info: HTMLElement): TypeScrollMeasurement {
    const rect = section.getBoundingClientRect();
    const infoRect = info.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom, infoTop: infoRect.top, infoBottom: infoRect.bottom, scrollY: window.scrollY };
  }

  /**
   * Updates the test-local fullscreen element before notifying fullscreen listeners.
   *
   * @param state - The state read by the mocked fullscreen API
   * @param fullscreenElement - The element entering fullscreen, or null when exiting
   */
  static #dispatchFullscreenChange(state: { element: Element | null }, fullscreenElement: Element | null): void {
    const fullscreenState = state;
    fullscreenState.element = fullscreenElement;
    document.dispatchEvent(new Event('fullscreenchange'));
  }
}

// #endregion STATIC PRIVATE METHODS - MAP SECTION SCROLL

// #region TYPES AND INTERFACES

/** Geometry types supported by the reprojection measurement test. */
type TypeMeasurementGeometry = 'LineString' | 'Polygon';

/** Common measurement data captured in one map projection. */
type TypeMeasurementSnapshotBase = {
  /** The map projection code when the snapshot was taken. */
  projection: string;
  /** The flattened geometry coordinates, transformed to longitude/latitude. */
  lonLatCoordinates: number[];
  /** The geodesic length, in meters (the polygon perimeter for polygons). */
  length: number;
};

/** Geodesic measurements for a line snapshot. */
type TypeLineMeasurementSnapshot = TypeMeasurementSnapshotBase & {
  geometryType: 'LineString';
};

/** Geodesic measurements for a polygon snapshot. */
type TypePolygonMeasurementSnapshot = TypeMeasurementSnapshotBase & {
  geometryType: 'Polygon';
  /** The geodesic area, in square meters. */
  area: number;
};

/** Discriminated measurement snapshot: area is available only for polygons. */
type TypeMeasurementSnapshot = TypeLineMeasurementSnapshot | TypePolygonMeasurementSnapshot;

/** Measurement snapshots around a projection switch. */
type TypeMeasurementReprojectionResult = {
  /** Snapshot in the initial projection. */
  initial: TypeMeasurementSnapshot;
  /** Snapshot after switching to the second projection. */
  switched: TypeMeasurementSnapshot;
  /** Snapshot after switching back to the initial projection. */
  restored: TypeMeasurementSnapshot;
  /** Whether the active measurement sketch stopped on the first switch. */
  isSketchStopped: boolean;
};

/** Supported notification-panel checklist scenarios. */
type NotificationPanelScenario = 'badge' | 'open' | 'stacking' | 'remove' | 'remove-all' | 'persistence';

/** A named observation verified in the test assertion callback. */
type NotificationCheck = { label: string; passed: boolean };

/** Raw observations of transient delivery and the persistent notification row. */
type NotificationMessageResult = {
  popup: { text: string | null; classes: string[]; bottom: string } | undefined;
  openCount: number;
  queueLength: number;
  snackbarPresent: boolean;
  rowCount: number;
  iconId: string | null | undefined;
  iconClasses: string[];
};

/** A named observation from a north pole and arrow scenario. */
type NorthIndicatorCheck = { label: string; passed: boolean };

/** Map interaction checklist scenarios. */
type MapInteractionScenario = 'pan' | 'touch-pan' | 'scroll-zoom' | 'button-zoom' | 'pinch-zoom' | 'double-click' | 'click-marker';

/** A named observation from a map interaction scenario. */
type MapInteractionCheck = { label: string; passed: boolean };

/** Incoming state needed to run a map interaction and restore the assigned viewer afterward. */
type TypeMapInteractionContext = {
  scenario: MapInteractionScenario;
  viewer: MapViewer;
  mapId: string;
  originalCenter: Coordinate | undefined;
  originalResolution: number | undefined;
  originalRotation: number;
  originalFocus: ReturnType<typeof DomHelper.getActiveElement>;
};

/** OpenLayers view type used by the interaction-specific helpers. */
type TypeMapInteractionView = ReturnType<MapViewer['getView']>;

/** Prepared viewer geometry shared by the independent interaction-scenario methods. */
type TypeMapInteractionFixture = {
  viewer: MapViewer;
  mapId: string;
  view: TypeMapInteractionView;
  anchor: Pixel;
};

/** Map rotation checklist scenarios. */
type MapRotationScenario = 'lcc-bearing' | 'lcc-arrow' | 'wm-arrow' | 'polar-rotation' | 'reset' | 'fix-north';

/** Rendered north indicator observations for a completed map view. */
type NorthIndicatorSnapshot = {
  poleInside: boolean;
  poleCssVisible: boolean;
  poleRendered: boolean;
  arrowPresent: boolean;
  arrowVisible: boolean;
  arrowPointsToPole: boolean;
  arrowPointsUp: boolean;
  polePointsUp: boolean;
  arrowRotation: number | undefined;
};

/** Projection selection and actual feature-rendering observations captured before restoration. */
type ProjectionRenderingCheck = { label: string; passed: boolean };

/** Host sharing configuration and rendered button observations. */
type ShareButtonResult = { attribute: boolean; sharedMode: boolean; button: boolean };

/** Rendered Share URL and independently captured view, basemap and layer expectations. */
type ShareUrlResult = {
  url: string;
  readonly: boolean;
  modal: boolean;
  origin: string;
  pathname: string;
  projection: string;
  zoom: number;
  center: Coordinate;
  basemap: string;
  expectedKeys: string[];
  fixtureRoot?: string;
};

/** Supported live Geolocator search input variants. */
type GeolocatorSearchScenario = 'name' | 'postal' | 'coordinates' | 'address' | 'nts';

/** Live result labels and the shared search-term normalization output. */
type GeolocatorSearchResult = { labels: string[]; normalizedTerm: string };

/** Rendered empty-result message and its localized expectation. */
type GeolocatorEmptyResult = { text: string; count: number; expected: string };

/** Live filter and translated result observations. */
type GeolocatorFiltersResult = {
  baseline: string[];
  province: string;
  provinceLabels: string[];
  category: string;
  categoryLabels: string[];
  frenchLabels: string[];
  provinces: string[];
  categories: string[];
  frenchProvinces: string[];
  frenchCategories: string[];
  frenchControls: string;
};

/** Completed Geolocator selection and map-fit observations. */
type GeolocatorZoomResult = {
  navigation: boolean[];
  event: GeolocatorSearchEvent;
  pixels: Coordinate[];
  size: Size;
  resolution: number | undefined;
  originalResolution: number | undefined;
};

/** Rendered UI observations for a directional language switch. */
type LanguageSwitchUIResult = {
  before: string[];
  after: string[];
  expected: string[];
  language: TypeDisplayLanguage;
  sourceTooltips: string[];
  tooltips: string[];
  expectedTooltips: string[];
};

/** A panel whose Guide access is covered by the map-functions suite. */
type GuideSourcePanel = 'legend' | 'layers' | 'data-table' | 'details';

/** Whether Guide content rendered after opening it from one panel. */
type GuideAccessObservation = {
  panelId: GuideSourcePanel;
  hasContent: boolean;
};

/** Guide access and persistence observations across the configured panels. */
type GuideAccessResult = {
  accessResults: GuideAccessObservation[];
  guidePersisted: boolean;
};

/** Crosshair activation and drawing observations from a rendered view. */
interface TypeCrosshairCoordinateResult {
  /** Crosshair SVG center in map pixels. */
  pixel: Coordinate;
  /** Full viewport center, independent of view padding. */
  viewportCenter: Coordinate;
  /** Pointer position immediately after keyboard activation. */
  pointer: TypeMapMouseInfo | undefined;
  /** Coordinate expected under the rendered crosshair. */
  expected: Coordinate;
  /** Coordinate at the full viewport center, which the keyboard position must resolve to. */
  expectedCenter: Coordinate;
  /** Expected longitude/latitude at that coordinate. */
  expectedLonLat: Coordinate;
  /** Position converted by the controller. */
  position: TypeMapMouseInfo | undefined;
  /** Coordinates submitted by Enter and Space, converted back to pixels. */
  drawnPixels: (Coordinate | null)[];
  /** Whether both keyboard events were handled. */
  prevented: boolean[];
}

/** The center, resolution and rotation of a map view. */
type TypeFullscreenViewState = {
  /** The view center. */
  center: Coordinate;
  /** The view resolution. */
  resolution: number;
  /** The view rotation in radians. */
  rotation: number;
};

/** The view states observed across fullscreen exit scenarios. */
type TypeFullscreenViewRestorationResult = {
  /** The view before entering fullscreen. */
  initial: TypeFullscreenViewState;
  /** The view after exiting by the fullscreen button without interaction. */
  afterButtonExit: TypeFullscreenViewState;
  /** The view after an Esc-style fullscreenchange without interaction. */
  afterEscExit: TypeFullscreenViewState;
  /** The view changed by the test while fullscreen. */
  expectedInteractiveView: TypeFullscreenViewState;
  /** The view after exiting fullscreen following interaction. */
  afterInteractiveExit: TypeFullscreenViewState;
  /** The view after an interaction followed by a fullscreen size change, just before exiting. */
  expectedInteractiveResizeView: TypeFullscreenViewState;
  /** The view after exiting fullscreen following an interaction and a later size change. */
  afterInteractiveResizeExit: TypeFullscreenViewState;
  /** Whether a rejected fullscreen request restored the inactive state. */
  rejectedRequestIsInactive: boolean;
};

/** Isolated viewer scrolling regressions, scheduled sequentially by the UI suite. */
type TypeScrollScenario = 'partial' | 'transitions' | 'visible' | 'oversized';

/** Browser geometry captured after a real control activation. */
type TypeScrollMeasurement = { top: number; bottom: number; infoTop: number; infoBottom: number; scrollY: number };

/** Setup preconditions and geometry returned for assertion-only verification. */
type TypeScrollResult = { preconditions: boolean[]; measurements: TypeScrollMeasurement[]; viewportHeight: number };

/** Rendered fixture controls plus the evidence a scroll scenario accumulates while it runs. */
type TypeScrollContext = {
  test: Test;
  mapId: string;
  section: HTMLElement;
  info: HTMLElement;
  button: HTMLElement;
  footer: HTMLElement;
  preconditions: boolean[];
  measurements: TypeScrollMeasurement[];
};

// #endregion TYPES AND INTERFACES
