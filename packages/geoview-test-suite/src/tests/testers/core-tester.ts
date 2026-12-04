import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import { Fill, Stroke } from 'ol/style';

import { TestConstants } from './constants';
import type { TypeLayerStyleConfig, TypePolygonVectorConfig } from 'geoview-core/api/types/map-schema-types';
import type {
  TypeMetadataWMSCapabilities,
  TypeMetadataWFSCapabilities,
  TypeMetadataWMTSCapabilities,
  TypeStylesWMS,
} from 'geoview-core/api/types/layer-schema-types';
import type { PingResult } from 'geoview-core/core/utils/utilities';
import { generateId, validateAndPingUrl, validateAndPingUrlOGC } from 'geoview-core/core/utils/utilities';
import { LayerStatusErrorError } from 'geoview-core/core/exceptions/layer-exceptions';
import { GeoJSON } from 'geoview-core/geo/layer/geoview-layers/vector/geojson';
import { ResponseError } from 'geoview-core/core/exceptions/core-exceptions';
import { EsriRenderer, type EsriUniqueValueRenderer } from 'geoview-core/geo/utils/renderer/esri-renderer';
import { GeoviewRenderer } from 'geoview-core/geo/utils/renderer/geoview-renderer';
import { DrawerIcon } from 'geoview-core/geo/style/drawer-icon';
import { DrawerStyle } from 'geoview-core/geo/style/drawer-style';
import { DrawerText } from 'geoview-core/geo/style/drawer-text';
import { WfsRenderer } from 'geoview-core/geo/utils/renderer/wfs-renderer';
import { GeoUtilities, type FetchWithProxyResult } from 'geoview-core/geo/utils/utilities';

import { Test } from '../core/test';
import { GVAbstractTester } from './abstract-gv-tester';

/**
 * Main Core testing class.
 */
export class CoreTester extends GVAbstractTester {
  /** A two-pixel magenta SVG encoded as base64 for deterministic picture fill rendering. */
  static readonly PICTURE_FILL_IMAGE_DATA =
    'PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyIiBoZWlnaHQ9IjIiPjxyZWN0IHdpZHRoPSIyIiBoZWlnaHQ9IjIiIGZpbGw9IiNmZjAwZmYiLz48L3N2Zz4=';

  /**
   * Returns the name of the Tester.
   *
   * @returns The name of the Tester
   */
  override getName(): string {
    return 'CoreTester';
  }

  /**
   * Tests that registration failures reach promise rejection handlers regardless of when a config fails.
   *
   * @returns A promise that resolves when the test completes
   */
  testLayerRegistrationErrorRejection(): Promise<Test<unknown[]>> {
    const { layerController, layerCreatorController } = this.getControllersRegistry();

    // Distinct generated roots keep the two failure scenarios isolated from existing map layers.
    const configs = ['before.json', 'during.json'].map((layerId) =>
      GeoJSON.createGeoviewLayerConfig(generateId(), undefined, TestConstants.GEOJSON_METADATA_META, false, [{ id: layerId }])
    );
    const creationPromises: Promise<void>[] = [];
    const abortController = new AbortController();

    // A pre-aborted metadata request produces a real config failure without a network-dependent race.
    abortController.abort();

    return this.test(
      'Test layer registration errors reject promises...',
      async (test): Promise<unknown[]> => {
        test.addStep('Waiting for a config that already failed...');

        // Let the first aborted creation settle before starting its registration wait.
        const firstAddition = layerCreatorController.addGeoviewLayer(configs[0], abortController.signal);
        creationPromises.push(firstAddition.promiseLayerOnMap);
        await Promise.allSettled([firstAddition.promiseLayerOnMap]);
        const firstPath = `${configs[0].geoviewLayerId}/before.json`;
        const alreadyFailed = layerController
          .waitForLayerRegistered(firstPath, TestConstants.UI_STATE_TIMEOUT_MS)
          .catch((error: unknown): unknown => error);

        test.addStep('Failing another config while registration is pending...');

        // Start the second wait before its aborted creation settles to cover the pending-wait path.
        const secondAddition = layerCreatorController.addGeoviewLayer(configs[1], abortController.signal);
        creationPromises.push(secondAddition.promiseLayerOnMap);
        const secondPath = `${configs[1].geoviewLayerId}/during.json`;
        const failsWhileWaiting = layerController
          .waitForLayerRegistered(secondPath, TestConstants.UI_STATE_TIMEOUT_MS)
          .catch((error: unknown): unknown => error);
        return Promise.all([alreadyFailed, failsWhileWaiting]);
      },
      (test, result): void => {
        test.addStep('Verifying both failures reached the promise rejection handlers...');

        // Both failure timings must reject with the layer-status error rather than resolve or time out.
        Test.assertIsArrayLengthEqual(result, 2);
        result.forEach((error): void => Test.assertIsInstance(error, LayerStatusErrorError));
      },
      async (test): Promise<void> => {
        test.addStep('Waiting for fixture creation to settle and removing its configurations...');

        // Settle both creations before removing their configs so late work cannot recreate fixture state.
        await Promise.allSettled(creationPromises);
        configs.forEach((config): void => this.removeLayerConfigAndAssert(test, config.geoviewLayerId));
      }
    );
  }

