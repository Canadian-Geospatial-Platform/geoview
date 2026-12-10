import { TestConstants } from './constants';
import { GVAbstractTester } from './abstract-gv-tester';
import { Test } from '../core/test';
import { TestSkippedError } from '../core/exceptions';
import type { ClassType } from 'geoview-core/core/types/global-types';
import type {
  MapConfigLayerEntry,
  TypeGeoviewLayerConfig,
  TypeGeoviewLayerType,
  TypeLayerEntryConfig,
} from 'geoview-core/api/types/layer-schema-types';
import type { TypeOutfields } from 'geoview-core/api/types/map-schema-types';
import type {
  ConfigBaseClass,
  ConfigBaseClassProps,
  TypeLayerEntryShell,
} from 'geoview-core/api/config/validation-classes/config-base-class';
import type { AbstractBaseLayerEntryConfig } from 'geoview-core/api/config/validation-classes/abstract-base-layer-entry-config';
import { EsriImageLayerEntryConfig } from 'geoview-core/api/config/validation-classes/raster-validation-classes/esri-image-layer-entry-config';
import { EsriFeatureLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/esri-feature-layer-entry-config';
import { EsriDynamicLayerEntryConfig } from 'geoview-core/api/config/validation-classes/raster-validation-classes/esri-dynamic-layer-entry-config';
import { GroupLayerEntryConfig } from 'geoview-core/api/config/validation-classes/group-layer-entry-config';
import { OgcWmsLayerEntryConfig } from 'geoview-core/api/config/validation-classes/raster-validation-classes/ogc-wms-layer-entry-config';
import { OgcWfsLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/wfs-layer-entry-config';
import { GeoJSONLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/geojson-layer-entry-config';
import { CsvLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/csv-layer-entry-config';
import { OgcFeatureLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/ogc-layer-entry-config';
import { WkbLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/wkb-layer-entry-config';
import { KmlLayerEntryConfig } from 'geoview-core/api/config/validation-classes/vector-validation-classes/kml-layer-entry-config';
import { GeoTIFFLayerEntryConfig } from 'geoview-core/api/config/validation-classes/raster-validation-classes/geotiff-layer-entry-config';
import { ConfigApi, type ConfigFromTypeInfo } from 'geoview-core/api/config/config-api';
import type { GeoCoreLayerConfigResponse } from 'geoview-core/api/config/geocore';
import { attachGeoCoreResolvedEntries, GeoCore, resolveGeoCoreLayerEntries } from 'geoview-core/api/config/geocore';
import { Config } from 'geoview-core/api/config/config';
import { ConfigValidation } from 'geoview-core/api/config/config-validation';
import { GeoViewError } from 'geoview-core/core/exceptions/geoview-exceptions';
import type { LayerNoCapabilitiesError } from 'geoview-core/core/exceptions/layer-exceptions';
import { LayerInvalidGeoviewLayerTypeError, LayerServiceMetadataUnableToFetchError } from 'geoview-core/core/exceptions/layer-exceptions';
import { EsriDynamic } from 'geoview-core/geo/layer/geoview-layers/raster/esri-dynamic';
import { EsriFeature } from 'geoview-core/geo/layer/geoview-layers/vector/esri-feature';
import { EsriImage } from 'geoview-core/geo/layer/geoview-layers/raster/esri-image';
import { WMS } from 'geoview-core/geo/layer/geoview-layers/raster/wms';
import { WFS } from 'geoview-core/geo/layer/geoview-layers/vector/wfs';
import { GeoJSON } from 'geoview-core/geo/layer/geoview-layers/vector/geojson';
import { CSV } from 'geoview-core/geo/layer/geoview-layers/vector/csv';
import { OgcFeature } from 'geoview-core/geo/layer/geoview-layers/vector/ogc-feature';
import { WKB } from 'geoview-core/geo/layer/geoview-layers/vector/wkb';
import { KML } from 'geoview-core/geo/layer/geoview-layers/vector/kml';
import { GeoTIFF } from 'geoview-core/geo/layer/geoview-layers/raster/geotiff';
import { logger } from 'geoview-core/core/utils/logger';
import { getRequestedOgcLayerIds, restrictOgcLayerEntries } from 'geoview-core/core/utils/ogc-layer-helper';
import { UtilAddLayer } from 'geoview-core/core/components/layers/left-panel/add-new-layer/add-layer-utils';
import { generateId } from 'geoview-core/core/utils/utilities';

/**
 * Main Config testing class.
 */
export class ConfigTester extends GVAbstractTester {
  static readonly OGC_LAYER_RESTRICTION_URL = 'https://example.test/ows?SERVICE=WFS&LaYeRs=pub%3Arequested-layer%2CAnother%3ALayer';

  static readonly OGC_WMS_LAYER_RESTRICTION_URL = 'https://example.test/wms?SERVICE=WMS&layers=pub%3Arequested-layer';

  static readonly OGC_EMPTY_LAYERS_URL = 'https://example.test/ows?LAYERS=namespace%3Alayer%2C';

  static readonly OGC_LAYER_FIXTURE_ID = 'wfs-restriction-fixture';

  static readonly OGC_REQUESTED_LAYER_ID = 'pub:requested-layer';

  static readonly OGC_OTHER_REQUESTED_LAYER_ID = 'Another:Layer';

  static readonly OGC_REQUESTED_GROUP_ID = 'namespace:requested-group';

  static readonly OGC_REQUESTED_LEAF_ID = 'namespace:requested-leaf';

  static readonly OGC_GROUP_SIBLING_ID = 'namespace:sibling';

  static readonly OGC_UNRELATED_LAYER_ID = 'unrelated:layer';

  static readonly OGC_ADVERTISED_LAYER_ID = 'namespace:advertised';

  static readonly OGC_MISSING_LAYER_ID = 'namespace:missing';

  static readonly GEOCORE_FIXTURE_URL = 'https://example.test/MapServer';

  static readonly GEOCORE_FIXTURE_LAYER_ID = 'geocore-fixture';

  static readonly GEOCORE_FIXTURE_GROUP_ID = 'custom-group';

  static readonly GEOCORE_RCS_LAYER_IDS = [0, 1, 2];

  static readonly GEOCORE_CUSTOM_LAYER_ID = 7;

  /**
   * Returns the name of the Tester.
   *
   * @returns The name of the Tester
   */
  override getName(): string {
    return 'ConfigTester';
  }

  // #region ESRI DYNAMIC

  /**
   * Tests an Esri Dynamic layer configuration using Historical Flood information.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitEsriDynamicWithHistoricalFlood(): Promise<Test<TypeGeoviewLayerConfig>> {
    // Redirect
    return this.testInitEsriDynamic(
      TestConstants.HISTORICAL_FLOOD_URL_MAP_SERVER,
      TestConstants.HISTORICAL_FLOOD_LAYER_NAME,
      EsriDynamicLayerEntryConfig
    );
  }

  /**
   * Tests an Esri Dynamic layer configuration using CESI information.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitEsriDynamicWithCESI(): Promise<Test<TypeGeoviewLayerConfig>> {
    // Redirect
    return this.testInitEsriDynamic(TestConstants.CESI_MAP_SERVER, TestConstants.CESI_GROUP_0_LAYER_NAME, GroupLayerEntryConfig);
  }

  /**
   * Tests an Esri Dynamic Config.
   *
   * @param metadataAccessPath - The url of the Esri Dynamic layer
   * @param layerName - The name of the layer to be tested
   * @param expectedTypeFirstLayerEntry - The expected class type on which the assertions will be done
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitEsriDynamic(
    metadataAccessPath: string,
    layerName: string,
    expectedTypeFirstLayerEntry: ClassType<GroupLayerEntryConfig | EsriDynamicLayerEntryConfig>
  ): Promise<Test<TypeGeoviewLayerConfig>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const gvLayerType: TypeGeoviewLayerType = 'esriDynamic';

    // Complete the expected config by adding the geoviewLayerId and geoviewLayerName
    const expectedConfigFull = {
      ...{
        metadataAccessPath,
        listOfLayerEntryConfig: [{ layerEntryProps: { layerName } }],
      },
      geoviewLayerId: gvLayerId,
      geoviewLayerName: gvLayerName,
      geoviewLayerType: gvLayerType,
    };

    // Test
    return this.test(
      `Test an Esri Dynamic with ${layerName}`,
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${metadataAccessPath}`);

        // Initialize the layer config
        return EsriDynamic.initGeoviewLayerConfig(gvLayerId, gvLayerName, metadataAccessPath);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfigFull);

        // Take the first layer entry
        test.addStep('Verifying 1st layer entry config...');
        const layerEntry = result.listOfLayerEntryConfig[0];
        Test.assertIsInstance(layerEntry, expectedTypeFirstLayerEntry);
      }
    );
  }

  /**
   * Tests the behavior of an Esri Dynamic layer configuration when initialized with a bad URL.
   *
   * This is a negative test case where the `EsriDynamic.initGeoviewLayerConfig` method is expected
   * to fail due to an unreachable or invalid service URL. The test verifies that a
   * `LayerServiceMetadataUnableToFetchError` is thrown as expected.
   *
   * @returns A promise that resolves with a Test containing the error
   */
  testInitEsriDynamicBadUrl(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.testError(`Test an EsriDynamic config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await EsriDynamic.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  /**
   * Tests processing an Esri Dynamic layer configuration using Historical Flood information.
   *
   * Verifies that `ConfigApi.processLayerFromType` returns a valid `EsriDynamicLayerEntryConfig`
   * with the expected outfields configuration.
   *
   * @returns A promise that resolves with a Test containing the processed layer entry configs
   */
  testProcessEsriDynamicHistoricalFlood(): Promise<Test<ConfigBaseClass[]>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const metadataAccessPath = TestConstants.HISTORICAL_FLOOD_URL_MAP_SERVER;
    const layerId = TestConstants.HISTORICAL_FLOOD_LAYER_ID;
    const layerName = TestConstants.HISTORICAL_FLOOD_LAYER_NAME;

    // Test
    return this.test(
      `Test processing an Esri Dynamic with ${layerName}`,
      (test) => {
        // Set step
        test.addStep(`Processing geoview layer config on url: ${metadataAccessPath}`);

        // Process the config to get the layer entry configs
        return ConfigApi.processLayerFromType(
          'esriDynamic',
          gvLayerId,
          gvLayerName,
          metadataAccessPath,
          [
            {
              id: layerId,
              layerName: layerName,
            },
          ],
          false
        );
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected process...');
        Test.assertIsArray(result);
        Test.assertIsInstance(result[0], EsriDynamicLayerEntryConfig);

        // Verify the layer outfields
        ConfigTester.#helperStepOutfields(test, result[0], TestConstants.HISTORICAL_FLOOD_OUTFIELDS);
      }
    );
  }

  // #endregion ESRI DYNAMIC

  // #region ESRI FEATURE

  /**
   * Runs a test using an Esri Feature service for the Toronto Neighbourhoods layer.
   *
   * @returns A promise that resolves to the configured test instance
   */
  testInitEsriFeatureWithTorontoNeighbourhoods(): Promise<Test<TypeGeoviewLayerConfig>> {
    // Redirect
    return this.testInitEsriFeature(
      TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_URL,
      TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_LAYER_ID,
      TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_LAYER_NAME
    );
  }

  /**
   * Runs a test using an Esri Feature service for the Historical Flood Events layer.
   *
   * @returns A promise that resolves to the configured test instance
   */
  testInitEsriFeatureWithHistoricalFloodEvents(): Promise<Test<TypeGeoviewLayerConfig>> {
    // Redirect
    return this.testInitEsriFeature(
      TestConstants.HISTORICAL_FLOOD_URL_MAP_SERVER,
      TestConstants.HISTORICAL_FLOOD_LAYER_ID,
      TestConstants.HISTORICAL_FLOOD_LAYER_NAME
    );
  }

  /**
   * Runs a test using an Esri Feature service for the Forest Industry layer.
   *
   * @returns A promise that resolves to the configured test instance
   */
  testInitEsriFeatureWithForestIndustry(): Promise<Test<TypeGeoviewLayerConfig>> {
    // Redirect
    return this.testInitEsriFeature(
      TestConstants.FOREST_INDUSTRY_MAP_SERVER,
      TestConstants.FOREST_INDUSTRY_LAYER_ID,
      TestConstants.FOREST_INDUSTRY_LAYER_NAME
    );
  }

  /**
   * Tests an Esri Feature Config.
   *
   * @param metadataAccessPath - The url of the Esri Dynamic layer
   * @param layerId - The id of the layer to be tested
   * @param layerName - The name of the layer to be tested
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitEsriFeature(metadataAccessPath: string, layerId: string, layerName: string): Promise<Test<TypeGeoviewLayerConfig>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const gvLayerType: TypeGeoviewLayerType = 'esriFeature';

    // Complete the expected config by adding the geoviewLayerId and geoviewLayerName
    const expectedConfigFull = {
      ...{
        metadataAccessPath,
        listOfLayerEntryConfig: [{ layerEntryProps: { layerId: layerId, layerName: layerName } }],
      },
      geoviewLayerId: gvLayerId,
      geoviewLayerName: gvLayerName,
      geoviewLayerType: gvLayerType,
    };

    // Full url
    const fullUrl = `${metadataAccessPath}/${layerId}`;

    // Test
    return this.test(
      `Test an Esri Feature with ${layerName}`,
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${fullUrl}`);

        // Initialize the layer config
        return EsriFeature.initGeoviewLayerConfig(gvLayerId, gvLayerName, fullUrl);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfigFull);

        // Take the first layer entry
        test.addStep('Verifying 1st layer entry config...');
        const layerEntry = result.listOfLayerEntryConfig[0];
        Test.assertIsInstance(layerEntry, EsriFeatureLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of an Esri Feature layer configuration when initialized with a bad URL.
   *
   * This is a negative test case where the `EsriFeature.initGeoviewLayerConfig` method is expected
   * to fail due to an unreachable or invalid service URL. The test verifies that a
   * `LayerServiceMetadataUnableToFetchError` is thrown as expected.
   *
   * @returns A promise that resolves with a Test containing the error
   */
  testInitEsriFeatureBadUrl(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.testError(`Test an EsriFeature config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await EsriFeature.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  /**
   * Tests processing an Esri Feature layer configuration using Toronto Neighbourhoods information.
   *
   * Verifies that `ConfigApi.processLayerFromType` returns a valid `EsriFeatureLayerEntryConfig`
   * with the expected configuration.
   *
   * @returns A promise that resolves with a Test containing the processed layer entry configs
   */
  testProcessEsriFeatureWithTorontoNeighbourhoods(): Promise<Test<ConfigBaseClass[]>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const metadataAccessPath = TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_URL;
    const layerId = TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_LAYER_ID;
    const layerName = TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_LAYER_NAME;

    // Test
    return this.test(
      `Test processing an Esri Feature with ${layerName}`,
      (test) => {
        // Set step
        test.addStep(`Processing geoview layer config on url: ${metadataAccessPath}`);

        // Process the config to get the layer entry configs
        return ConfigApi.processLayerFromType(
          'esriFeature',
          gvLayerId,
          gvLayerName,
          metadataAccessPath,
          [
            {
              id: layerId,
              layerName: layerName,
            },
          ],
          false
        );
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected process...');
        Test.assertIsArray(result);
        Test.assertIsInstance(result[0], EsriFeatureLayerEntryConfig);

        // Verify the layer outfields
        ConfigTester.#helperStepOutfields(test, result[0], TestConstants.FEATURE_SERVER_TORONTO_NEIGHBOURHOODS_OUTFIELDS);
      }
    );
  }

  // #endregion ESRI FEATURE

  // #region ESRI IMAGE

  /**
   * Tests an Esri Image using the Elevation Image Server service.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitEsriImageWithElevation(): Promise<Test<TypeGeoviewLayerConfig>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const gvLayerType: TypeGeoviewLayerType = 'esriImage';
    const metadataAccessPath = TestConstants.IMAGE_SERVER_ELEVATION_URL;
    const layerId = TestConstants.IMAGE_SERVER_ELEVATION_LAYER_ID;

    // Complete the expected config by adding the geoviewLayerId and geoviewLayerName
    const expectedConfigFull = {
      ...{
        metadataAccessPath,
        listOfLayerEntryConfig: [{ layerEntryProps: { layerId } }],
      },
      geoviewLayerId: gvLayerId,
      geoviewLayerName: gvLayerName,
      geoviewLayerType: gvLayerType,
    };

    // Test
    return this.test(
      `Test Esri Image with ${layerId}`,
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${metadataAccessPath}`);

        // Initialize the layer config
        return EsriImage.initGeoviewLayerConfig(gvLayerId, gvLayerName, metadataAccessPath);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfigFull);

        // Take the first layer entry
        test.addStep('Verifying 1st layer entry config...');
        const layerEntry = result.listOfLayerEntryConfig[0];
        Test.assertIsInstance(layerEntry, EsriImageLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing an Esri Image layer configuration using an invalid metadata URL.
   * This test verifies that when an Esri Image layer configuration is initialized with an invalid or unreachable
   * metadata URL, the initialization process fails as expected and throws a
   * {@link LayerServiceMetadataUnableToFetchError}.
   *
   * @returns A promise that resolves with the test result, expecting a `LayerServiceMetadataUnableToFetchError`
   */
  testInitEsriImageBadUrl(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.testError(`Test an EsriImage config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await EsriImage.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  // #endregion ESRI IMAGE

  // #region WMS

  /**
   * Tests a WMS Config using OWS Terrestris.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitWMSLayerWithOWSTerrestris(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.OWS_TERRESTRIS;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'ogcWms';
    const gvLayerName = 'OpenStreetMap WMS';
    const fullSubLayers = true;

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the Esri Feature config
    return this.test(
      'Test a WMS with OWS Terrestris',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return WMS.initGeoviewLayerConfig(gvLayerId, gvLayerName, url, false, fullSubLayers);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 1 layer entry in the config root...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Take the first layer entry
        const layerEntry = result.listOfLayerEntryConfig[0];
        test.addStep('Verifying 1st layer entry config to be a group...');
        Test.assertIsInstance(layerEntry, GroupLayerEntryConfig);

        // Supposedly 11 sub layer entries
        test.addStep('Verifying 11 layer entries in the config sub root...');
        Test.assertIsArrayLengthEqual(layerEntry.listOfLayerEntryConfig, 11);

        // Take the first layer entry
        test.addStep('Verifying 1st sub-layer entry config to be a WMS (as well as others)...');
        const subLayerEntry1 = layerEntry.listOfLayerEntryConfig[0];
        Test.assertIsInstance(subLayerEntry1, OgcWmsLayerEntryConfig);
        Test.assertIsEqual(subLayerEntry1.layerId, 'OSM-WMS');
      }
    );
  }

  /**
   * Tests a WMS Config using OWS Terrestris without full sub layers.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitWMSLayerWithOWSTerrestrisNoFullSubLayers(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.OWS_TERRESTRIS;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'ogcWms';
    const gvLayerName = 'OpenStreetMap WMS';
    const fullSubLayers = false;

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the Esri Feature config
    return this.test(
      'Test a WMS with OWS Terrestris no full sub layers',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return WMS.initGeoviewLayerConfig(gvLayerId, gvLayerName, url, false, fullSubLayers);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 2 layer entry in the config root...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Take the first layer entry
        const layerEntry = result.listOfLayerEntryConfig[0];
        test.addStep('Verifying 1st layer entry config to a GroupLayerEntryConfig...');
        Test.assertIsInstance(layerEntry, GroupLayerEntryConfig);

        // Check nothing else loaded as entries
        Test.assertIsArrayLengthEqual(layerEntry.listOfLayerEntryConfig, 0);
      }
    );
  }

  /**
   * Tests a WMS Config using Datacube MSI.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitWMSLayerWithDatacubeMSI(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.DATACUBE_MSI_URL;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'ogcWms';
    const gvLayerName = 'Layers / Couches';
    const fullSubLayers = true;

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a WMS with Datacube MSI',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return WMS.initGeoviewLayerConfig(gvLayerId, gvLayerName, url, false, fullSubLayers);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 2 layer entries
        test.addStep('Verifying 1 layer entry in the config root...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Take the first layer entry
        const layerEntry = result.listOfLayerEntryConfig[0];
        test.addStep('Verifying 1st layer entry config to be a group...');
        Test.assertIsInstance(layerEntry, GroupLayerEntryConfig);

        // Supposedly 2 sub layer entries
        test.addStep('Verifying 2 layer entries in the config sub root...');
        Test.assertIsArrayLengthEqual(layerEntry.listOfLayerEntryConfig, 2);

        // Take the first layer entry
        test.addStep('Verifying 1st sub layer entry...');
        const subLayerEntry1 = layerEntry.listOfLayerEntryConfig[0];
        Test.assertIsInstance(subLayerEntry1, OgcWmsLayerEntryConfig);
        Test.assertIsEqual(subLayerEntry1.layerId, TestConstants.DATACUBE_MSI_LAYER_NAME_MSI);

        // Take the second layer entry
        test.addStep('Verifying 2nd layer entry...');
        const subLayerEntry2 = layerEntry.listOfLayerEntryConfig[1];
        Test.assertIsInstance(subLayerEntry2, OgcWmsLayerEntryConfig);
        Test.assertIsEqual(subLayerEntry2.layerId, TestConstants.DATACUBE_MSI_LAYER_NAME_MSI_OR_MORE);
      }
    );
  }

  /**
   * Tests a WMS Config using Datacube MSI without full sub layers.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitWMSLayerWithDatacubeMSINoFullSubLayers(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.DATACUBE_MSI_URL;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'ogcWms';
    const gvLayerName = 'Layers / Couches';
    const fullSubLayers = false;

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a WMS with Datacube MSI',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return WMS.initGeoviewLayerConfig(gvLayerId, gvLayerName, url, false, fullSubLayers);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 2 layer entries
        test.addStep('Verifying 1 layer entry in the config root...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Take the first layer entry
        const layerEntry = result.listOfLayerEntryConfig[0];
        test.addStep('Verifying 1st layer entry config to be a group...');
        Test.assertIsInstance(layerEntry, GroupLayerEntryConfig);

        // Check nothing else loaded as entries
        Test.assertIsArrayLengthEqual(layerEntry.listOfLayerEntryConfig, 0);
      }
    );
  }

  /**
   * Tests the behavior of initializing a WMS layer configuration using an invalid metadata URL.
   *
   * This test verifies that when a WMS layer configuration is initialized with an invalid or unreachable
   * metadata URL, the initialization process fails as expected and throws a
   * {@link LayerNoCapabilitiesError}.
   *
   * @returns A promise that resolves with the test result, expecting a `LayerNoCapabilitiesError`
   */
  testInitWMSBadUrl(): Promise<Test<LayerNoCapabilitiesError>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.testError(`Test a WMS config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await WMS.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  /**
   * Tests processing a WMS layer configuration using Airborne Radioactivity information.
   *
   * Verifies that `ConfigApi.processLayerFromType` returns a valid `OgcWmsLayerEntryConfig`
   * with the expected outfields configuration.
   *
   * @param isRunningOnVPN - Whether the test is running on VPN (required to reach the service)
   * @returns A promise that resolves with a Test containing the processed layer entry configs
   * @throws {TestSkippedError} When not running on VPN
   */
  testProcessWMSAirborneRadioactivity(isRunningOnVPN: boolean): Promise<Test<ConfigBaseClass[]>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const metadataAccessPath = TestConstants.AIRBORNE_RADIOACTIVITY_WMS_URL;
    const layerName = 'Airborne Radioactivity';

    // Test
    return this.test(
      `Test processing a WMS with ${layerName}`,
      (test) => {
        // If not running on VPN, skip it
        if (!isRunningOnVPN) {
          throw new TestSkippedError('Not running on VPN');
        }

        // Set step
        test.addStep(`Processing geoview layer config on url: ${metadataAccessPath}`);

        // Process the config to get the layer entry configs
        return ConfigApi.processLayerFromType(
          'ogcWms',
          gvLayerId,
          gvLayerName,
          metadataAccessPath,
          [
            {
              id: TestConstants.AIRBORNE_RADIOACTIVITY_WMS_LAYER_ID,
              layerName,
            },
          ],
          false
        );
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected process...');
        Test.assertIsArray(result);
        Test.assertIsInstance(result[0], OgcWmsLayerEntryConfig);

        // Verify the layer outfields
        ConfigTester.#helperStepOutfields(test, result[0], TestConstants.AIRBORNE_RADIOACTIVITY_WMS_OUTFIELDS);
      }
    );
  }

  /**
   * Tests WMS LAYERS URL restrictions scope discovered entries and the final Add Layer config.
   *
   * @returns A promise that resolves when the WMS restriction checks complete
   */
  testWmsLayerRestrictionFixture(): Promise<Test<{ requestedIds: string[]; finalConfigIds: string[] }>> {
    const requestedLayerId = ConfigTester.OGC_REQUESTED_LAYER_ID;

    // Keep capabilities deterministic while exercising the same shared restriction used by WMS discovery.
    const serviceEntries: TypeLayerEntryShell[] = [
      { id: requestedLayerId, layerName: 'Requested layer' },
      { id: ConfigTester.OGC_OTHER_REQUESTED_LAYER_ID, layerName: 'Other layer' },
      { id: ConfigTester.OGC_UNRELATED_LAYER_ID, layerName: 'Unrelated layer' },
    ];

    return this.test(
      'Test WMS LAYERS URL restrictions scope discovered entries...',
      (test) => {
        test.addStep('Parsing the explicitly requested WMS layer identifier...');
        const requestedIds = getRequestedOgcLayerIds(ConfigTester.OGC_WMS_LAYER_RESTRICTION_URL) ?? [];
        test.addStep('Restricting the WMS capabilities fixture to the requested layer...');
        const restrictedEntries = restrictOgcLayerEntries(serviceEntries, requestedIds);
        const layerTree = WMS.createGeoviewLayerConfig(
          generateId(),
          'WMS restriction fixture',
          ConfigTester.OGC_WMS_LAYER_RESTRICTION_URL,
          undefined,
          false,
          restrictedEntries,
          false
        );

        // Check the final builder as well as discovery so filtered-out IDs cannot re-enter the config.
        const finalConfig = UtilAddLayer.buildGeoLayerToAdd({
          layerIdsToAdd: requestedIds,
          layerName: 'Requested layer',
          layerType: 'ogcWms',
          layerURL: ConfigTester.OGC_WMS_LAYER_RESTRICTION_URL,
          layerTree,
          isGeoCore: false,
        });
        const finalConfigIds = finalConfig.listOfLayerEntryConfig?.map((entry) => entry.layerId) ?? [];
        return { requestedIds, finalConfigIds };
      },
      (test, result) => {
        test.addStep('Verifying the capabilities fixture exposes only the requested WMS layer...');
        Test.assertIsArrayEqual(result.requestedIds, [requestedLayerId]);
        test.addStep('Verifying unrelated WMS layers are absent from the final Add Layer config...');
        Test.assertIsArrayEqual(result.finalConfigIds, [requestedLayerId]);
      }
    );
  }

  // #endregion WMS

  // #region WFS

  /**
   * Tests a WFS Config using Geomet Current Conditions layer.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testInitWFSLayerWithGeometCurrentConditions(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.GEOMET_URL;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'ogcWfs';
    const gvLayerName = 'Current Conditions';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a WFS with Geomet Current Conditions',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return WFS.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 92 layer entries
        test.addStep('Verifying minimal count of layer entries in the config...');
        Test.assertIsArrayLengthMinimal(result.listOfLayerEntryConfig, 90);

        // Check at least one has the correct layerId
        test.addStep('Verifying Current Conditions in the list...');
        const foundLayerEntry = result.listOfLayerEntryConfig.find(
          (layerEntry) => layerEntry.layerId === TestConstants.GEOMET_URL_CURRENT_COND_LAYER_ID
        );
        Test.assertIsDefined('listOfLayerEntryConfig with Current Conditions', foundLayerEntry);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(foundLayerEntry, OgcWfsLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing a WFS layer configuration using an invalid metadata URL.
   *
   * This test verifies that when a WFS layer configuration is initialized with an invalid or unreachable
   * metadata URL, the initialization process fails as expected and throws a
   * {@link LayerServiceMetadataUnableToFetchError}.
   *
   * @returns A promise that resolves with the test result, expecting a `LayerServiceMetadataUnableToFetchError`
   */
  testInitWFSBadUrl(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.testError(`Test a WFS config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await WFS.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  /**
   * Tests the behavior of initializing a WFS layer configuration using a 'valid' URL, but without a GetCapabilities response.
   *
   * This test verifies that when a WFS layer configuration is initialized and the initialization process fails as expected and throws a
   * {@link LayerNoCapabilitiesError}.
   *
   * @returns A promise that resolves with the test result, expecting a `LayerNoCapabilitiesError`
   */
  testInitWFSOkayUrlNoCap(): Promise<Test<LayerNoCapabilitiesError>> {
    // The bad url which still respond something (not a 404, 500, etc)
    const urlBad: string = TestConstants.FAKE_URL_ALWAYS_RETURNING_RESPONSE_INSTEAD_OF_NETWORK_ERROR;

    // Test
    return this.testError(
      `Test a WFS config with a okay url but no capabilities...`,
      LayerServiceMetadataUnableToFetchError,
      async (test) => {
        // Creating the configuration
        test.addStep('Creating the GeoView Layer Configuration...');

        // Try it and expect a fail
        await WFS.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
      }
    );
  }

  /**
   * Tests processing a WFS layer configuration using Geomet Current Conditions information.
   *
   * Verifies that `ConfigApi.processLayerFromType` returns a valid `OgcWfsLayerEntryConfig`
   * with the expected configuration.
   *
   * @returns A promise that resolves with a Test containing the processed layer entry configs
   */
  testProcessWFSGeomet(): Promise<Test<ConfigBaseClass[]>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const metadataAccessPath = TestConstants.GEOMET_URL;
    const layerName = 'Current Conditions';

    // Test
    return this.test(
      `Test processing a WFS with ${layerName}`,
      (test) => {
        // Set step
        test.addStep(`Processing geoview layer config on url: ${metadataAccessPath}`);

        // Process the config to get the layer entry configs
        return ConfigApi.processLayerFromType(
          'ogcWfs',
          gvLayerId,
          gvLayerName,
          metadataAccessPath,
          [
            {
              id: TestConstants.GEOMET_URL_CURRENT_COND_LAYER_ID,
              layerName,
            },
          ],
          false
        );
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected process...');
        Test.assertIsArray(result);
        Test.assertIsInstance(result[0], OgcWfsLayerEntryConfig);

        // Verify the layer outfields
        ConfigTester.#helperStepOutfields(test, result[0], TestConstants.GEOMET_WFS_OUTFIELDS);
      }
    );
  }

  /**
   * Tests OGC LAYERS URL parsing, discovery scoping, and final Add Layer configuration.
   *
   * @returns A promise that resolves when the discovery restriction checks complete
   */
  testOgcLayerRestrictionFixtures(): Promise<
    Test<{
      parsedIds: string[];
      requestedIds: string[];
      finalConfigIds: string[];
      requestedGroupIds: string[];
      requestedLeafIds: string[];
      unrestrictedIds: string[];
    }>
  > {
    const requestedLayerId = ConfigTester.OGC_REQUESTED_LAYER_ID;
    const otherRequestedLayerId = ConfigTester.OGC_OTHER_REQUESTED_LAYER_ID;
    const groupId = ConfigTester.OGC_REQUESTED_GROUP_ID;
    const leafId = ConfigTester.OGC_REQUESTED_LEAF_ID;

    // Include a requested leaf, a parent group with a sibling, and an unrelated top-level entry.
    const serviceEntries: TypeLayerEntryShell[] = [
      { id: requestedLayerId, layerName: 'Requested layer' },
      {
        id: groupId,
        layerName: 'Requested group',
        listOfLayerEntryConfig: [
          { id: leafId, layerName: 'Requested leaf' },
          { id: ConfigTester.OGC_GROUP_SIBLING_ID, layerName: 'Sibling' },
        ],
      },
      { id: otherRequestedLayerId, layerName: 'Other requested layer' },
      { id: ConfigTester.OGC_UNRELATED_LAYER_ID, layerName: 'Unrelated layer' },
    ];

    return this.test(
      'Test OGC LAYERS URL restrictions scope discovered entries...',
      (test) => {
        test.addStep('Parsing namespaced identifiers from mixed-case LAYERS and URL-encoded values...');
        const parsedIds = getRequestedOgcLayerIds(ConfigTester.OGC_LAYER_RESTRICTION_URL) ?? [];
        test.addStep('Restricting a fixture catalog to multiple requested layers...');
        const restrictedEntries = restrictOgcLayerEntries(serviceEntries, parsedIds);
        const requestedIds = restrictedEntries.map((entry) => `${entry.id}`);
        const layerTree = WFS.createGeoviewLayerConfig(
          ConfigTester.OGC_LAYER_FIXTURE_ID,
          'WFS restriction fixture',
          ConfigTester.OGC_LAYER_RESTRICTION_URL,
          false,
          'all',
          restrictedEntries
        );

        // Verify Add Layer preserves the discovery restriction through final configuration construction.
        const finalConfig = UtilAddLayer.buildGeoLayerToAdd({
          layerIdsToAdd: requestedIds,
          layerName: 'Requested layers',
          layerType: 'ogcWfs',
          layerURL: ConfigTester.OGC_LAYER_RESTRICTION_URL,
          layerTree,
          isGeoCore: false,
        });
        const finalConfigIds = finalConfig.listOfLayerEntryConfig?.map((entry) => entry.layerId) ?? [];
        test.addStep('Keeping a requested group subtree while excluding unrelated entries...');
        const requestedGroupEntries = restrictOgcLayerEntries(serviceEntries, [groupId]);

        // A group request intentionally keeps every descendant, including the sibling beneath that group.
        const requestedGroupIds = [
          ...requestedGroupEntries.map((entry) => `${entry.id}`),
          ...(requestedGroupEntries[0].listOfLayerEntryConfig?.map((entry) => `${entry.id}`) ?? []),
        ];
        test.addStep('Keeping a requested leaf without its parent or sibling...');
        const requestedLeafIds = restrictOgcLayerEntries(serviceEntries, [leafId]).map((entry) => `${entry.id}`);
        test.addStep('Leaving the full catalog unchanged when LAYERS is absent...');
        const unrestrictedIds = restrictOgcLayerEntries(serviceEntries, undefined).map((entry) => `${entry.id}`);
        return { parsedIds, requestedIds, finalConfigIds, requestedGroupIds, requestedLeafIds, unrestrictedIds };
      },
      (test, result) => {
        test.addStep('Verifying case, namespace, and URL decoding are preserved...');
        Test.assertIsArrayEqual(result.parsedIds, [requestedLayerId, otherRequestedLayerId]);
        test.addStep('Verifying only the requested entries are exposed...');
        Test.assertIsArrayEqual(result.requestedIds, [requestedLayerId, otherRequestedLayerId]);
        test.addStep('Verifying the final Add Layer configuration contains only requested entries...');
        Test.assertIsArrayEqual(result.finalConfigIds, [requestedLayerId, otherRequestedLayerId]);
        test.addStep('Verifying a requested group retains descendants but not unrelated entries...');
        Test.assertIsArrayEqual(result.requestedGroupIds, [groupId, leafId, ConfigTester.OGC_GROUP_SIBLING_ID]);
        test.addStep('Verifying a requested leaf excludes its parent and sibling...');
        Test.assertIsArrayEqual(result.requestedLeafIds, [leafId]);
        test.addStep('Verifying unrestricted discovery retains the full service catalog...');
        Test.assertIsArrayEqual(result.unrestrictedIds, [
          requestedLayerId,
          groupId,
          otherRequestedLayerId,
          ConfigTester.OGC_UNRELATED_LAYER_ID,
        ]);
      }
    );
  }

  /**
   * Tests that an OGC LAYERS identifier absent from capabilities raises validation feedback.
   *
   * @returns A promise that resolves when the expected validation error is observed
   */
  testOgcLayerRestrictionUnknownId(): Promise<Test<GeoViewError>> {
    const serviceEntries: TypeLayerEntryShell[] = [{ id: ConfigTester.OGC_ADVERTISED_LAYER_ID, layerName: 'Advertised layer' }];

    return this.testError(
      'Test an unknown OGC LAYERS identifier does not fall back to the catalog...',
      GeoViewError,
      (test) => {
        test.addStep('Restricting a fixture catalog to an unadvertised identifier...');
        restrictOgcLayerEntries(serviceEntries, [ConfigTester.OGC_MISSING_LAYER_ID]);
      },
      (test, error) => {
        test.addStep('Verifying the requested layer validation error...');
        Test.assertIsEqual(error.messageKey, 'validation.layer.requestedLayersNotFound');
      }
    );
  }

  /**
   * Tests that an empty OGC LAYERS identifier raises validation feedback.
   *
   * @returns A promise that resolves when the expected validation error is observed
   */
  testOgcLayerRestrictionEmptyId(): Promise<Test<GeoViewError>> {
    return this.testError(
      'Test an empty OGC LAYERS identifier is rejected...',
      GeoViewError,
      (test) => {
        test.addStep('Parsing a LAYERS parameter containing an empty identifier...');
        getRequestedOgcLayerIds(ConfigTester.OGC_EMPTY_LAYERS_URL);
      },
      (test, error) => {
        test.addStep('Verifying the empty identifier validation error...');
        Test.assertIsEqual(error.messageKey, 'validation.layer.emptyLayersParameter');
      }
    );
  }

  // #endregion WFS

  // #region GeoJSON

  /**
   * Tests a GeoJSON Config using datasets/geojson/metadata.meta file.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testGeojsonWithMetadataMeta(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.GEOJSON_METADATA_META;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'GeoJSON';
    const gvLayerName = 'GeojsonLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a Geojson with metadata.meta file',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return GeoJSON.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 1 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Check at least one has the correct layerId
        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.GEOJSON_METADATA_META_FILE);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], GeoJSONLayerEntryConfig);
      }
    );
  }

  /**
   * Tests a GeoJSON Config using the GeometryCollection sample file.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testGeojsonWithGeometryCollection(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = `${TestConstants.GEOJSON_DATASET_ROOT}/${TestConstants.GEOJSON_GEOMETRY_COLLECTION}`;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'GeoJSON';
    const gvLayerName = 'GeojsonGeometryCollectionLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
      metadataAccessPath: TestConstants.GEOJSON_DATASET_ROOT,
    };

    return this.test(
      'Test a Geojson with GeometryCollection sample file',
      (test) => {
        test.addStep(`Initializing config on url: ${url}`);

        return GeoJSON.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        test.addStep('Verifying 1 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.GEOJSON_GEOMETRY_COLLECTION);

        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], GeoJSONLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing a GeoJSON layer configuration using an invalid data URL
   * that does not point to a valid metadata file.
   *
   * This test verifies that when a GeoJSON layer configuration is initialized with an invalid or
   * unreachable URL (without a `.meta` suffix), the initialization process does not throw an error,
   * but instead correctly **skips** metadata loading as intended.
   *
   * @returns A promise that resolves with nothing
   */
  testGeoJSONBadUrlExpectSkip(): Promise<Test<void>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.test(
      `Test a GeoJSON config with a bad url expecting a skip...`,
      async (test) => {
        // Creating the configuration
        test.addStep('Creating the GeoView Layer Configuration...');

        // Try it and expect a fail
        await GeoJSON.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
      },
      (test) => {
        // Perform assertions
        test.addStep(`At this point, the metadata was skipped and that's as intended...`);
      }
    );
  }

  /**
   * Tests the behavior of initializing a GeoJSON layer configuration using an invalid metadata URL.
   *
   * This test verifies that when a GeoJSON layer configuration is initialized with a metadata URL
   * ending in `.meta` that is invalid or unreachable, the initialization process correctly **fails**
   * and throws a {@link LayerServiceMetadataUnableToFetchError}.
   *
   * @returns A promise that resolves with the test result, expecting a {@link LayerServiceMetadataUnableToFetchError}
   */
  testGeoJSONBadUrlExpectError(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url ending in .meta
    const urlBad = 'https://badurl/oops/metadata.meta';

    // Test
    return this.testError(
      `Test a GeoJSON config with a bad url expecting a fail...`,
      LayerServiceMetadataUnableToFetchError,
      async (test) => {
        // Creating the configuration
        test.addStep('Creating the GeoView Layer Configuration...');

        // Try it and expect a fail
        await GeoJSON.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
      }
    );
  }

  /**
   * Tests processing a GeoJSON layer configuration using the Polygons dataset.
   *
   * Verifies that `ConfigApi.processLayerFromType` returns a valid `GeoJSONLayerEntryConfig`
   * with the expected configuration.
   *
   * @returns A promise that resolves with a Test containing the processed layer entry configs
   */
  testProcessGeoJsonPolygons(): Promise<Test<ConfigBaseClass[]>> {
    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerName = 'gvLayerName';
    const metadataAccessPath = TestConstants.GEOJSON_METADATA_META;
    const layerName = 'Polygons';

    // Test
    return this.test(
      `Test processing a GeoJSON with ${layerName}`,
      (test) => {
        // Set step
        test.addStep(`Processing geoview layer config on url: ${metadataAccessPath}`);

        // Process the config to get the layer entry configs
        return ConfigApi.processLayerFromType(
          'GeoJSON',
          gvLayerId,
          gvLayerName,
          metadataAccessPath,
          [
            {
              id: TestConstants.GEOJSON_POLYGONS,
              layerName,
            },
          ],
          false
        );
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected process...');
        Test.assertIsArray(result);
        Test.assertIsInstance(result[0], GeoJSONLayerEntryConfig);

        // Verify the layer outfields
        ConfigTester.#helperStepOutfields(test, result[0], TestConstants.GEOJSON_POLYGONS_OUTFIELDS);
      }
    );
  }

  // #endregion GeoJSON

  // #region CSV

  /**
   * Tests a CSV Config using csv file.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testCSVWithStationList(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.CSV_STATION_LIST;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'CSV';
    const gvLayerName = 'CSVLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a CSV with CSV file',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return CSV.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 1 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Check at least one has the correct layerId
        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.CSV_STATION_LIST_FILE);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], CsvLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing a CSV layer configuration using an invalid URL.
   * This test verifies that when a CSV layer configuration is initialized with an invalid or unreachable
   * URL, the initialization process correctly skips metadata loading as intended.
   *
   * @returns A promise that resolves when the test completes successfully
   */
  testCSVBadUrlExpectSkip(): Promise<Test<void>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.test(
      `Test a CSV config with a bad url expecting a skip...`,
      async (test) => {
        // Creating the configuration
        test.addStep('Creating the GeoView Layer Configuration...');

        // Try it and expect a fail
        await CSV.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
      },
      (test) => {
        // Perform assertions
        test.addStep(`At this point, the metadata was skipped and that's as intended...`);
      }
    );
  }

  // #endregion CSV

  // #region OGC Feature

  /**
   * Tests an OGC Feature Config using a Pygeoapi service.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testOGCFeatureLakes(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.PYGEOAPI_B6RYUVAKK5;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'ogcFeature';
    const gvLayerName = 'OGCLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test an OGC Feature with Lakes',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return OgcFeature.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 2 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 2);

        // Check at least one has the correct layerId
        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.PYGEOAPI_B6RYUVAKK5_LAKES);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], OgcFeatureLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing an OGC Feature layer configuration using an invalid metadata URL.
   *
   * This test verifies that when an OGC Feature layer configuration is initialized with an invalid or unreachable
   * metadata URL, the initialization process fails as expected and throws a
   * {@link LayerServiceMetadataUnableToFetchError}.
   *
   * @returns A promise that resolves with the test result, expecting a `LayerServiceMetadataUnableToFetchError`
   */
  testOGCFeatureBadUrl(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.testError(`Test an OGC Feature config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await OgcFeature.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  // #endregion OGC Feature

  // #region WKB

  /**
   * Tests a WKB using South Africa.
   *
   * @returns A promise that resolves with a Test containing the configuration
   */
  testWKBWithSouthAfrica(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.WKB_SOUTH_AFRICA;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'WKB';
    const gvLayerName = 'WKBLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a WKB with South Africa',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return WKB.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 1 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Check at least one has the correct layerId
        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.WKB_SOUTH_AFRICA);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], WkbLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing a WKB GeoView layer configuration using an invalid metadata URL.
   *
   * This test verifies that when a WKB layer configuration is initialized with an invalid or unreachable
   * metadata URL, the initialization process fails as expected and throws a
   * {@link LayerServiceMetadataUnableToFetchError}.
   *
   * @returns A promise that resolves with the test result, expecting a `LayerServiceMetadataUnableToFetchError`
   */
  testWKBBadUrlExpectFail(): Promise<Test<LayerServiceMetadataUnableToFetchError>> {
    // The bad url
    const urlBad = 'https://badurl/oops/metadata.meta';

    // Test
    return this.testError(`Test a WKB config with a bad url...`, LayerServiceMetadataUnableToFetchError, async (test) => {
      // Creating the configuration
      test.addStep('Creating the GeoView Layer Configuration...');

      // Try it and expect a fail
      await WKB.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
    });
  }

  // #endregion WKB

  // #region KML

  /**
   * Tests a KML using Tornado.
   *
   * @returns A promise that resolves when the test completes successfully
   */
  testKMLWithTornado(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.KML_TORNADO;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'KML';
    const gvLayerName = 'KMLLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the WMS
    return this.test(
      'Test a KML with Tornado file',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return KML.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 1 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Check at least one has the correct layerId
        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.KML_TORNADO_FILE);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], KmlLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing a KML GeoView layer configuration using an invalid URL.
   *
   * This test ensures that when the provided KML URL is invalid or unreachable, the initialization
   * process correctly skips metadata loading instead of throwing an unhandled error or proceeding incorrectly.
   *
   * @returns A promise that resolves when the test completes successfully
   */
  testKMLBadUrlExpectSkip(): Promise<Test<void>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.test(
      `Test a KML config with a bad url expecting a skip...`,
      async (test) => {
        // Creating the configuration
        test.addStep('Creating the GeoView Layer Configuration...');

        // Try it and expect a fail
        await KML.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
      },
      (test) => {
        // Perform assertions
        test.addStep(`At this point, the metadata was skipped and that's as intended...`);
      }
    );
  }

  // #endregion KML

  // #region GeoTIFF

  /**
   * Tests a GeoTIFF using datacube vegetation.
   *
   * @returns A promise that resolves when the test completes successfully
   */
  testGeoTIFFWithVegetation(): Promise<Test<TypeGeoviewLayerConfig>> {
    // The url
    const url = TestConstants.GEOTIFF_VEGETATION;

    // Dummy names
    const gvLayerId = 'gvLayerId';
    const gvLayerType: TypeGeoviewLayerType = 'GeoTIFF';
    const gvLayerName = 'GeoTIFFLayer';

    // Expected config
    const expectedConfig = {
      geoviewLayerId: gvLayerId,
      geoviewLayerType: gvLayerType,
      geoviewLayerName: gvLayerName,
    };

    // Test the GeoTIFF
    return this.test(
      'Test a GeoTIFF with Vegetation',
      (test) => {
        // Set step
        test.addStep(`Initializing config on url: ${url}`);

        // Initialize the layer config
        return GeoTIFF.initGeoviewLayerConfig(gvLayerId, gvLayerName, url);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected config...');
        Test.assertJsonObject(result, expectedConfig);

        // Supposedly 1 layer entry
        test.addStep('Verifying 1 layer entry in the config...');
        Test.assertIsArrayLengthEqual(result.listOfLayerEntryConfig, 1);

        // Check at least one has the correct layerId
        test.addStep('Verifying layer id in the list...');
        Test.assertIsEqual(result.listOfLayerEntryConfig[0].layerId, TestConstants.GEOTIFF_VEGETATION_FILE);

        // Check it's the right type
        test.addStep('Verifying layer entry is of the right type...');
        Test.assertIsInstance(result.listOfLayerEntryConfig[0], GeoTIFFLayerEntryConfig);
      }
    );
  }

  /**
   * Tests the behavior of initializing a GeoTIFF GeoView layer configuration using an invalid URL.
   *
   * This test ensures that when the provided GeoTIFF URL is invalid or unreachable, the initialization
   * process correctly skips metadata loading instead of throwing an unhandled error or proceeding incorrectly.
   *
   * @returns A promise that resolves when the test completes successfully
   */
  testGeoTIFFBadUrlExpectSkip(): Promise<Test<void>> {
    // The bad url
    const urlBad: string = TestConstants.BAD_URL;

    // Test
    return this.test(
      `Test a GeoTIFF config with a bad url expecting a skip...`,
      async (test) => {
        // Creating the configuration
        test.addStep('Creating the GeoView Layer Configuration...');

        // Try it and expect a fail
        await GeoTIFF.initGeoviewLayerConfig('gvLayerId', 'gvLayerName', urlBad);
      },
      (test) => {
        // Perform assertions
        test.addStep(`At this point, the metadata was skipped and that's as intended...`);
      }
    );
  }

  // #endregion GeoTIFF

  // #region Geocore

  /**
   * Tests the Geocore service using Airborne Radioactivity information.
   *
   * @returns A promise that resolves with the Test containing the response from Geocore
   */
  testStandaloneGeocoreWithAirborne(): Promise<Test<GeoCoreLayerConfigResponse>> {
    // The values
    const uuid = TestConstants.AIRBORNE_RADIOACTIVITY_UUID;
    const expectedConfig = {
      config: {
        geoviewLayerId: TestConstants.AIRBORNE_RADIOACTIVITY_UUID,
        geoviewLayerType: 'esriDynamic',
        geoviewLayerName: TestConstants.AIRBORNE_RADIOACTIVITY_LAYER_GROUP_NAME,
      },
      geocharts: {
        [TestConstants.AIRBORNE_RADIOACTIVITY_UUID_WITH_SUFFIX]: {
          layers: [],
          chart: 'line',
        },
      },
    };

    // Perform the test
    return this.test(
      'Test Geocore with Airborne',
      () => {
        // Create a layer config from UUID using Geocore
        return GeoCore.createLayerConfigFromUUID(uuid, [], 'en', undefined, undefined);
      },
      (test, result) => {
        // Perform assertions
        test.addStep('Verifying expected geoview geocore config...');
        Test.assertJsonObject(result, expectedConfig);
      }
    );
  }

  /**
   * Tests that Add Layer initialization produces the expected ESRI Feature configuration from a GeoCore UUID.
   *
   * @returns A promise that resolves with the initialized GeoCore configuration
   */
  testInitGeocoreEsriFeaturePreservesLayerId(): Promise<Test<ConfigFromTypeInfo>> {
    const uuid = TestConstants.GEOCORE_PERMAFROST_ECOPROVINCE_UUID;
    const layerName = 'Permafrost by Ecoprovince';
    const expectedConfig = {
      configInfo: {
        geoviewLayerId: uuid,
        geoviewLayerType: 'esriFeature',
        geoviewLayerName: layerName,
        listOfLayerEntryConfig: [{ layerId: TestConstants.GEOCORE_PERMAFROST_ECOPROVINCE_LAYER_ID }],
      },
    };

    return this.test(
      'Test GeoCore Add Layer initialization preserves the selected FeatureServer layer...',
      () => {
        // Initialize from the UUID through Add Layer's entry point so the regression stays covered.
        return ConfigApi.createInitConfigFromType('geoCore', uuid, layerName, uuid, false, 'en');
      },
      (test, result) => {
        // Verify the expected config and ensure no extra service layers were included.
        test.addStep('Verifying the expected GeoCore ESRI Feature config...');
        Test.assertJsonObject(result, expectedConfig);
        Test.assertIsArrayLengthEqual(result.configInfo.listOfLayerEntryConfig, 1);
      }
    );
  }

  /**
   * Tests missing and empty GeoCore sublayer lists fall back to resolved entries.
   *
   * @returns A promise that resolves with the resulting fixture configurations
   */
  testGeocoreMissingOrEmptyEntriesFallback(): Promise<
    Test<{
      missingListIds: string[];
      emptyListIds: string[];
      omittedGroupIds: string[];
      emptyGroupIds: string[];
      inlineSelectionIds: string[];
      groupName: string | undefined;
      groupVisible: boolean | undefined;
      groupLegendCollapsed: boolean | undefined;
    }>
  > {
    // Use real layer-entry config instances as resolved RCS/GCS data without fetching either service.
    const sourceConfig = EsriDynamic.createGeoviewLayerConfig(
      ConfigTester.GEOCORE_FIXTURE_LAYER_ID,
      'GeoCore fixture',
      ConfigTester.GEOCORE_FIXTURE_URL,
      false,
      []
    );
    const createEntries = (layerIds: number[]): TypeLayerEntryConfig[] =>
      EsriDynamic.createGeoviewLayerConfig(
        sourceConfig.geoviewLayerId,
        sourceConfig.geoviewLayerName,
        ConfigTester.GEOCORE_FIXTURE_URL,
        false,
        layerIds.map((id) => ({ id, layerName: `Fixture layer ${id}` }))
      ).listOfLayerEntryConfig;
    const rcsEntries = createEntries(ConfigTester.GEOCORE_RCS_LAYER_IDS);

    // A non-empty custom list models a GCS override; an empty one should not replace RCS defaults.
    const customEntries = createEntries([ConfigTester.GEOCORE_CUSTOM_LAYER_ID]);

    // This group mirrors the reported JSON input: wrapper settings are present, but children are omitted.
    const inlineGroupWithoutChildren: ConfigBaseClassProps = {
      layerId: ConfigTester.GEOCORE_FIXTURE_GROUP_ID,
      entryType: 'group',
      layerName: 'IAAC Projects',
      initialSettings: { states: { legendCollapsed: true, visible: false } },
      geoviewLayerConfig: sourceConfig,
    };

    // Cover callers that provide an explicit empty array instead of omitting the children property.
    const inlineGroupWithEmptyChildren = { ...inlineGroupWithoutChildren, listOfLayerEntryConfig: [] };

    // Select only the final RCS entry to ensure an explicit inline list still wins over defaults/custom entries.
    const inlineSelection = [rcsEntries[2]];

    return this.test(
      'Test missing or empty GeoCore lists use resolved entries and retain overrides...',
      (test) => {
        test.addStep('Preparing each fixture through config validation and revalidation...');
        const createResolvedConfig = (
          inlineEntries: (ConfigBaseClassProps | TypeLayerEntryConfig)[] | undefined,
          customList: TypeLayerEntryConfig[] | undefined
        ): TypeGeoviewLayerConfig => {
          const resolution = resolveGeoCoreLayerEntries(inlineEntries, customList, rcsEntries);
          const [prevalidated] = Config.prevalidateGeoviewLayersConfig(
            [
              {
                ...sourceConfig,
                // Plain inline group props are accepted before prevalidation despite the class-only list type.
                // GV For some reason, and only upon running rush build (not in VSCode itself) TypeScript requires an explicit cast here even though prevalidation accepts plain props.
                listOfLayerEntryConfig: resolution.selectedListOfLayerEntryConfig as unknown as TypeLayerEntryConfig[],
              },
            ],
            (error) => {
              throw error;
            }
          );
          const validatedConfig = prevalidated as TypeGeoviewLayerConfig;
          if (resolution.useRcsFallback) {
            // RCS entries are class instances, so attach them after the inline wrapper passes prevalidation.
            attachGeoCoreResolvedEntries(validatedConfig, resolution.inlineGroup, resolution.resolvedEntries);
            ConfigValidation.validateListOfGeoviewLayerConfig([validatedConfig]);
          }
          return validatedConfig;
        };

        test.addStep('Resolving omitted and explicitly empty top-level lists...');
        const missingListConfig = createResolvedConfig(undefined, undefined);
        const emptyListConfig = createResolvedConfig([], undefined);
        test.addStep('Resolving omitted and explicitly empty inline group children...');
        const omittedGroupConfig = createResolvedConfig([inlineGroupWithoutChildren], undefined);
        const emptyGroupConfig = createResolvedConfig([inlineGroupWithEmptyChildren], customEntries);
        test.addStep('Preserving a non-empty inline selection over custom and default entries...');
        const inlineSelectionConfig = createResolvedConfig(inlineSelection, customEntries);
        const omittedGroup = omittedGroupConfig.listOfLayerEntryConfig[0];
        const omittedGroupSettings = omittedGroup.getInitialSettings();
        return {
          missingListIds: missingListConfig.listOfLayerEntryConfig.map((entry) => entry.layerId),
          emptyListIds: emptyListConfig.listOfLayerEntryConfig.map((entry) => entry.layerId),
          omittedGroupIds: omittedGroup.listOfLayerEntryConfig?.map((entry) => entry.layerId) ?? [],
          emptyGroupIds: emptyGroupConfig.listOfLayerEntryConfig[0].listOfLayerEntryConfig?.map((entry) => entry.layerId) ?? [],
          inlineSelectionIds: inlineSelectionConfig.listOfLayerEntryConfig.map((entry) => entry.layerId),
          groupName: omittedGroup.getLayerName(),
          groupVisible: omittedGroupSettings?.states?.visible,
          groupLegendCollapsed: omittedGroupSettings?.states?.legendCollapsed,
        };
      },
      (test, result) => {
        test.addStep('Verifying omitted and empty top-level lists use all RCS entries...');
        Test.assertIsArrayEqual(result.missingListIds, ConfigTester.GEOCORE_RCS_LAYER_IDS.map(String));
        Test.assertIsArrayEqual(result.emptyListIds, ConfigTester.GEOCORE_RCS_LAYER_IDS.map(String));
        test.addStep('Verifying the empty inline group uses RCS entries...');
        Test.assertIsArrayEqual(result.omittedGroupIds, ConfigTester.GEOCORE_RCS_LAYER_IDS.map(String));
        test.addStep('Verifying non-empty GCS custom entries still take precedence...');
        Test.assertIsArrayEqual(result.emptyGroupIds, [String(ConfigTester.GEOCORE_CUSTOM_LAYER_ID)]);
        test.addStep('Verifying a non-empty inline selection remains limited to its selected entry...');
        Test.assertIsArrayEqual(result.inlineSelectionIds, [String(ConfigTester.GEOCORE_RCS_LAYER_IDS[2])]);
        test.addStep('Verifying supplied group name and initial settings are retained...');
        Test.assertIsEqual(result.groupName, 'IAAC Projects');
        Test.assertIsEqual(result.groupVisible, false);
        Test.assertIsEqual(result.groupLegendCollapsed, true);
      }
    );
  }

  /**
   * Tests duplicate GeoCore identifiers are made unique during config prevalidation.
   *
   * @returns A promise that resolves with the resulting layer identifiers and paths
   */
  testDuplicateGeoCoreLayerIdsAreSuffixed(): Promise<Test<{ layerIds: string[]; layerPaths: string[] }>> {
    // Reuse a real fixture UUID while keeping this normalization test independent of GeoCore requests.
    const uuid = TestConstants.GEOCORE_COMMEMORATIVE_UUID;

    return this.test(
      'Test duplicate GeoCore layer identifiers are suffixed during config validation',
      (test) => {
        // Two GeoCore declarations with one UUID reproduce the duplicate-root config without making service requests.
        const duplicateConfigs: MapConfigLayerEntry[] = [
          { geoviewLayerType: 'geoCore', geoviewLayerId: uuid, geoviewLayerName: 'First duplicate', listOfLayerEntryConfig: [] },
          { geoviewLayerType: 'geoCore', geoviewLayerId: uuid, geoviewLayerName: 'Second duplicate', listOfLayerEntryConfig: [] },
        ];

        test.addStep('Prevalidating two GeoCore entries with the same UUID...');
        const validatedConfigs = Config.prevalidateGeoviewLayersConfig(duplicateConfigs, (error) => {
          throw error;
        });
        const layerIds = validatedConfigs.map((config) => config.geoviewLayerId);
        return { layerIds, layerPaths: layerIds.map((layerId) => `${layerId}/0`) };
      },
      (test, result) => {
        test.addStep('Verifying the first UUID remains stable and the duplicate receives a unique suffix...');

        // Prevalidation preserves the original identifier while disambiguating the repeated GeoCore entry.
        Test.assertIsArrayLengthEqual(result.layerIds, 2);
        Test.assertIsEqual(result.layerIds[0], uuid);
        Test.assertIsEqual(result.layerIds[1].startsWith(`${uuid}:`), true);
        Test.assertIsNotEqual(result.layerIds[0], result.layerIds[1]);

        // Distinct root identifiers make corresponding layer paths unique before layers are loaded.
        Test.assertIsEqual(new Set(result.layerPaths).size, result.layerPaths.length);
      }
    );
  }

  /**
   * Tests a lower-case invalid layer type is reported and filtered while a valid entry is retained.
   *
   * @returns A promise that resolves with the retained identifiers and captured validation error
   */
  testInvalidGeoviewLayerTypeIsFiltered(): Promise<Test<{ layerIds: string[]; invalidTypeError: GeoViewError | undefined }>> {
    return this.test(
      'Test an invalid geoviewLayerType is reported and filtered from the map config',
      (test) => {
        // The lower-case value matches the release fixture's invalid type and is intentionally outside the supported union.
        const invalidConfig = {
          geoviewLayerType: 'geocore',
          geoviewLayerId: 'invalid-geocore-type',
          geoviewLayerName: 'Invalid type fixture',
          listOfLayerEntryConfig: [],
        } as unknown as MapConfigLayerEntry;
        const validConfig: MapConfigLayerEntry = {
          geoviewLayerType: 'geoCore',
          geoviewLayerId: 'valid-geocore-type',
          geoviewLayerName: 'Valid type fixture',
          listOfLayerEntryConfig: [],
        };
        const errors: GeoViewError[] = [];

        test.addStep('Prevalidating one invalid entry beside one valid GeoCore entry...');
        const validatedConfigs = Config.prevalidateGeoviewLayersConfig([invalidConfig, validConfig], (error) => errors.push(error));
        return {
          layerIds: validatedConfigs.map((config) => config.geoviewLayerId),
          invalidTypeError: errors[0],
        };
      },
      (test, result) => {
        test.addStep('Verifying validation reports the unsupported type and preserves the valid entry...');

        // The invalid entry must be reported rather than silently accepted or substituted.
        Test.assertIsInstance(result.invalidTypeError, LayerInvalidGeoviewLayerTypeError);

        // Filtering the invalid type must not discard a valid layer from the same configuration.
        Test.assertIsArrayEqual(result.layerIds, ['valid-geocore-type']);
      }
    );
  }

  // #endregion Geocore

  // #region Settings

  /**
   * Tests the settings cascade properly to the sublayers.
   *
   * @returns A promise that resolves with the Test containing the settings cascade result
   */
  testSettingsCascadeToSublayers(): Promise<Test<MapConfigLayerEntry>> {
    // The values
    const layerConfig = GVAbstractTester.createGeoJsonPointsSettings('geojsonLYR1') as unknown as MapConfigLayerEntry;

    // Expected config
    const expectedResults = {
      geoviewLayer: { highlight: false, zoom: false },
      group: { remove: false },
      child: { highlight: true, remove: false },
    };

    // Perform the test
    return this.test(
      'Test Settings Cascade to Sublayers',
      () => {
        // Use the config to convert simplified layer config into proper layer config
        const configObj = Config.initializeMapConfig(this.getMapId(), [layerConfig], () => {}); // Empty callback, not necessary

        if (!configObj || !configObj[0]) {
          throw new Error('Failed to initialize map config');
        }

        return configObj[0];
      },
      (test, result) => {
        // Perform assertions on specific properties only
        test.addStep('Verifying geoview layer controls...');
        Test.assertJsonObject(result.initialSettings?.controls, expectedResults.geoviewLayer);

        test.addStep('Verifying group layer controls...');
        Test.assertJsonObject(result.listOfLayerEntryConfig?.[0].getInitialSettings()?.controls, expectedResults.group);

        test.addStep('Verifying child layer controls...');
        Test.assertJsonObject(
          result.listOfLayerEntryConfig?.[0].listOfLayerEntryConfig?.[0].getInitialSettings()?.controls,
          expectedResults.child
        );
      }
    );
  }

  // #endregion Settings

  /**
   * Asserts that a layer's outfields match the expected configuration.
   *
   * @param test - The test instance used to record the verification step
   * @param layer - The GV layer whose outfields are being verified
   * @param outfields - The expected outfields configuration to compare against
   */
  static #helperStepOutfields(test: Test, layerConfig: AbstractBaseLayerEntryConfig, outfields: TypeOutfields[]): void {
    // Get the outfields of the layer
    const layerOutfields = layerConfig.getOutfields();

    logger.logDebug(layerConfig.layerPath, 'outfields', layerOutfields);

    // Verify the layer outfields
    test.addStep(`Verify the layer ${layerConfig.layerPath} outfields...`);
    Test.assertJsonObject(layerOutfields, outfields);
  }
}
