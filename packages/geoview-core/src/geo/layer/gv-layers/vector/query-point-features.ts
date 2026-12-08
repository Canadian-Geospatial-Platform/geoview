import type { Feature, Map as OLMap } from 'ol';
import type { Coordinate } from 'ol/coordinate';
import type { Geometry } from 'ol/geom';
import type { Extent } from 'ol/extent';
import type VectorLayer from 'ol/layer/Vector';
import type { Pixel } from 'ol/pixel';
import type VectorSource from 'ol/source/Vector';
import type Style from 'ol/style/Style';
import { inView } from 'ol/layer/Layer';
import { buffer, containsExtent, intersects } from 'ol/extent';
import ImageState from 'ol/ImageState';
import { fromUserCoordinate } from 'ol/proj';
import BuilderGroup from 'ol/render/canvas/BuilderGroup';
import ExecutorGroup from 'ol/render/canvas/ExecutorGroup';
import { defaultOrder, getTolerance, getSquaredTolerance, renderFeature } from 'ol/renderer/vector';
import { delay } from '@/core/utils/utilities';
import { RequestAbortedError } from '@/core/exceptions/core-exceptions';

/** A point and its resolved symbol style, in drawing order. */
type StyledPoint = {
  /** The source feature. */
  feature: Feature<Geometry>;
  /** The single symbol used for hit detection. */
  style: Style;
  /** Conservative CSS-pixel radius from the geometry to any part of the symbol. */
  symbolRadius: number;
};

/** Data needed to replay point hits independently of the complete map renderer. */
type PointQueryContext = {
  source: VectorSource;
  coordinate: Coordinate;
  resolution: number;
  renderBuffer: number;
  renderExtent: Extent;
  tolerance: number;
  rotation: number;
  pixelRatio: number;
  squaredTolerance: number;
};

/** Result of preparing a replay query, distinguishing safe execution from fallback and empty hits. */
type PointQueryPreparation = { kind: 'fallback' } | { kind: 'empty' } | { kind: 'ready'; context: PointQueryContext };

/**
 * Checks whether the map and layer can be replayed independently without losing renderer state.
 *
 * @param map - The rendered map
 * @param layer - The vector layer
 * @returns True when the layer can be replayed independently
 */
function isStableLayerReplaySupported(map: OLMap, layer: VectorLayer<VectorSource>): boolean {
  const view = map.getView();
  return layer.getRenderOrder() !== null && !layer.getDeclutter() && !view.getAnimating() && !view.getInteracting() && !layer.getExtent();
}

/**
 * Checks whether wrapped-world rendering can be represented by one unshifted replay.
 *
 * @param source - The vector source
 * @param projectionExtent - The projection's world extent
 * @param canWrapX - Whether the projection supports horizontal wrapping
 * @param renderExtent - The render extent
 * @returns True when the replay does not require wrapped-world translations
 */
function isWrappedRenderExtentSupported(
  source: VectorSource,
  projectionExtent: Extent | undefined,
  canWrapX: boolean,
  renderExtent: Extent
): boolean {
  if (!source.getWrapX() || !canWrapX) return true;
  if (!projectionExtent || !containsExtent(projectionExtent, renderExtent)) return false;

  const sourceExtent = source.getExtent();
  return !sourceExtent || containsExtent(projectionExtent, sourceExtent);
}

/**
 * Prepares a safe independent replay context, or identifies a case that needs the map renderer.
 *
 * @param map - The rendered map
 * @param layer - The vector layer to query
 * @param pixel - The query pixel
 * @param hitTolerance - The hit tolerance in CSS pixels
 * @returns The replay context, an empty result when the layer is not visible, or a fallback signal
 */
