import { Test } from '../core/test';
import { GVAbstractTester } from './abstract-gv-tester';
import {
  getStoreSwiperInteractive,
  getStoreSwiperLayerPaths,
  getStoreSwiperLayerSides,
  getStoreSwiperOrientation,
  getStoreSwiperPosition,
} from 'geoview-core/core/stores/states/swiper-state';
import type { SwipeSide, TypeSwiperLayerEntry } from 'geoview-core/core/stores/states/swiper-state';
import { getStoreLayerSelectedLayerPath, setStoreLayerSelectedLayersTabLayer } from 'geoview-core/core/stores/states/layer-state';
import { getStoreUIActiveFooterBarTab } from 'geoview-core/core/stores/states/ui-state';
import { DomHelper } from 'geoview-core/core/utils/dom-helper';
import { whenThisThen } from 'geoview-core/core/utils/utilities';
import type { AbstractBaseGVLayer } from 'geoview-core/geo/layer/gv-layers/abstract-base-layer';

/**
 * Main Swiper testing class.
 */
export class SwiperTester extends GVAbstractTester {
  /**
   * Returns the name of the Tester.
   *
   * @returns The name of the Tester
   */
  override getName(): string {
    return 'SwiperTester';
  }

  /**
   * Tests that each configured Swiper side clips and queries its own visible half.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperPerLayerSides(): Promise<Test<SwiperSideResult>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    return this.test(
      'Test Swiper per-layer side semantics...',
      async (test) => {
        // Add the MSI layer on the map
        const msiLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathMSI = rootPath;
          },
        });

        // Add the OGC Feature layer Lakes
        const lakesLayer = await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        const swiperController = this.getControllersRegistry().swiperController!;
        const mapSize = this.getMapViewer().map.getSize()!;
        const verticalPath = msiLayer.getLayerPath();
        const horizontalPath = lakesLayer.getLayerPath();
        const entries = [
          { layerPath: verticalPath, side: 'left' as SwipeSide },
          { layerPath: horizontalPath, side: 'right' as SwipeSide },
        ];

        test.addStep('Configuring left and right Swiper layers...');
        swiperController.setOrientation('vertical');
        swiperController.setLayers(entries);
        const verticalPosition = (mapSize[0] * getStoreSwiperPosition(this.getMapId())) / 100;
        const leftVisible = swiperController.shouldQueryAtPixel(verticalPath, [verticalPosition - 1, mapSize[1] / 2], mapSize);
        const leftHidden = swiperController.shouldQueryAtPixel(verticalPath, [verticalPosition + 1, mapSize[1] / 2], mapSize);
        const rightVisible = swiperController.shouldQueryAtPixel(horizontalPath, [verticalPosition + 1, mapSize[1] / 2], mapSize);
        const rightHidden = swiperController.shouldQueryAtPixel(horizontalPath, [verticalPosition - 1, mapSize[1] / 2], mapSize);

        test.addStep('Configuring up and down Swiper layers...');
        swiperController.setOrientation('horizontal');
        swiperController.setLayerSide(verticalPath, 'up');
        swiperController.setLayerSide(horizontalPath, 'down');
        const horizontalPosition = mapSize[1] / 2;
        const upVisible = swiperController.shouldQueryAtPixel(verticalPath, [mapSize[0] / 2, horizontalPosition - 1], mapSize);
        const downVisible = swiperController.shouldQueryAtPixel(horizontalPath, [mapSize[0] / 2, horizontalPosition + 1], mapSize);

        return { leftVisible, leftHidden, rightVisible, rightHidden, upVisible, downVisible };
      },
      (test, result) => {
        test.addStep('Verifying each layer uses its configured visible side...');
        Test.assertIsEqual(result.leftVisible, true);
        Test.assertIsEqual(result.leftHidden, false);
        Test.assertIsEqual(result.rightVisible, true);
        Test.assertIsEqual(result.rightHidden, false);
        Test.assertIsEqual(result.upVisible, true);
        Test.assertIsEqual(result.downVisible, true);
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
        this.getControllersRegistry().swiperController!.setOrientation('vertical');
      }
    );
  }

  /**
   * Tests that runtime Swiper state is included in an exported map configuration.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperConfigPersistence(): Promise<Test<SwiperPersistenceResult>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    let configLayerPathMSI: string | undefined;
    return this.test(
      'Test Swiper interactive configuration persistence...',
      async (test) => {
        // Add the MSI layer on the map
        const msiLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath, configPath): void => {
            rootLayerPathMSI = rootPath;
            configLayerPathMSI = configPath;
          },
        });

        // Add the OGC Feature layer Lakes
        await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        const swiperController = this.getControllersRegistry().swiperController!;
        const layers = [{ layerPath: msiLayer.getLayerPath(), side: 'right' as SwipeSide }];

        test.addStep('Setting interactive Swiper state and per-layer side...');
        swiperController.setInteractive(true);
        swiperController.setOrientation('vertical');
        swiperController.setLayers(layers);

        test.addStep('Creating a map configuration from current map state...');
        const mapConfig = this.getControllersRegistry().mapController.createMapConfigFromMapState();
        const swiperConfig = mapConfig?.corePackagesConfig?.find((entry) => 'swiper' in entry)?.swiper as {
          interactive: boolean;
          layers: { layerPath: string; side: SwipeSide }[];
        };
        Test.assertIsDefined('swiperConfig', swiperConfig);
        return { interactive: swiperConfig.interactive, layers: swiperConfig.layers };
      },
      (test, result) => {
        test.addStep('Verifying interactive mode and layer sides were persisted...');
        Test.assertIsEqual(result.interactive, true);
        Test.assertIsArrayLengthEqual(result.layers, 1);
        Test.assertIsEqual(result.layers[0].layerPath, configLayerPathMSI);
        Test.assertIsEqual(result.layers[0].side, 'right');
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
        this.getControllersRegistry().swiperController!.setInteractive(false);
      }
    );
  }

  /**
   * Tests that selected layers attach render handlers independently as they become registered.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperProgressiveRegistration(): Promise<Test<{ wmsHandlers: number; nonTargetHandlers: number }>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    return this.test(
      'Test Swiper progressive layer registration...',
      async (test) => {
        // Add the MSI layer on the map
        const msiLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathMSI = rootPath;
          },
        });

        // Add the OGC Feature layer Lakes
        const lakesLayer = await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        const wmsOLLayer = msiLayer.getOLLayer();
        const nonTargetOLLayer = lakesLayer.getOLLayer();
        const wmsBaseline = wmsOLLayer.getListeners('prerender')?.length ?? 0;
        const wmsPostRenderBaseline = wmsOLLayer.getListeners('postrender')?.length ?? 0;
        const nonTargetBaseline = nonTargetOLLayer.getListeners('prerender')?.length ?? 0;
        const nonTargetPostRenderBaseline = nonTargetOLLayer.getListeners('postrender')?.length ?? 0;

        test.addStep('Selecting both layers for the Swiper...');
        this.getControllersRegistry().swiperController?.setLayerPaths([msiLayer.getLayerPath(), lakesLayer.getLayerPath()]);
        await SwiperTester.#waitForLayerRenderHandlers(msiLayer, wmsBaseline + 1, wmsPostRenderBaseline + 1);
        const wmsHandlers = wmsOLLayer.getListeners('prerender')?.length ?? 0;

        await SwiperTester.#waitForLayerRenderHandlers(lakesLayer, nonTargetBaseline + 1, nonTargetPostRenderBaseline + 1);
        const nonTargetHandlers = nonTargetOLLayer.getListeners('prerender')?.length ?? 0;
        return { wmsHandlers, nonTargetHandlers };
      },
      (test, result) => {
        test.addStep('Verifying each selected layer received its own render handler...');
        Test.assertIsEqual(result.wmsHandlers > 0, true);
        Test.assertIsEqual(result.nonTargetHandlers > 0, true);
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
      }
    );
  }

  /**
   * Tests that the layer settings panel exposes Swiper controls only in interactive mode.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperSettingsGating(): Promise<Test<{ interactive: boolean; settingsButtonVisible: boolean }>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    return this.test(
      'Test Swiper settings-panel gating...',
      async (test) => {
        // Add the MSI layer on the map
        const addedLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathMSI = rootPath;
          },
        });

        // Add the OGC Feature layer Lakes
        await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        const layerPath = addedLayer.getLayerPath();

        test.addStep('Enabling interactive Swiper mode and selecting a layer...');
        this.getControllersRegistry().swiperController!.setInteractive(true);
        this.getControllersRegistry().layerController.setSelectedLayerPath(layerPath);
        const settingsButton = await DomHelper.Swiper.waitAndClickLayerSettingsButton(this.getMapId());
        await DomHelper.Swiper.waitForSwiperBarOption(this.getMapId());

        return {
          interactive: getStoreSwiperInteractive(this.getMapId()),
          settingsButtonVisible: !!settingsButton,
        };
      },
      (test, result) => {
        test.addStep('Verifying interactive mode exposes the layer settings control...');
        Test.assertIsEqual(result.interactive, true);
        Test.assertIsEqual(result.settingsButtonVisible, true);
      },
      (test) => {
        this.getControllersRegistry().swiperController!.setInteractive(false);
        this.getControllersRegistry().layerController.setSelectedLayerPath('');

        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
      }
    );
  }

  /**
   * Tests default and repeated activation sides against both the store and the interactive settings.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperActivationSides(): Promise<Test<SwiperActivationResult[]>> {
    let rootLayerPath: string | undefined;
    const mapId = this.getMapId();

    // Preserve the pre-test Swiper state so cleanup does not leak changes into later tests.
    const originalOrientation = getStoreSwiperOrientation(mapId);
    const originalInteractive = getStoreSwiperInteractive(mapId);
    const originalSelection = getStoreLayerSelectedLayerPath(mapId);
    const originalFooterTab = getStoreUIActiveFooterBarTab(mapId);
    const originalSides = getStoreSwiperLayerSides(mapId);
    const originalEntries = getStoreSwiperLayerPaths(mapId).map((layerPath): TypeSwiperLayerEntry => ({
      layerPath,
      side: originalSides[layerPath],
    }));

    return this.test(
      'Test Swiper activation defaults and repeated side changes update interactive settings...',
      async (test): Promise<SwiperActivationResult[]> => {
        test.addStep('Adding a layer for interactive Swiper settings...');

        // A test-owned layer keeps repeated activation independent of any preconfigured Swiper layers.
        const layer = await this.addLayerGeoJSONWithMetadataPolygons(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPath = rootPath;
          },
        });
        const layerPath = layer.getLayerPath();
        const controller = this.getControllersRegistry().swiperController!;

        test.addStep('Opening the layer settings with interactive Swiper enabled...');

        // Open the selected layer's settings so the test can compare the rendered control with store state.
        controller.setInteractive(true);
        controller.setOrientation('vertical');
        controller.addLayerPath(layerPath);
        this.getControllersRegistry().uiController.setActiveFooterBarTab('layers');
        this.getControllersRegistry().layerController.setSelectedLayerPath(layerPath);
        await DomHelper.Swiper.waitAndClickLayerSettingsButton(mapId);
        await DomHelper.Swiper.waitForSwiperBarOption(mapId);

        const results: SwiperActivationResult[] = [];

        // Check both orientations because each has a different default and opposite side.
        for (const orientation of ['vertical', 'horizontal'] as const) {
          test.addStep(`Checking default, opposite, and reset sides for ${orientation} orientation...`);
          controller.setOrientation(orientation);
          controller.removeLayerPath(layerPath);

          // Exercise the orientation default, override it with the opposite side, then verify defaulting again.
          for (const side of [undefined, orientation === 'vertical' ? 'right' : 'down', undefined] as const) {
            controller.addLayerPath(layerPath, side);

            // Each activation must render before the next one changes the same layer.
            // eslint-disable-next-line no-await-in-loop
            await DomHelper.waitForReactIdle();

            // Scope the select to the Swiper switch's section, not another combobox in the map.
            const swiperOption = DomHelper.getGVRootElement(mapId).querySelector('[data-testid="swiper-bar-option"]');
            const input = swiperOption?.closest('label')?.parentElement?.querySelector<HTMLInputElement>('[role="combobox"] + input');
            results.push({
              storeSide: getStoreSwiperLayerSides(mapId)[layerPath],
              settingsSide: input?.value,
              occurrences: getStoreSwiperLayerPaths(mapId).filter((path): boolean => path === layerPath).length,
            });
          }
        }
        return results;
      },
      (test, results): void => {
        test.addStep('Verifying both orientations use their default side and repeated activation updates without duplicates...');

        // Each orientation starts on its default side, accepts the opposite side, and resets to its default.
        Test.assertIsArrayEqual(
          results.map((result): string => result.storeSide),
          ['left', 'right', 'left', 'up', 'down', 'up']
        );

        // The rendered settings must follow the store, and activation must not duplicate the layer.
        Test.assertIsArrayEqual(
          results.map((result): string | undefined => result.settingsSide),
          ['left', 'right', 'left', 'up', 'down', 'up']
        );
        results.forEach((result): void => Test.assertIsEqual(result.occurrences, 1));
      },
      (test): void => {
        const controller = this.getControllersRegistry().swiperController!;
        const { layerController, uiController } = this.getControllersRegistry();
        test.addStep('Removing the fixture and restoring Swiper and footer state...');

        // Remove the fixture before restoring the user's selection and plugin entries.
        layerController.setSelectedLayerPath('');
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
        controller.setOrientation(originalOrientation);
        controller.setLayers(originalEntries);
        controller.setInteractive(originalInteractive);

        // The controller accepts only strings, so restore an initially undefined selection through the store.
        if (originalSelection === undefined) setStoreLayerSelectedLayersTabLayer(mapId, undefined);
        else layerController.setSelectedLayerPath(originalSelection);
        uiController.setActiveFooterBarTab(originalFooterTab.tabId, false);
        uiController.setFooterBarIsOpen(originalFooterTab.isOpen);
      }
    );
  }

  /**
   * Tests that hover queries are suppressed over the Swiper bar and handle bands.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperHoverSuppression(): Promise<Test<{ overBar: boolean; overHandle: boolean; away: boolean }>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    return this.test(
      'Test Swiper hover-query suppression over the bar and handle...',
      async (test) => {
        const mapSize = this.getMapViewer().map.getSize()!;
        const dividerX = mapSize[0] / 2;

        // Add the MSI layer on the map
        const addedLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathMSI = rootPath;
          },
        });

        // Add the OGC Feature layer Lakes
        await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        test.addStep('Activating a Swiper layer and checking the bar band...');
        this.getControllersRegistry().swiperController!.addLayerPath(addedLayer.getLayerPath());
        const overBar = this.getControllersRegistry().swiperController!.isPointerOverSwiper([dividerX, 10], mapSize);
        const overHandle = this.getControllersRegistry().swiperController!.isPointerOverSwiper(
          [dividerX + 20, mapSize[1] / 2 + 20],
          mapSize
        );
        const away = this.getControllersRegistry().swiperController!.isPointerOverSwiper([dividerX + 40, 10], mapSize);
        return { overBar, overHandle, away };
      },
      (test, result) => {
        test.addStep('Verifying only the bar and handle regions suppress hover queries...');
        Test.assertIsEqual(result.overBar, true);
        Test.assertIsEqual(result.overHandle, true);
        Test.assertIsEqual(result.away, false);
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
      }
    );
  }

  /**
   * Tests that swiper rendering handlers and clipping are isolated to descendant layers of the selected path.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperRenderIsolation(): Promise<Test<SwiperRenderIsolationResult>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    return this.test(
      'Test Swiper rendering isolation with a higher-level layer selector...',
      async (test) => {
        // Add the MSI layer on the map
        const msiLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathMSI = rootPath;
          },
        });

        // Add the OGC Feature layer Lakes
        const lakesLayer = await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        test.addStep('Capturing render listener baselines...');
        const targetPreRenderBaseline = msiLayer.getOLLayer().getListeners('prerender')?.length ?? 0;
        const targetPostRenderBaseline = msiLayer.getOLLayer().getListeners('postrender')?.length ?? 0;
        const nonTargetPreRenderBaseline = lakesLayer.getOLLayer().getListeners('prerender')?.length ?? 0;
        const nonTargetPostRenderBaseline = lakesLayer.getOLLayer().getListeners('postrender')?.length ?? 0;

        test.addStep('Activating swiper with the higher-level WMS selector...');
        this.getControllersRegistry().swiperController!.setLayerPaths([msiLayer.getLayerPath().split('/')[0]]);

        test.addStep('Waiting for React to attach render handlers to the target descendant...');
        await SwiperTester.#waitForLayerRenderHandlers(msiLayer, targetPreRenderBaseline + 1, targetPostRenderBaseline + 1);

        const targetPreRenderActive = msiLayer.getOLLayer().getListeners('prerender')?.length ?? 0;
        const targetPostRenderActive = msiLayer.getOLLayer().getListeners('postrender')?.length ?? 0;
        const nonTargetPreRenderActive = lakesLayer.getOLLayer().getListeners('prerender')?.length ?? 0;
        const nonTargetPostRenderActive = lakesLayer.getOLLayer().getListeners('postrender')?.length ?? 0;

        test.addStep('Forcing a map render and inspecting the target renderer container...');
        await this.getMapViewer().waitForRender();
        const targetRendererContainer = msiLayer.getRendererContainer();
        Test.assertIsDefined('targetRendererContainer', targetRendererContainer);
        const targetClipPath = targetRendererContainer.style.clipPath;

        test.addStep('Removing swiper paths and waiting for target render handlers to detach...');
        this.getControllersRegistry().swiperController!.removeAllLayerPaths();
        await SwiperTester.#waitForLayerRenderHandlers(msiLayer, targetPreRenderBaseline, targetPostRenderBaseline);

        return {
          targetPreRenderBaseline,
          targetPostRenderBaseline,
          nonTargetPreRenderBaseline,
          nonTargetPostRenderBaseline,
          targetPreRenderActive,
          targetPostRenderActive,
          nonTargetPreRenderActive,
          nonTargetPostRenderActive,
          targetClipPath,
          targetPreRenderClean: msiLayer.getOLLayer().getListeners('prerender')?.length ?? 0,
          targetPostRenderClean: msiLayer.getOLLayer().getListeners('postrender')?.length ?? 0,
          nonTargetPreRenderClean: lakesLayer.getOLLayer().getListeners('prerender')?.length ?? 0,
          nonTargetPostRenderClean: lakesLayer.getOLLayer().getListeners('postrender')?.length ?? 0,
        };
      },
      (test, result) => {
        test.addStep('Verifying only the target gained per-layer render handlers...');
        Test.assertIsEqual(result.targetPreRenderActive, result.targetPreRenderBaseline + 1);
        Test.assertIsEqual(result.targetPostRenderActive, result.targetPostRenderBaseline + 1);
        Test.assertIsEqual(result.nonTargetPreRenderActive, result.nonTargetPreRenderBaseline);
        Test.assertIsEqual(result.nonTargetPostRenderActive, result.nonTargetPostRenderBaseline);

        test.addStep('Verifying CSS renderer-container clipping is absent...');
        Test.assertIsEqual(result.targetClipPath, '');

        test.addStep('Verifying target render handlers returned to baseline after cleanup...');
        Test.assertIsEqual(result.targetPreRenderClean, result.targetPreRenderBaseline);
        Test.assertIsEqual(result.targetPostRenderClean, result.targetPostRenderBaseline);
        Test.assertIsEqual(result.nonTargetPreRenderClean, result.nonTargetPreRenderBaseline);
        Test.assertIsEqual(result.nonTargetPostRenderClean, result.nonTargetPostRenderBaseline);
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
        this.getControllersRegistry().swiperController!.setOrientation('vertical');
      }
    );
  }

  /**
   * Tests the swiper plugin lifecycle: activate layer, deactivate, re-activate with two layers, change orientation, and deactivate all.
   *
   * @returns A promise that resolves when the test completes
   */
  testSwiperLifecycle(): Promise<Test<void>> {
    let rootLayerPathMSI: string | undefined;
    let rootLayerPathLakes: string | undefined;
    return this.test(
      'Test Swiper lifecycle: activate, deactivate, multi-layer, orientation, deactivate all...',
      async (test) => {
        // Add the MSI layer on the map
        const msiLayer = await this.addLayerWMSWithDatacubeMSI(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathMSI = rootPath;
          },
        });

        // Add the OGC Feature layer Lakes
        const lakesLayer = await this.addLayerOGCFeatureLakes(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPathLakes = rootPath;
          },
        });

        // Step 2: Verify swiper starts with no active layers (config has empty layers array)
        test.addStep('Verifying swiper starts with no active layers...');
        const initialLayerPaths = getStoreSwiperLayerPaths(this.getMapId());
        Test.assertIsArrayLengthEqual(initialLayerPaths, 0);

        // Step 3: Verify initial orientation is vertical (from default config)
        test.addStep('Verifying initial orientation is vertical...');
        const initialOrientation = getStoreSwiperOrientation(this.getMapId());
        Test.assertIsEqual(initialOrientation, 'vertical');

        // Step 4: Activate swiper for WMS layer
        test.addStep('Activating swiper for WMS layer...');
        this.getControllersRegistry().swiperController!.addLayerPath(msiLayer.getLayerPath());

        // Step 5: Assert swiper is active with 1 layer in vertical mode
        test.addStep('Verifying swiper is active with 1 layer...');
        const afterAddOne = getStoreSwiperLayerPaths(this.getMapId());
        Test.assertIsArrayLengthEqual(afterAddOne, 1);
        Test.assertArrayIncludes(afterAddOne, msiLayer.getLayerPath());
        Test.assertIsEqual(getStoreSwiperOrientation(this.getMapId()), 'vertical');

        // Step 6: Remove the WMS layer from swiper
        test.addStep('Removing WMS layer from swiper...');
        this.getControllersRegistry().swiperController!.removeLayerPath(msiLayer.getLayerPath());

        // Step 7: Assert swiper has no layers
        test.addStep('Verifying swiper has no active layers after removal...');
        const afterRemove = getStoreSwiperLayerPaths(this.getMapId());
        Test.assertIsArrayLengthEqual(afterRemove, 0);

        // Step 8: Add WMS layer back and add OGC Feature layer
        test.addStep('Adding WMS layer back to swiper...');
        this.getControllersRegistry().swiperController!.addLayerPath(msiLayer.getLayerPath());

        test.addStep('Adding OGC Feature layer to swiper...');
        this.getControllersRegistry().swiperController!.addLayerPath(lakesLayer.getLayerPath());

        // Step 9: Assert swiper is active with 2 layers
        test.addStep('Verifying swiper is active with 2 layers...');
        const afterAddTwo = getStoreSwiperLayerPaths(this.getMapId());
        Test.assertIsArrayLengthEqual(afterAddTwo, 2);
        Test.assertArrayIncludes(afterAddTwo, msiLayer.getLayerPath());
        Test.assertArrayIncludes(afterAddTwo, lakesLayer.getLayerPath());

        // Step 10: Set orientation to horizontal
        test.addStep('Setting swiper orientation to horizontal...');
        this.getControllersRegistry().swiperController!.setOrientation('horizontal');

        // Step 11: Assert orientation changed
        test.addStep('Verifying orientation is now horizontal...');
        Test.assertIsEqual(getStoreSwiperOrientation(this.getMapId()), 'horizontal');

        // Step 12: Set orientation back to vertical
        test.addStep('Setting swiper orientation back to vertical...');
        this.getControllersRegistry().swiperController!.setOrientation('vertical');

        // Step 13: Assert orientation is vertical again
        test.addStep('Verifying orientation is back to vertical...');
        Test.assertIsEqual(getStoreSwiperOrientation(this.getMapId()), 'vertical');

        // Step 14: Deactivate all layers
        test.addStep('Deactivating all layers from swiper...');
        this.getControllersRegistry().swiperController!.removeAllLayerPaths();

        // Step 15: Assert swiper has no layers
        test.addStep('Verifying swiper has no active layers after deactivate all...');
        const afterDeactivateAll = getStoreSwiperLayerPaths(this.getMapId());
        Test.assertIsArrayLengthEqual(afterDeactivateAll, 0);
      },
      (test) => {
        // Final assertions - verify clean state
        test.addStep('Final verification: swiper is in clean state...');
        const finalLayerPaths = getStoreSwiperLayerPaths(this.getMapId());
        Test.assertIsArrayLengthEqual(finalLayerPaths, 0);
      },
      (test) => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPathMSI) this.removeLayerConfigAndAssert(test, rootLayerPathMSI);
        if (rootLayerPathLakes) this.removeLayerConfigAndAssert(test, rootLayerPathLakes);
        this.getControllersRegistry().swiperController!.setOrientation('vertical');
      }
    );
  }

  /**
   * Waits for a layer's Swiper render handlers to reach the expected listener counts.
   *
   * @param layer - The layer to inspect
   * @param expectedPreRenderCount - Expected prerender listener count
   * @param expectedPostRenderCount - Expected postrender listener count
   * @returns A promise that resolves when both listener counts match
   */
  static async #waitForLayerRenderHandlers(
    layer: AbstractBaseGVLayer,
    expectedPreRenderCount: number,
    expectedPostRenderCount: number
  ): Promise<void> {
    const olLayer = layer.getOLLayer();
    await whenThisThen(
      () =>
        (olLayer.getListeners('prerender')?.length ?? 0) === expectedPreRenderCount &&
        (olLayer.getListeners('postrender')?.length ?? 0) === expectedPostRenderCount
    );
  }
}

