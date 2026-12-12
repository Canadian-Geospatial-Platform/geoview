import type BaseLayer from 'ol/layer/Base';
import type { GeoJSONObject } from 'ol/format/GeoJSON';
import type { Projection as OLProjection } from 'ol/proj';
import { type Extent, type TypeFeatureInfoEntry, type TypeFeatureInfoEntryPartial } from '@/api/types/map-schema-types';
import type { TypeGeoviewLayerConfig, TypeLayerEntryConfig, TypeLayerStatus, TypeMosaicMethod, TypeMosaicOperation, TypeMosaicRule } from '@/api/types/layer-schema-types';
import type { EventDelegateBase } from '@/api/events/event-helper';
import type { ConfigBaseClass } from '@/api/config/validation-classes/config-base-class';
import type { AbstractBaseLayerEntryConfig } from '@/api/config/validation-classes/abstract-base-layer-entry-config';
import type { GroupLayerEntryConfig } from '@/api/config/validation-classes/group-layer-entry-config';
import { AbstractMapViewerController } from '@/core/controllers/base/abstract-map-viewer-controller';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import type { LayerDomain } from '@/core/domains/layer-domain';
import type { UIDomain } from '@/core/domains/ui-domain';
import type { TemporalMode, TypeDisplayDateFormat } from '@/core/utils/date-mgt';
import type { TypeLayersViewDisplayState, TypeLegendItem } from '@/core/components/layers/types';
import { type GVFitOptions } from '@/core/utils/constant';
import { MapViewer } from '@/geo/map/map-viewer';
import type { AbstractBaseGVLayer } from '@/geo/layer/gv-layers/abstract-base-layer';
import { AbstractGVLayer } from '@/geo/layer/gv-layers/abstract-gv-layer';
import { GVGroupLayer } from '@/geo/layer/gv-layers/gv-group-layer';
/**
 * LayerController class that extends the AbstractMapViewerController and provides methods to interact with map layers.
 */
