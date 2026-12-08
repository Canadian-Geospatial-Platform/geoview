import type { Coordinate } from 'ol/coordinate';
import type { EventDelegateBase } from '@/api/events/event-helper';
import EventHelper from '@/api/events/event-helper';
import type { QueryType, TypeFeatureInfoResult } from '@/api/types/map-schema-types';
import type { AbstractBaseGVLayer } from '@/geo/layer/gv-layers/abstract-base-layer';
import { AbstractLayerSet } from '@/geo/layer/layer-sets/abstract-layer-set';
import { GVKML } from '@/geo/layer/gv-layers/vector/gv-kml';
import { GVEsriImage } from '@/geo/layer/gv-layers/raster/gv-esri-image';
import type { MapViewer } from '@/geo/map/map-viewer';
import {
  setStoreFeatureInfoDetails,
  setStoreFeatureInfoDetailsUpdateFeaturesHaveGeometry,
  type TypeFeatureInfoResultSet,
} from '@/core/stores/states/feature-info-state';
import { getStoreAppShowUnsymbolizedFeatures } from '@/core/stores/states/app-state';
import { RequestAbortedError } from '@/core/exceptions/core-exceptions';
import { LayerNoLastQueryToPerformError } from '@/core/exceptions/geoview-exceptions';
import { logger } from '@/core/utils/logger';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import type { LayerDomain } from '@/core/domains/layer-domain';
import { Projection } from '@/geo/utils/projection';
import { GVWMS } from '@/geo/layer/gv-layers/raster/gv-wms';
import { delay } from '@/core/utils/utilities';

/**
 * A Layer-set working with the LayerSetController at handling a result set of registered layers and synchronizing
 * events happening on them (in this case when the user click a location on the map) with a store
 * for UI updates.
 */
export class FeatureInfoLayerSet extends AbstractLayerSet {
  /** The query type */
  static QUERY_TYPE: QueryType = 'at_lon_lat';

  /** The lon/lat of the last query */
  #lastQueryLonLat?: Coordinate;

  /** Callback delegates for the query ended event */
  #onQueryEndedHandlers: QueryEndedDelegate[] = [];

  /** The abort controller shared by all layer queries for the current queryLayers call. */
  #abortController: AbortController = new AbortController();