  /**
   * Tests that history-style clones preserve Drawer text and icon styles independently.
   *
   * @returns A promise that resolves with the cloned styles and exported properties
   */
  testDrawerStyleHistoryClone(): Promise<Test<TypeDrawerStyleCloneResult>> {
    return this.test(
      'Test Drawer history clones preserve drawing styles...',
      (test) => {
        test.addStep('Cloning text and icon styles as history and restoring them...');

        // Distinct non-default values expose lost text metadata and nested styles during cloning.
        const text = new DrawerText({
          text: 'History text',
          fill: new Fill({ color: '#123456' }),
          stroke: new Stroke({ color: '#abcdef', width: 2 }),
          bold: true,
          italic: true,
          size: 22,
          fontFamily: 'serif',
          rotation: 0.5,
          offsetX: 4,
          backgroundFill: new Fill({ color: '#fedcba' }),
        });
        const hitRenderer = (): void => {};
        const geometry = new Point([10, 20]);
        const textStyle = new DrawerStyle({
          text,
          geometry,
          fill: new Fill({ color: '#111111' }),
          stroke: new Stroke({ color: '#222222', width: 4 }),
          zIndex: 7,
          hitDetectionRenderer: hitRenderer,
        });

        // Clone twice to model saving a history snapshot and restoring it independently.
        const textSnapshot = DrawerStyle.cloneStyle(textStyle);
        if (!(textSnapshot instanceof DrawerStyle)) throw new Error('Expected a single text style snapshot');
        const restoredText = DrawerStyle.cloneStyle(textSnapshot);
        if (!(restoredText instanceof DrawerStyle)) throw new Error('Expected a single restored text style');
        const textFeature = new Feature(new Point([0, 0]));
        textFeature.setStyle(restoredText);

        // A scaled icon with a fractional anchor exercises both rendering state and exported style properties.
        const icon = new DrawerIcon({
          src: `data:image/svg+xml;base64,${CoreTester.PICTURE_FILL_IMAGE_DATA}`,
          size: [2, 2],
          anchor: [0.25, 0.75],
          anchorXUnits: 'fraction',
          anchorYUnits: 'fraction',
          scale: 2,
          rotation: 0.25,
          strokeColor: '#112233',
          strokeWidth: 3,
          fillColor: '#445566',
        });

        // Change the anchor after construction so cloning must preserve its current value, not the initial options.
        icon.setAnchor([0.75, 0.25]);
        const iconSnapshot = DrawerStyle.cloneStyle(new DrawerStyle({ image: icon }));
        if (!(iconSnapshot instanceof DrawerStyle)) throw new Error('Expected a single icon style snapshot');
        const restoredIcon = DrawerStyle.cloneStyle(iconSnapshot);
        if (!(restoredIcon instanceof DrawerStyle)) throw new Error('Expected a single restored icon style');
        const iconFeature = new Feature(new Point([0, 0]));
        iconFeature.setStyle(restoredIcon);

        // History snapshots must not share mutable styles with the drawing or another restoration.
        text.setText('Changed original');
        text.getFill()?.setColor('#000000');
        text.getBackgroundFill()?.setColor('#000000');
        textSnapshot.getDrawerText()?.setBold(false);
        geometry.setCoordinates([30, 40]);
        icon.setAnchor([0, 0]);
        icon.setScale(1);
        icon.setStrokeColor('#000000');
        iconSnapshot.getDrawerIcon()?.setFillColor('#ffffff');

        return {
          restoredText,
          restoredIcon,
          textProperties: DrawerStyle.getFeatureStyleProperties(textFeature),
          iconProperties: DrawerStyle.getFeatureStyleProperties(iconFeature),
          hitRendererPreserved: restoredText.getHitDetectionRenderer() === hitRenderer,
        };
      },
      (test, result) => {
        test.addStep('Verifying restored text metadata, style, and geometry...');

        // Restoration must preserve the Drawer subclasses and original values despite later source mutations.
        Test.assertIsInstance(result.restoredText, DrawerStyle);
        Test.assertIsInstance(result.restoredText.getText(), DrawerText);
        Test.assertIsEqual(result.textProperties.text, 'History text');
        Test.assertIsEqual(result.textProperties.textBold, true);
        Test.assertIsEqual(result.textProperties.textItalic, true);
        Test.assertIsEqual(result.textProperties.textSize, 22);
        Test.assertIsEqual(result.textProperties.textFont, 'serif');
        Test.assertIsEqual(result.textProperties.textColor, '#123456');
        Test.assertIsEqual(result.textProperties.textHaloColor, '#abcdef');
        Test.assertIsEqual(result.textProperties.textHaloWidth, 2);
        Test.assertIsEqual(result.textProperties.textRotation, 0.5);
        Test.assertIsEqual(result.restoredText.getDrawerText()?.getOffsetX(), 4);
        Test.assertIsEqual(result.restoredText.getDrawerText()?.getBackgroundFill()?.getColor(), '#fedcba');
        Test.assertIsEqual(result.restoredText.getFill()?.getColor(), '#111111');
        Test.assertIsEqual(result.restoredText.getStroke()?.getWidth(), 4);
        Test.assertIsEqual(result.restoredText.getZIndex(), 7);
        Test.assertIsEqual(result.hitRendererPreserved, true);

        // Mutating the original geometry must not move the restored snapshot.
        const geometry = result.restoredText.getGeometry();
        Test.assertIsInstance(geometry, Point);
        Test.assertIsArrayEqual(geometry.getCoordinates(), [10, 20]);

        test.addStep('Verifying restored icon metadata and anchor...');

        // Icon rendering and exported metadata must retain their pre-mutation values.
        const restoredIcon = result.restoredIcon.getDrawerIcon();
        Test.assertIsInstance(restoredIcon, DrawerIcon);
        Test.assertIsEqual(result.iconProperties.iconSrc, `data:image/svg+xml;base64,${CoreTester.PICTURE_FILL_IMAGE_DATA}`);
        Test.assertIsEqual(result.iconProperties.strokeColor, '#112233');
        Test.assertIsEqual(result.iconProperties.strokeWidth, 3);
        Test.assertIsEqual(result.iconProperties.fillColor, '#445566');
        Test.assertIsEqual(result.iconProperties.iconSize, 48);
        Test.assertIsEqual(restoredIcon.getRotation(), 0.25);

        // The current fractional anchor [0.75, 0.25] on a 2-by-2 image becomes [1.5, 0.5] in image pixels.
        const anchor = restoredIcon.getAnchor();
        Test.assertIsDefined('restored icon anchor', anchor);
        Test.assertIsArrayEqual(anchor, [1.5, 0.5]);
      }
    );
  }