function preparePointQuery(map: OLMap, layer: VectorLayer<VectorSource>, pixel: Pixel, hitTolerance: number): PointQueryPreparation {
  const source = layer.getSource();
  const view = map.getView();
  const resolution = view.getResolution();
  const size = map.getSize();

  if (!source || !resolution || !size || !isStableLayerReplaySupported(map, layer)) return { kind: 'fallback' };

  const layerState = map
    .getLayerGroup()
    .getLayerStatesArray()
    .find((state) => state.layer === layer);
  if (!layerState || !layer.hasRenderer()) return { kind: 'fallback' };
  if (!inView(layerState, view.getState())) return { kind: 'empty' };
  if (map.getAllLayers().some((candidate) => candidate !== layer && candidate.getSource() === source)) return { kind: 'fallback' };

  const renderBuffer = layer.getRenderBuffer();
  if (renderBuffer === undefined) return { kind: 'fallback' };
  const renderExtent = buffer(view.calculateExtent(size), renderBuffer * resolution);
  const projection = view.getProjection();
  if (!isWrappedRenderExtentSupported(source, projection.getExtent(), projection.canWrapX(), renderExtent)) return { kind: 'fallback' };

  const userCoordinate = map.getCoordinateFromPixel(pixel);
  if (!userCoordinate) return { kind: 'fallback' };
  const coordinate = fromUserCoordinate(userCoordinate, view.getProjection());

  const pixelRatio = map.getPixelRatio();
  return {
    kind: 'ready',
    context: {
      source,
      coordinate,
      resolution,
      renderBuffer,
      renderExtent,
      tolerance: Math.round(hitTolerance),
      rotation: view.getRotation(),
      pixelRatio,
      squaredTolerance: getSquaredTolerance(resolution, pixelRatio),
    },
  };
}

/**
 * Gets a conservative CSS-pixel radius for a single replayable image style.
 *
 * @param style - The resolved feature style
 * @returns The symbol radius, or undefined when the style needs the full map replay
 */
function getSupportedSymbolRadius(style: Style): number | undefined {
  if (style.getGeometry() || style.getRenderer() || style.getHitDetectionRenderer() || style.getText() || style.getFill()) return undefined;

  const image = style.getImage();
  const imageSize = image?.getSize();
  const anchor = image?.getAnchor();
  if (!image || image.getImageState() !== ImageState.LOADED || !imageSize || !anchor) return undefined;

  const scale = image.getScaleArray();
  const displacement = image.getDisplacement();
  const measurements = [anchor[0], anchor[1], imageSize[0], imageSize[1], scale[0], scale[1], displacement[0], displacement[1]];
  if (measurements.some((measurement) => !Number.isFinite(measurement))) return undefined;

  // Enclose the symbol under rotation/scale/displacement; an extra CSS pixel covers raster rounding.
  return (
    Math.hypot(
      Math.max(Math.abs(anchor[0]), Math.abs(imageSize[0] - anchor[0])) * Math.abs(scale[0]),
      Math.max(Math.abs(anchor[1]), Math.abs(imageSize[1] - anchor[1])) * Math.abs(scale[1])
    ) +
    Math.hypot(displacement[0], displacement[1]) +
    1
  );
}

/**
 * Resolves candidate styles and keeps only symbols whose bounds can reach the query.
 *
 * @param candidates - Source features inside the map's render extent
 * @param layer - The vector layer
 * @param context - The query replay context
 * @param signal - Optional cancellation signal
 * @returns Styled candidates, or undefined when a style needs the full map replay
 * @throws {RequestAbortedError} When cancellation is observed during style preparation
 */
async function collectStyledPoints(
  candidates: Feature<Geometry>[],
  layer: VectorLayer<VectorSource>,
  context: PointQueryContext,
  signal?: AbortSignal
): Promise<StyledPoint[] | undefined> {
  const styledPoints: StyledPoint[] = [];
  let sliceStarted = performance.now();

  for (const feature of candidates) {
    if (signal?.aborted) throw new RequestAbortedError(signal);
    const geometry = feature.getGeometry();
    const geometryType = geometry?.getType();
    if (!geometry || (geometryType !== 'Point' && geometryType !== 'MultiPoint')) return undefined;

    const styleFunction = feature.getStyleFunction() ?? layer.getStyleFunction();
    const resolvedStyle = styleFunction?.(feature, context.resolution);
    if (resolvedStyle) {
      if (Array.isArray(resolvedStyle) && resolvedStyle.length > 1) return undefined;
      const style = Array.isArray(resolvedStyle) ? resolvedStyle[0] : resolvedStyle;
      if (style) {
        const symbolRadius = getSupportedSymbolRadius(style);
        if (symbolRadius === undefined) return undefined;
        const queryExtent = buffer([...context.coordinate, ...context.coordinate], context.resolution * (symbolRadius + context.tolerance));
        if (intersects(geometry.getExtent(), queryExtent)) styledPoints.push({ feature, style, symbolRadius });
      }
    }

    if (performance.now() - sliceStarted >= 8) {
      // Yield sequentially so another click can cancel this query before more styles are resolved.
      // eslint-disable-next-line no-await-in-loop
      await delay(0);
      sliceStarted = performance.now();
    }
  }

  return styledPoints;
}