  /**
   * Constructs a FeatureInfo LayerSet to manage feature info queries.
   *
   * @param mapViewer - The map viewer
   * @param controllerRegistry - The controller registry
   * @param layerDomain - The layer domain
   */
  constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry, layerDomain: LayerDomain) {
    super(mapViewer, controllerRegistry, layerDomain);

    // We want to assign a provided initialClickCoordinates to #lastQueryLonLat in order to rerun it.
    this.#lastQueryLonLat = mapViewer.mapFeaturesConfig?.map.viewSettings.initialClickCoordinate;
  }

  // #region OVERRIDES

  /**
   * Overrides the behavior to apply when a feature-info-layer-set wants to check for condition to register a layer in its set.
   *
   * @param layer - The layer
   * @returns True when the layer should be registered to this feature-info-layer-set
   */
  protected override onRegisterLayerCheck(layer: AbstractBaseGVLayer): boolean {
    // Return if the layer is of queryable type and source is queryable
    return super.onRegisterLayerCheck(layer) && AbstractLayerSet.isQueryableType(layer) && AbstractLayerSet.isSourceQueryable(layer);
  }

  /**
   * Overrides the behavior to apply when an all-feature-info-layer-set wants to register a layer in its set.
   *
   * @param layer - The layer
   */
  protected override onRegisterLayer(layer: AbstractBaseGVLayer): void {
    // Call parent
    super.onRegisterLayer(layer);

    // Save in the store
    setStoreFeatureInfoDetails(this.getMapId(), layer.getLayerPath(), 'init', undefined, false);
  }

  /**
   * Overrides the behavior to apply when deleting from the store.
   *
   * @param layerPath - The layer path to delete from the store
   */
  protected override onDeleteFromStore(layerPath: string): void {
    // Remove it from feature info array (propagating to the store)
    this.controllerRegistry.detailsController.deleteFeatureInfo(layerPath);
  }

  // #endregion OVERRIDES

  // #region PUBLIC METHODS

  /**
   * Queries the features at the provided coordinate for all the registered layers.
   *
   * Publishes loading state before querying. Superseded calls still resolve and emit their completion event,
   * but cannot publish results over the latest query.
   *
   * @param lonLatCoordinate - The longitude/latitude coordinate where to query the features
   * @param callbackWhenFirstQueryStarted - Optional callback executed once after publishing processing states, before queries begin,
   * even when no layer is eligible
   * @returns A promise that resolves with the result of the query
   */
  async queryLayers(lonLatCoordinate: Coordinate, callbackWhenFirstQueryStarted?: () => void): Promise<TypeFeatureInfoResultSet> {
    // Capture this call's controller: later clicks replace the instance field while earlier awaits are pending.
    this.#abortController.abort();
    const abortController = new AbortController();
    this.#abortController = abortController;

    // The result set to be returned
    const querySet: TypeFeatureInfoResultSet = {};

    // Initialize the resultSet
    this.getRegisteredLayerPaths().forEach((layerPath) => {
      // Init the result set entry for the layer path
      querySet[layerPath] = {
        layerPath: layerPath,
        queryStatus: 'init',
        features: undefined,
        featuresHaveGeometry: false,
      };
    });

    // Keep the lon/lat for possible repeat
    this.#lastQueryLonLat = lonLatCoordinate;

    // Get pixel coordinate for shouldQueryAtPixel check
    const mapProjection = this.mapViewer.getProjection();
    const transformedCoordinate = Projection.transformFromLonLat(lonLatCoordinate, mapProjection);
    const pixelCoordinate = this.mapViewer.map.getPixelFromCoordinate(transformedCoordinate);

    // Publish every eligible layer's loading state before starting any synchronous vector query.
    const layerPaths = this.getRegisteredLayerPaths().filter((layerPath) => {
      const layer = this.layerDomain.getGeoviewLayerRegular(layerPath);
      return layer.getQueryable() && this.shouldQueryAtPixel(layerPath, pixelCoordinate);
    });
    layerPaths.forEach((layerPath) => {
      // Update
      querySet[layerPath].queryStatus = 'processing';

      // Save in the store
      setStoreFeatureInfoDetails(this.getMapId(), layerPath, 'processing', undefined, false);
    });
    const queriedPaths = new Set(layerPaths);
    this.getRegisteredLayerPaths()
      .filter((layerPath) => !queriedPaths.has(layerPath))
      .forEach((layerPath) => {
        // A newly clipped or non-queryable layer must not retain an aborted query's processing state.
        querySet[layerPath].queryStatus = 'processed';
        querySet[layerPath].features = [];
        setStoreFeatureInfoDetails(this.getMapId(), layerPath, 'processed', [], false);
      });

    callbackWhenFirstQueryStarted?.();

    // Yield about one frame for loading updates; the timer provides an opportunity to paint, not a paint guarantee.
    await delay(16);
    if (!abortController.signal.aborted) await this.mapViewer.waitForRender();

    const allPromises = (abortController.signal.aborted ? [] : layerPaths).map((layerPath) => {
      // Process query and handle results
      querySet[layerPath].promiseResult = this.#queryLayerAndProcess(layerPath, lonLatCoordinate, querySet, abortController);

      // Return the promise
      return querySet[layerPath].promiseResult;
    });

    // Await for the promises to settle
    await Promise.allSettled(allPromises);

    // Mark unfinished entries in this caller's result as cancelled without changing the latest query's store state.
    if (abortController.signal.aborted) {
      layerPaths.forEach((layerPath) => {
        if (querySet[layerPath].queryStatus === 'processing') querySet[layerPath].queryStatus = 'cancelled';
      });
    }

    // Settle each caller's completion listener (including simulateMapClick), even if a newer query owns the store.
    this.#emitQueryEnded({ coordinate: lonLatCoordinate, resultSet: querySet });

    // Return the results
    return querySet;
  }

  /**
   * Repeats the last query if there was one.
   *
   * @returns A promise that resolves with the result of the query
   * @throws {LayerNoLastQueryToPerformError} When there's no last query to perform
   */
  repeatLastQuery(): Promise<TypeFeatureInfoResultSet> {
    // If no last query to perform
    if (!this.#lastQueryLonLat) throw new LayerNoLastQueryToPerformError();

    // Re-query the layers
    return this.queryLayers(this.#lastQueryLonLat);
  }

  /**
   * Clears the results for the provided layer path.
   *
   * @param layerPath - The layer path
   */
  clearResults(layerPath: string): void {
    // Save in the store
    setStoreFeatureInfoDetails(this.getMapId(), layerPath, 'init', undefined, false);
  }

  /**
   * Gets the last query longitude/latitude coordinate for the map.
   *
   * @returns The last query longitude/latitude coordinate, if available
   */
  getLastQueryLonLat(): Coordinate | undefined {
    return this.#lastQueryLonLat || undefined;
  }

  // #endregion PUBLIC METHODS

  // #region PRIVATE METHODS

  /**
   * Queries a single layer's features and processes the results.
   *
   * @param layerPath - The layer path to query
   * @param lonLatCoordinate - The longitude/latitude coordinate where to query the features
   * @param querySet - The result set to update with the query results
   * @param abortController - The controller belonging to this query, including its deferred geometry work
   * @returns A promise that resolves with the layer's feature info result, or undefined when the query fails or is aborted
   */
  async #queryLayerAndProcess(
    layerPath: string,
    lonLatCoordinate: Coordinate,
    querySet: TypeFeatureInfoResultSet,
    abortController: AbortController
  ): Promise<TypeFeatureInfoResult | undefined> {
    // Get the layer associated with the layer path
    const layer = this.layerDomain.getGeoviewLayerRegular(layerPath);

    try {
      // Process query on results data using the shared abort controller for this call
      const promiseResult = await this.queryLayerFeatures(
        layer,
        FeatureInfoLayerSet.QUERY_TYPE,
        lonLatCoordinate,
        true,
        this.mapViewer.getDisplayLanguage(),
        abortController
      );

      // Get the array of records in the results
      let arrayOfRecords = promiseResult.results;

      // GV: When using 'at_lon_lat' query type, the results may be returned without their geometries when a promiseGeometries is defined.
      // GV: We have to wait for the promise (promiseResult.promiseGeometries) to resolve if we want to know when the geometries are actually part of the results.

      // If there's a promise of geometries
      if (promiseResult.promiseGeometries) {
        // There's a promise that the geometries are coming, wait for them
        promiseResult.promiseGeometries
          .then(() => {
            // Ok, geometries have been loaded now
            // Update the query, mutating the object asynchronously, not ideal but works, caller should await on promiseGeometries if they want the geometries
            // eslint-disable-next-line no-param-reassign
            querySet[layerPath].featuresHaveGeometry = true;

            // Only propagate to the store if this query has not been superseded
            if (!abortController.signal.aborted) {
              setStoreFeatureInfoDetailsUpdateFeaturesHaveGeometry(this.getMapId(), layerPath, true);
            }
          })
          .catch((error: unknown) => {
            // Log
            logger.logPromiseFailed('Geometry error in promiseResult.promiseGeometries in queryLayers', error);
          });
      }

      // Check supersession only after attaching handlers so deferred geometry rejections remain observed.
      if (abortController.signal.aborted) throw new RequestAbortedError(abortController.signal);

      // Get the layer config
      const layerConfig = layer.getLayerConfig();

      // TODO Double check this logic. If it get's reworked, possibly include the "formatEsriImageRecords" logic in the "alignRecordsWithOutFields"
      // If the response contain actual fields
      if (!(layer instanceof GVEsriImage) && AbstractLayerSet.recordsContainActualFields(layerConfig, arrayOfRecords)) {
        // Align fields with layerConfig fields
        AbstractLayerSet.alignRecordsWithOutFields(layerConfig, arrayOfRecords);

        // GV: Remove fields marked with summary === false so they don't appear in the Details panel (summary view).
        // GV: These fields remain available in the Data Table (full view) via AllFeatureInfoLayerSet which does not apply this filter.
        const outfields = layerConfig.getOutfields();
        if (outfields) {
          const nonSummaryFieldNames = outfields.filter((f) => f.summary === false).map((f) => f.name);
          if (nonSummaryFieldNames.length) {
            arrayOfRecords.forEach((record) => {
              nonSummaryFieldNames.forEach((fieldName) => {
                // eslint-disable-next-line no-param-reassign
                delete record.fieldInfo[fieldName];
              });
            });
          }
        }
      }

      // If the layer is WMS and it has a WFS associated but that WFS has no layerStyle
      let forceAcceptWithoutSymbol = false;
      if (layer instanceof GVWMS) {
        // If the WMS has a WFS layer config associated with it
        const wfsLayerConfig = layer.getLayerConfig().getWfsLayerConfig();
        if (wfsLayerConfig && !wfsLayerConfig.getLayerStyle()) {
          // The WFS layer config has no layer style defined, it means the vectorial features are unsymbolized and we shouldn't filter out their featureIcon
          forceAcceptWithoutSymbol = true;
        }

        // If the WMS has an OGC Feature API layer config associated with it
        const ogcApiFeatureLayerConfig = layer.getLayerConfig().getOGCApiFeaturesLayerConfig();
        if (ogcApiFeatureLayerConfig && !ogcApiFeatureLayerConfig.getLayerStyle()) {
          // The OGC API Feature layer config has no layer style defined, it means the vectorial features are unsymbolized and we shouldn't filter out their featureIcon
          forceAcceptWithoutSymbol = true;
        }
      }

      // Filter out unsymbolized features if the showUnsymbolizedFeatures config is false
      // GV: KML and ESRI Image is excluded as they currently have no symbology.
      if (
        !forceAcceptWithoutSymbol &&
        !getStoreAppShowUnsymbolizedFeatures(this.getMapId()) &&
        !(layer instanceof GVKML) &&
        !(layer instanceof GVEsriImage)
      ) {
        arrayOfRecords = arrayOfRecords.filter((record) => record.featureIcon);
        promiseResult.results = arrayOfRecords;
      }

      // Update
      // eslint-disable-next-line no-param-reassign
      querySet[layerPath].queryStatus = 'processed';
      // eslint-disable-next-line no-param-reassign
      querySet[layerPath].features = arrayOfRecords;
      // eslint-disable-next-line no-param-reassign
      querySet[layerPath].featuresHaveGeometry = !promiseResult.promiseGeometries;

      // Only propagate to the store if this query has not been superseded
      if (!abortController.signal.aborted) {
        setStoreFeatureInfoDetails(this.getMapId(), layerPath, 'processed', arrayOfRecords, querySet[layerPath].featuresHaveGeometry);
      }

      // Return the promise of a result
      return promiseResult;
    } catch (error: unknown) {
      // If aborted
      if (error instanceof RequestAbortedError || abortController.signal.aborted) {
        // Log
        logger.logDebug('Query aborted and replaced by another one.. keep spinning..');
      } else {
        // Update
        // eslint-disable-next-line no-param-reassign
        querySet[layerPath].queryStatus = 'error';

        // Save in the store that an error happened on the latest query
        setStoreFeatureInfoDetails(this.getMapId(), layerPath, 'error', undefined, false);

        // Log
        logger.logPromiseFailed('queryLayerFeatures in queryLayers in FeatureInfoLayerSet', error);
      }
    }

    // Nothing, replaced or failed
    return undefined;
  }

  // #endregion PRIVATE METHODS

  // #region EVENTS

  /**
   * Emits a query ended event to all handlers.
   *
   * @param event - The event to emit
   */
  #emitQueryEnded(event: QueryEndedEvent): void {
    // Emit the event for all handlers
    EventHelper.emitEvent(this, this.#onQueryEndedHandlers, event);
  }

  /**
   * Returns a promise that resolves the next time the query ended event fires.
   *
   * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
   * @param timeout - Optional maximum duration in milliseconds to wait before rejecting
   * @returns A promise that resolves with the event payload when query ended fires and passes the filter
   */
  onceQueryEnded(filter?: (event: QueryEndedEvent) => boolean, timeout?: number): Promise<QueryEndedEvent> {
    // Register a one-shot event handler that resolves a promise
    return EventHelper.onceEventPromise(this.#onQueryEndedHandlers, filter, timeout);
  }

  /**
   * Registers a query ended event handler.
   *
   * @param callback - The callback to be executed whenever the event is emitted
   */
  onQueryEnded(callback: QueryEndedDelegate): void {
    // Register the event handler
    EventHelper.onEvent(this.#onQueryEndedHandlers, callback);
  }

  /**
   * Unregisters a query ended event handler.
   *
   * @param callback - The callback to stop being called whenever the event is emitted
   */
  offQueryEnded(callback: QueryEndedDelegate): void {
    // Unregister the event handler
    EventHelper.offEvent(this.#onQueryEndedHandlers, callback);
  }

  // #endregion EVENTS
}

/**
 * Define an event for the delegate
 */
export interface QueryEndedEvent {
  coordinate: Coordinate;
  resultSet: TypeFeatureInfoResultSet;
}

/**
 * Define a delegate for the event handler function signature
 */
type QueryEndedDelegate = EventDelegateBase<FeatureInfoLayerSet, QueryEndedEvent, void>;