export declare class LayerController extends AbstractMapViewerController {
    #private;
    /** The opacity ratio to use when highlighting a layer vs the other layers */
    static readonly HIGHLIGHT_OPACITY_RATIO = 4;
    /**
     * Creates an instance of LayerController.
     *
     * @param mapViewer - The map viewer instance to associate with this controller
     * @param controllerRegistry - The controller registry for accessing sibling controllers
     * @param layerDomain - The layer domain instance to associate with this controller
     * @param uiDomain - The UI domain instance to associate with this controller
     */
    constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry, layerDomain: LayerDomain, uiDomain: UIDomain);
    /**
     * Hooks layer domain listeners.
     */
    protected onHook(): void;
    /**
     * Unhooks the controller from the action.
     */
    protected onUnhook(): void;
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
     * @returns The GeoView Layer Entry Configs
     */
    getLayerEntryConfigs(): ConfigBaseClass[];
    /**
     * Retrieves the layer entry configuration for the given layer path.
     *
     * @param layerPath - The layer path to look up
     * @returns The ConfigBaseClass layer configuration
     * @throws {LayerConfigNotFoundError} When the layer configuration couldn't be found at the given layer path
     */
    getLayerEntryConfig(layerPath: string): ConfigBaseClass;
    /**
     * Retrieves the layer entry configuration for the given layer path, if it exists.
     *
     * @param layerPath - The layer path to look up
     * @returns The ConfigBaseClass layer configuration, or undefined if not found
     */
    getLayerEntryConfigIfExists(layerPath: string): ConfigBaseClass | undefined;
    /**
     * Gets the layer configuration of a regular layer (not a group) at the specified layer path.
     *
     * @param layerPath - The layer path
     * @returns The layer configuration
     * @throws {LayerConfigNotFoundError} When the layer configuration couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer configuration is of the wrong type at the given layer path
     */
    getLayerEntryConfigRegular(layerPath: string): AbstractBaseLayerEntryConfig;
    /**
     * Gets the layer configuration of a group layer (not a regular) at the specified layer path.
     *
     * @param layerPath - The layer path
     * @returns The layer configuration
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
     * Gets all GeoView layers.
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
     * Retrieves the Geoview layer for the given layer path.
     *
     * @param layerPath - The layer path to look up
     * @returns The Geoview layer
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    getGeoviewLayer(layerPath: string): AbstractBaseGVLayer;
    /**
     * Retrieves the Geoview layer for the given layer path, if it exists.
     *
     * @param layerPath - The layer path to look up
     * @returns The AbstractBaseGVLayer or undefined when not found
     */
    getGeoviewLayerIfExists(layerPath: string): AbstractBaseGVLayer | undefined;
    /**
     * Returns the first GeoView layer registered under the given root id.
     *
     * A match is a layer whose path is exactly the root id or is nested under it (`${rootId}/...`). This is useful when
     * only the root id is known (e.g. a GeoCore UUID whose sublayer path is resolved at runtime).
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
     * only the root id is known (e.g. a GeoCore UUID whose sublayer path is resolved at runtime).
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
     * Asynchronously returns the OpenLayer layer associated to a specific layer path.
     *
     * Resolves immediately if the layer is already registered; otherwise waits for the next
     * layer-registered event matching the given path.
     * Note this function uses the 'Async' suffix to differentiate it from 'getOLLayer'.
     *
     * @param layerPath - The layer path to the layer's configuration
     * @returns A promise that resolves to an OpenLayer layer associated to the layer path
     * @deprecated This method is deprecated and will be removed in future versions. Use `getGeoviewLayerRegular(layerPath).getOLLayer()` instead and
     * make the waiting asynchronicity happening here more clear in the caller, as it's a bit risky (layer might never be registered).
     */
    getOLLayerAsync(layerPath: string): Promise<BaseLayer>;
    /**
     * Gets the ordered layer paths.
     *
     * @returns The ordered layer paths
     * @deprecated This method doesn't seem to be used anymore, remove?
     */
    getMapLayerOrderPaths(): string[];
    /**
     * Sets the layer panel display state.
     *
     * @param displayState - The new display state for the layers view
     */
    setLayerDisplayState(displayState: TypeLayersViewDisplayState): void;
    /**
     * Sets the selected layer path in the layers tab.
     *
     * @param layerPath - The layer path to select
     */
    setSelectedLayerPath(layerPath: string): void;
    /**
     * Checks if the specified layer is a raster layer.
     *
     * @param layerPath - The layer path to check
     * @returns True if the layer is a raster layer, false otherwise
     */
    isRasterLayer(layerPath: string): boolean;
    /**
     * Gets the max extent of all layers on the map, or of a provided subset of layers.
     *
     * Waits for each layer's bounds to be initialized before computing the union.
     *
     * @param layerIds - Identifiers or layerPaths of layers to get max extents from
     * @returns A promise that resolves with the overall extent or undefined when no bounds are found
     */
    getExtentOfMultipleLayers(layerIds?: string[]): Promise<Extent | undefined>;
    /**
     * Gets the extent of a feature or group of features.
     *
     * @param layerPath - The layer path
     * @param objectIds - The IDs of features to get extents from
     * @param outfield - Optional ID field to return for services that require a value in outfields
     * @returns A promise that resolves with the extent of the features
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer was of wrong type
     * @throws {NotImplementedError} When the underlying layer type does not implement extent-from-features (propagated from `getExtentFromFeatures()`)
     */
    getExtentFromFeatures(layerPath: string, objectIds: number[], outfield?: string): Promise<Extent>;
    /**
     * Zooms to the full extent of a layer.
     *
     * @param layerPath - The path of the layer to zoom to
     * @param useAnimation - Optional flag indicating if a zoom animation should be used
     * @param fitOptions - Optional fit options to configure the zoom
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     * @throws {NoBoundsError} When the layer doesn't have bounds
     */
    zoomToLayerExtent(layerPath: string, useAnimation?: boolean, fitOptions?: GVFitOptions): Promise<boolean>;
    /**
     * Zooms to the extent of an arbitrary set of feature info entries.
     *
     * Unions the extent already embedded in each entry when present, and falls back to looking up
     * the extent by object id for entries that don't carry one (e.g. ESRI Dynamic rows).
     *
     * @param layerPath - The layer path
     * @param features - The feature info entries to zoom to
     * @returns A promise that resolves when the zoom animation is complete
     * @throws {NotImplementedError} When the layer type does not implement extent-from-features (propagated from `getExtentFromFeatures()`)
     * @throws {NoExtentError} When no extent could be determined from the provided features
     */
    zoomToFeaturesExtent(layerPath: string, features: TypeFeatureInfoEntry[]): Promise<void>;
    /**
     * Checks whether a result group has an embedded geometry extent or supports an object-ID extent lookup.
     *
     * @param layerPath - The layer path the features belong to
     * @param features - The feature results, if available
     * @returns True when the group has a usable extent or lookup target
     */
    canZoomToFeaturesGroupExtent(layerPath: string, features: TypeFeatureInfoEntry[] | undefined): boolean;
    /**
     * Zooms to the combined extent of a group of feature results (e.g. all results of one layer for the current map click).
     *
     * Group zoom policy:
     * - Unions every valid geometry extent; invalid (non-finite or inverted) extents and entries without geometry
     *   (e.g. pure WMS, whose extent is only the click point) are ignored.
     * - Features without a valid geometry extent are looked up by object id when possible; lookup failures are logged and ignored.
     * - The zoom-in is bounded so a tiny or coincident-point union never zooms closer than
     *   `OL_ZOOM_FEATURE_MAX_SCALE`, unless the map is already closer, in which case the current resolution is kept.
     * - The layer visibility-scale range always wins: the bound is relaxed to remain inside the layer's zoomed-out limit and,
     *   when the union cannot fit inside that limit, the map centers on the union at the limit (some results may be outside).
     * - After zooming, the click marker is hidden (it only marks the map click) and the union is shown with a fading
     *   bounding box; feature highlights are unchanged.
     *
     * @param layerPath - The layer path the features belong to
     * @param features - The feature results forming the group
     * @param fitOptions - Optional fit options (e.g. padding) to merge the group and layer constraints into
     * @param isStale - Optional callback telling whether the group became stale (new click or layer switch) while extents were resolved
     * @returns A promise that resolves with true when the map was zoomed, or false when the request became stale or was interrupted
     * @throws {NoExtentError} When no valid extent could be determined from the provided features
     */
    zoomToFeaturesGroupExtent(layerPath: string, features: TypeFeatureInfoEntry[], fitOptions?: GVFitOptions, isStale?: () => boolean): Promise<boolean>;
    /**
     * Zooms to the specified extent, clamping the zoom level to the layer's visible scale range.
     *
     * Uses the layer's buffered effective scale boundaries so the resulting zoom remains inside
     * the layer's visibility range without landing exactly on service threshold values.
     *
     * @param layerPath - The layer path used to look up scale limits
     * @param extent - The extent to zoom to (in current map projection)
     * @param useAnimation - Optional flag indicating if a zoom animation should be used
     * @param fitOptions - Optional fit options to merge scale constraints into
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     */
    zoomToExtentRestricted(layerPath: string, extent: Extent, useAnimation?: boolean, fitOptions?: GVFitOptions): Promise<boolean>;
    /**
     * Zooms to a feature's extent clamped to the layer's visible scale range, then highlights the feature.
     *
     * The zoom-in is bounded like the group zoom: it never zooms closer than `OL_ZOOM_FEATURE_MAX_SCALE` (e.g. for points),
     * unless the map is already closer, in which case the current resolution is kept; the layer's visibility-scale range wins.
     * After the zoom completes, hides the click marker (it only marks the map click), highlights the bounding box
     * with a fade-out effect, and sets the feature as the active highlight.
     *
     * @param layerPath - The layer path used to look up scale limits
     * @param feature - The feature info entry to zoom to and highlight
     * @param extent - The extent to restrictively zoom to
     * @param useAnimation - Optional flag indicating if a zoom animation should be used
     * @param fitOptions - Optional fit options to merge scale constraints into
     * @param isTemporaryHighlight - Optional flag indicating the feature highlight should expire automatically
     * @param isStale - Optional callback indicating the feature zoom was superseded
     * @returns A promise that resolves with true when the map zoomed to the feature (and highlighted it), or false when the zoom was
     * interrupted or superseded
     */
    zoomToExtentRestrictedAndHighlight(layerPath: string, feature: TypeFeatureInfoEntry, extent: Extent, useAnimation?: boolean, fitOptions?: GVFitOptions, isTemporaryHighlight?: boolean, isStale?: () => boolean): Promise<boolean>;
    /**
     * Brings a feature extent into view without zooming in, then outlines it (e.g. Details previous/next after a zoom to feature).
     *
     * Fits the whole extent with the current resolution as minimum resolution: the map only pans when the extent fits at the
     * current resolution, and zooms out just enough when it does not. The fit padding (e.g. an open app-bar panel, map
     * controls) and the layer's visibility-scale range are honored. Then hides the click marker (it only marks the map click)
     * and briefly outlines the extent; feature highlights are left to the caller.
     *
     * @param layerPath - The layer path used to look up scale limits
     * @param extent - The feature extent to bring into view (in map projection)
     * @param useAnimation - Optional flag indicating if an animation should be used, default: true
     * @param fitOptions - Optional fit options (e.g. padding) to merge the constraints into
     * @param isStale - Optional callback indicating the navigation was superseded
     * @returns A promise that resolves, once the map moved and the extent is outlined, with true when the map landed on the
     * same view a zoom to the feature (`zoomToExtentRestrictedAndHighlight`) would produce, so such a zoom would have no effect
     */
    panToExtentRestrictedAndOutline(layerPath: string, extent: Extent, useAnimation?: boolean, fitOptions?: GVFitOptions, isStale?: () => boolean): Promise<boolean>;
    /**
     * Gets the raster function previews for the ESRI image layer.
     *
     * @param layerPath - The layer path
     * @returns The raster function previews
     */
    getLayerRasterFunctionPreviews(layerPath: string): Map<string, Promise<string>>;
    /**
     * Checks if a layer has a text layer.
     *
     * @param layerPath - The layer path of the layer to check
     * @returns True if the layer has a text layer, false otherwise
     */
    getLayerHasText(layerPath: string): boolean;
    /**
     * Gets the text visibility state for a layer.
     *
     * @param layerPath - The layer path of the layer to check
     * @returns True if text is visible, false otherwise. Returns undefined if layer has no text
     */
    getLayerTextVisibility(layerPath: string): boolean | undefined;
    /**
     * Sets the text visibility for a layer.
     *
     * @param layerPath - The layer path of the layer to change
     * @param visible - True to show text, false to hide text
     */
    setLayerTextVisibility(layerPath: string, visible: boolean): void;
    /**
     * Sets the name of the layer indicated by the given layer path.
     *
     * @param layerPath - The layer path to set the queryable property
     * @param name - The value to set for the name property
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer was of wrong type
     */
    setLayerName(layerPath: string, name: string): void;
    /**
     * Sets opacity for a layer.
     *
     * @param layerPath - The path of the layer
     * @param opacity - The new opacity to use
     * @param emitOpacityChange - Whether to emit the event or not (false to avoid updating the legend layers)
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    setLayerOpacity(layerPath: string, opacity: number, emitOpacityChange?: boolean): void;
    /**
     * Sets the queryable property of the layer indicated by the given layer path.
     *
     * @param layerPath - The layer path to set the queryable property
     * @param queryable - The value to set for the queryable property
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer was of wrong type
     * @throws {LayerNotQueryableError} When the underlying source is not queryable
     */
    setLayerQueryable(layerPath: string, queryable: boolean): void;
    /**
     * Sets hoverable state for a layer.
     *
     * @param layerPath - The path of the layer
     * @param hoverable - The new hoverable state for the layer
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer was of wrong type
     */
    setLayerHoverable(layerPath: string, hoverable: boolean): void;
    /**
     * Sets or toggles the visibility of a layer within the current map.
     *
     * Retrieves the current visibility of the layer, determines the resulting visibility
     * based on the optional `newValue`, and applies the change only if the visibility
     * actually differs. If `newValue` is provided, the visibility is set explicitly;
     * if omitted, the method toggles the current visibility.
     *
     * @param layerPath - The path of the layer whose visibility is being updated
     * @param newValue - Optional. The new visibility value to apply. If omitted, the current visibility is toggled
     * @returns The resulting visibility state of the layer after the update
     * @throws {LayerNotFoundError} When the layer cannot be found at the given path
     */
    setOrToggleLayerVisibility(layerPath: string, newValue?: boolean): boolean;
    /**
     * Makes a layer visible on the map, enabling any hidden parent groups so the layer actually renders.
     *
     * A child layer's own visibility has no visible effect while an ancestor group is hidden, so this walks
     * up the parent chain and turns each hidden ancestor visible before showing the layer itself.
     *
     * @param layerPath - The path of the layer to make visible
     * @throws {LayerNotFoundError} When the layer cannot be found at the given path (propagated from `getGeoviewLayer()`)
     */
    setLayerVisibleIncludingParents(layerPath: string): void;
    /**
     * Sets or toggles the visibility of a specific layer within a map.
     *
     * If the layer exists at the provided layer path for the given map, the method delegates
     * the visibility change to the map viewer's layer API. If `newValue` is provided, the layer
     * visibility is explicitly set to that value; otherwise, the visibility is toggled.
     *
     * @param layerPath - The path of the layer whose visibility is being changed
     * @param newValue - Optional. The new visibility value. If omitted, the visibility is toggled
     * @returns The resulting visibility state of the layer after the operation, or `false`
     * if the layer does not exist at the given path.
     * @deprecated Seems not used anymore by codebase (2026-04-20) - remove the function?
     */
    setOrToggleLayerVisibilityIfExists(layerPath: string, newValue?: boolean): boolean;
    /**
     * Sets the visibility of all GeoView layers on the map, including basemaps.
     *
     * Iterates through every registered GeoView layer and applies the provided
     * visibility value unconditionally via `setOrToggleLayerVisibility`.
     *
     * @param newValue - The visibility state to apply to all layers (`true` to show, `false` to hide)
     */
    setAllLayersVisibility(newValue: boolean): void;
    /**
     * Sets the visibility of basemap layers only.
     *
     * Iterates through all GeoView layers and applies the provided visibility
     * value only to layers marked as basemaps (`useAsBasemap === true`). Layers
     * whose visibility already matches the desired state are skipped.
     *
     * @param newVisibility - The visibility state to apply to basemap layers (`true` to show, `false` to hide)
     */
    setAllLayersVisibilityBasemapsOnly(newVisibility: boolean): void;
    /**
     * Sets the visibility of all non-basemap layers.
     *
     * Iterates through all GeoView layers and applies the provided visibility
     * value only to layers that are not marked as basemaps (`useAsBasemap !== true`).
     * Layers whose visibility already matches the desired state are skipped.
     *
     * @param newVisibility - The visibility state to apply to non-basemap layers (`true` to show, `false` to hide)
     */
    setAllLayersVisibilityExceptBasemaps(newVisibility: boolean): void;
    /**
     * Updates the visible-range settings (min/max zoom) of a GeoView layer and
     * stores whether the layer is currently within the visible range based on
     * the map's zoom level.
     *
     * Behavior:
     *  - Reads the layer's configuration to determine min/max zoom or min/max scale.
     *  - Converts scale-based limits into zoom levels when necessary.
     *  - Applies calculated `minZoom` and `maxZoom` to non-group layers only.
     *    (Group layers are skipped because their children already inherit the
     *     correct configuration and visibility is handled elsewhere.)
     *  - Computes whether the layer is currently in visible range and updates
     *    the store via `mapController`.
     *
     * @param gvLayer - The layer whose visibility
     *   range should be recalculated and stored.
     */
    updateLayerInVisibleRange(gvLayer: AbstractBaseGVLayer): void;
    /**
     * Sets the visible range state for a layer and updates Z indices.
     *
     * @param layerPath - The path identifying the target layer
     * @param inVisibleRange - Whether the layer is within the visible zoom range
     */
    setLayerInVisibleRange(layerPath: string, inVisibleRange: boolean): void;
    /**
     * Sets Z index for layers.
     */
    setLayerZIndices(): void;
    /**
     * Toggles the legend collapsed state for a layer in the store.
     *
     * @param layerPath - The path of the layer to toggle the legend collapsed state for
     */
    toggleLegendCollapsed(layerPath: string): void;
    /**
     * Sets the legend collapsed state for a layer in the store.
     *
     * @param layerPath - The path of the layer to set the legend collapsed state for
     * @param legendCollapsed - The new collapsed state of the legend
     */
    setLegendCollapsed(layerPath: string, legendCollapsed: boolean): void;
    /**
     * Sets the legend collapsed state for all layers in the store.
     *
     * @param newCollapsed - The new collapsed state of the legends
     */
    setAllLayerCollapsed(newCollapsed: boolean): void;
    /**
     * Replaces a layer's paths in the ordered layers array.
     *
     * @param layerConfig - The config of the layer to add
     * @param layerPathToReplace - The layerPath of the entry to replace
     */
    replaceOrderedLayerPaths(layerConfig: ConfigBaseClass, layerPathToReplace?: string): void;
    /**
     * Adds a new layer to the ordered layers array using a layer config.
     *
     * @param geoviewLayerConfig - The config of the layer to add
     * @param index - Optional position to insert at
     */
    addOrderedLayerPathsByConfig(geoviewLayerConfig: TypeGeoviewLayerConfig | TypeLayerEntryConfig, index?: number): void;
    /**
     * Adds a new layer path to the ordered layers array.
     *
     * @param layerPath - The layer path to add
     * @param index - Optional position to insert at
     */
    addOrderedLayerPath(layerPath: string, index?: number): void;
    /**
     * Removes a layer from the ordered layers array.
     *
     * @param layerPath - The path of the layer to remove
     * @param removeSublayers - Should sublayers be removed
     */
    removeOrderedLayerPath(layerPath: string, removeSublayers?: boolean): void;
    /**
     * Updates the ordered layers in the store and recalculates layer Z indices.
     *
     * @param orderedLayers - The new ordered layers array
     */
    setMapOrderedLayersDirectly(orderedLayers: string[]): void;
    /**
     * Reorders a layer by moving it up or down in the layer stack.
     *
     * @param layerPath - The layer path to reorder
     * @param move - The number of positions to move (positive = up, negative = down)
     */
    reorderLayer(layerPath: string, move: number): void;
    /**
     * Updates the raster function for an ESRI Image layer.
     *
     * @param layerPath - The path of the layer
     * @param rasterFunctionId - The raster function ID to apply or undefined to remove it
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is not an ESRI Image layer
     */
    setLayerRasterFunction(layerPath: string, rasterFunctionId: string | undefined): void;
    /**
     * Sets the ascending flag on the mosaic rule for a layer.
     *
     * @param layerPath - The layer path
     * @param value - Whether the mosaic order is ascending
     */
    setLayerMosaicRuleAscending(layerPath: string, value: boolean): void;
    /**
     * Sets the mosaic method on the mosaic rule for a layer.
     *
     * @param layerPath - The layer path
     * @param value - The mosaic method to set
     */
    setLayerMosaicRuleMethod(layerPath: string, value: TypeMosaicMethod): void;
    /**
     * Sets the mosaic operation on the mosaic rule for a layer.
     *
     * @param layerPath - The layer path
     * @param value - The mosaic operation to set
     */
    setLayerMosaicRuleOperation(layerPath: string, value: TypeMosaicOperation): void;
    /**
     * Sets the mosaic rule for an ESRI Image layer.
     *
     * @param layerPath - The layer path
     * @param mosaicRule - The mosaic rule to apply or undefined to remove it
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is not an ESRI Image layer
     */
    setLayerMosaicRule(layerPath: string, mosaicRule: TypeMosaicRule | undefined): void;
    /**
     * Checks if the layer results sets are all greater than or equal to the provided status.
     *
     * @param status - The layer status threshold to check against
     * @param callbackNotGood - Optional callback invoked for each layer that does not meet the status threshold
     * @returns Indicates if all layers passed the check and how many have passed
     */
    checkLayerStatus(status: TypeLayerStatus, callbackNotGood?: (layerConfig: ConfigBaseClass) => void): [boolean, number];
    /**
     * Manually checks if all layers are loaded or error and update the store when so.
     *
     * @returns True if all layers are loaded
     */
    checkIfAllLayersLoadedAndUpdateStore(): boolean;
    /**
     * Loops through all geoview layers and refresh their respective source.
     * Use this function on projection change or other viewer modification who may affect rendering.
     */
    refreshLayers(): void;
    /**
     * Refreshes a layer and resets its states to their original configuration.
     *
     * This method performs the following steps:
     * 1. Retrieves the layer using the MapViewerLayer API.
     * 2. Calls the layer's `refresh` method to reload or redraw its data.
     * 3. Resets the layer's opacity and visibility to the values defined in its
     *    initial settings (defaulting to 1 for opacity and true for visibility).
     * 4. Updates all legend items' visibility if the layer is set to visible.
     *
     * @param layerPath - The layer path to refresh
     * @returns A promise that resolves once the layer has been refreshed,
     * its states reset, and its items rendered if visible
     * @throws {LayerNotFoundError} When the layer could not be found at the specified layer path
     */
    resetLayer(layerPath: string): Promise<void>;
    /**
     * Sets the visibility of a single legend item on a regular (non-group) layer.
     *
     * This method updates the visibility of the specified item both in the underlying
     * layer's style configuration and optionally in the legend store. It can also
     * trigger the layer filters to be reapplied and optionally wait for the next
     * render cycle before resolving. Finally, it emits an event indicating the visibility
     * change.
     *
     * @param layerPath - The path identifying the target layer within the map
     * @param item - The legend item whose visibility will be updated
     * @param visible - Whether the item should be visible
     * @param waitForRender - If `true`, the promise resolves only after the
     * underlying layer has finished its next render cycle.
     * @returns A promise that resolves once the visibility has been applied,
     * optional legend store updated, filters applied, and render completed if requested
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer was of wrong type
     * @throws {LayerStyleGeometryNotFoundError} When the geometry type of the item doesn't match any geometry type in the layer style configuration
     */
    setItemVisibility(layerPath: string, item: TypeLegendItem, visible: boolean, waitForRender: boolean): Promise<void>;
    /**
     * Toggles the visibility of a legend item on a specific layer.
     *
     * Inverts the current visibility of the given item and updates the corresponding layer.
     * Delegates to the layer API and can optionally wait for the layer to finish rendering.
     *
     * @param layerPath - The layer path
     * @param item - The legend item whose visibility will be toggled
     * @param waitForRender - If true, the returned promise resolves only after the layer has completed its next render cycle
     * @returns A promise that resolves once the visibility change has been applied
     * @throws {LayerStyleGeometryNotFoundError} When the geometry type of the item doesn't match any geometry type in the layer style configuration (propagated from `setItemVisibility()`)
     */
    toggleItemVisibility(layerPath: string, item: TypeLegendItem, waitForRender: boolean): Promise<void>;
    /**
     * Toggles the visibility of a legend item without waiting for the render to complete.
     *
     * @param layerPath - The layer path
     * @param item - The legend item whose visibility will be toggled
     */
    toggleItemVisibilityAndForget(layerPath: string, item: TypeLegendItem): void;
    /**
     * Sets the visibility of all legend items in a specific layer and optionally waits for rendering.
     *
     * This method performs the following steps:
     * 1. Ensures the layer itself is visible on the map.
     * 2. Updates the visibility of each item in the legend layer store and on the map.
     * 3. Triggers a re-render of the layer.
     * 4. Optionally waits for the next render cycle to complete before resolving.
     *
     * @param layerPath - The layer path
     * @param visibility - Whether all items in the layer should be visible
     * @param waitForRender - If true, the returned promise resolves only after the layer has completed its next render cycle
     * @returns A promise that resolves once all item visibilities have been updated and the layer has rendered if requested
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer was of wrong type
     * @throws {LayerStyleGeometryNotFoundError} When the geometry type of an item doesn't match any geometry type in the layer style configuration (propagated from `setItemVisibility()`)
     */
    setAllItemsVisibility(layerPath: string, visible: boolean, waitForRender: boolean): Promise<void>;
    /**
     * Sets the visibility of all legend items without waiting for the render to complete.
     *
     * @param layerPath - The layer path
     * @param visibility - Whether all items should be visible
     */
    setAllItemsVisibilityAndForget(layerPath: string, visibility: boolean): void;
    /**
     * Sets the highlighted layer state.
     *
     * Toggles or changes the highlighted layer. Only one layer can be highlighted at a time.
     *
     * @param layerPath - The layer path to set as the highlighted layer
     */
    setHighlightLayer(layerPath: string): void;
    /**
     * Highlights layer or sublayer on map.
     *
     * @param layerPath - Identifier of layer to highlight
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    highlightLayer(layerPath: string): void;
    /**
     * Updates or removes the layer highlight.
     *
     * @param layerPath - The layer path to set as the highlighted layer
     * @param highlightedLayerPath - The layer path of the currently highlighted layer
     * @returns The layer path of the highlighted layer
     */
    changeOrRemoveLayerHighlight(layerPath: string, highlightedLayerPath: string): string;
    /**
     * Removes layer and feature highlights for a given layer.
     *
     * @param layerPath - The path of the layer to remove highlights from
     */
    removeLayerHighlights(layerPath: string): void;
    /**
     * Removes layer or sublayer highlight.
     */
    removeHighlightLayer(): void;
    /**
     * Zooms to layer visible scale.
     *
     * Animates the view to a resolution that brings the layer within its visible range.
     * Uses resolution directly instead of converting through zoom level to avoid discretization.
     *
     * @param layerPath - Path of layer to zoom to
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    zoomToLayerVisibleScale(layerPath: string): void;
    /**
     * Clears any overridden CRS settings on all WMS layers in the map.
     *
     * Iterates through all GeoView layers, identifies those that are instances of `GVWMS`,
     * and resets their override CRS to `undefined`, allowing them to use the default projection behavior.
     */
    clearWMSLayersWithOverrideCRS(): void;
    /**
     * Sets the date temporal mode for the specific layer.
     *
     * This updates the layer-level configuration used to control how date values
     * are interpreted.
     * The value is stored in the application state via the LayerController.
     *
     * @param layerPath - The unique path identifying the layer
     * @param temporalMode - The temporal mode to apply for interpreting date values associated with this layer
     */
    setLayerDateTemporalMode(layerPath: string, temporalMode: TemporalMode): void;
    /**
     * Sets the date display format for a specific layer.
     *
     * This updates the layer-level configuration used to control how date values
     * are formatted when displayed (e.g., in legends, tooltips, or UI components).
     * The value is stored in the application state via the LayerController.
     *
     * @param layerPath - The unique path identifying the layer
     * @param displayDateFormat - The date format to apply for displaying date values associated with this layer
     */
    setLayerDisplayDateFormat(layerPath: string, displayDateFormat: TypeDisplayDateFormat | string): void;
    /**
     * Sets the date display format (short) for a specific layer.
     *
     * Short means the date should be displayed in a more compact format.
     * This updates the layer-level configuration used to control how date values
     * are formatted when displayed (e.g., in legends, tooltips, or UI components).
     * The value is stored in the application state via the LayerController.
     *
     * @param layerPath - The unique path identifying the layer
     * @param displayDateFormat - The date format to apply for displaying date values associated with this layer
     */
    setLayerDisplayDateFormatShort(layerPath: string, displayDateFormat: TypeDisplayDateFormat | string): void;
    /**
     * Sets the WMS style for a WMS layer.
     *
     * @param layerPath - The layer path
     * @param wmsStyleName - The WMS style name to apply
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is not a WMS layer
     */
    setLayerWmsStyle(layerPath: string, wmsStyleName: string | undefined): void;
    /**
     * Changes a GeoJson Source of a GeoJSON layer at the given layer path.
     *
     * @param layerPath - The path of the layer
     * @param geojson - The new geoJSON
     * @returns A promise that resolves when the geojson source has been set
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is of wrong type at the given layer path
     * @throws {LayerNotGeoJsonError} When the layer is not a GeoJson layer
     */
    setGeojsonSource(layerPath: string, geojson: GeoJSONObject | string): Promise<void>;
    /**
     * Queries the EsriDynamic layer at the given layer path for a specific set of object IDs.
     *
     * @param layerPath - The layer path of the layer to query
     * @param objectIDs - The object IDs to filter the query on
     * @returns A promise that resolves with an array of feature info entry records
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     * @throws {LayerWrongTypeError} When the layer is of wrong type at the given layer path
     * @throws {LayerNotEsriDynamicError} When the layer configuration isn't EsriDynamic
     */
    queryLayerEsriDynamic(layerPath: string, objectIDs: number[]): Promise<TypeFeatureInfoEntryPartial[]>;
    /**
     * Starts the delayed deletion process for a layer, allowing a short
     * time window for the user to undo the operation.
     *
     * During this period:
     * - The layer is temporarily hidden.
     * - A deletion start timestamp is stored so the UI can derive progress locally.
     * - The user may abort the deletion via {@link deleteLayerAbort}.
     *
     * If the undo window expires, the layer is permanently deleted.
     * If called again for the same layer while a previous timer is running,
     * the previous timer is cancelled and a new one starts, preserving the
     * original visibility state from the first call.
     *
     * @param layerPath - Unique path identifying the layer within the map
     * @param undoWindowDuration - Duration in milliseconds of the undo window before deletion is finalized
     * @returns A promise resolving to:
     * - `true` if the deletion completed successfully.
     * - `false` if the deletion was aborted, superseded by a newer call, or
     *   if the layer was already in the deletion process.
     * @throws {LayerNotFoundError} When the layer couldn't be found at the given layer path
     */
    deleteLayerStartTimer(layerPath: string, undoWindowDuration: number): Promise<boolean>;
    /**
     * Aborts an ongoing layer deletion process if it has not yet been finalized.
     *
     * This restores the layer to its previous visibility state and stops
     * the deletion timer.
     *
     * @param layerPath - Unique path identifying the layer within the map
     */
    deleteLayerAbort(layerPath: string): void;
    /**
     * Waits until all GeoView layers reach the specified status before resolving the promise.
     *
     * Event-driven: subscribes to layer status changes and re-checks the condition on each event.
     * Immune to background-tab timer throttling.
     *
     * Note: we don't need to subscribe to layer-entry-config-registered events. When a sub-layer
     * registers on-the-fly (notably: EsriDynamic, WMS), the LayerDomain attaches its status-change
     * handler at registration time, so every subsequent transition (toward loaded/error) of that
     * new sub-layer will fire onLayerStatusChanged here.
     *
     * @param layerStatus - The desired status to wait for (e.g., 'loaded', 'processed')
     * @returns A promise that resolves with the number of layers that have reached the specified status
     */
    waitForAllLayersStatus(layerStatus: TypeLayerStatus): Promise<number>;
    /**
     * Waits for a layer entry config to be registered and returns the config associated to a specific layer path.
     *
     * Resolves immediately if the config is already registered; otherwise subscribes to the `onceLayerEntryConfigRegistered` event and resolves as soon as a config with the matching path is registered.
     *
     * @param layerPath - The layer path to the layer's configuration
     * @param timeout - Optional timeout in milliseconds. When provided, the promise will reject if the config is not registered within the specified time
     * @returns A promise that resolves to the layer entry config associated to the layer path
     */
    waitForLayerConfigRegistered(layerPath: string, timeout?: number): Promise<ConfigBaseClass>;
    /**
     * Waits for a layer to be registered and returns the GeoView layer associated to a specific layer path.
     *
     * Resolves immediately if the layer is already registered; otherwise subscribes to the `onceLayerRegistered` event and resolves as soon as a layer with the matching path is registered.
     *
     * @param layerPath - The layer path to the layer's configuration
     * @param timeout - Optional timeout in milliseconds. When provided, the promise will reject if the layer is not registered within the specified time
     * @returns A promise that resolves to a GeoView layer associated to the layer path
     */
    waitForLayerRegistered(layerPath: string, timeout?: number): Promise<AbstractBaseGVLayer>;
    /**
     * Waits for the map layers loaded event to be emitted.
     *
     * @returns A promise that resolves with the number of layers that have reached the specified status
     */
    waitForLayersLoaded(): Promise<number>;
    /**
     * Waits for all map layers to reach the loaded status while periodically forcing OpenLayers render cycles.
     *
     * In background tabs, browsers throttle or pause `requestAnimationFrame` callbacks. This starves
     * OpenLayers of render frames, which prevents:
     * - Tile and image sources from requesting data (blocking layer loaded status transitions).
     * - The `rendercomplete` event from firing (blocking any code that awaits full render completion).
     *
     * To work around this, the method calls `map.renderSync()` every 1 000 ms via `doUntilPromise`
     * until the layers-loaded promise resolves. This keeps the OL rendering pipeline alive so layers
     * can load regardless of tab visibility.
     *
     * @returns A promise that resolves with the number of layers that have reached the loaded status
     */
    waitForLayersLoadedForcingRenders(): Promise<number>;
    /**
     * Starts bounds calculation and stores bounds as they get calculated.
     *
     * Uses a fire-and-forget pattern and handles completion or failure in promise handlers.
     *
     * @param mapId - The unique identifier of the map instance
     * @param gvLayer - The layer from which bounds recalculation should begin
     * @param projection - The projection to initialize the bounds into
     * @param stops - Number of interpolation stops for bounds initialization
     */
    static initBoundsForLayerAndParentsAndForget(mapId: string, gvLayer: AbstractBaseGVLayer, projection: OLProjection, stops: number): void;
    /**
     * Registers a layer item visibility toggled event handler.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     */
    onLayerItemVisibilityChanged(callback: ControllerLayerItemVisibilityChangedDelegate): void;
    /**
     * Unregisters a layer item visibility toggled event handler.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offLayerItemVisibilityChanged(callback: ControllerLayerItemVisibilityChangedDelegate): void;
}
/** Defines the event payload for the layer item visibility changed delegate. */
export interface ControllerLayerItemVisibilityChangedEvent {
    /** The affected layer. */
    layer: AbstractGVLayer;
    /** The item being changed. */
    item: TypeLegendItem;
    /** The new visibility. */
    visible: boolean;
}
/** Defines a delegate for the layer item visibility changed event handler function signature. */
export type ControllerLayerItemVisibilityChangedDelegate = EventDelegateBase<LayerController, ControllerLayerItemVisibilityChangedEvent, void>;
//# sourceMappingURL=layer-controller.d.ts.map