  /**
   * Tests the one-coordinate Star geometry update used when undoing a sketch.
   *
   * @returns A promise that resolves with the collapsed and resumed sketch observations
   */
  testStarSketchUndoGeometry(): Promise<Test<TypeStarSketchUndoResult>> {
    return this.test(
      'Test Star sketch geometry survives undoing its first point...',
      (test) => {
        test.addStep('Updating a Star sketch with only its center and then another edge...');

        // Start with a valid star, then reproduce undo removing its edge coordinate while retaining its center.
        const center = [10, 20];
        const sketch = GeoviewRenderer.getStarGeometryFromSVG([center, [20, 25]]);
        const collapsed = GeoviewRenderer.getStarGeometryFromSVG([center], sketch);

        // Capture the collapsed coordinates before the next update mutates the reused geometry.
        const collapsedCoordinates = collapsed.getCoordinates()[0];

        // Adding a new edge must resume drawing on the same sketch after its degenerate undo state.
        const resumed = GeoviewRenderer.getStarGeometryFromSVG([center, [30, 20]], collapsed);
        const extent = resumed.getExtent();
        return {
          reusedGeometry: sketch === collapsed && collapsed === resumed,
          collapsedCoordinates,
          resumedHasArea: extent[0] < extent[2] && extent[1] < extent[3],
        };
      },
      (test, result) => {
        test.addStep('Verifying a degenerate centered sketch can be updated again...');

        // Reusing the instance preserves the drawing interaction's reference through undo and resume.
        Test.assertIsEqual(result.reusedGeometry, true);

        // Undo must leave a nonempty ring collapsed at the center, not stale vertices from the original star.
        Test.assertIsNotEqual(result.collapsedCoordinates.length, 0);
        result.collapsedCoordinates.forEach((coordinate) => Test.assertIsArrayEqual(coordinate, [10, 20]));

        // A fresh edge must expand the collapsed sketch into a geometry with nonzero width and height again.
        Test.assertIsEqual(result.resumedHasArea, true);
      }
    );
  }

  // #region VALIDATE AND PING URL (SIMPLE)

  /**
   * Tests validateAndPingUrl (simple) with a directly reachable URL.
   *
   * Uses the Historical Flood MapServer URL which responds to HEAD with 2xx.
   * Asserts that the simple ping succeeds without needing OGC fallback.
   *
   * @returns A promise that resolves when the test completes
   */
  testSimplePingValidReachable(): Promise<Test<PingResult>> {
    return this.test(
      `Test validateAndPingUrl (simple) with a directly reachable URL...`,
      async (test) => {
        const url = TestConstants.HISTORICAL_FLOOD_URL_MAP_SERVER;
        test.addStep(`Simple pinging valid reachable URL: ${url}...`);
        const result = await validateAndPingUrl(url);
        return result;
      },
      (test, result) => {
        test.addStep('Verifying isValid is true...');
        Test.assertIsEqual(result.isValid, true);

        test.addStep('Verifying isReachable is true...');
        Test.assertIsEqual(result.isReachable, true);

        test.addStep('Verifying needsProxy is false...');
        Test.assertIsEqual(result.needsProxy, false);

        test.addStep('Verifying no error message...');
        Test.assertIsUndefined('error', result.error);
      }
    );
  }

  /**
   * Tests validateAndPingUrl (simple) with an XYZ tile URL template.
   *
   * Verifies that XYZ placeholder tokens ({z}, {x}, {y}) are resolved before pinging.
   * Uses the OpenStreetMap tile server which is publicly reachable.
   *
   * @returns A promise that resolves when the test completes
   */
  testSimplePingXyzTileUrl(): Promise<Test<PingResult>> {
    return this.test(
      `Test validateAndPingUrl (simple) with an XYZ tile URL template...`,
      async (test) => {
        const url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
        test.addStep(`Simple pinging XYZ tile URL: ${url}...`);
        const result = await validateAndPingUrl(url);
        return result;
      },
      (test, result) => {
        test.addStep('Verifying isValid is true (XYZ placeholders resolved)...');
        Test.assertIsEqual(result.isValid, true);

        test.addStep('Verifying isReachable is true...');
        Test.assertIsEqual(result.isReachable, true);

        test.addStep('Verifying needsProxy is false...');
        Test.assertIsEqual(result.needsProxy, false);
      }
    );
  }

