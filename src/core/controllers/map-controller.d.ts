import type { Root } from 'react-dom/client';
import type { Pixel } from 'ol/pixel';
import type { Coordinate } from 'ol/coordinate';
import type { OverviewMap as OLOverviewMap } from 'ol/control';
import type { Type as OLGeomType } from 'ol/geom/Geometry';
import { type Extent, type TypeBasemapOptions, type TypeFeatureInfoEntry, type TypeMapFeaturesInstance, type TypeMapMouseInfo, type TypeMapViewSettings, type TypePointMarker, type TypeServiceUrls, type TypeValidMapProjectionCodes } from '@/api/types/map-schema-types';
import type { TypeMapFeaturesConfig } from '@/core/types/global-types';
import { AbstractMapViewerController } from '@/core/controllers/base/abstract-map-viewer-controller';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import type { TypeMapClickOrigin } from '@/core/stores/states/map-state';
import { type GVFitOptions } from '@/core/utils/constant';
import type { MapViewer } from '@/geo/map/map-viewer';
import type { TypeFeatureStyle } from '@/geo/layer/geometry/geometry-types';
import type { Draw } from '@/geo/interaction/draw';
import type { TypeClickMarker } from '@/core/components/click-marker/click-marker';
import type { EventDelegateBase } from '@/api/events/event-helper';
/**
 * Controller responsible for Map interactions.
 */