/**
 * Builds and executes one OpenLayers hit-detection batch.
 *
 * @param styledPoints - Candidate point features and their resolved styles
 * @param start - First feature index in the batch
 * @param end - Exclusive last feature index in the batch
 * @param context - The query replay context
 * @param hits - Hit accumulator shared by the batch loop
 */
function replayPointBatch(
  styledPoints: StyledPoint[],
  start: number,
  end: number,
  context: PointQueryContext,
  hits: { feature: Feature<Geometry>; distance: number }[]
): void {
  const builder = new BuilderGroup(
    getTolerance(context.resolution, context.pixelRatio),
    context.renderExtent,
    context.resolution,
    context.pixelRatio
  );
  // OL culls source geometries by render buffer before checking rendered symbol pixels.
  let { renderBuffer } = context;
  for (let index = start; index < end; index++) {
    const { feature, style, symbolRadius } = styledPoints[index];

    // Symbol images are already loaded, so no image-change listener is needed.
    renderFeature(builder, feature, style, context.squaredTolerance, (): void => {}, undefined, false, index);
    renderBuffer = Math.max(renderBuffer, symbolRadius);
  }

  const executor = new ExecutorGroup(
    context.renderExtent,
    context.resolution,
    context.pixelRatio,
    context.source.getOverlaps(),
    builder.finish(),
    renderBuffer
  );
  executor.forEachFeatureAtCoordinate(
    context.coordinate,
    context.resolution,
    context.rotation,
    context.tolerance,
    (feature, _geometry, distance): undefined => {
      // These replay instructions were built exclusively from the source Features above.
      hits.push({ feature: feature as Feature<Geometry>, distance });
      return undefined;
    },
    styledPoints.slice(start, end).map(({ feature }) => feature)
  );
}

/**
 * Queries exact hits in batches while preserving OpenLayers draw order.
 *
 * @param styledPoints - Candidate point features and their resolved styles
 * @param context - The query replay context
 * @param signal - Optional cancellation signal
 * @returns A promise resolving with features in OpenLayers hit order
 * @throws {RequestAbortedError} When cancellation is observed between batches
 */
async function queryStyledPointBatches(
  styledPoints: StyledPoint[],
  context: PointQueryContext,
  signal?: AbortSignal
): Promise<Feature<Geometry>[]> {
  const hits: { feature: Feature<Geometry>; distance: number }[] = [];

  // Replay topmost symbols first, preserving OL's reverse drawing order across batch boundaries.
  for (let end = styledPoints.length; end > 0; end -= 16) {
    if (signal?.aborted) throw new RequestAbortedError(signal);
    const start = Math.max(0, end - 16);
    replayPointBatch(styledPoints, start, end, context, hits);

    // Replaying the batches concurrently would still block the browser for the entire query.
    // eslint-disable-next-line no-await-in-loop
    await delay(0);
  }

  if (signal?.aborted) throw new RequestAbortedError(signal);
  return hits.sort((a, b) => a.distance - b.distance).map((hit) => hit.feature);
}

/**
 * Queries point symbols with OpenLayers' hit detector in small, interruptible batches.
 *
 * OpenLayers' render extent bounds the source candidates; per-feature symbol bounds then narrow them to the click.
 * OpenLayers determines exact hits and their order. Returns undefined when the complete map replay is required.
 *
 * @param map - The rendered map
 * @param layer - The vector layer to query
 * @param pixel - The query pixel
 * @param hitTolerance - The hit tolerance in CSS pixels
 * @param signal - Optional cancellation signal checked during style preparation and between hit batches
 * @returns A promise that resolves with hits in OpenLayers order, an empty array for no hits, or undefined for fallback
 * @throws {RequestAbortedError} When cancellation is observed during the query
 */
export async function queryPointFeaturesAtPixel(
  map: OLMap,
  layer: VectorLayer<VectorSource>,
  pixel: Pixel,
  hitTolerance: number,
  signal?: AbortSignal
): Promise<Feature<Geometry>[] | undefined> {
  if (signal?.aborted) throw new RequestAbortedError(signal);

  const preparation = preparePointQuery(map, layer, pixel, hitTolerance);
  if (preparation.kind === 'fallback') return undefined;
  if (preparation.kind === 'empty') return [];

  const { context } = preparation;
  const renderOrder = layer.getRenderOrder() ?? defaultOrder;
  const candidates = context.source.getFeaturesInExtent(context.renderExtent).sort(renderOrder);
  const styledPoints = await collectStyledPoints(candidates, layer, context, signal);
  if (!styledPoints) return undefined;

  return queryStyledPointBatches(styledPoints, context, signal);
}