  /**
   * Tests validateAndPingUrl (simple) with an XYZ tile URL that requires authentication.
   *
   * Uses the Gnosis Earth OGC API tile endpoint which returns 401 Unauthorized.
   * Asserts that the result has isValid=true but isReachable=false with a 401 status.
   *
   * @returns A promise that resolves when the test completes
   */
  testSimplePingXyzTileUrlUnauthorized(): Promise<Test<PingResult>> {
    return this.test(
      `Test validateAndPingUrl (simple) with an XYZ tile URL returning 401...`,
      async (test) => {
        const url = 'https://maps.gnosis.earth/ogcapi/collections/blueMarble/map/tiles/WebMercatorQuad/{z}/{x}/{y}.jpg';
        test.addStep(`Simple pinging XYZ tile URL requiring auth: ${url}...`);
        const result = await validateAndPingUrl(url);
        return result;
      },
      (test, result) => {
        test.addStep('Verifying isValid is true (URL format is valid)...');
        Test.assertIsEqual(result.isValid, true);

        test.addStep('Verifying isReachable is false (401 Unauthorized)...');
        Test.assertIsEqual(result.isReachable, false);

        test.addStep('Verifying status is 401...');
        Test.assertIsEqual(result.status, 401);

        test.addStep('Verifying error message exists...');
        Test.assertIsDefined('error', result.error);
      }
    );
  }

  // #endregion VALIDATE AND PING URL (SIMPLE)

  // #region VALIDATE AND PING URL (OGC)

  /**
   * Tests validateAndPingUrlOGC with an invalid URL format.
   *
   * Uses a malformed string that is not a valid URL.
   * Asserts that the result has isValid=false and isReachable=false.
   *
   * @returns A promise that resolves when the test completes
   */
  testValidateAndPingUrlInvalidFormat(): Promise<Test<PingResult>> {
    return this.test(
      `Test validateAndPingUrl with an invalid URL format...`,
      async (test) => {
        const url = 'not-a-valid-url';
        test.addStep(`Pinging invalid URL format: ${url}...`);
        const result = await validateAndPingUrlOGC(url);
        return result;
      },
      (test, result) => {
        test.addStep('Verifying isValid is false...');
        Test.assertIsEqual(result.isValid, false);

        test.addStep('Verifying isReachable is false...');
        Test.assertIsEqual(result.isReachable, false);

        test.addStep('Verifying error message exists...');
        Test.assertIsDefined('error', result.error);

        test.addStep('Verifying error message indicates invalid URL...');
        Test.assertIsEqual(result.error, 'Invalid URL format');
      }
    );
  }

  /**
   * Tests validateAndPingUrlOGC with a valid URL that is unreachable.
   *
   * Uses TestConstants.BAD_URL which has valid URL syntax but the server does not exist.
   * Asserts that the result has isValid=true and isReachable=false.
   *
   * @returns A promise that resolves when the test completes
   */
  testValidateAndPingUrlUnreachable(): Promise<Test<PingResult>> {
    return this.test(
      `Test validateAndPingUrl with an unreachable URL...`,
      async (test) => {
        const url = TestConstants.BAD_URL;
        test.addStep(`Pinging unreachable URL: ${url}...`);
        const result = await validateAndPingUrlOGC(url);
        return result;
      },
      (test, result) => {
        test.addStep('Verifying isValid is true (URL format is valid)...');
        Test.assertIsEqual(result.isValid, true);

        test.addStep('Verifying isReachable is false...');
        Test.assertIsEqual(result.isReachable, false);

        test.addStep('Verifying error message exists...');
        Test.assertIsDefined('error', result.error);
      }
    );
  }

  /**
   * Tests validateAndPingUrlOGC with a WMS service URL.
   *
   * Uses the Geomet WMS URL. WMS services often require query params to respond properly,
   * so this validates that the OGC GetCapabilities fallback logic works.
   * Asserts that the result has isValid=true and isReachable=true.
   *
   * @returns A promise that resolves when the test completes
   */
  testValidateAndPingUrlWmsService(): Promise<Test<PingResult>> {
    return this.test(
      `Test validateAndPingUrl with a WMS service URL...`,
      async (test) => {
        const url = TestConstants.GEOMET_URL;
        test.addStep(`Pinging WMS service URL: ${url}...`);
        const result = await validateAndPingUrlOGC(url);
        return result;
      },
      (test, result) => {
        test.addStep('Verifying isValid is true...');
        Test.assertIsEqual(result.isValid, true);

        test.addStep('Verifying isReachable is true (OGC GetCapabilities should succeed)...');
        Test.assertIsEqual(result.isReachable, true);
      }
    );
  }

  // #endregion VALIDATE AND PING URL (OGC)

  // #region LEGEND STYLES