// #region TYPES AND INTERFACES

/** Store and settings observations for one swiper activation. */
type SwiperActivationResult = {
  /** Side stored after activation. */
  storeSide: SwipeSide;
  /** Side rendered in the interactive settings selector. */
  settingsSide: string | undefined;
  /** Number of active entries for the layer. */
  occurrences: number;
};

/** Listener counts and renderer state captured during the swiper render-isolation test. */
type SwiperRenderIsolationResult = {
  /** Target prerender listener count before swiper activation. */
  targetPreRenderBaseline: number;
  /** Target postrender listener count before swiper activation. */
  targetPostRenderBaseline: number;
  /** Non-target prerender listener count before swiper activation. */
  nonTargetPreRenderBaseline: number;
  /** Non-target postrender listener count before swiper activation. */
  nonTargetPostRenderBaseline: number;
  /** Target prerender listener count while swiper is active. */
  targetPreRenderActive: number;
  /** Target postrender listener count while swiper is active. */
  targetPostRenderActive: number;
  /** Non-target prerender listener count while swiper is active. */
  nonTargetPreRenderActive: number;
  /** Non-target postrender listener count while swiper is active. */
  nonTargetPostRenderActive: number;
  /** Target renderer container CSS clip-path while swiper is active. */
  targetClipPath: string;
  /** Target prerender listener count after swiper cleanup. */
  targetPreRenderClean: number;
  /** Target postrender listener count after swiper cleanup. */
  targetPostRenderClean: number;
  /** Non-target prerender listener count after swiper cleanup. */
  nonTargetPreRenderClean: number;
  /** Non-target postrender listener count after swiper cleanup. */
  nonTargetPostRenderClean: number;
};

/** Results captured while testing per-side Swiper query semantics. */
type SwiperSideResult = {
  /** Whether the left-side layer accepts a left-side query. */
  leftVisible: boolean;
  /** Whether the left-side layer rejects a right-side query. */
  leftHidden: boolean;
  /** Whether the right-side layer accepts a right-side query. */
  rightVisible: boolean;
  /** Whether the right-side layer rejects a left-side query. */
  rightHidden: boolean;
  /** Whether the up-side layer accepts an upper query. */
  upVisible: boolean;
  /** Whether the down-side layer accepts a lower query. */
  downVisible: boolean;
};

/** Results captured while testing Swiper configuration persistence. */
type SwiperPersistenceResult = {
  /** Persisted interactive flag. */
  interactive: boolean;
  /** Persisted layer entries. */
  layers: { layerPath: string; side: SwipeSide }[];
};

// #endregion TYPES AND INTERFACES
