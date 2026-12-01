import { TestConstants } from './constants';
import { Test } from '../core/test';
import { GVAbstractTester } from './abstract-gv-tester';
import { TestSkippedError } from '../core/exceptions';
import type { TypeDisplayLanguage } from 'geoview-core/api/types/map-schema-types';
import {
  addStoreTimeSliderLayer,
  getStoreTimeSliderLayer,
  getStoreTimeSliderLayers,
  getStoreTimeSliderSelectedLayerPath,
  removeStoreTimeSliderLayer,
  setStoreTimeSliderValues,
  type TypeTimeSliderValues,
  waitForStoreTimeSliderLayer,
} from 'geoview-core/core/stores/states/time-slider-state';
import { getStoreLayerTimeDimension } from 'geoview-core/core/stores/states/layer-state';
import { DateMgt, type TimeDimension } from 'geoview-core/core/utils/date-mgt';
import {
  getStoreAppDisplayLanguage,
  getStoreAppDisplayDateFormatDefault,
  getStoreAppDisplayDateTimezone,
} from 'geoview-core/core/stores/states/app-state';
import { getStoreLayerLegendLayerByPath } from 'geoview-core/core/stores/states/layer-state';
import type { AbstractBaseGVLayer } from 'geoview-core/geo/layer/gv-layers/abstract-base-layer';
import { DomHelper } from 'geoview-core/core/utils/dom-helper';
import { TIMEOUT } from 'geoview-core/core/utils/constant';
import type { GeoJSONLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/geojson-layer-entry-config';
import { DomHelper } from 'geoview-core/core/utils/dom-helper';
import { whenThisThen } from 'geoview-core/core/utils/utilities';
import { getStoreUIActiveFooterBarTab } from 'geoview-core/core/stores/states/ui-state';
import { getStoreLayerSelectedLayerPath } from 'geoview-core/core/stores/states/layer-state';

/** Main Time Slider testing class. */
export class TimeSliderTester extends GVAbstractTester {
  /** Layer path for the temporal ESRI Dynamic layer used in reset tests. */
  static readonly TIME_SLIDER_LAYER_PATH = 'timeSliderFlood/0';

  /** Synthetic store path for discrete overlap tests. */
  static readonly DISCRETE_LAYER_PATH = 'time-slider-test/discrete';

  /** Synthetic store path for stepped continuous overlap tests. */
  static readonly CONTINUOUS_STEP_LAYER_PATH = 'time-slider-test/continuous-step';

  /** Synthetic store path for fallback continuous overlap tests. */
  static readonly CONTINUOUS_FALLBACK_LAYER_PATH = 'time-slider-test/continuous-fallback';

  /** Discrete timestamps used by overlap tests. */
  static readonly DISCRETE_TIMESTAMPS = [1000, 2000, 3000];

  /** Continuous test range. */
  static readonly CONTINUOUS_MIN_AND_MAX = [0, 1000];

  /** Minimum separation selected for absolute slider tests. */
  static readonly ABSOLUTE_STEP = 100;

  /** Main path for the grouped-slider selection regression. */
  static readonly GROUP_MAIN_LAYER_PATH = 'time-slider-test/group-main';

  /** Additional paths represented by the grouped slider. */
  static readonly GROUP_ADDITIONAL_LAYER_PATHS = ['time-slider-test/fire', 'time-slider-test/flood', 'time-slider-test/historical'];

  /**
   * Returns the name of the Tester.
   *
   * @returns The name of the Tester
   */
  override getName(): string {
    return 'TimeSliderTester';
  }

  /**
   * Tests selection of a grouped slider from each backing layer and preserves standalone selection and clearing.
   *
   * @returns A promise that resolves when the test completes
   */
  testGroupedLayerSelection(): Promise<Test<string[]>> {
    const mapId = this.getMapId();
    const originalSelection = getStoreTimeSliderSelectedLayerPath(mapId);
    const paths = [TimeSliderTester.GROUP_MAIN_LAYER_PATH, ...TimeSliderTester.GROUP_ADDITIONAL_LAYER_PATHS];

    // The controller only needs these minimal entries to resolve main/additional paths; no map layers are involved.
    const values: TypeTimeSliderValues = {
      defaultValues: [0, 1000],
      discreteValues: false,
      field: 'date',
      fieldAlias: 'Date',
      filtering: true,
      isMainLayerPath: true,
      minAndMax: [0, 1000],
      rangeItems: { type: 'discrete', range: ['1970-01-01T00:00:00Z', '1970-01-01T00:00:01Z'] },
      singleHandle: false,
      values: [0, 1000],
    };

    return this.test(
      'Test Time Slider selects the main slider for additional layer paths...',
      (test): string[] => {
        test.addStep('Registering one grouped slider and a standalone slider...');

        // Only the main entry lists the additional paths, matching a grouped slider's store representation.
        paths.forEach((path, index): void => {
          addStoreTimeSliderLayer(mapId, path, {
            ...values,
            isMainLayerPath: index === 0,
            additionalLayerpaths: index === 0 ? TimeSliderTester.GROUP_ADDITIONAL_LAYER_PATHS : undefined,
          });
        });
        addStoreTimeSliderLayer(mapId, TimeSliderTester.CONTINUOUS_FALLBACK_LAYER_PATH, values);

        test.addStep('Selecting the main path, each additional path, a standalone slider, and clearing...');

        // Capture every selection immediately, before the next controller call changes the store.
        return [...paths, TimeSliderTester.CONTINUOUS_FALLBACK_LAYER_PATH, ''].map((path): string => {
          this.getControllersRegistry().timeSliderController!.setSelectedLayerPathTimeSlider(path);
          return getStoreTimeSliderSelectedLayerPath(mapId);
        });
      },
      (test, result): void => {
        test.addStep('Verifying grouped paths select their main entry without changing standalone or clear behavior...');

        // All backing paths resolve to the main entry; the standalone and empty paths remain unchanged.
        Test.assertIsArrayEqual(result, [
          ...paths.map((): string => TimeSliderTester.GROUP_MAIN_LAYER_PATH),
          TimeSliderTester.CONTINUOUS_FALLBACK_LAYER_PATH,
          '',
        ]);
      },
      (test): void => {
        test.addStep('Removing synthetic slider entries and restoring selection...');

        // Remove only test-owned entries before restoring the previously selected path.
        [...paths, TimeSliderTester.CONTINUOUS_FALLBACK_LAYER_PATH].forEach((path): void => {
          removeStoreTimeSliderLayer(mapId, path, (): void => {});
        });
        this.getControllersRegistry().timeSliderController!.setSelectedLayerPathTimeSlider(originalSelection);
      }
    );
  }

  /**
   * Tests footer visibility through temporal/non-temporal removal, deletion undo, and temporal re-addition.
   *
   * @returns A promise that resolves when the test completes
   */
  testFooterTabLifecycle(): Promise<Test<TimeSliderFooterLifecycleResult>> {
    const rootPaths: string[] = [];
    const creationPromises: Promise<AbstractBaseGVLayer>[] = [];
    const mapId = this.getMapId();
    const { layerController, layerCreatorController } = this.getControllersRegistry();
    const callbacks = {
      onLayerPath: (rootPath: string): void => {
        rootPaths.push(rootPath);
      },
    };
    const temporalCallbacks = {
      ...callbacks,
      onConfig: (config: GeoJSONLayerEntryConfig): Promise<void> => {
        // Inject a deterministic temporal dimension before the GeoJSON layer is constructed.
        const layerConfig = config.getGeoviewLayerConfig();
        layerConfig.isTimeAware = true;
        config.setTimeDimension({
          field: 'creationDate',
          default: ['2000-01-01T00:00:00Z', '2030-01-01T00:00:00Z'],
          rangeItems: { type: 'discrete', range: ['2000-01-01T00:00:00Z', '2030-01-01T00:00:00Z'] },
          nearestValues: 'continuous',
          singleHandle: false,
          isValid: true,
        });
        return Promise.resolve();
      },
    };

    return this.test(
      'Test Time Slider footer visibility follows registered temporal layers...',
      async (test): Promise<TimeSliderFooterLifecycleResult> => {
        // Map 2 is intentionally empty so tab visibility changes are attributable to this fixture.
        if (Object.keys(getStoreTimeSliderLayers(mapId)).length) {
          throw new TestSkippedError('Footer lifecycle requires an empty time-slider registry; run this test on Map 2.');
        }

        const visibility: boolean[] = [];

        test.addStep('Adding two temporal layers and one non-temporal layer...');

        // Two temporal layers distinguish deleting one from deleting the last; the third is a control.
        creationPromises.push(
          this.addLayerGeoJSONWithMetadataPolygons(test, temporalCallbacks),
          this.addLayerGeoJSONWithMetadataPolygons(test, temporalCallbacks),
          this.addLayerGeoJSONWithMetadataPolygons(test, callbacks)
        );
        const [first, second, nonTemporal] = await Promise.all(creationPromises);
        await Promise.all([
          waitForStoreTimeSliderLayer(mapId, first.getLayerPath()),
          waitForStoreTimeSliderLayer(mapId, second.getLayerPath()),
        ]);

        // Wait for store registration before checking the tab rendered from that state.
        visibility.push(await this.#recordFooterTabVisibility(true));

        test.addStep('Removing a non-temporal layer, then one of the two temporal layers...');

        // Neither removal should hide the tab while another temporal layer is registered.
        layerCreatorController.removeLayerUsingPath(nonTemporal.getLayerPath());
        visibility.push(await this.#recordFooterTabVisibility(true));
        layerCreatorController.removeLayerUsingPath(first.getLayerPath());
        visibility.push(await this.#recordFooterTabVisibility(true));

        test.addStep('Undoing pending deletion of the remaining temporal layer...');

        // Cancel immediately to exercise the controller's real undo path without waiting for the timer.
        const pendingDeletion = layerController.deleteLayerStartTimer(second.getLayerPath(), TIMEOUT.deleteLayerUndoWindow);
        layerController.deleteLayerAbort(second.getLayerPath());
        const aborted = !(await pendingDeletion);
        const preservedAfterUndo =
          aborted &&
          !!layerController.getLayerEntryConfigIfExists(second.getLayerPath()) &&
          !!getStoreTimeSliderLayer(mapId, second.getLayerPath());

        // Undoing a pending deletion preserves the final temporal layer and its tab.
        visibility.push(await this.#recordFooterTabVisibility(true));

        test.addStep('Completing deletion and waiting for the footer tab to disappear...');

        // The tab should disappear only after the last registered temporal layer is deleted.
        const deleted = await layerController.deleteLayerStartTimer(second.getLayerPath(), TIMEOUT.deleteLayerUndoWindow);
        visibility.push(await this.#recordFooterTabVisibility(false));

        test.addStep('Adding another temporal layer and waiting for the footer tab to return...');

        // A fresh temporal registration must restore the tab after the last layer was deleted.
        const readdition = this.addLayerGeoJSONWithMetadataPolygons(test, temporalCallbacks);
        creationPromises.push(readdition);
        const readded = await readdition;
        await waitForStoreTimeSliderLayer(mapId, readded.getLayerPath());
        visibility.push(await this.#recordFooterTabVisibility(true));
        return { visibility, preservedAfterUndo, deleted };
      },
      (test, result): void => {
        test.addStep('Verifying the footer only disappears after the final temporal layer is permanently removed...');

        // The tab remains visible through partial removal and undo, disappears on final deletion, then returns.
        Test.assertIsArrayEqual(result.visibility, [true, true, true, true, false, true]);

        // Undo preserves the layer and its slider entry, whereas the subsequent deletion completes.
        Test.assertIsEqual(result.preservedAfterUndo, true);
        Test.assertIsEqual(result.deleted, true);
      },
      async (test): Promise<void> => {
        test.addStep('Removing remaining temporal and non-temporal fixtures...');

        // Settle all parallel creations before removing roots, even if one creation failed early.
        await Promise.allSettled(creationPromises);

        // Earlier fixtures were deleted during the test; remove any remaining entries, including the re-added layer.
        rootPaths.forEach((rootPath): void => this.removeLayerConfigAndAssert(test, rootPath));
      }
    );
  }

  /**
   * Waits for the footer Time Slider tab to reach the expected visibility and records its rendered state.
   *
   * @param expectedVisibility - Whether the tab should be visible
   * @returns The tab's rendered visibility after it reaches the expected state
   */
  async #recordFooterTabVisibility(expectedVisibility: boolean): Promise<boolean> {
    const mapId = this.getMapId();
    await DomHelper.waitForTabTimeSlider(mapId, expectedVisibility, TestConstants.UI_STATE_TIMEOUT_MS);
    return !!DomHelper.getGVElementById(mapId, 'tab-time-slider');
  }

  /**
   * Tests resetting current time-slider values to their registered defaults.
   *
   * @returns A promise that resolves when the test completes
   */
  testResetValues(): Promise<Test<TimeSliderResetResult>> {
    let originalValues: number[] | undefined;
    let gvLayer: AbstractBaseGVLayer | undefined;
    let rootLayerPath: string | undefined;

    return this.test(
      'Test Time Slider reset restores registered default values...',
      async (test) => {
        // Add the layer
        test.addStep('Adding the Historical Flood layer...');
        gvLayer = await this.addLayerEsriDynamicHistoFloodEvents(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPath = rootPath;
          },
        });

        // Get the registered time-slider values for the added layer
        const registeredValues = await waitForStoreTimeSliderLayer(this.getMapId(), gvLayer.getLayerPath());

        // Select the time-slider tab
        this.getControllersRegistry().uiController.setActiveFooterBarTab('time-slider');

        // Select the layer in the time-slider
        this.getControllersRegistry().timeSliderController!.setSelectedLayerPathTimeSlider(gvLayer.getLayerPath());

        // Read the values
        originalValues = [...registeredValues.values];
        const defaultValuesBeforeReset = [...registeredValues.defaultValues];
        const changedValues = defaultValuesBeforeReset.map((value) => value + 1);

        test.addStep('Replacing the current store values while preserving the registered defaults...');
        setStoreTimeSliderValues(this.getMapId(), gvLayer.getLayerPath(), changedValues);

        test.addStep('Resetting values through the time-slider controller...');
        this.getControllersRegistry().timeSliderController!.resetValues(gvLayer.getLayerPath());

        const resetValues = getStoreTimeSliderLayer(this.getMapId(), gvLayer.getLayerPath());
        Test.assertIsDefined('resetValues', resetValues);
        return {
          changedValues,
          defaultValuesBeforeReset,
          defaultValuesAfterReset: [...resetValues.defaultValues],
          valuesAfterReset: [...resetValues.values],
        };
      },
      (test, result) => {
        test.addStep('Verifying reset restored values without changing defaultValues...');
        Test.assertIsNotEqual(JSON.stringify(result.changedValues), JSON.stringify(result.valuesAfterReset));
        Test.assertIsArrayEqual(result.valuesAfterReset, result.defaultValuesBeforeReset);
        Test.assertIsArrayEqual(result.defaultValuesAfterReset, result.defaultValuesBeforeReset);
      },
      (test) => {
        // If we had original values, restore them before removing the layer
        if (gvLayer && originalValues) {
          test.addStep('Restoring the original time-slider values...');
          this.getControllersRegistry().timeSliderController!.updateTimeSliderValues(gvLayer.getLayerPath(), originalValues);
        }

        // Clear the layer from the map and assert it was removed
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
      }
    );
  }

  /**
   * Tests discrete and continuous dual-handle overlap constraints in both thumb directions.
   *
   * @returns A promise that resolves when the test completes
   */
  testConstrainValues(): Promise<Test<TimeSliderConstraintResult>> {
    const baseValues: TypeTimeSliderValues = {
      defaultValues: [0, 1000],
      discreteValues: false,
      field: 'date',
      fieldAlias: 'Date',
      filtering: true,
      isMainLayerPath: true,
      minAndMax: TimeSliderTester.CONTINUOUS_MIN_AND_MAX,
      rangeItems: {
        type: 'discrete',
        range: ['1970-01-01T00:00:00.000Z', '1970-01-01T00:00:01.000Z'],
      },
      singleHandle: false,
      values: [0, 1000],
    };

    return this.test(
      'Test Time Slider prevents dual-handle overlap for discrete and continuous ranges...',
      (test) => {
        test.addStep('Registering deterministic discrete and continuous slider values in the store...');
        addStoreTimeSliderLayer(this.getMapId(), TimeSliderTester.DISCRETE_LAYER_PATH, {
          ...baseValues,
          defaultValues: [1000, 3000],
          discreteValues: true,
          minAndMax: [1000, 3000],
          rangeItems: {
            type: 'discrete',
            range: TimeSliderTester.DISCRETE_TIMESTAMPS.map((value) => new Date(value).toISOString()),
          },
          values: [1000, 3000],
        });
        addStoreTimeSliderLayer(this.getMapId(), TimeSliderTester.CONTINUOUS_STEP_LAYER_PATH, {
          ...baseValues,
          step: TimeSliderTester.ABSOLUTE_STEP,
        });
        addStoreTimeSliderLayer(this.getMapId(), TimeSliderTester.CONTINUOUS_FALLBACK_LAYER_PATH, baseValues);

        const timeSliderController = this.getControllersRegistry().timeSliderController!;
        test.addStep('Constraining overlapping values from both active thumb directions...');
        return {
          discreteLeftThumb: timeSliderController.constrainValues(TimeSliderTester.DISCRETE_LAYER_PATH, [2000, 2000], 0),
          discreteRightThumb: timeSliderController.constrainValues(TimeSliderTester.DISCRETE_LAYER_PATH, [2000, 2000], 1),
          absoluteLeftThumb: timeSliderController.constrainValues(TimeSliderTester.CONTINUOUS_STEP_LAYER_PATH, [450, 500], 0),
          absoluteRightThumb: timeSliderController.constrainValues(TimeSliderTester.CONTINUOUS_STEP_LAYER_PATH, [500, 550], 1),
        };
      },
      (test, result) => {
        test.addStep('Verifying discrete overlaps move to adjacent distinct timestamps...');
        Test.assertIsArrayEqual(result.discreteLeftThumb, [1000, 2000]);
        Test.assertIsArrayEqual(result.discreteRightThumb, [2000, 3000]);

        test.addStep('Verifying absolute values are retained without a minimum step constraint...');
        Test.assertIsArrayEqual(result.absoluteLeftThumb, [400, 500]);
        Test.assertIsArrayEqual(result.absoluteRightThumb, [500, 600]);
      },
      (test) => {
        test.addStep('Removing synthetic time-slider values from the store...');
        removeStoreTimeSliderLayer(this.getMapId(), TimeSliderTester.DISCRETE_LAYER_PATH, (): void => {});
        removeStoreTimeSliderLayer(this.getMapId(), TimeSliderTester.CONTINUOUS_STEP_LAYER_PATH, (): void => {});
        removeStoreTimeSliderLayer(this.getMapId(), TimeSliderTester.CONTINUOUS_FALLBACK_LAYER_PATH, (): void => {});
      }
    );
  }

  /**
   * Tests that a WMS group-time-dimension (QGIS 'landcover_groupe' style) is flagged as such in the store,
   * both on the group layer and on each of its sub-layers.
   *
   * @param isRunningOnVPN - Whether the test environment can access the VPN-only service
   * @returns A promise that resolves when the test completes
   */
  testWMSLayerLandcoverGroupDimensionFlags(isRunningOnVPN: boolean): Promise<Test<LandcoverGroupDimensionResult>> {
    let rootLayerPath: string | undefined;

    return this.test(
      'Test WMS Landcover group dimension flags are set in the store on the group and its sub-layers...',
      async (test) => {
        // If not running on VPN, skip it
        if (!isRunningOnVPN) {
          throw new TestSkippedError('Not running on VPN');
        }

        // Add the Landcover group dimensions layer
        const groupLayer = await this.addLayerWMSLandcoverGroupDimensions(
          test,
          {
            onLayerPath: (rootPath): void => {
              rootLayerPath = rootPath;
            },
          },
          true
        );

        const groupPath = groupLayer.getLayerPath();
        const year2010Path = `${groupPath}/${TestConstants.LANDCOVER_CDTK_LAYER_ID_2010}`;
        const year2015Path = `${groupPath}/${TestConstants.LANDCOVER_CDTK_LAYER_ID_2015}`;
        const year2020Path = `${groupPath}/${TestConstants.LANDCOVER_CDTK_LAYER_ID_2020}`;

        // Wait for the legend to be queried for each sub-layer
        test.addStep('Waiting for the legend to be queried for each sub-layer...');
        await Promise.all(
          [year2010Path, year2015Path, year2020Path].map((path) =>
            this.getControllersRegistry().layerSetController.legendsLayerSet.waitForLegendQueried(path, true)
          )
        );

        // Wait for each sub-layer to be registered in the time-slider store
        test.addStep('Waiting for each sub-layer to be registered in the time-slider store...');
        const [year2010TimeSliderValues, year2015TimeSliderValues, year2020TimeSliderValues] = await Promise.all([
          waitForStoreTimeSliderLayer(this.getMapId(), year2010Path),
          waitForStoreTimeSliderLayer(this.getMapId(), year2015Path),
          waitForStoreTimeSliderLayer(this.getMapId(), year2020Path),
        ]);

        // Return the test information
        return {
          groupTimeDimension: getStoreLayerTimeDimension(this.getMapId(), groupPath),
          year2010TimeDimension: getStoreLayerTimeDimension(this.getMapId(), year2010Path),
          year2015TimeDimension: getStoreLayerTimeDimension(this.getMapId(), year2015Path),
          year2020TimeDimension: getStoreLayerTimeDimension(this.getMapId(), year2020Path),
          year2010TimeSliderValues,
          year2015TimeSliderValues,
          year2020TimeSliderValues,
        };
      },
      (test, result) => {
        test.addStep('Verifying the group and its sub-layers are all flagged as a group dimension...');
        Test.assertIsDefined('groupTimeDimension', result.groupTimeDimension);
        Test.assertIsDefined('year2010TimeDimension', result.year2010TimeDimension);
        Test.assertIsDefined('year2015TimeDimension', result.year2015TimeDimension);
        Test.assertIsDefined('year2020TimeDimension', result.year2020TimeDimension);
        Test.assertIsEqual(result.groupTimeDimension.isGroupDimension, true);
        Test.assertIsEqual(result.year2010TimeDimension.isGroupDimension, true);
        Test.assertIsEqual(result.year2015TimeDimension.isGroupDimension, true);
        Test.assertIsEqual(result.year2020TimeDimension.isGroupDimension, true);

        test.addStep('Verifying the time-slider store has an entry for each of the 3 sub-layer paths...');
        Test.assertIsDefined('year2010TimeSliderValues', result.year2010TimeSliderValues);
        Test.assertIsDefined('year2015TimeSliderValues', result.year2015TimeSliderValues);
        Test.assertIsDefined('year2020TimeSliderValues', result.year2020TimeSliderValues);
      },
      (test) => {
        // If the test was running
        if (isRunningOnVPN) {
          // Clear the layer from the map and assert it was removed
          if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
        }
      }
    );
  }

  /**
   * Tests the Layers shortcut opens Time Slider with the temporal layer selected.
   *
   * @returns A promise resolving with the shortcut's expected layer path
   */
  testLayersToTimeSliderShortcut(): Promise<Test<string>> {
    const mapId = this.getMapId();

    // Preserve panel and layer selections before the shortcut changes shared UI state.
    const restorePanels = this.preserveShortcutPanelState();
    const initialSliderLayer = getStoreTimeSliderSelectedLayerPath(mapId);
    const initialLayersLayer = getStoreLayerSelectedLayerPath(mapId) ?? '';
    let rootLayerPath: string | undefined;
    return this.test(
      'Test Layers to Time Slider panel shortcut...',
      async (test): Promise<string> => {
        const { layerController, timeSliderController } = this.getControllersRegistry();
        if (!timeSliderController) throw new Error('The Time Slider controller is unavailable');

        // Wait for temporal registration, since it controls whether the shortcut is rendered.
        const layer = await this.addLayerEsriDynamicHistoFloodEvents(test, {
          onLayerPath: (rootPath): void => {
            rootLayerPath = rootPath;
          },
        });
        const layerPath = layer.getLayerPath();
        await waitForStoreTimeSliderLayer(mapId, layerPath);

        // Clear automatic selection so a shortcut that does nothing cannot pass the test.
        timeSliderController.setSelectedLayerPathTimeSlider('');

        // Open the source panel and select this fixture without selecting the destination.
        const panel = await this.openShortcutPanel(test, 'layers');
        layerController.setSelectedLayerPath(layerPath);
        await DomHelper.waitForReactIdle();
        await this.clickPanelShortcut(test, panel, 'layers.selectLayerAndScrollTimeSlider');

        // Wait for both tab activation and the navigation hook's delayed layer selection.
        await DomHelper.waitForTabSelected(mapId, 'time-slider', 'footerBar');
        await whenThisThen(() => getStoreTimeSliderSelectedLayerPath(mapId) === layerPath);
        return layerPath;
      },
      (test, layerPath): void => {
        // An open Time Slider must also target the temporal fixture selected in Layers.
        test.addStep('Verifying Time Slider opened and selected the temporal layer...');
        Test.assertIsEqual(getStoreUIActiveFooterBarTab(mapId).tabId, 'time-slider');
        Test.assertIsEqual(getStoreUIActiveFooterBarTab(mapId).isOpen, true);
        Test.assertIsEqual(getStoreTimeSliderSelectedLayerPath(mapId), layerPath);
      },
      async (test): Promise<void> => {
        // Remove the temporal fixture before restoring selections altered by its removal.
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);
        this.getControllersRegistry().timeSliderController?.setSelectedLayerPathTimeSlider(initialSliderLayer);
        this.getControllersRegistry().layerController.setSelectedLayerPath(initialLayersLayer);
        await restorePanels();
      }
    );
  }
  /**
   * Tests localized Time Slider dates without replacing the selected temporal layer.
   *
   * @returns Whether every rendered thumb matches its locale-specific date
   */
  testDateLanguageSwitch(): Promise<Test<boolean[]>> {
    const mapId = this.getMapId();

    // Preserve the incoming locale, selected temporal layer, and panel state for later tests.
    const originalLanguage = getStoreAppDisplayLanguage(mapId);
    const originalSelection = getStoreTimeSliderSelectedLayerPath(mapId);
    const restorePanels = this.preserveShortcutPanelState();
    let rootLayerPath: string | undefined;
    return this.test(
      'Test Time Slider dates update when switching English and French...',
      async (test): Promise<boolean[]> => {
        const controller = this.getControllersRegistry().timeSliderController;
        if (!controller) throw new Error('The Time Slider controller is unavailable');

        // Register a real temporal fixture before opening the slider and selecting its layer.
        const layer = await this.addLayerEsriDynamicHistoFloodEvents(test, {
          onLayerPath: (root): void => {
            // Capture the cleanup path before subsequent loading or UI waits can fail.
            rootLayerPath = root;
          },
        });
        const layerPath = layer.getLayerPath();

        // Layer loading and Time Slider registration are separate readiness conditions.
        const slider = await waitForStoreTimeSliderLayer(mapId, layerPath);
        await this.toggleFooterbarTab(test, 'time-slider', true);
        controller.setSelectedLayerPathTimeSlider(layerPath);
        const observations: boolean[] = [];

        // Compare accessible dates with the timestamps on the same thumbs after each language change.
        for (const language of ['en', 'fr', 'en'] as const) {
          test.addStep(`Switching Time Slider date display to ${language}...`);
          // eslint-disable-next-line no-await-in-loop -- Each locale must render before switching the shared map again.
          await this.getMapViewer().setLanguage(language);

          // Wait for React to reformat every thumb without changing the registered timestamps.
          // eslint-disable-next-line no-await-in-loop -- Observe the current locale before starting the next switch.
          await whenThisThen(() => this.#matchesDateLanguage(layerPath, language, slider.values));
          observations.push(this.#matchesDateLanguage(layerPath, language, slider.values));
        }
        return observations;
      },
      (test, observations): void => {
        // Cover the initial English render, French translation, and return to English.
        test.addStep('Verifying each locale formats the unchanged slider timestamps...');
        Test.assertIsArrayEqual(observations, [true, true, true]);
      },
      async (test): Promise<void> => {
        // Clear the layer from the map and assert it was removed
        if (rootLayerPath) this.removeLayerConfigAndAssert(test, rootLayerPath);

        // Restore the original selection after fixture removal has updated the Time Slider store.
        await this.getMapViewer().setLanguage(originalLanguage);
        this.getControllersRegistry().timeSliderController?.setSelectedLayerPathTimeSlider(originalSelection);
        await restorePanels();
      }
    );
  }
  /**
   * Checks that rendered slider dates match the requested locale and original timestamps.
   *
   * @param layerPath - The selected temporal layer
   * @param language - The locale to verify
   * @param values - The timestamps captured before changing language
   * @returns Whether every thumb has the expected timestamp and localized date
   */
  #matchesDateLanguage(layerPath: string, language: TypeDisplayLanguage, values: number[]): boolean {
    const mapId = this.getMapId();
    const slider = getStoreTimeSliderLayer(mapId, layerPath);
    if (!slider) throw new Error(`Time Slider layer '${layerPath}' is no longer registered`);
    const legend = getStoreLayerLegendLayerByPath(mapId, layerPath);
    const thumbs = DomHelper.getTimeSliderDateValues(mapId);
    return (
      thumbs.length === values.length &&
      thumbs.length > 0 &&
      thumbs.every(
        ({ value, text }, index) =>
          value === values[index] &&
          text ===
            DateMgt.formatDate(
              value,
              (slider.displayDateFormat ?? legend?.displayDateFormat ?? getStoreAppDisplayDateFormatDefault(mapId).datetimeFormat)[
                language
              ],
              language,
              slider.displayDateTimezone ?? legend?.displayDateTimezone ?? getStoreAppDisplayDateTimezone(mapId),
              slider.serviceDateTemporalMode ?? legend?.dateTemporalMode ?? DateMgt.DEFAULT_TEMPORAL_MODE
            )
      )
    );
  }
}

// #region TYPES AND INTERFACES

/** Footer visibility and deletion outcomes captured during the temporal-layer lifecycle. */
type TimeSliderFooterLifecycleResult = {
  /** Tab visibility after each lifecycle transition. */
  visibility: boolean[];
  /** Whether undo preserved the final temporal layer and its slider entry. */
  preservedAfterUndo: boolean;
  /** Whether the final deletion completed. */
  deleted: boolean;
};

/** Values captured while testing time-slider reset behavior. */
type TimeSliderResetResult = {
  /** Values placed in the store before reset. */
  changedValues: number[];
  /** Defaults captured before reset. */
  defaultValuesBeforeReset: number[];
  /** Defaults remaining after reset. */
  defaultValuesAfterReset: number[];
  /** Current values after reset. */
  valuesAfterReset: number[];
};

/** Constrained values captured for each overlap scenario. */
type TimeSliderConstraintResult = {
  /** Discrete values constrained while moving the left thumb. */
  discreteLeftThumb: number[];
  /** Discrete values constrained while moving the right thumb. */
  discreteRightThumb: number[];
  /** Absolute values constrained while moving the left thumb. */
  absoluteLeftThumb: number[];
  /** Absolute values constrained while moving the right thumb. */
  absoluteRightThumb: number[];
};

/** Time dimensions captured for the landcover group and each of its sub-layers. */
type LandcoverGroupDimensionResult = {
  /** Time dimension of the 'landcover_groupe' group layer. */
  groupTimeDimension: TimeDimension | undefined;
  /** Time dimension of the 'landcover_2010_19classes' sub-layer. */
  year2010TimeDimension: TimeDimension | undefined;
  /** Time dimension of the 'landcover_2015_19classes' sub-layer. */
  year2015TimeDimension: TimeDimension | undefined;
  /** Time dimension of the 'landcover_2020_19classes' sub-layer. */
  year2020TimeDimension: TimeDimension | undefined;
  /** Time-slider store entry for the 'landcover_2010_19classes' sub-layer. */
  year2010TimeSliderValues: TypeTimeSliderValues | undefined;
  /** Time-slider store entry for the 'landcover_2015_19classes' sub-layer. */
  year2015TimeSliderValues: TypeTimeSliderValues | undefined;
  /** Time-slider store entry for the 'landcover_2020_19classes' sub-layer. */
  year2020TimeSliderValues: TypeTimeSliderValues | undefined;
};

// #endregion TYPES AND INTERFACES