  /**
   * Tests GeometryCollection legend generation through the renderer.
   *
   * @returns A promise that resolves when the test completes
   */
  testGeometryCollectionLegendStyles(): Promise<Test<Awaited<ReturnType<typeof GeoviewRenderer.getLegendStyles>>>> {
    return this.test(
      `Test GeometryCollection legend style generation...`,
      (test) => {
        const createPolygonSettings = (fillColor: string, strokeColor: string): TypePolygonVectorConfig => ({
          type: 'filledPolygon',
          color: fillColor,
          stroke: {
            color: strokeColor,
            lineStyle: 'solid',
            width: 2,
          },
          fillStyle: 'solid',
        });

        const styleConfig: TypeLayerStyleConfig = {
          GeometryCollection: {
            type: 'uniqueValue',
            fields: ['status'],
            hasDefault: true,
            info: [
              {
                label: 'Active',
                visible: true,
                values: ['active'],
                settings: createPolygonSettings('rgba(46, 204, 113, 0.35)', 'rgba(39, 174, 96, 1)'),
              },
              {
                label: 'Inactive',
                visible: true,
                values: ['inactive'],
                settings: createPolygonSettings('rgba(231, 76, 60, 0.35)', 'rgba(192, 57, 43, 1)'),
              },
              {
                label: 'Maintenance',
                visible: true,
                values: ['maintenance'],
                settings: createPolygonSettings('rgba(241, 196, 15, 0.35)', 'rgba(243, 156, 18, 1)'),
              },
              {
                label: 'Other',
                visible: true,
                values: [],
                settings: createPolygonSettings('rgba(149, 165, 166, 0.25)', 'rgba(127, 140, 141, 1)'),
              },
            ],
          },
        };

        test.addStep('Generating legend styles for GeometryCollection renderer settings...');
        return GeoviewRenderer.getLegendStyles(styleConfig);
      },
      (test, result) => {
        test.addStep('Verifying GeometryCollection legend styles exist...');
        Test.assertIsDefined('result.GeometryCollection', result.GeometryCollection);

        test.addStep('Verifying GeometryCollection default canvas exists...');
        Test.assertIsDefined('result.GeometryCollection.defaultCanvas', result.GeometryCollection?.defaultCanvas);

        test.addStep('Verifying GeometryCollection legend entries were generated...');
        Test.assertIsDefined('result.GeometryCollection.arrayOfCanvas', result.GeometryCollection?.arrayOfCanvas);
        Test.assertIsArrayLengthEqual(result.GeometryCollection?.arrayOfCanvas, 3);

        test.addStep('Verifying generated GeometryCollection canvases have width...');
        Test.assertIsEqual((result.GeometryCollection?.defaultCanvas?.width ?? 0) > 0, true);

        test.addStep('Verifying generated GeometryCollection canvases have height...');
        Test.assertIsEqual((result.GeometryCollection?.defaultCanvas?.height ?? 0) > 0, true);
      }
    );
  }

  /**
   * Tests ESRI picture fill conversion and polygon legend rendering.
   *
   * @returns A promise that resolves when the test completes
   */
  testEsriPictureFillLegendStyles(): Promise<Test<TypePictureFillLegendTestResult>> {
    // Create an Esri unique value renderer
    const renderer: EsriUniqueValueRenderer = {
      type: 'uniqueValue',
      defaultLabel: null,
      defaultSymbol: null,
      field1: 'category',
      fieldDelimiter: ',',
      rotationType: 'arithmetic',
      uniqueValueInfos: [
        {
          description: 'Picture fill',
          label: 'Picture fill',
          value: 'pattern',
          symbol: {
            type: 'esriPFS',
            angle: 0,
            contentType: 'image/svg+xml',
            height: 2,
            imageData: CoreTester.PICTURE_FILL_IMAGE_DATA,
            outline: {
              type: 'esriSLS',
              color: [0, 0, 0, 255],
              style: 'esriSLSSolid',
              width: 1,
            },
            width: 2,
            xoffset: 0,
            xscale: 1,
            yoffset: 0,
            yscale: 1,
          },
        },
      ],
    };

    return this.test(
      `Test ESRI picture fill legend style generation...`,
      async (test) => {
        test.addStep('Converting the ESRI picture fill renderer to GeoView styles...');
        const styleConfig = EsriRenderer.createStylesFromEsriRenderer(renderer);

        test.addStep('Generating legend styles from the converted picture fill style...');
        const legendStyles = await GeoviewRenderer.getLegendStyles(styleConfig);
        const polygonCanvas = legendStyles.Polygon?.arrayOfCanvas?.[0];
        const centerPixel = polygonCanvas
          ? Array.from(
              polygonCanvas
                .getContext('2d', { willReadFrequently: true })!
                .getImageData(Math.floor(polygonCanvas.width / 2), Math.floor(polygonCanvas.height / 2), 1, 1).data
            )
          : [];

        return { styleConfig, legendStyles, centerPixel };
      },
      (test, result) => {
        test.addStep('Verifying the converted style is a Polygon unique-value style...');
        Test.assertIsDefined('result.styleConfig.Polygon', result.styleConfig?.Polygon);
        Test.assertIsEqual(result.styleConfig?.Polygon?.type, 'uniqueValue');

        test.addStep('Verifying the converted style has one picture fill entry...');
        Test.assertIsArrayLengthEqual(result.styleConfig?.Polygon?.info, 1);
        Test.assertJsonObject(result.styleConfig?.Polygon?.info[0].settings, {
          patternImage: {
            mimeType: 'image/svg+xml',
            src: CoreTester.PICTURE_FILL_IMAGE_DATA,
          },
        });

        test.addStep('Verifying the polygon legend canvas is nonblank...');
        Test.assertIsArrayLengthEqual(result.legendStyles.Polygon?.arrayOfCanvas, 1);
        Test.assertIsEqual((result.legendStyles.Polygon?.arrayOfCanvas?.[0]?.width ?? 0) > 0, true);
        Test.assertIsEqual((result.legendStyles.Polygon?.arrayOfCanvas?.[0]?.height ?? 0) > 0, true);

        test.addStep('Verifying the loaded magenta pattern was rendered at the canvas center...');
        Test.assertIsArrayEqual(result.centerPixel, [255, 0, 255, 255]);
      }
    );
  }

  /**
   * Tests that a text-only SLD rule does not invalidate supported geometry styles.
   *
   * @returns A promise that resolves with the converted WFS styles
   */
  testWfsStyleWithTextOnlyRule(): Promise<Test<TypeLayerStyleConfig>> {
    const styles: TypeStylesWMS = {
      StyledLayerDescriptor: {
        NamedLayer: {
          '#text': '',
          'se:Name': 'DMF',
          UserStyle: {
            'se:FeatureTypeStyle': {
              'se:Rule': [
                {
                  'se:LineSymbolizer': {
                    'se:Stroke': {
                      'se:SvgParameter': [
                        {
                          '@attributes': { name: 'stroke' },
                          '#text': '#0070ff',
                        },
                      ],
                    },
                  },
                },
                {
                  'se:TextSymbolizer': {},
                },
              ],
            },
          },
        },
      },
    };

    return this.test(
      'Test WFS SLD conversion with a text-only rule...',
      (test) => {
        test.addStep('Converting a line style followed by a text-only SLD rule...');
        return WfsRenderer.buildLayerStyleInfo(styles, undefined);
      },
      (test, result) => {
        test.addStep('Verifying the line style is retained...');
        Test.assertIsDefined('result.LineString', result.LineString);
        Test.assertIsArrayLengthEqual(result.LineString?.info, 1);
      }
    );
  }

