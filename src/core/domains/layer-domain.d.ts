import type BaseLayer from 'ol/layer/Base';
import { ConfigBaseClass } from '@/api/config/validation-classes/config-base-class';
import type { Extent } from '@/api/types/map-schema-types';
import { GroupLayerEntryConfig } from '@/api/config/validation-classes/group-layer-entry-config';
import { type EventDelegateBase } from '@/api/events/event-helper';
import type { TypeLayerStatus } from '@/api/types/layer-schema-types';
import type { TypeLegendItem } from '@/core/components/layers/types';
import type { AbstractBaseGVLayer, LayerBaseEvent, LayerNameChangedEvent, LayerOpacityChangedEvent, LayerVisibleChangedEvent } from '@/geo/layer/gv-layers/abstract-base-layer';
import { GVGroupLayer, type LayerGroupChildrenUpdatedEvent } from '@/geo/layer/gv-layers/gv-group-layer';
import { AbstractGVLayer } from '@/geo/layer/gv-layers/abstract-gv-layer';
import { AbstractGVRaster, type ImageLoadRescueEvent } from '@/geo/layer/gv-layers/raster/abstract-gv-raster';
import type { LayerErrorEvent, LayerFilterAppliedEvent, LayerHoverableChangedEvent, LayerItemVisibilityChangedEvent, LayerMessageEvent, LayerQueryableChangedEvent } from '@/geo/layer/gv-layers/abstract-gv-layer';
import { AbstractBaseLayerEntryConfig } from '@/api/config/validation-classes/abstract-base-layer-entry-config';
import { GVWMS, type WMSStyleChangedEvent } from '@/geo/layer/gv-layers/raster/gv-wms';
import { GVEsriImage, type RasterFunctionChangedEvent, type MosaicRuleChangedEvent } from '@/geo/layer/gv-layers/raster/gv-esri-image';
/**
 * Domain class responsible for managing layer registrations and lifecycle.
 *
 * Owns the registries of layer entry configurations, GeoView layers, and
 * OpenLayers layers. Emits domain events when layers are registered,
 * unregistered, or when their properties change (status, name, queryable,
 * hoverable).
 */