export declare class MapController extends AbstractMapViewerController {
    #private;
    /**
     * Creates an instance of MapController.
     *
     * @param mapViewer - The map viewer instance to associate with this controller
     * @param controllerRegistry - The controller registry for accessing sibling controllers
     */
    constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry);
    /**
     * Subscribes to MapViewer events for map state synchronization.
     *
     * Registers handlers for ready, resolution, rotation, move, pointer, click,
     * mouse enter/leave, interaction mode, projection change, size change, and marker icon events.
     */
    protected onHook(): void;
    /**
     * Unsubscribes from all MapViewer events registered in onHook.
     */
    protected onUnhook(): void;
    /**
     * Zooms to the specified extent.
     *
     * @param extent - The extent to zoom to (in map projection)
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param fitOptions - Optional fit options for the zoom
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     * @throws {InvalidExtentError} When the extent is invalid
     */
    zoomToExtent(extent: Extent, useAnimation?: boolean, options?: GVFitOptions): Promise<boolean>;
    /**
     * Converts a zoom level to a map scale denominator.
     *
     * @param zoom - The zoom level
     * @returns The scale denominator (e.g. 50000 for 1:50,000), or undefined if conversion is unavailable
     */
    getScaleFromZoom(zoom: number): number | undefined;
    /**
     * Converts a map scale denominator to the corresponding zoom level.
     *
     * @param scale - The scale denominator (e.g. 50000 for 1:50,000)
     * @returns The zoom level for the given scale, or undefined if conversion is unavailable
     */
    getZoomFromScale(scale: number): number | undefined;
    /**
     * Converts a map scale denominator into the corresponding OpenLayers resolution.
     *
     * @param scale - The scale denominator (e.g. 50000 for 1:50,000)
     * @returns The map resolution in map units per pixel, or undefined if conversion is unavailable
     */
    getResolutionFromScale(scale: number): number | undefined;
    /**
     * Returns to initial view state of map using config.
     *
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     */
    zoomToInitialExtent(useAnimation?: boolean): Promise<boolean>;
    /**
     * Zooms to geolocation position provided.
     *
     * @param position - lon/lat position to zoom to
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     */
    zoomToMyLocation(position: GeolocationPosition): Promise<boolean>;
    /**
     * Animates the map to the specified zoom level.
     *
     * The store is updated automatically via the MapViewer move-end event.
     *
     * @param zoom - The target zoom level
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param duration - Optional animation duration in ms
     * @returns A promise that resolves when the zoom animation is complete
     */
    zoomMap(zoom: number, useAnimation?: boolean, duration?: number): Promise<void>;
    /**
     * Animates the map zoom without awaiting the result.
     *
     * Fires and forgets the zoom, logging any errors.
     *
     * @param zoom - The target zoom level
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param duration - Optional animation duration in ms
     */
    zoomMapAndForget(zoom: number, useAnimation?: boolean, duration?: number): void;
    /**
     * Zoom to specified extent or coordinate provided in lonlat.
     *
     * @param extent - The extent or coordinate to zoom to
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param options - Optional options to configure the zoomToExtent
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     */
    zoomToLonLatExtentOrCoordinate(extent: Extent | Coordinate, useAnimation?: boolean, options?: GVFitOptions): Promise<boolean>;
    /**
     * Zooms to a geolocator search result location.
     *
     * Highlights the bounding box if available, zooms to the extent, and shows the click marker.
     *
     * @param searchItem - The search item description
     * @param coords - The lon/lat coordinates to zoom to
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param bbox - Optional bounding box extent for the search result
     * @param options - Optional fit options, including padding for the open geolocator panel
     * @returns A promise that resolves when the zoom is complete
     */
    zoomToGeoLocatorLocation(searchItem: string, coords: Coordinate, useAnimation?: boolean, bbox?: Extent, options?: GVFitOptions): Promise<void>;
    /**
     * Sets the home button view settings in the store for the map.
     *
     * @param view - The view settings to set for the home button
     */
    setHomeButtonView(view: TypeMapViewSettings): void;
    /**
     * Adds a feature to the highlighted features list and visually highlights it on the map.
     *
     * WMS features are excluded since they cannot be individually highlighted.
     *
     * @param feature - The feature to highlight
     * @param isTemporary - Optional flag to remove the highlight after TIMEOUT.featureHighlight, unless another highlight change happens first
     */
    addHighlightedFeature(feature: TypeFeatureInfoEntry, isTemporary?: boolean): void;
    /**
     * Removes a highlighted feature, or all highlighted features, from the map.
     *
     * WMS features are excluded since they cannot be individually highlighted.
     *
     * @param feature - The feature to remove, or 'all' to remove all highlights
     */
    removeHighlightedFeature(feature: TypeFeatureInfoEntry | 'all'): void;
    /**
     * Highlights a bounding box on the map.
     *
     * @param extent - The extent to highlight
     * @param isLayerHighlight - Optional flag indicating if this is a layer-level highlight
     */
    highlightBBox(extent: Extent, isLayerHighlight?: boolean): void;
    /**
     * Removes the highlighted bounding box from the map.
     */
    removeBBoxHighlight(): void;
    /**
     * Adds point markers to a group, replacing existing markers with matching IDs or coordinates.
     *
     * @param group - The group to add the markers to
     * @param pointMarkers - The point markers to add
     */
    addPointMarkers(group: string, pointMarkers: TypePointMarker[]): void;
    /**
     * Removes point markers from a group, or removes the entire group.
     *
     * @param group - The group to remove the markers from
     * @param idsOrCoordinates - Optional IDs or coordinates of the markers to remove; if omitted, the entire group is removed
     */
    removePointMarkersOrGroup(group: string, idsOrCoordinates?: string[] | Coordinate[]): void;
    /**
     * Waits for the next feature highlighted 'added' event.
     *
     * @returns A promise that resolves with the event when a feature is highlighted
     */
    waitForFeatureHighlightedAdded(): Promise<FeatureHighlightedEvent>;
    /**
     * Waits for the next feature highlighted 'removed' event.
     *
     * @returns A promise that resolves with the event when a feature highlight is removed
     */
    waitForFeatureHighlightedRemoved(): Promise<FeatureHighlightedEvent>;
    /**
     * Changes the map projection.
     *
     * Reprojects the view, reloads basemaps, refreshes layers, removes incompatible vector tile layers,
     * and repeats the last feature query. Shows a circular progress indicator during the transition.
     *
     * @param projectionNumber - The target projection code
     * @returns A promise that resolves when the projection change is complete
     */
    setProjection(projectionNumber: TypeValidMapProjectionCodes): Promise<void>;
    /**
     * Changes the map projection without awaiting the result.
     *
     * Fires and forgets the projection change, logging any errors.
     *
     * @param projectionCode - The target projection code
     */
    setProjectionAndForget(projectionCode: TypeValidMapProjectionCodes): void;
    /**
     * Updates the OL View padding to account for the map-info bar height.
     */
    updateViewPadding(): void;
    /**
     * Converts a map coordinate to a pixel position.
     *
     * @param coord - The map coordinate
     * @returns The pixel position on the map viewport, or undefined if the map is not yet initialized
     */
    getPixelFromCoordinate(coord: Coordinate): Pixel | undefined;
    /**
     * Gets map position information at a rendered viewport pixel, accounting for view padding and rotation.
     *
     * @param pixel - The pixel relative to the map viewport
     * @returns The position information, or undefined before a coordinate transform is available
     */
    getMapPositionFromPixel(pixel: Pixel): TypeMapMouseInfo | undefined;
    /**
     * Gets the map position under a pointer given in browser client coordinates.
     *
     * @param clientX - The pointer X position in the browser viewport
     * @param clientY - The pointer Y position in the browser viewport
     * @returns The position, or undefined when the pointer is outside the map or the viewport has no size
     */
    getMapPositionFromClientPoint(clientX: number, clientY: number): TypeMapMouseInfo | undefined;
    /**
     * Gets the map position under the crosshair, centered on the full viewport rather than the padded view.
     *
     * @returns The position, or undefined before the viewport has a size
     */
    getViewportCenterPosition(): TypeMapMouseInfo | undefined;
    /**
     * Synchronizes the pointer store with the center of the rendered crosshair viewport.
     */
    synchronizeCrosshairPointerPosition(): void;
    /**
     * Gets the current map center as a TypeMapMouseInfo object.
     *
     * This is the logical view center, which can differ from the viewport midpoint when padding is set.
     * Use getMapPositionFromPixel for interactions anchored to a rendered pixel.
     *
     * @returns The map center position info
     */
    getMapCenterPosition(): TypeMapMouseInfo;
    /**
     * Sets the click coordinates in the store, updates coordinate info if enabled, and triggers a feature query at the clicked location.
     *
     * @param clickCoordinates - The click coordinate information
     * @param abortSignal - Optional abort signal to cancel the coordinate info fetch requests
     * @param clickOrigin - The query input origin, defaults to other
     */
    setClickCoordinates(clickCoordinates: TypeMapMouseInfo, abortSignal?: AbortSignal, clickOrigin?: TypeMapClickOrigin): void;
    /**
     * Sets the reference to the click marker overlay element in the MapViewer.
     *
     * This allows the MapViewer to control the display and positioning of the click marker on the map.
     *
     * @param clickMarkerRef - The HTMLDivElement reference for the click marker overlay
     */
    setClickMarkerOverlayRef(clickMarkerRef: HTMLDivElement): void;
    /**
     * Sets the reference to the north pole marker overlay element in the MapViewer.
     *
     * @param northPoleMarkerRef - The HTMLDivElement reference for the north pole marker overlay
     */
    setNorthPoleMarkerOverlayRef(northPoleMarkerRef: HTMLDivElement): void;
    /**
     * Shows the click marker icon at the given marker position.
     *
     * @param marker - The click marker containing lon/lat coordinates
     */
    clickMarkerIconShow(marker: TypeClickMarker): void;
    /**
     * Hides the click marker icon and clears the click marker from the store.
     */
    clickMarkerIconHide(): void;
    /**
     * Sets the fix north state.
     *
     * @param fixNorth - The new fix north state
     */
    setFixNorth(fixNorth: boolean): void;
    /**
     * Forces the map to re-render all layers and features.
     * Useful when layer styles or features have been updated programmatically and need to be reflected visually.
     */
    forceMapToRender(): void;
    /**
     * Gets the current size of the map in pixels.
     *
     * @returns The map size as [width, height], or undefined when the map has no size yet
     */
    getMapSize(): number[] | undefined;
    /**
     * Toggles whether the map reacts to pointer interactions.
     *
     * Disables the drag-pan interaction and suppresses pointer events on the map viewport, so an
     * overlay (such as the swiper bar) can own the pointer stream without the map starting a pan.
     *
     * @param active - Whether the map should react to pointer interactions
     */
    setMapPointerInteractive(active: boolean): void;
    /**
     * Sets the React root for the overview map so it can be destroyed with the map element.
     *
     * @param overviewRoot - The React root element for the overview map
     * @deprecated Use the overview toggle's portal in the owning React tree; removed in a future breaking release
     */
    setMapOverviewMapRoot(overviewRoot: Root): void;
    /**
     * Nudges the map center by an imperceptible amount to trigger extent change events.
     *
     * Useful for triggering extent-based listeners without visible map movement.
     * The store is updated automatically via the MapViewer move-end event.
     *
     * @param offsetX - The horizontal offset in map units (default: 0.00001)
     * @param offsetY - The vertical offset in map units (default: 0)
     */
    nudgeMapCenter(offsetX?: number, offsetY?: number): void;
    /**
     * Rotates the map to the specified angle.
     *
     * The store is updated automatically via the MapViewer move-end event.
     *
     * @param rotation - The target rotation angle in radians
     * @param animate - Whether to animate the rotation change, defaults to true
     */
    rotate(rotation: number, animate?: boolean): void;
    /**
     * Toggles the coordinate info display on or off.
     *
     * When toggled on, clicking the map will display coordinate information such as UTM zone, NTS sheet, and altitude.
     * Enabling before the first map click adds a placeholder entry to the Details panel.
     * When toggled off, any existing details coordinate info is removed from the details store.
     * The clicked coordinates themselves remain in the map store.
     *
     * @param abortSignal - Signal to cancel any in-flight coordinate info fetch
     */
    toggleCoordinateInfoEnabled(abortSignal: AbortSignal): void;
    /**
     * Creates or deletes coordinate info based on the current enabled state.
     *
     * When coordinate info is enabled, fetches UTM zone, NTS sheet, and altitude
     * data from the configured service URLs and creates a coordinate info layer
     * entry in the store. When disabled, removes any existing coordinate info.
     *
     * @param coordinates - The map mouse info containing click coordinates
     * @param serviceUrls - Service URLs for UTM, NTS, and altitude lookups
     * @param abortSignal - Optional AbortSignal to cancel the fetch requests if needed
     */
    updateStoreCoordinateInfo(coordinates: TypeMapMouseInfo, serviceUrls: TypeServiceUrls, abortSignal?: AbortSignal): Promise<void>;
    /**
     * Sets the attribution text for the map.
     *
     * @param attribution - An array of attribution strings to display on the map
     */
    setAttribution(attribution: string[]): void;
    /**
     * Gets the OpenLayers overview map control for the given map.
     *
     * @param div - The HTML div element to host the overview map
     * @returns The OpenLayers OverviewMap control
     */
    initOverviewMapControl(div: HTMLDivElement): OLOverviewMap;
    /**
     * Gets the visibility state of the overview map control.
     *
     * @returns True if the overview map control is visible, false otherwise
     */
    getOverviewMapVisibility(): boolean;
    /**
     * Sets the visibility of the overview map control.
     *
     * @param visible - Whether the overview map should be visible
     */
    setOverviewMapVisibility(visible: boolean): void;
    /**
     * Waits until the overview map visibility matches the expected state.
     *
     * @param expectedVisible - The expected visibility state to wait for
     * @returns A promise that resolves when the visibility matches the expected state
     */
    waitForOverviewMapVisibility(expectedVisible: boolean): Promise<void>;
    /**
     * Resets the basemap using the current display language and projection.
     *
     * @returns A promise that resolves when the basemap has been reloaded
     */
    resetBasemap(): Promise<void>;
    /**
     * Creates and sets a new basemap with the given options.
     *
     * @param basemapOptions - The basemap options to apply
     * @returns A promise that resolves when the basemap has been set
     */
    setBasemap(basemapOptions: TypeBasemapOptions): Promise<void>;
    /**
     * Creates a map config based on current map state.
     *
     * @param overrideGeocoreServiceNames - Indicates if geocore layer names should be kept as is or returned to defaults
     * @param includeFeatureInfo - Indicates if feature info should be included in the config for each layer
     * @returns The type map features instance
     */
    createMapConfigFromMapState(overrideGeocoreServiceNames?: boolean | 'hybrid', includeFeatureInfo?: boolean): TypeMapFeaturesInstance | undefined;
    /**
     * Searches through a map config and replaces any matching layer names with their provided partner.
     *
     * @param namePairs - The array of name pairs. Presumably one english and one french name in each pair
     * @param mapConfig - Optional config to modify, or one created using the current map state if not provided
     * @param removeUnlisted - Optional - Whether or not names not provided should be removed from config
     * @returns Map config with updated names, or undefined if no config is available
     */
    replaceMapConfigLayerNames(namePairs: string[][], mapConfig?: TypeMapFeaturesConfig, removeUnlisted?: boolean): TypeMapFeaturesInstance | undefined;
    /**
     * Searches through a map config and replaces any matching layer names with their provided partner.
     *
     * @param namePairs - The array of name pairs. Presumably one english and one french name in each pair
     * @param mapConfig - The config to modify
     * @param removeUnlisted - Remove any layer name that doesn't appear in namePairs
     * @returns Map config with updated names
     */
    static utilReplaceMapConfigLayerNames(namePairs: string[][], mapConfig: TypeMapFeaturesInstance, removeUnlisted?: boolean): TypeMapFeaturesInstance;
    /**
     * Creates a new geometry group on the map if it doesn't already exist.
     * Geometry groups are used to organize and manage collections of vector features (lines, polygons, points).
     *
     * @param groupName - The unique name for the geometry group to create
     */
    createGeometryGroup(groupName: string): void;
    /**
     * Deletes all geometries from a geometry group.
     * Removes all vector features (lines, polygons, points) that belong to the specified group.
     * The group itself remains and can be reused.
     *
     * @param groupName - The name of the geometry group to clear
     */
    deleteGeometriesFromGroup(groupName: string): void;
    /**
     * Initializes drawing interactions on the given vector source.
     *
     * @param geomGroupKey - The geometry group key in which to hold the geometries
     * @param type - The type of geometry to draw (Polygon, LineString, Circle, etc)
     * @param style - The styles for the drawing
     * @returns The init draw interactions object
     */
    initDrawInteractions(geomGroupKey: string, type: OLGeomType, style: TypeFeatureStyle): Draw;
    /**
     * Sets the active measurement Draw interaction for keyboard accessibility.
     *
     * When activating, suppresses hover and click-marker handlers (like drawer does).
     * When deactivating, restores them.
     *
     * @param draw - The Draw interaction to register, or undefined to unregister
     */
    setActiveMeasurementDraw(draw: Draw | undefined): void;
    /**
     * Stops measurement before another drawing or editing interaction takes ownership.
     */
    stopActiveMeasurement(): void;
    /**
     * Removes the last point from the active measurement sketch.
     *
     * @returns Whether a point was removed
     */
    undoActiveMeasurement(): boolean;
    /**
     * Gets the active measurement Draw interaction.
     *
     * @returns The active measurement Draw interaction, or undefined if none
     */
    getActiveMeasurementDraw(): Draw | undefined;
    /**
     * Registers a measurement-stopped callback.
     *
     * @param callback - The callback to register
     * @returns The registered callback
     */
    onMeasurementStopped(callback: MeasurementStoppedDelegate): MeasurementStoppedDelegate;
    /**
     * Unregisters a measurement-stopped callback.
     *
     * @param callback - The callback to remove
     */
    offMeasurementStopped(callback: MeasurementStoppedDelegate): void;
    /**
     * Registers a geolocator search event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onGeolocatorSearch(callback: GeolocatorSearchDelegate): GeolocatorSearchDelegate;
    /**
     * Unregisters a geolocator search event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offGeolocatorSearch(callback: GeolocatorSearchDelegate): void;
    /**
     * Registers a one-shot feature highlighted event callback that automatically unsubscribes after the first firing.
     *
     * When a filter is provided, the handler keeps listening until the filter returns true.
     *
     * @param callback - The callback to execute once when the event fires (and passes the filter)
     * @param filter - Optional filter predicate. When provided, only events passing the filter trigger the callback
     * @returns The wrapper callback reference (can be used with offFeatureHighlighted to cancel before it fires)
     */
    onceFeatureHighlighted(filter?: (event: FeatureHighlightedEvent) => boolean): Promise<FeatureHighlightedEvent>;
    /**
     * Registers a feature highlighted event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onFeatureHighlighted(callback: FeatureHighlightedDelegate): FeatureHighlightedDelegate;
    /**
     * Unregisters a feature highlighted event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offFeatureHighlighted(callback: FeatureHighlightedDelegate): void;
}
/**
 * Event for the geolocator search delegate.
 */
export interface GeolocatorSearchEvent {
    /** The search description string. */
    searchItem: string;
    /** The lon/lat coordinates of the selected result. */
    coords: Coordinate;
    /** Optional bounding box extent of the selected result. */
    bbox?: Extent;
}
/**
 * Delegate for the geolocator search event handler function signature.
 */
export type GeolocatorSearchDelegate = EventDelegateBase<MapController, GeolocatorSearchEvent, void>;
/**
 * Event for the feature highlighted delegate.
 */
export interface FeatureHighlightedEvent {
    /** The feature being highlighted. */
    feature: TypeFeatureInfoEntry | 'all';
    /** The operation that was performed on the feature highlight. */
    operation: 'added' | 'removed';
}
/**
 * Delegate for the feature highlighted event handler function signature.
 */
export type FeatureHighlightedDelegate = EventDelegateBase<MapController, FeatureHighlightedEvent, void>;
/** Notifies subscribers that measurement has stopped. */
export type MeasurementStoppedDelegate = EventDelegateBase<MapController, undefined, void>;
//# sourceMappingURL=map-controller.d.ts.map