  // #endregion LEGEND STYLES

  // #region DRAWER STYLES

  /**
   * Tests that history-style clones preserve Drawer text and icon styles independently.
   *
   * @returns A promise that resolves with the cloned styles and exported properties
   */
  testDrawerStyleHistoryClone(): Promise<Test<TypeDrawerStyleCloneResult>> {
    return this.test(
      'Test Drawer history clones preserve drawing styles...',
      (test) => {
        // EXECUTION: snapshot and restore styles, then mutate their sources to expose shared references.
        test.addStep('Cloning text and icon styles as history and restoring them...');
        const text = new DrawerText({
          text: 'History text',
          fill: new Fill({ color: '#123456' }),
          stroke: new Stroke({ color: '#abcdef', width: 2 }),
          bold: true,
          italic: true,
          size: 22,
          fontFamily: 'serif',
          rotation: 0.5,
          offsetX: 4,
          backgroundFill: new Fill({ color: '#fedcba' }),
        });
        const hitRenderer = (): void => {};
        const geometry = new Point([10, 20]);
        const textStyle = new DrawerStyle({
          text,
          geometry,
          fill: new Fill({ color: '#111111' }),
          stroke: new Stroke({ color: '#222222', width: 4 }),
          zIndex: 7,
          hitDetectionRenderer: hitRenderer,
        });
        // Clone twice to model saving a history snapshot and restoring it without reusing the snapshot's style.
        const textSnapshot = DrawerStyle.cloneStyle(textStyle);
        if (!(textSnapshot instanceof DrawerStyle)) throw new Error('Expected a single text style snapshot');
        const restoredText = DrawerStyle.cloneStyle(textSnapshot);
        if (!(restoredText instanceof DrawerStyle)) throw new Error('Expected a single restored text style');
        const textFeature = new Feature(new Point([0, 0]));
        textFeature.setStyle(restoredText);

        const icon = new DrawerIcon({
          src: `data:image/svg+xml;base64,${CoreTester.PICTURE_FILL_IMAGE_DATA}`,
          size: [2, 2],
          anchor: [0.25, 0.75],
          anchorXUnits: 'fraction',
          anchorYUnits: 'fraction',
          scale: 2,
          rotation: 0.25,
          strokeColor: '#112233',
          strokeWidth: 3,
          fillColor: '#445566',
        });
        // Use an anchor changed after construction to verify cloning preserves the current icon state.
        icon.setAnchor([0.75, 0.25]);
        const iconSnapshot = DrawerStyle.cloneStyle(new DrawerStyle({ image: icon }));
        if (!(iconSnapshot instanceof DrawerStyle)) throw new Error('Expected a single icon style snapshot');
        const restoredIcon = DrawerStyle.cloneStyle(iconSnapshot);
        if (!(restoredIcon instanceof DrawerStyle)) throw new Error('Expected a single restored icon style');
        const iconFeature = new Feature(new Point([0, 0]));
        iconFeature.setStyle(restoredIcon);

        // History snapshots must not share mutable styles with the drawing or another restoration.
        text.setText('Changed original');
        text.getFill()?.setColor('#000000');
        text.getBackgroundFill()?.setColor('#000000');
        textSnapshot.getDrawerText()?.setBold(false);
        geometry.setCoordinates([30, 40]);
        icon.setAnchor([0, 0]);
        icon.setScale(1);
        icon.setStrokeColor('#000000');
        iconSnapshot.getDrawerIcon()?.setFillColor('#ffffff');

        return {
          restoredText,
          restoredIcon,
          textProperties: DrawerStyle.getFeatureStyleProperties(textFeature),
          iconProperties: DrawerStyle.getFeatureStyleProperties(iconFeature),
          hitRendererPreserved: restoredText.getHitDetectionRenderer() === hitRenderer,
        };
      },
      (test, result) => {
        // ASSERTIONS: restored styles and exported properties must retain their values despite source mutations.
        test.addStep('Verifying restored text metadata, style, and geometry...');
        Test.assertIsInstance(result.restoredText, DrawerStyle);
        Test.assertIsInstance(result.restoredText.getText(), DrawerText);
        Test.assertIsEqual(result.textProperties.text, 'History text');
        Test.assertIsEqual(result.textProperties.textBold, true);
        Test.assertIsEqual(result.textProperties.textItalic, true);
        Test.assertIsEqual(result.textProperties.textSize, 22);
        Test.assertIsEqual(result.textProperties.textFont, 'serif');
        Test.assertIsEqual(result.textProperties.textColor, '#123456');
        Test.assertIsEqual(result.textProperties.textHaloColor, '#abcdef');
        Test.assertIsEqual(result.textProperties.textHaloWidth, 2);
        Test.assertIsEqual(result.textProperties.textRotation, 0.5);
        Test.assertIsEqual(result.restoredText.getDrawerText()?.getOffsetX(), 4);
        Test.assertIsEqual(result.restoredText.getDrawerText()?.getBackgroundFill()?.getColor(), '#fedcba');
        Test.assertIsEqual(result.restoredText.getFill()?.getColor(), '#111111');
        Test.assertIsEqual(result.restoredText.getStroke()?.getWidth(), 4);
        Test.assertIsEqual(result.restoredText.getZIndex(), 7);
        Test.assertIsEqual(result.hitRendererPreserved, true);
        const geometry = result.restoredText.getGeometry();
        Test.assertIsInstance(geometry, Point);
        Test.assertIsArrayEqual(geometry.getCoordinates(), [10, 20]);

        test.addStep('Verifying restored icon metadata and anchor...');
        const restoredIcon = result.restoredIcon.getDrawerIcon();
        Test.assertIsInstance(restoredIcon, DrawerIcon);
        Test.assertIsEqual(result.iconProperties.iconSrc, `data:image/svg+xml;base64,${CoreTester.PICTURE_FILL_IMAGE_DATA}`);
        Test.assertIsEqual(result.iconProperties.strokeColor, '#112233');
        Test.assertIsEqual(result.iconProperties.strokeWidth, 3);
        Test.assertIsEqual(result.iconProperties.fillColor, '#445566');
        Test.assertIsEqual(result.iconProperties.iconSize, 48);
        Test.assertIsEqual(restoredIcon.getRotation(), 0.25);
        const anchor = restoredIcon.getAnchor();
        Test.assertIsDefined('restored icon anchor', anchor);
        Test.assertIsArrayEqual(anchor, [1.5, 0.5]);
      }
    );
  }