export declare class LayerDomain {
    #private;
    /**
     * Constructs an instance of LayerDomain.
     */
    constructor();
    /**
     * Gets the GeoView Layer Ids / UUIDs.
     *
     * @returns The ids of the layers
     */
    getGeoviewLayerIds(): string[];
    /**
     * Gets the Layer Entry layer paths.
     *
     * @returns The GeoView Layer Paths
     */
    getLayerEntryLayerPaths(): string[];
    /**
     * Gets the Layer Entry Configs.
     *
     * @returns The ConfigBaseClass Layer Entry configuration
     */
    getLayerEntryConfigs(): ConfigBaseClass[];
    /**
     * Gets the layer configuration of the specified layer path.
     *
     * @param layerPath - The layer path
     * @returns The ConfigBaseClass layer configuration
     * @throws {LayerConfigNotFoundError} When the layer configuration couldn't be found at the given layer path
     */
    getLayerEntryConfig(layerPath: string): ConfigBaseClass;
    /**
     * Gets the layer configuration of the specified layer path.
     *
     * @param layerPath - The layer path
     * @returns The ConfigBaseClass layer configuration or undefined if not found
     */
    getLayerEntryConfigIfExists(layerPath: string): ConfigBaseClass | undefined;
    /**
     * Gets the layer configuration of a regular layer (not a group) at the specified layer path.
     *
     * @param layerPath - The layer path
     * @returns The AbstractBaseLayerEntryConfig layer configuration
     * @throws {LayerConfigNotFoundError} When the layer configuration couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer configuration is of the wrong type at the given layer path
     */
    getLayerEntryConfigRegular(layerPath: string): AbstractBaseLayerEntryConfig;
    /**
     * Gets the layer configuration of a group layer (not a regular) at the specified layer path.
     *
     * @param layerPath - The layer path
     * @returns The GroupLayerEntryConfig layer configuration
     * @throws {LayerConfigNotFoundError} When the layer configuration couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer configuration is of the wrong type at the given layer path
     */
    getLayerEntryConfigGroup(layerPath: string): GroupLayerEntryConfig;
    /**
     * Gets the GeoView Layer Paths.
     *
     * @returns The layer paths of the GV Layers
     */
    getGeoviewLayerPaths(): string[];
    /**
     * Gets all GeoView Layers
     *
     * @returns The list of new Geoview Layers
     */
    getGeoviewLayers(): AbstractBaseGVLayer[];
    /**
     * Gets all GeoView layers that are regular layers (not groups).
     *
     * This method filters the list returned by `getGeoviewLayers()` and
     * returns only the layers that are instances of `AbstractGVLayer`.
     *
     * @returns An array containing only the regular layers from the current GeoView layer collection
     */
    getGeoviewLayersRegulars(): AbstractGVLayer[];
    /**
     * Gets all GeoView layers that are group layers.
     *
     * This method filters the list returned by `getGeoviewLayers()` and
     * returns only the layers that are instances of `GVGroupLayer`.
     *
     * @returns An array containing only the group layers from the current GeoView layer collection
     */
    getGeoviewLayersGroups(): GVGroupLayer[];
    /**
     * Gets all GeoView layers that are at the root.
     *
     * @returns An array containing only the layers at the root level of the registry
     */
    getGeoviewLayersRoot(): AbstractBaseGVLayer[];
    /**
     * Returns the GeoView instance associated to the layer path.
     *
     * @param layerPath - The layer path
     * @returns The AbstractBaseGVLayer associated to the layer path
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    getGeoviewLayer(layerPath: string): AbstractBaseGVLayer;
    /**
     * Returns the GeoView Layer instance associated to the layer path.
     *
     * @param layerPath - The layer path
     * @returns The AbstractBaseGVLayer or undefined when not found
     */
    getGeoviewLayerIfExists(layerPath: string): AbstractBaseGVLayer | undefined;
    /**
     * Returns the first GeoView layer registered under the given root id.
     *
     * A match is a layer whose path is exactly the root id or is nested under it (`${rootId}/...`). This is useful when
     * only the root id is known — e.g. a GeoCore UUID whose sublayer structure (`uuid/<layerId>`) is only resolved at
     * runtime — so callers holding the root id can still reach the resolved layer.
     *
     * Note: the root id is matched verbatim, so a bare UUID does not match a duplicate-UUID `:suffix` path (`uuid:xxx/...`).
     *
     * @param rootId - The root layer id (e.g. a GeoCore UUID)
     * @returns The first AbstractBaseGVLayer under that root id
     * @throws {LayerNotFoundError} When no layer is found under the given root id
     */
    getGeoviewLayerByRootId(rootId: string): AbstractBaseGVLayer;
    /**
     * Returns the first GeoView layer registered under the given root id, if one exists.
     *
     * A match is a layer whose path is exactly the root id or is nested under it (`${rootId}/...`). This is useful when
     * only the root id is known — e.g. a GeoCore UUID whose sublayer structure (`uuid/<layerId>`) is only resolved at
     * runtime — so callers holding the root id can still reach the resolved layer.
     *
     * Note: the root id is matched verbatim, so a bare UUID does not match a duplicate-UUID `:suffix` path (`uuid:xxx/...`).
     *
     * @param rootId - The root layer id (e.g. a GeoCore UUID)
     * @returns The first AbstractBaseGVLayer under that root id, or undefined when none is found
     */
    getGeoviewLayerByRootIdIfExists(rootId: string): AbstractBaseGVLayer | undefined;
    /**
     * Returns the AbstractGVLayer instance associated to the layer path.
     *
     * This returns an actual AbstractGVLayer and throws a LayerWrongTypeError if the layerPath points to a GVGroupLayer object.
     * An AbstractGVLayer is essentially a layer that's not a group layer.
     *
     * @param layerPath - The layer path
     * @returns The AbstractGVLayer Layer
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is of wrong type at the given layer path
     */
    getGeoviewLayerRegular(layerPath: string): AbstractGVLayer;
    /**
     * Returns the GeoView Layer instance associated to the layer path, if it exists.
     *
     * This returns an actual AbstractGVLayer (or undefined) and throws a LayerWrongTypeError if the layerPath points to a GVGroupLayer object.
     * An AbstractGVLayer is essentially a layer that's not a group layer.
     *
     * @param layerPath - The layer path
     * @returns The AbstractGVLayer or undefined when not found
     * @throws {LayerWrongTypeError} When the layer is of wrong type at the given layer path
     */
    getGeoviewLayerRegularIfExists(layerPath: string): AbstractGVLayer | undefined;
    /**
     * Sets the visibility of all style items for a regular layer.
     *
     * This delegates the batch mutation to the underlying GV layer so item visibility updates,
     * class-filter regeneration, and optional render waiting remain owned by the layer/domain side.
     *
     * @param layerPath - The layer path
     * @param visible - Whether all style items should be visible
     * @param waitForRender - When `true`, waits for the next layer render to complete before resolving
     * @returns A promise that resolves with the legend items whose visibility actually changed
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is of wrong type at the given layer path
     */
    setAllLayerItemsVisibility(layerPath: string, visible: boolean, waitForRender: boolean): Promise<TypeLegendItem[]>;
    /**
     * Waits for a layer entry config to be registered and returns it.
     *
     * Resolves immediately if the config is already registered; otherwise subscribes to the `onceLayerEntryConfigRegistered` event and resolves as soon as a config with the matching layer path is registered.
     *
     * @param layerPath - The layer path to the layer's configuration
     * @param timeout - Optional timeout in milliseconds. When provided, the promise will reject if the layer is not registered within the specified time
     * @returns A promise that resolves to the ConfigBaseClass associated to the layer path
     */
    waitForLayerConfigRegistered(layerPath: string, timeout?: number): Promise<ConfigBaseClass>;
    /**
     * Waits for a layer to be registered and returns the GeoView layer associated to a specific layer path.
     *
     * Resolves immediately if the layer is already registered; otherwise rejects if its config is already in or enters the error state.
     *
     * @param layerPath - The layer path to the layer's configuration
     * @param timeout - Optional timeout in milliseconds. When provided, the promise will reject if the layer is not registered within the specified time
     * @returns A promise that resolves to a GeoView layer associated to the layer path
     * @throws {LayerStatusErrorError} As a rejected promise when the layer config is already in error or enters error before registration
     * @throws {Error} When the optional timeout expires before registration
     */
    waitForLayerRegistered(layerPath: string, timeout?: number): Promise<AbstractBaseGVLayer>;
    /**
     * Asynchronously returns the OpenLayer layer associated to a specific layer path.
     *
     * Resolves immediately if the layer is already registered; otherwise subscribes to the
     * `onceLayerRegistered` event and resolves as soon as a layer with the matching path is registered.
     * Note this function uses the 'Async' suffix to differentiate it from 'getOLLayer'.
     *
     * @param layerPath - The layer path to the layer's configuration
     * @returns A promise that resolves to an OpenLayer layer associated to the layer path
     * @deprecated This method is deprecated and will be removed in future versions. Use `getGeoviewLayerRegular(layerPath).getOLLayer()` instead and
     * make the waiting asynchronicity happening here more clear in the caller, as it's a bit risky (layer might never be registered).
     */
    getOLLayerAsync(layerPath: string): Promise<BaseLayer>;
    /**
     * Registers a layer entry configuration.
     *
     * Keeps the layer configuration by its layer path and registers an internal handler
     * to track layer status changes throughout the configuration lifecycle.
     *
     * @param layerConfig - The layer configuration to register
     */
    registerLayerEntryConfig(layerConfig: ConfigBaseClass): void;
    /**
     * Unregisters a layer entry configuration.
     *
     * Emits the layer entry config unregistered event so that controllers
     * can react to the removal.
     *
     * @param layerConfig - The layer configuration to unregister
     */
    unregisterLayerEntryConfig(layerConfig: ConfigBaseClass): void;
    /**
     * Registers a GeoView layer and its OpenLayers equivalent.
     *
     * Keeps both the GeoView layer wrapper and the underlying OpenLayers layer by path.
     * For regular (non-group) layers, additionally registers a handler to track queryable state changes.
     * If the layer entry config was deleted while the layer was being created (e.g. the user cancelled
     * the process before the layer finished initializing), this method returns without registering.
     *
     * @param gvLayer - The GeoView layer to register
     */
    registerGVLayer(gvLayer: AbstractBaseGVLayer): void;
    /**
     * Deletes a GeoView layer and its OpenLayers equivalent.
     *
     * Removes the layer from internal registries. For regular (non-group) layers,
     * unregisters the queryable state change handler before deletion.
     *
     * @param gvLayer - The GeoView layer to delete
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    deleteGVLayer(gvLayer: AbstractBaseGVLayer): void;
    /**
     * Checks if the layer statuses are all greater than or equal to the provided status
     *
     * @returns Indicates if all layers passed the callback and how many have passed the callback
     */
    checkLayerStatus(status: TypeLayerStatus, callbackNotGood?: (layerConfig: ConfigBaseClass) => void): [boolean, number];
    /**
     * Checks if the layer statuses are loaded or error.
     *
     * @returns Indicates if all layers statuses are loaded or error
     */
    checkLayerStatusLoaded(): boolean;
    /**
     * Gets the max extent of all layers on the map, or of a provided subset of layers.
     *
     * Waits for each layer's bounds to be initialized before computing the union.
     *
     * @param layerIds - Identifiers or layerPaths of layers to get max extents from
     * @returns A promise that resolves with the overall extent or undefined when no bounds are found
     */
    getExtentOfMultipleLayers(layerIds: string[]): Promise<Extent | undefined>;
    /**
     * Returns a promise that resolves the next time a layer entry config registered event fires.
     *
     * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
     * @param timeout - Optional timeout in milliseconds. When provided, the promise will reject if the layer is not registered within the specified time
     * @returns A promise that resolves with the event payload when layer entry config registered fires (and passes the filter)
     */
    onceLayerEntryConfigRegistered(filter?: (event: DomainLayerStatusChangedEvent) => boolean, timeout?: number): Promise<DomainLayerStatusChangedEvent>;
    /**
     * Registers a layer entry config registered handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerEntryConfigRegistered(callback: DomainLayerStatusChangedDelegate): DomainLayerStatusChangedDelegate;
    /**
     * Unregisters a layer entry config registered handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerEntryConfigRegistered(callback: DomainLayerStatusChangedDelegate | undefined): void;
    /**
     * Registers a layer entry config unregistered handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerEntryConfigUnregistered(callback: DomainLayerStatusChangedDelegate): DomainLayerStatusChangedDelegate;
    /**
     * Unregisters a layer entry config unregistered handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerEntryConfigUnregistered(callback: DomainLayerStatusChangedDelegate | undefined): void;
    /**
     * Registers a one-shot layer status changed event handler that resolves a promise.
     *
     * @param filter - Optional filter predicate to skip non-matching events without unsubscribing
     * @returns A promise that resolves with the layer status changed event
     */
    onceLayerStatusChanged(filter?: (event: DomainLayerStatusChangedEvent) => boolean): Promise<DomainLayerStatusChangedEvent>;
    /**
     * Registers a layer status changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerStatusChanged(callback: DomainLayerStatusChangedDelegate): DomainLayerStatusChangedDelegate;
    /**
     * Unregisters a layer status changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerStatusChanged(callback: DomainLayerStatusChangedDelegate | undefined): void;
    /**
     * Registers a layer all loaded event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerAllLoaded(callback: DomainLayerStatusChangedDelegate): DomainLayerStatusChangedDelegate;
    /**
     * Unregisters a layer all loaded event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerAllLoaded(callback: DomainLayerStatusChangedDelegate | undefined): void;
    /**
     * Returns a promise that resolves the next time a layer registered event fires.
     *
     * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
     * @param timeout - Optional timeout in milliseconds. When provided, the promise will reject if the event does not fire within the specified time
     * @returns A promise that resolves with the event payload when layer registered fires (and passes the filter)
     */
    onceLayerRegistered(filter?: (event: DomainLayerRegisteredEvent) => boolean, timeout?: number): Promise<DomainLayerRegisteredEvent>;
    /**
     * Registers a layer registered handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerRegistered(callback: DomainLayerRegisteredDelegate): DomainLayerRegisteredDelegate;
    /**
     * Unregisters a layer registered handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerRegistered(callback: DomainLayerRegisteredDelegate | undefined): void;
    /**
     * Registers a layer unregistered handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerUnregistered(callback: DomainLayerRegisteredDelegate): DomainLayerRegisteredDelegate;
    /**
     * Unregisters a layer unregistered handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerUnregistered(callback: DomainLayerRegisteredDelegate | undefined): void;
    /**
     * Registers a layer loading event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerLoading(callback: DomainLayerBaseDelegate): DomainLayerBaseDelegate;
    /**
     * Unregisters a layer loading event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerLoading(callback: DomainLayerBaseDelegate | undefined): void;
    /**
     * Registers a one-shot layer first loaded event handler that resolves a promise.
     *
     * @param filter - Optional filter predicate to skip non-matching events without unsubscribing
     * @returns A promise that resolves with the layer first loaded event
     */
    onceLayerFirstLoaded(filter?: (event: DomainLayerBaseEvent) => boolean): Promise<DomainLayerBaseEvent>;
    /**
     * Registers a layer first loaded event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerFirstLoaded(callback: DomainLayerBaseDelegate): DomainLayerBaseDelegate;
    /**
     * Unregisters a layer first loaded event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerFirstLoaded(callback: DomainLayerBaseDelegate | undefined): void;
    /**
     * Registers a layer loaded event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerLoaded(callback: DomainLayerBaseDelegate): DomainLayerBaseDelegate;
    /**
     * Unregisters a layer loaded event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerLoaded(callback: DomainLayerBaseDelegate | undefined): void;
    /**
     * Registers a layer error event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerError(callback: DomainLayerErrorDelegate): DomainLayerErrorDelegate;
    /**
     * Unregisters a layer error event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerError(callback: DomainLayerErrorDelegate | undefined): void;
    /**
     * Registers a layer name changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerNameChanged(callback: DomainLayerNameChangedDelegate): DomainLayerNameChangedDelegate;
    /**
     * Unregisters a layer name changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerNameChanged(callback: DomainLayerNameChangedDelegate | undefined): void;
    /**
     * Registers a layer visible changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerVisibleChanged(callback: DomainLayerVisibleChangedDelegate): DomainLayerVisibleChangedDelegate;
    /**
     * Unregisters a layer visible changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerVisibleChanged(callback: DomainLayerVisibleChangedDelegate | undefined): void;
    /**
     * Registers a layer opacity changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerOpacityChanged(callback: DomainLayerOpacityChangedDelegate): DomainLayerOpacityChangedDelegate;
    /**
     * Unregisters a layer opacity changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerOpacityChanged(callback: DomainLayerOpacityChangedDelegate | undefined): void;
    /**
     * Registers a layer hoverable changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerHoverableChanged(callback: DomainLayerHoverableChangedDelegate): DomainLayerHoverableChangedDelegate;
    /**
     * Unregisters a layer hoverable changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerHoverableChanged(callback: DomainLayerHoverableChangedDelegate | undefined): void;
    /**
     * Registers a layer queryable changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerQueryableChanged(callback: DomainLayerQueryableChangedDelegate): DomainLayerQueryableChangedDelegate;
    /**
     * Unregisters a layer queryable changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerQueryableChanged(callback: DomainLayerQueryableChangedDelegate | undefined): void;
    /**
     * Registers a layer message event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerMessage(callback: DomainLayerMessageDelegate): DomainLayerMessageDelegate;
    /**
     * Unregisters a layer message event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerMessage(callback: DomainLayerMessageDelegate | undefined): void;
    /**
     * Registers a layer item visibility changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerItemVisibilityChanged(callback: DomainLayerItemVisibilityChangedDelegate): DomainLayerItemVisibilityChangedDelegate;
    /**
     * Unregisters a layer item visibility changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerItemVisibilityChanged(callback: DomainLayerItemVisibilityChangedDelegate | undefined): void;
    /**
     * Registers a layer filter applied event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerFilterApplied(callback: DomainLayerFilterAppliedDelegate): DomainLayerFilterAppliedDelegate;
    /**
     * Unregisters a layer filter applied event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerFilterApplied(callback: DomainLayerFilterAppliedDelegate | undefined): void;
    /**
     * Registers a raster layer image load rescue event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerImageLoadRescue(callback: DomainLayerImageLoadRescueDelegate): DomainLayerImageLoadRescueDelegate;
    /**
     * Unregisters a raster layer image load rescue event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerImageLoadRescue(callback: DomainLayerImageLoadRescueDelegate | undefined): void;
    /**
     * Registers a layer raster function changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerRasterFunctionChanged(callback: DomainLayerRasterFunctionChangedDelegate): DomainLayerRasterFunctionChangedDelegate;
    /**
     * Unregisters a layer raster function changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerRasterFunctionChanged(callback: DomainLayerRasterFunctionChangedDelegate | undefined): void;
    /**
     * Registers a layer mosaic rule changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerMosaicRuleChanged(callback: DomainLayerMosaicRuleChangedDelegate): DomainLayerMosaicRuleChangedDelegate;
    /**
     * Unregisters a layer mosaic rule changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerMosaicRuleChanged(callback: DomainLayerMosaicRuleChangedDelegate | undefined): void;
    /**
     * Registers a layer WMS style changed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerWmsStyleChanged(callback: DomainLayerWMSStyleChangedDelegate): DomainLayerWMSStyleChangedDelegate;
    /**
     * Unregisters a layer WMS style changed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerWmsStyleChanged(callback: DomainLayerWMSStyleChangedDelegate | undefined): void;
    /**
     * Registers a layer group layer added event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerGroupLayerAdded(callback: DomainLayerGroupChildrenUpdatedDelegate): DomainLayerGroupChildrenUpdatedDelegate;
    /**
     * Unregisters a layer group layer added event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerGroupLayerAdded(callback: DomainLayerGroupChildrenUpdatedDelegate | undefined): void;
    /**
     * Registers a layer group layer removed event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback registered, for chaining or unregistration purposes
     */
    onLayerGroupLayerRemoved(callback: DomainLayerGroupChildrenUpdatedDelegate): DomainLayerGroupChildrenUpdatedDelegate;
    /**
     * Unregisters a layer group layer removed event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerGroupLayerRemoved(callback: DomainLayerGroupChildrenUpdatedDelegate | undefined): void;
}
/** Define a base event for layer entry events. */
export interface DomainLayerEntryBaseEvent<T extends ConfigBaseClass = ConfigBaseClass> {
    /** The layer entry configuration. */
    config: T;
}
/**
 * Define an event for the delegate
 */
export interface DomainLayerStatusChangedEvent extends DomainLayerEntryBaseEvent {
    /** The new layer status. */
    status: TypeLayerStatus;
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerStatusChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerStatusChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerRegisteredEvent {
    /** The registered layer. */
    layer: AbstractBaseGVLayer;
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerRegisteredDelegate = EventDelegateBase<LayerDomain, DomainLayerRegisteredEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerBaseEvent<T extends AbstractBaseGVLayer = AbstractBaseGVLayer, U extends LayerBaseEvent = LayerBaseEvent> {
    /** The layer included in the event payload. */
    layer: T;
    /** The layer event itself being redirected. */
    layerEvent: U;
}
/** Define a delegate for the layer loading event handler function signature. */
export type DomainLayerBaseDelegate = EventDelegateBase<LayerDomain, DomainLayerBaseEvent<AbstractBaseGVLayer, LayerBaseEvent>, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerErrorEvent extends DomainLayerBaseEvent<AbstractGVLayer, LayerErrorEvent> {
}
/** Define a delegate for the layer error event handler function signature. */
export type DomainLayerErrorDelegate = EventDelegateBase<LayerDomain, DomainLayerErrorEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerNameChangedEvent extends DomainLayerBaseEvent<AbstractBaseGVLayer, LayerNameChangedEvent> {
}
/** Define a delegate for the layer name changed event handler function signature. */
export type DomainLayerNameChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerNameChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerVisibleChangedEvent extends DomainLayerBaseEvent<AbstractBaseGVLayer, LayerVisibleChangedEvent> {
}
/** Define a delegate for the layer visible changed event handler function signature. */
export type DomainLayerVisibleChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerVisibleChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerOpacityChangedEvent extends DomainLayerBaseEvent<AbstractBaseGVLayer, LayerOpacityChangedEvent> {
}
/** Define a delegate for the layer opacity changed event handler function signature. */
export type DomainLayerOpacityChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerOpacityChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerHoverableChangedEvent extends DomainLayerBaseEvent<AbstractGVLayer, LayerHoverableChangedEvent> {
}
/** Define a delegate for the layer hoverable changed event handler function signature. */
export type DomainLayerHoverableChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerHoverableChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerQueryableChangedEvent extends DomainLayerBaseEvent<AbstractGVLayer, LayerQueryableChangedEvent> {
}
/** Define a delegate for the layer queryable changed event handler function signature. */
export type DomainLayerQueryableChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerQueryableChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerMessageEvent extends DomainLayerBaseEvent<AbstractGVLayer, LayerMessageEvent> {
}
/** Define a delegate for the layer message event handler function signature. */
export type DomainLayerMessageDelegate = EventDelegateBase<LayerDomain, DomainLayerMessageEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerItemVisibilityChangedEvent extends DomainLayerBaseEvent<AbstractGVLayer, LayerItemVisibilityChangedEvent> {
}
/** Define a delegate for the layer item visibility changed event handler function signature. */
export type DomainLayerItemVisibilityChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerItemVisibilityChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerFilterAppliedEvent extends DomainLayerBaseEvent<AbstractGVLayer, LayerFilterAppliedEvent> {
}
/** Define a delegate for the layer filter applied event handler function signature. */
export type DomainLayerFilterAppliedDelegate = EventDelegateBase<LayerDomain, DomainLayerFilterAppliedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerImageLoadRescueEvent extends DomainLayerBaseEvent<AbstractGVRaster, ImageLoadRescueEvent> {
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerImageLoadRescueDelegate = EventDelegateBase<LayerDomain, DomainLayerImageLoadRescueEvent, Promise<boolean>>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerWMSStyleChangedEvent extends DomainLayerBaseEvent<GVWMS, WMSStyleChangedEvent> {
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerWMSStyleChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerWMSStyleChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerRasterFunctionChangedEvent extends DomainLayerBaseEvent<AbstractGVLayer, RasterFunctionChangedEvent> {
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerRasterFunctionChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerRasterFunctionChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerMosaicRuleChangedEvent extends DomainLayerBaseEvent<GVEsriImage, MosaicRuleChangedEvent> {
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerMosaicRuleChangedDelegate = EventDelegateBase<LayerDomain, DomainLayerMosaicRuleChangedEvent, void>;
/**
 * Define an event for the delegate
 */
export interface DomainLayerGroupChildrenUpdatedEvent extends DomainLayerBaseEvent<GVGroupLayer, LayerGroupChildrenUpdatedEvent> {
}
/**
 * Define a delegate for the event handler function signature
 */
export type DomainLayerGroupChildrenUpdatedDelegate = EventDelegateBase<LayerDomain, DomainLayerGroupChildrenUpdatedEvent, void>;
//# sourceMappingURL=layer-domain.d.ts.map