  /**
   * Tests the one-coordinate Star geometry update used when undoing a sketch.
   *
   * @returns A promise that resolves with the collapsed and resumed sketch observations
   */
  testStarSketchUndoGeometry(): Promise<Test<TypeStarSketchUndoResult>> {
    return this.test(
      'Test Star sketch geometry survives undoing its first point...',
      (test) => {
        // EXECUTION: reproduce undoing back to the center, then adding an edge to the same sketch.
        test.addStep('Updating a Star sketch with only its center and then another edge...');
        const center = [10, 20];
        const sketch = GeoviewRenderer.getStarGeometryFromSVG([center, [20, 25]]);
        const collapsed = GeoviewRenderer.getStarGeometryFromSVG([center], sketch);

        // Capture the collapsed coordinates before the next update mutates the reused geometry.
        const collapsedCoordinates = collapsed.getCoordinates()[0];
        const resumed = GeoviewRenderer.getStarGeometryFromSVG([center, [30, 20]], collapsed);
        const extent = resumed.getExtent();
        return {
          reusedGeometry: sketch === collapsed && collapsed === resumed,
          collapsedCoordinates,
          resumedHasArea: extent[0] < extent[2] && extent[1] < extent[3],
        };
      },
      (test, result) => {
        // ASSERTIONS: undo must leave a centered geometry that can regain area without replacing the sketch.
        test.addStep('Verifying a degenerate centered sketch can be updated again...');
        Test.assertIsEqual(result.reusedGeometry, true);
        Test.assertIsNotEqual(result.collapsedCoordinates.length, 0);
        result.collapsedCoordinates.forEach((coordinate) => Test.assertIsArrayEqual(coordinate, [10, 20]));
        Test.assertIsEqual(result.resumedHasArea, true);
      }
    );
  }

  // #endregion DRAWER STYLES

  // #region GEO UTILITIES - SERVICE METADATA

  /**
   * Tests getWMSServiceMetadata with the Nonna WMS service (requires proxy due to CORS).
   *
   * Asserts that the proxy fallback is triggered and the parsed WMS capabilities contain the expected Capability structure.
   *
   * @returns A promise that resolves when the test completes
   */
  testProxyGetWMSServiceMetadata(): Promise<Test<FetchWithProxyResult<TypeMetadataWMSCapabilities>>> {
    return this.test(
      `Test GeoUtilities.getWMSServiceMetadata with Forest Burn (proxy fallback)...`,
      (test) => {
        const url = TestConstants.FOREST_BURN_WMS_URL;
        test.addStep(`Fetching WMS metadata from: ${url}...`);
        return GeoUtilities.getWMSServiceMetadata(url, this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl);
      },
      (test, result) => {
        test.addStep('Verifying the request indeed required a proxy');
        Test.assertIsDefined('proxyUsed', result.proxyUsed);

        test.addStep('Verifying Capability property exists...');
        Test.assertIsDefined('Capability', result.data.Capability);
      }
    );
  }

  /**
   * Tests getWMSServiceMetadata with an unreachable URL.
   *
   * Asserts that a ResponseError is thrown when the service cannot be reached even through the proxy.
   *
   * @returns A promise that resolves when the test completes
   */
  testProxyGetWMSServiceMetadataBadUrl(): Promise<Test<ResponseError>> {
    return this.testError(`Test GeoUtilities.getWMSServiceMetadata with bad URL...`, ResponseError, async (test) => {
      const url = TestConstants.BAD_URL;
      test.addStep(`Fetching WMS metadata from bad URL: ${url}...`);
      await GeoUtilities.getWMSServiceMetadata(url, this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl);
    });
  }

  /**
   * Tests getWFSServiceMetadata with the Belgium WFS service (requires proxy due to CORS).
   *
   * Asserts that the proxy fallback is triggered and the parsed WFS capabilities contain the expected FeatureTypeList.
   *
   * @returns A promise that resolves when the test completes
   */
  testProxyGetWFSServiceMetadata(): Promise<Test<FetchWithProxyResult<TypeMetadataWFSCapabilities>>> {
    return this.test(
      `Test GeoUtilities.getWFSServiceMetadata with Belgium WFS (proxy fallback)...`,
      (test) => {
        const url = TestConstants.BELGIUM_WFS_URL;
        test.addStep(`Fetching WFS metadata from: ${url}...`);
        return GeoUtilities.getWFSServiceMetadata(url, this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl);
      },
      (test, result) => {
        test.addStep('Verifying the request indeed required a proxy');
        Test.assertIsDefined('proxyUsed', result.proxyUsed);

        test.addStep('Verifying FeatureTypeList property exists...');
        Test.assertIsDefined('FeatureTypeList', result.data.FeatureTypeList);
      }
    );
  }

  /**
   * Tests getWFSServiceMetadata with an unreachable URL.
   *
   * Asserts that a ResponseError is thrown when the service cannot be reached even through the proxy.
   *
   * @returns A promise that resolves when the test completes
   */
  testProxyGetWFSServiceMetadataBadUrl(): Promise<Test<ResponseError>> {
    return this.testError(`Test GeoUtilities.getWFSServiceMetadata with bad URL...`, ResponseError, async (test) => {
      const url = TestConstants.BAD_URL;
      test.addStep(`Fetching WFS metadata from bad URL: ${url}...`);
      await GeoUtilities.getWFSServiceMetadata(url, this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl);
    });
  }

  /**
   * Tests getWMTSServiceMetadata with the Taiwan WMTS service (requires proxy due to CORS).
   *
   * Asserts that the proxy fallback is triggered and the parsed WMTS capabilities contain the expected Contents structure.
   *
   * @returns A promise that resolves when the test completes
   */
  testProxyGetWMTSServiceMetadata(): Promise<Test<FetchWithProxyResult<TypeMetadataWMTSCapabilities>>> {
    return this.test(
      `Test GeoUtilities.getWMTSServiceMetadata with Taiwan WMTS service (proxy fallback)...`,
      (test) => {
        const url = TestConstants.TAIWAN_WMTS_URL;
        test.addStep(`Fetching WMTS metadata from: ${url}...`);
        return GeoUtilities.getWMTSServiceMetadata(url, this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl);
      },
      (test, result) => {
        test.addStep('Verifying the request indeed required a proxy');
        Test.assertIsDefined('proxyUsed', result.proxyUsed);

        test.addStep('Verifying Contents property exists...');
        Test.assertIsDefined('Contents', result.data.Contents);
      }
    );
  }

  /**
   * Tests getWMTSServiceMetadata with an unreachable URL.
   *
   * Asserts that a ResponseError is thrown when the service cannot be reached even through the proxy.
   *
   * @returns A promise that resolves when the test completes
   */
  testProxyGetWMTSServiceMetadataBadUrl(): Promise<Test<ResponseError>> {
    return this.testError(`Test GeoUtilities.getWMTSServiceMetadata with bad URL...`, ResponseError, async (test) => {
      const url = TestConstants.BAD_URL;
      test.addStep(`Fetching WMTS metadata from bad URL: ${url}...`);
      await GeoUtilities.getWMTSServiceMetadata(url, this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl);
    });
  }

  // #endregion GEO UTILITIES - SERVICE METADATA

  // #region GEO UTILITIES - FETCH WITH PROXY FALLBACK

  /**
   * Tests fetchJsonWithProxyFallback with an unreachable URL.
   *
   * Asserts that a ResponseError is thrown when the endpoint cannot be reached even through the proxy.
   *
   * @returns A promise that resolves when the test completes
   */
  testFetchJsonWithProxyFallbackBadUrl(): Promise<Test<ResponseError>> {
    return this.testError(`Test GeoUtilities.fetchJsonWithProxyFallback with bad URL...`, ResponseError, async (test) => {
      const url = TestConstants.BAD_URL;
      test.addStep(`Fetching JSON metadata from bad URL: ${url}...`);
      await GeoUtilities.fetchJsonWithProxyFallback<Record<string, unknown>>(
        url,
        this.getMapViewer().mapFeaturesConfig.serviceUrls.proxyUrl
      );
    });
  }

  // #endregion GEO UTILITIES - FETCH WITH PROXY FALLBACK
}

// #region TYPES AND INTERFACES

/** Cloned Drawer styles and their exported properties. */
interface TypeDrawerStyleCloneResult {
  /** Restored text style. */
  restoredText: DrawerStyle;
  /** Restored icon style. */
  restoredIcon: DrawerStyle;
  /** Exported text style properties. */
  textProperties: DrawerStyleProperties;
  /** Exported icon style properties. */
  iconProperties: DrawerStyleProperties;
  /** Whether the custom hit-detection renderer was retained. */
  hitRendererPreserved: boolean;
}

/** Observations from collapsing and resuming a Star sketch. */
interface TypeStarSketchUndoResult {
  /** Whether each update retained the same geometry instance. */
  reusedGeometry: boolean;
  /** Coordinates of the sketch with only its center. */
  collapsedCoordinates: number[][];
  /** Whether the resumed sketch has a nonzero extent. */
  resumedHasArea: boolean;
}

/** Represents the outcomes of the ESRI picture fill legend regression test. */
interface TypePictureFillLegendTestResult {
  /** The GeoView style converted from the ESRI renderer. */
  styleConfig: TypeLayerStyleConfig | undefined;
  /** The legend styles generated from the converted style. */
  legendStyles: Awaited<ReturnType<typeof GeoviewRenderer.getLegendStyles>>;
  /** The RGBA values sampled from the center of the polygon legend canvas. */
  centerPixel: number[];
}

// #endregion TYPES AND INTERFACES
