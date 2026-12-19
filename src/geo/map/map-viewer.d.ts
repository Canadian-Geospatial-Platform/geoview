import type { Root } from 'react-dom/client';
import type { i18n } from 'i18next';
import { Overlay } from 'ol';
import OLMap from 'ol/Map';
import View from 'ol/View';
import type { Coordinate } from 'ol/coordinate';
import type { Pixel } from 'ol/pixel';
import type { Extent } from 'ol/extent';
import type { Type as OLGeomType } from 'ol/geom/Geometry';
import type { Projection as OLProjection } from 'ol/proj';
import type { Condition } from 'ol/events/condition';
import type { Size } from 'ol/size';
import type { GeometryFunction } from 'ol/interaction/Draw';
import type { TypeMapFeaturesInstance, TypeViewSettings, TypeInteraction, TypeValidMapProjectionCodes, TypeDisplayLanguage, TypeDisplayTheme, TypeMapMouseInfo, TypeMapState, TypeMapViewSettings, TypeValidAppBarCoreProps, TypeValidFooterBarTabsCoreProps, TypeViewportBoundaryLonLat, TypeScaleInfo } from '@/api/types/map-schema-types';
import type { EffectiveLayerScales, TypeLegend } from '@/api/types/layer-schema-types';
import { BasemapApi } from '@/geo/layer/basemap/basemap';
import { LayerApi } from '@/geo/layer/layer';
import type { TypeFeatureStyle } from '@/geo/layer/geometry/geometry-types';
import type { ConfigBaseClass } from '@/api/config/validation-classes/config-base-class';
import type { PluginsContainer } from '@/api/plugin/plugin-types';
import type { AbstractPlugin } from '@/api/plugin/abstract-plugin';
import { AppBarApi } from '@/core/components/app-bar/app-bar-api';
import { NavBarApi } from '@/core/components/nav-bar/nav-bar-api';
import { FooterBarApi } from '@/core/components/footer-bar/footer-bar-api';
import { StateApi } from '@/core/stores/state-api';
import { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import { Select } from '@/geo/interaction/select';
import { Draw } from '@/geo/interaction/draw';
import { Extent as ExtentInteraction } from '@/geo/interaction/extent';
import { Modify } from '@/geo/interaction/modify';
import { Snap } from '@/geo/interaction/snap';
import { Translate } from '@/geo/interaction/translate';
import type { TransformOptions } from '@/geo/interaction/transform/transform';
import { Transform } from '@/geo/interaction/transform/transform';
import type { EventDelegateBase } from '@/api/events/event-helper';
import { ModalApi } from '@/ui/modal/modal-api';
import type { TimeIANA } from '@/core/utils/date-mgt';
import { type GVFitOptions } from '@/core/utils/constant';
import type { TypeMapFeaturesConfig, TypeHTMLElement } from '@/core/types/global-types';
import type { TypeClickMarker } from '@/core/components/click-marker/click-marker';
import { Notifications } from '@/core/utils/notifications';
import type { TypeFeatureInfoResultSet } from '@/core/stores/states/feature-info-state';
import { GeometryApi } from '@/geo/layer/geometry/geometry';
import { FeatureHighlight } from './feature-highlight';
/**
 * Class used to manage created maps.
 */
export declare class MapViewer {
    #private;
    /** Default densification number when forming layer extents, to make ture to compensate for earth curvature */
    static DEFAULT_STOPS: number;
    /** Default DPI values */
    static readonly DEFAULT_DPI_OPEN_LAYERS_LEGACY: number;
    static readonly DEFAULT_DPI_MODERN: number;
    static DEFAULT_DPI: number;
    /** Default inches per meter used by OpenLayers */
    static readonly DEFAULT_INCHES_PER_METER = 39.3700787;
    /** Buffer applied to effective scale calculations to account for visibility thresholds */
    static readonly EFFECTIVE_SCALE_VISIBILITY_BUFFER = 0.11;
    /** Map features configuration properties */
    mapFeaturesConfig: TypeMapFeaturesConfig;
    /** URL used to load the map configuration, when initialized from a config URL. */
    readonly mapConfigUrl: string | undefined;
    /** The id of the map */
    mapId: string;
    /** The OpenLayers map instance */
    map: OLMap;
    /** Plugins attached to the map */
    plugins: PluginsContainer;
    /**
     * The separate overview-map React root, retained for cleanup.
     *
     * @deprecated Use the overview toggle's portal in the owning React tree; removed in a future breaking release
     */
    overviewRoot: Root | undefined;
    /** Used to access button bar API to create buttons and button panels on the app-bar */
    appBarApi: AppBarApi;
    /** Used to access button bar API to create buttons and button panels on the nav-bar */
    navBarApi: NavBarApi;
    /** Used to access the footer bar API to create buttons and footer panels on the footer-bar */
    footerBarApi: FooterBarApi;
    /** Used to manage states */
    stateApi: StateApi;
    /** Used to attach the notification class */
    notifications: Notifications;
    /** Used to access geometry API to create and manage geometries */
    geometry: GeometryApi;
    /** Used to access basemap API functions */
    basemap: BasemapApi;
    /** Used to access layers functions */
    layer: LayerApi;
    /** Used to access feature highlight API functions */
    featureHighlight: FeatureHighlight;
    /** Modals creation */
    modal: ModalApi;
    /**
     * The controller registry owning all framework-level controllers.
     *
     * Try not to use this accessor, as it creates a backwards dependency from the domain to the controllers.
     * It is here for legacy reasons, but should be removed in the future.
     */
    controllers: ControllerRegistry;
    /** Max number of icons cached */
    iconImageCacheSize: number;
    /** Getter for map is init */
    get mapInit(): boolean;
    /** Getter for map is ready. A Map is ready when all layers have been processed. */
    get mapReady(): boolean;
    /** Getter for map layers processed */
    get mapLayersProcessed(): boolean;
    /** Getter for map layers loaded */
    get mapLayersLoaded(): boolean;
    /**
     * Constructor for a MapViewer, setting:
     * - the mapId
     * - the mapFeaturesConfig
     * - i18n
     * - AppBar, NavBar, FooterBar
     * - modalApi
     * - basemap
     *
     * @param mapFeaturesConfig - Map properties
     * @param i18instance - Language instance
     * @param mapConfigUrl - Optional URL used to load the map configuration
     */
    constructor(mapFeaturesConfig: TypeMapFeaturesConfig, i18instance: i18n, mapConfigUrl?: string);
    /**
     * Create an Open Layer map from configuration attached to the class.
     * This function is called from a useEffect and should be running synchronously.
     *
     * @param mapElement - HTML element to create the map within
     * @param keyboardTarget - HTML element to attach keyboard events to
     * @returns The OpenLayer map
     */
    createMap(mapElement: HTMLElement, keyboardTarget: HTMLElement): OLMap;
    /**
     * Initializes map, layer class and geometries.
     * This function must be called once the Map is rendered.
     *
     * @returns A promise that resolves when the map initialization is complete
     */
    initMap(): Promise<void>;
    /**
     * Initializes the map controls
     */
    initMapControls(): void;
    /**
     * Returns the click marker overlay.
     *
     * @returns The click marker overlay
     */
    getClickMarkerOverlay(): Overlay;
    /**
     * Returns the north pole marker overlay.
     *
     * @returns The north pole marker overlay
     */
    getNorthPoleMarkerOverlay(): Overlay;
    /**
     * Retrieves the scale information from the DOM elements.
     *
     * @returns The scale information object
     */
    getScaleInfoFromDomElement(): TypeScaleInfo;
    /**
     * Gets a plugin by its id.
     *
     * @param pluginId - The plugin id
     * @returns The plugin
     */
    getPlugin(pluginId: string): AbstractPlugin;
    /**
     * Retrieves the configuration object for a specific core plugin from the map's features configuration.
     *
     * @param pluginId - The ID of the core plugin to look up
     * @returns The configuration object for the specified plugin, or undefined if not found
     */
    getCorePackageConfig(pluginId: string): unknown | undefined;
    /**
     * Returns the current display language.
     *
     * @returns The display language
     */
    getDisplayLanguage(): TypeDisplayLanguage;
    /**
     * Set the display language of the map.
     *
     * @param displayLanguage - The language to use (en, fr)
     * @param reloadLayers - Optional flag to ask viewer to reload layers with the new localize language
     * @returns A promise that resolves when the language change is complete
     */
    setLanguage(displayLanguage: TypeDisplayLanguage, reloadLayers?: boolean | false): Promise<void>;
    /**
     * Returns the current display theme.
     *
     * @returns The display theme (geo.ca, canada.ca, light, or dark)
     */
    getDisplayTheme(): TypeDisplayTheme;
    /**
     * Set the display theme of the map.
     *
     * @param displayTheme - The theme to use (geo.ca, canada.ca, light, dark)
     */
    setTheme(displayTheme: TypeDisplayTheme): void;
    /**
     * Returns the map current state information.
     *
     * @returns The map state
     */
    getMapState(): TypeMapState;
    /**
     * Gets the map viewSettings.
     *
     * @returns The map viewSettings
     */
    getView(): View;
    /**
     * Set the map viewSettings (coordinate values in lon/lat, rotation in degrees like the map config).
     *
     * @param mapViewSettings - Map viewSettings object
     */
    setView(mapViewSettings: TypeViewSettings): void;
    /**
     * Sets the map center.
     *
     * @param center - New center to use
     */
    setCenter(center: Coordinate): void;
    /**
     * Gets the map projection.
     *
     * @returns The map projection
     */
    getProjection(): OLProjection;
    /**
     * Gets the map projection EPSG string.
     *
     * @returns The map projection EPSG string
     */
    getProjectionEPSG(): string;
    /**
     * Gets the map projection number.
     *
     * @returns The map projection number
     */
    getProjectionNumber(): TypeValidMapProjectionCodes;
    /**
     * Set the display projection of the map.
     *
     * @param projectionNumber - The projection code (3978, 3857)
     * @param maxExtent - Optional max extent for the view
     * @returns True if the projection was changed, false if the projection code is unsupported
     */
    setProjection(projectionNumber: TypeValidMapProjectionCodes): boolean;
    /**
     * Gets the ordered layer paths.
     *
     * @returns The ordered layer paths
     * @deprecated This method doesn't seem to be used anymore, remove?
     */
    getMapLayerOrderPaths(): string[];
    /**
     * Gets the i18nInstance for localization.
     *
     * @returns The i18n instance
     */
    getI18nInstance(): i18n;
    /**
     * Gets geolocator search area.
     *
     * @returns The geolocator search area with coordinates and optional bounding box, or undefined if not set
     */
    getGeolocatorSearchArea(): {
        coords: Coordinate;
        bbox?: Extent;
    } | undefined;
    /**
     * Set fullscreen / exit fullscreen.
     *
     * @param status - Toggle fullscreen or exit fullscreen status
     * @param element - The element to toggle fullscreen on
     */
    setFullscreen(status: boolean, element: TypeHTMLElement | undefined): void;
    /**
     * Set map to either dynamic or static.
     *
     * @param interaction - Map interaction
     */
    setInteraction(interaction: TypeInteraction): void;
    /**
     * Sets the timezone used to display date values for this map.
     *
     * This affects how parsed date instants are converted and presented in the UI,
     * without modifying the underlying stored values.
     *
     * @param displayDateTimezone - The IANA timezone identifier to use for display
     * @throws {InvalidTimezoneError} When the time zone is not a valid or supported IANA identifier
     */
    setDisplayDateTimezone(displayDateTimezone: TimeIANA): void;
    /**
     * Rotates the view to the given angle.
     *
     * The angle is passed unchanged to OpenLayers, so it is in radians like `MapController.rotate`,
     * not in degrees like the map config and `setMapViewSettings`.
     *
     * @param rotation - The target rotation angle in radians
     */
    rotate(rotation: number): void;
    /**
     * Gets map scale for Web Mercator or Lambert Conformal Conic projections.
     *
     * @returns The map scale (e.g. 50000 for 1:50,000), or undefined if meters per unit is unavailable
     */
    getMapScale(): number | undefined;
    /**
     * Converts a zoom level to a map scale.
     *
     * @param zoom - The desired zoom (e.g. 50000 for 1:50,000)
     * @returns The closest scale for the given zoom number, rounded to the nearest unit, or undefined if meters per unit is unavailable
     */
    getMapScaleFromZoom(zoom: number): number | undefined;
    /**
     * Converts a map scale denominator to the corresponding zoom level.
     *
     * @param scale - The scale denominator (e.g. 50000 for 1:50,000)
     * @returns The zoom level for the given scale, or undefined if conversion is unavailable
     */
    getZoomFromScale(scale: number): number | undefined;
    /**
     * Converts a map scale denominator (1:X) into the corresponding OpenLayers resolution.
     *
     * Resolution is computed using: resolution = scale / (metersPerUnit * inchesPerMeter * dpi)
     *
     * @param targetScale - The scale denominator (e.g., 50000000 for 1:50,000,000). Optional; returns undefined if not provided
     * @param dpiValue - Dots per inch to use for conversion. Defaults to `MapViewer.DEFAULT_DPI` (usually 96 or 90.714 depending on standard)
     * @returns The map resolution in map units per pixel, or `undefined` if `targetScale` is not provided
     */
    getMapResolutionFromScale(targetScale: number | undefined, dpiValue?: number): number | undefined;
    /**
     * Animates the map to the specified zoom level.
     *
     * The store is updated automatically via the MapViewer move-end event.
     *
     * @param zoom - The target zoom level
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param duration - Optional animation duration in ms (default: OL_ZOOM_DURATION)
     * @returns A promise that resolves when the zoom animation is complete
     */
    zoomMap(zoom: number, useAnimation?: boolean, duration?: number): Promise<void>;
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
     * Set the map zoom level instantaneously, no animation.
     *
     * @param zoom - New zoom level
     */
    setMapZoomLevel(zoom: number): void;
    /**
     * Set the minimum map zoom level.
     *
     * @param zoom - New minimum zoom level
     */
    setMinZoomLevel(zoom: number): void;
    /**
     * Set the maximum map zoom level.
     *
     * @param zoom - New maximum zoom level
     */
    setMaxZoomLevel(zoom: number): void;
    /**
     * Checks whether an app bar tab is configured on the map viewer.
     *
     * @param tabId - The app bar tab identifier to find
     * @returns Whether the app bar tab is configured
     */
    hasAppbarTab(tabId: TypeValidAppBarCoreProps): boolean;
    /**
     * Checks whether a footer bar tab is configured on the map viewer.
     *
     * @param tabId - The footer bar tab identifier to find
     * @returns Whether the footer bar tab is configured
     */
    hasFooterbarTab(tabId: TypeValidFooterBarTabsCoreProps): boolean;
    /**
     * Add a new custom component to the map.
     *
     * @param mapComponentId - An id to the new component
     * @param component - The component to add
     */
    addComponent(mapComponentId: string, component: JSX.Element): void;
    /**
     * Remove an existing custom component from the map
     *
     * @param mapComponentId - The id of the component to remove
     */
    removeComponent(mapComponentId: string): void;
    /**
     * Simulate a map click and return promises of store update and ui update.
     *
     * This will return the results of the query itself as a promise.
     * Remember than the UI is batched and you should await for the batched results to propagate before verifying the results are appearing in the UI.
     *
     * @param lonlat - The lonlat coordinates to simulate
     * @returns The simulated map click information
     */
    simulateMapClick(lonlat: Coordinate): Promise<TypeFeatureInfoResultSet>;
    /**
     * Shows a marker on the map.
     *
     * @param marker - The marker to add
     * @returns The projected coordinates of the marker, in the same projection of the map
     */
    clickMarkerIconShow(marker: TypeClickMarker): number[];
    /**
     * Deletes the MapViewer, including its plugins, layers, etc.
     * This function does not unmount the MapViewer. To completely delete a MapViewer, use
     * cgpv.api.deleteMapViewer() which will delete the MapViewer and unmount it - for React.
     *
     * @returns A promise that resolves when the deletion is complete
     */
    delete(): Promise<void>;
    /**
     * Zooms to the specified extent.
     *
     * @param extent - The extent to zoom to (in map projection)
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @param options - The options to configure the zoomToExtent (default: DEFAULT_OL_GVFITOPTIONS)
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     * @throws {InvalidExtentError} When the extent is invalid
     */
    zoomToExtent(extent: Extent, useAnimation?: boolean, options?: GVFitOptions): Promise<boolean>;
    /**
     * Sets the home button view settings for the map.
     *
     * @param view - The view settings to set for the home button
     */
    setHomeButtonView(view: TypeMapViewSettings): void;
    /**
     * Returns to initial view state of the map using config.
     *
     * @param useAnimation - Indicates if a zoom animation should be used, default: true
     * @returns A promise that resolves with true when the zoom completed, or false when it was interrupted
     */
    zoomToInitialExtent(useAnimation?: boolean): Promise<boolean>;
    /**
     * Update the size of the icon image list based on styles.
     *
     * @param legend - The legend to check
     */
    updateIconImageCache(legend: TypeLegend): void;
    /**
     * Waits for the map to be ready before resolving the promise.
     *
     * This function checks if the map is already ready, and if not, it waits for the onMapReady event to be triggered.
     *
     * @returns A promise that resolves when the map is ready
     */
    waitForMapReady(): Promise<MapBaseEvent>;
    /**
     * Waits for the map ready zoomed event before resolving the promise.
     *
     * This function waits for the next onMapReadyZoomed event to be triggered.
     *
     * @returns A promise that resolves when the map ready zoomed event fires
     */
    waitForMapReadyZoomed(): Promise<MapBaseEvent>;
    /**
     * Waits for the current map movement to end.
     *
     * When the view is neither animating nor being interacted with, resolves immediately with the current center
     * instead of waiting for the next move-end event.
     *
     * @returns A promise that resolves with the view center (in the map projection) once the map is not moving
     */
    waitForMoveEnd(): Promise<MapMoveEndEvent>;
    /**
     * Waits for the next rendercomplete event to be emitted.
     *
     * If the map is attached, this forces a synchronous frame via `map.renderSync()` so idle maps
     * still emit `rendercomplete`. If the map is detached, or if OpenLayers cannot render
     * synchronously during teardown/recreate transitions, the promise resolves immediately.
     *
     * @returns A promise that resolves when the map render is complete
     */
    waitForRender(): Promise<void>;
    /**
     * Initializes selection interactions.
     *
     * @returns The select interaction
     */
    initSelectInteractions(): Select;
    /**
     * Initializes extent interactions.
     *
     * @returns The extent interaction
     */
    initExtentInteractions(): ExtentInteraction;
    /**
     * Initializes translation interactions.
     *
     * @returns The translate interaction
     */
    initTranslateInteractions(): Translate;
    /**
     * Initializes translation interactions without requireing the extra selection click.
     * Note: This will limit translation interactions to one feature at a time.
     *
     * @returns The translate interaction
     */
    initTranslateOneFeatureInteractions(): Translate;
    /**
     * Initializes drawing interactions on the given vector source.
     *
     * @param geomGroupKey - The geometry group key in which to hold the geometries
     * @param type - The type of geometry to draw (Polygon, LineString, Circle, etc)
     * @param style - The styles for the drawing
     * @param geometryFunction - Optional geometry function for custom drawing behavior
     * @returns The draw interaction
     */
    initDrawInteractions(geomGroupKey: string, type: OLGeomType, style: TypeFeatureStyle, geometryFunction?: GeometryFunction): Draw;
    /**
     * Initializes modifying interactions on the given vector source.
     *
     * @param geomGroupKey - The geometry group key in which to hold the geometries
     * @param style - Optional styles for the modification
     * @param insertVertexCondition - Optional condition for inserting vertices
     * @param pixelTolerance - Optional pixel tolerance for modification
     * @returns The modify interaction
     */
    initModifyInteractions(geomGroupKey: string, style?: TypeFeatureStyle, insertVertexCondition?: Condition, pixelTolerance?: number): Modify;
    /**
     * Initializes snapping interactions on the given vector source.
     *
     * @param geomGroupKey - The geometry group key in which to hold the geometries
     * @returns The snap interaction
     */
    initSnapInteractions(geomGroupKey: string): Snap;
    /**
     * Initializes transform interactions for feature manipulation.
     *
     * @param options - Optional options for the transform interaction
     * @returns The transform interaction
     */
    initTransformInteractions(options?: Partial<TransformOptions>): Transform;
    /**
     * Calculates the height of the map-info bar in map coordinate units.
     *
     * This is useful for understanding how much of the map extent is hidden beneath the map-info bar overlay.
     * The zoomToExtent function adds this height as extra bottom padding so the layer appears visually centered
     * in the visible area above the bar.
     *
     * @returns The map-info bar height in map coordinate units, or 0 if the element is not found or resolution is unavailable
     */
    getMapInfoHeightInMapUnits(): number;
    /**
     * Updates the OL View padding to account for the map-info bar height.
     *
     * OL View padding defines a dead zone at the bottom of the viewport. This causes the logical
     * center to appear at the midpoint of the usable area above the bar, and fit() operations
     * to respect the reserved area. Call this method whenever the map-info bar height changes
     * (e.g., on mount, expand/collapse).
     */
    updateViewPadding(): void;
    /**
     * Computes the effective minimum and maximum scales for a layer from its configuration and initial settings.
     *
     * Combines scales from configuration and initial settings zoom levels, selecting the most restrictive value.
     *
     * @param mapViewer - The map viewer used for zoom-to-scale conversions
     * @param layerConfig - The layer configuration to compute scales from
     * @returns Object with effective scale thresholds and buffered visibility limits
     */
    static computeEffectiveLayerScales(mapViewer: MapViewer, layerConfig: ConfigBaseClass): EffectiveLayerScales;
    /**
     * Gets if north pole is visible. This is not a perfect solution and is more a work around.
     *
     * This approach is rotation-agnostic - it works regardless of the map's current rotation angle.
     *
     * @returns True if the north pole is visible in the viewport, false otherwise
     */
    getNorthPoleVisibility(): boolean;
    /**
     * Get north arrow bearing. Angle use to rotate north arrow for non Web Mercator projection.
     * https://www.movable-type.co.uk/scripts/latlong.html
     *
     * @returns The arrow angle
     */
    getNorthArrowAngle(): number;
    /**
     * Transforms coordinate from LonLat to the current projection of the map.
     *
     * @param coordinate - The LonLat coordinate
     * @returns The coordinate in the map projection
     */
    convertCoordinateLonLatToMapProj(coordinate: Coordinate): Coordinate;
    /**
     * Transforms coordinate from current projection of the map to LonLat.
     *
     * @param coordinate - The coordinate in map projection
     * @returns The coordinate in LonLat
     */
    convertCoordinateMapProjToLonLat(coordinate: Coordinate): Coordinate;
    /**
     * Samples the rendered viewport corners and edge midpoints in longitude/latitude.
     *
     * Excludes OL View padding (the map-info bar in dynamic mode). Labels refer to screen positions,
     * not geographic directions after rotation. This is a rendered-view snapshot, not an envelope.
     * Call after map readiness and after rendering completes following programmatic view changes.
     *
     * @returns Fresh boundary coordinates in [longitude, latitude] degrees
     * @throws {MapViewportUnavailableError} When the viewport has no usable size, pixel transform, or finite boundary coordinates
     */
    getViewportBoundaryLonLat(): TypeViewportBoundaryLonLat;
    /**
     * Rotates and fits longitude/latitude edge midpoints inside the padded viewport.
     *
     * Adds no extra margin. Existing view constraints apply; different projections or aspect ratios
     * may prevent all points from landing exactly on their corresponding edges. Rotation aligns the
     * west-to-east and south-to-north pairs to the screen axes with equal directional influence.
     * Longitudes are preserved as supplied; no antimeridian unwrapping is performed.
     *
     * @param midpointWSENCoords - Four [longitude, latitude] coordinates in west, south, east, north screen-edge order
     * @param useRotation - Whether to align the midpoint directions; false preserves the current rotation, defaults to true
     * @param useAnimation - Optional animation flag, defaults to true
     * @returns A promise that resolves after fitting and rendering complete
     * @throws {InvalidViewportMidpointsError} When coordinates are invalid or their opposing pairs cannot define an orientation
     * @throws {MapViewportUnavailableError} When the viewport cannot be sampled (propagated from `getViewportBoundaryLonLat()`)
     * @throws {CancelledError} When another interaction interrupts the fit animation
     */
    fitViewportToMidpointsLonLat(midpointWSENCoords: readonly Coordinate[], useRotation?: boolean, useAnimation?: boolean): Promise<void>;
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
     * Transforms extent from LonLat to the current projection of the map.
     *
     * @param extent - The LonLat extent
     * @param stops - The number of stops to perform densification on the extent
     * @returns The extent in the map projection
     */
    convertExtentLonLatToMapProj(extent: Extent, stops?: number): Extent;
    /**
     * Transforms extent from current projection of the map to LonLat.
     *
     * @param extent - The extent in map projection
     * @returns The extent in LonLat
     */
    convertExtentMapProjToLonLat(extent: Extent): Extent;
    /**
     * Transforms coordinate from given projection to the current projection of the map.
     *
     * @param coordinate - The given coordinate
     * @param fromProj - The projection of the given coordinate
     * @returns The coordinate in the map projection
     */
    convertCoordinateFromProjToMapProj(coordinate: Coordinate, fromProj: OLProjection): Coordinate;
    /**
     * Transforms coordinate from map projection to given projection.
     *
     * @param coordinate - The given coordinate
     * @param toProj - The projection that should be output
     * @returns The coordinate in the given projection
     */
    convertCoordinateFromMapProjToProj(coordinate: Coordinate, toProj: OLProjection): Coordinate;
    /**
     * Transforms extent from given projection to the current projection of the map.
     *
     * @param extent - The given extent
     * @param fromProj - The projection of the given extent
     * @param stops - The number of stops to perform densification on the extent
     * @returns The extent in the map projection
     */
    convertExtentFromProjToMapProj(extent: Extent, fromProj: OLProjection, stops?: number): Extent;
    /**
     * Transforms extent from map projection to given projection. If the projections are the same, the extent is simply returned.
     *
     * @param extent - The given extent
     * @param toProj - The projection that should be output
     * @returns The extent in the given projection
     */
    convertExtentFromMapProjToProj(extent: Extent, toProj: OLProjection, stops?: number): Extent;
    /**
     * Creates a map config based on current map state.
     *
     * @param overrideGeocoreServiceNames - Optional - Indicates if geocore layer names should be kept as is or returned to defaults.
     *   Set to false after a language change to update the layer names with the new language.
     * @param includeFeatureInfo - Optional - Indicates if feature info should be included in the config for each layer.
     * @returns Map config with current map state, or undefined if unavailable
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
     * Register handlers on pointer move and map single click.
     *
     * @param map - Map to register events on
     */
    registerMapPointerHandlers(map: OLMap): void;
    /**
     * Unregister handlers on pointer move and map single click.
     *
     * @param map - Map to unregister events on
     */
    unregisterMapPointerHandlers(map: OLMap): void;
    /**
     * Receives a map-scoped keyboard event from the React map component.
     *
     * @param event - The keyboard event and map focus context
     */
    notifyMapKeyboardEvent(event: MapKeyboardEvent): void;
    /**
     * Registers a map keyboard event callback.
     *
     * @param callback - The callback to be executed whenever a keyboard event is emitted
     * @returns The callback delegate that was registered
     */
    onMapKeyboardEvent(callback: MapKeyboardEventDelegate): MapKeyboardEventDelegate;
    /**
     * Unregisters a map keyboard event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapKeyboardEvent(callback: MapKeyboardEventDelegate): void;
    /**
     * Registers a map init event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapInit(callback: MapInitDelegate): MapInitDelegate;
    /**
     * Unregisters a map init event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapInit(callback: MapInitDelegate): void;
    /**
     * Returns a promise that resolves the next time the map ready event fires.
     *
     * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
     * @returns A promise that resolves with the event payload when map ready fires
     */
    onceMapReady(filter?: (event: MapBaseEvent) => boolean): Promise<MapBaseEvent>;
    /**
     * Registers a map ready event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapReady(callback: MapReadyDelegate): MapReadyDelegate;
    /**
     * Unregisters a map ready event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapReady(callback: MapReadyDelegate): void;
    /**
     * Returns a promise that resolves the next time the map ready zoomed event fires.
     *
     * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
     * @returns A promise that resolves with the event payload when map ready zoomed fires
     */
    onceMapReadyZoomed(filter?: (event: MapBaseEvent) => boolean): Promise<MapBaseEvent>;
    /**
     * Registers a map ready zoomed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapReadyZoomed(callback: MapReadyZoomedDelegate): MapReadyZoomedDelegate;
    /**
     * Unregisters a map ready zoomed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapReadyZoomed(callback: MapReadyZoomedDelegate): void;
    /**
     * Registers a map layers processed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapLayersProcessed(callback: MapLayersProcessedDelegate): MapLayersProcessedDelegate;
    /**
     * Unregisters a map layers processed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapLayersProcessed(callback: MapLayersProcessedDelegate): void;
    /**
     * Registers a map layers loaded event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapLayersLoaded(callback: MapLayersLoadedDelegate): MapLayersLoadedDelegate;
    /**
     * Unregisters a map layers loaded event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapLayersLoaded(callback: MapLayersLoadedDelegate): void;
    /**
     * Returns a promise that resolves the next time the map move end event fires.
     *
     * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
     * @returns A promise that resolves with the event payload when map move end fires
     */
    onceMapMoveEnd(filter?: (event: MapMoveEndEvent) => boolean): Promise<MapMoveEndEvent>;
    /**
     * Registers a map move end event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapMoveEnd(callback: MapMoveEndDelegate): MapMoveEndDelegate;
    /**
     * Unregisters a map move end event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapMoveEnd(callback: MapMoveEndDelegate): void;
    /**
     * Registers a map pointer move event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapPointerMove(callback: MapPointerMoveDelegate): MapPointerMoveDelegate;
    /**
     * Unregisters a map pointer move event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapPointerMove(callback: MapPointerMoveDelegate | undefined): void;
    /**
     * Registers a map mouse enter event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapMouseEnter(callback: MapMouseEnterDelegate): MapMouseEnterDelegate;
    /**
     * Unregisters a map mouse enter event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapMouseEnter(callback: MapMouseEnterDelegate | undefined): void;
    /**
     * Registers a map mouse leave event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapMouseLeave(callback: MapMouseLeaveDelegate): MapMouseLeaveDelegate;
    /**
     * Unregisters a map mouse leave event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapMouseLeave(callback: MapMouseLeaveDelegate | undefined): void;
    /**
     * Registers a map pointer stop event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapPointerStop(callback: MapPointerMoveDelegate): MapPointerMoveDelegate;
    /**
     * Unregisters a map pointer stop event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapPointerStop(callback: MapPointerMoveDelegate | undefined): void;
    /**
     * Registers a map single click event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapSingleClick(callback: MapSingleClickDelegate): MapSingleClickDelegate;
    /**
     * Unregisters a map single click end event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapSingleClick(callback: MapSingleClickDelegate | undefined): void;
    /**
     * Registers a map zoom end event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapResolutionChanged(callback: MapResolutionChangedDelegate): MapResolutionChangedDelegate;
    /**
     * Unregisters a map zoom end event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapResolutionChanged(callback: MapResolutionChangedDelegate): void;
    /**
     * Registers a map rotation event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapRotation(callback: MapRotationDelegate): MapRotationDelegate;
    /**
     * Unregisters a map rotation event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapRotation(callback: MapRotationDelegate): void;
    /**
     * Registers a map change size event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapSizeChanged(callback: MapSizeChangedDelegate): MapSizeChangedDelegate;
    /**
     * Unregisters a map change size event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapSizeChanged(callback: MapSizeChangedDelegate): void;
    /**
     * Registers a map projection change event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapProjectionChangeStarted(callback: MapProjectionChangedDelegate): MapProjectionChangedDelegate;
    /**
     * Unregisters a map projection changed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapProjectionChangeStarted(callback: MapProjectionChangedDelegate): void;
    /**
     * Registers a map projection changed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapProjectionChanged(callback: MapProjectionChangedDelegate): MapProjectionChangedDelegate;
    /**
     * Unregisters a map projection changed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapProjectionChanged(callback: MapProjectionChangedDelegate): void;
    /**
     * Registers a component added event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapComponentAdded(callback: MapComponentAddedDelegate): MapComponentAddedDelegate;
    /**
     * Unregisters a component added event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapComponentAdded(callback: MapComponentAddedDelegate): void;
    /**
     * Registers a component removed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapComponentRemoved(callback: MapComponentRemovedDelegate): MapComponentRemovedDelegate;
    /**
     * Unregisters a component removed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapComponentRemoved(callback: MapComponentRemovedDelegate): void;
    /**
     * Registers an interaction changed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapInteractionChanged(callback: MapInteractionChangedDelegate): MapInteractionChangedDelegate;
    /**
     * Unregisters an interaction changed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapInteractionChanged(callback: MapInteractionChangedDelegate): void;
    /**
     * Registers a language changed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMapLanguageChanged(callback: MapLanguageChangedDelegate): MapLanguageChangedDelegate;
    /**
     * Unregisters a language changed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMapLanguageChanged(callback: MapLanguageChangedDelegate): void;
    /**
     * Registers a marker icon showed event callback.
     *
     * @param callback - The callback to be executed whenever the event is emitted
     * @returns The callback delegate that was registered
     */
    onMarkerIconShowed(callback: MarkerIconShowedDelegate): MarkerIconShowedDelegate;
    /**
     * Unregisters a marker icon showed event callback.
     *
     * @param callback - The callback to stop being called whenever the event is emitted
     */
    offMarkerIconShowed(callback: MarkerIconShowedDelegate): void;
}
/**
 * Type used when fetching geometry json
 */
export type GeometryJsonResponse = {
    geometry: GeometryJsonResponseGeometry;
};
/**
 * Type used when fetching geometry json with coordinates property
 */
export type GeometryJsonResponseGeometry = {
    coordinates: number[] | Coordinate[][];
};
/** Base interface for map events */
export interface MapBaseEvent {
}
/** Event raised for a keyboard event scoped to a map instance. */
export interface MapKeyboardEvent extends MapBaseEvent {
    keyboardEvent: KeyboardEvent;
    isTextInputFocused: boolean;
    isMapTargetFocused: boolean;
}
/** Delegate for the map keyboard event handler function signature. */
export type MapKeyboardEventDelegate = EventDelegateBase<MapViewer, MapKeyboardEvent, void>;
/**
 * Delegate for the map init event handler function signature.
 */
export type MapInitDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Delegate for the map ready event handler function signature.
 */
export type MapReadyDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Delegate for the map ready zoomed event handler function signature.
 */
export type MapReadyZoomedDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Delegate for the map layers processed event handler function signature.
 */
export type MapLayersProcessedDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Delegate for the map layers loaded event handler function signature.
 */
export type MapLayersLoadedDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Event for the map move end delegate.
 */
export interface MapMoveEndEvent extends MapBaseEvent {
    /** The view center in the current map projection (not longitude/latitude, despite the property name). */
    lonlat: Coordinate;
}
/**
 * Delegate for the map move end event handler function signature.
 */
export type MapMoveEndDelegate = EventDelegateBase<MapViewer, MapMoveEndEvent, void>;
/**
 * Event for the map pointer move delegate.
 */
export interface MapPointerMoveEvent extends MapBaseEvent, TypeMapMouseInfo {
}
/**
 * Delegate for the map pointer move event handler function signature.
 */
export type MapPointerMoveDelegate = EventDelegateBase<MapViewer, MapPointerMoveEvent, void>;
/**
 * Delegate for the map mouse enter event handler function signature.
 */
export type MapMouseEnterDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Delegate for the map mouse leave event handler function signature.
 */
export type MapMouseLeaveDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
/**
 * Event for the map single click delegate.
 */
export interface MapSingleClickEvent extends MapBaseEvent, TypeMapMouseInfo {
}
/**
 * Delegate for the map single click event handler function signature.
 */
export type MapSingleClickDelegate = EventDelegateBase<MapViewer, MapSingleClickEvent, void>;
/**
 * Event for the map zoom end delegate.
 */
export interface MapResolutionChangedEvent extends MapBaseEvent {
    resolution: number;
    zoom: number;
}
/**
 * Delegate for the map zoom end event handler function signature.
 */
export type MapResolutionChangedDelegate = EventDelegateBase<MapViewer, MapResolutionChangedEvent, void>;
/**
 * Event for the map rotation delegate.
 */
export interface MapRotationEvent extends MapBaseEvent {
    rotation: number;
}
/**
 * Delegate for the map rotation event handler function signature.
 */
export type MapRotationDelegate = EventDelegateBase<MapViewer, MapRotationEvent, void>;
/**
 * Event for the map change size delegate.
 */
export interface MapSizeChangedEvent extends MapBaseEvent {
    size: Size;
    scale: TypeScaleInfo;
}
/**
 * Delegate for the map change size event handler function signature.
 */
export type MapSizeChangedDelegate = EventDelegateBase<MapViewer, MapSizeChangedEvent, void>;
/**
 * Event for the map projection changed delegate.
 */
export interface MapProjectionChangedEvent extends MapBaseEvent {
    projection: OLProjection;
    previousProjection: OLProjection;
}
/**
 * Delegate for the map projection changed event handler function signature.
 */
export type MapProjectionChangedDelegate = EventDelegateBase<MapViewer, MapProjectionChangedEvent, void>;
/**
 * Event for the map component added delegate.
 */
export interface MapComponentAddedEvent extends MapBaseEvent {
    mapComponentId: string;
    component: JSX.Element;
}
/**
 * Delegate for the map component added event handler function signature.
 */
export type MapComponentAddedDelegate = EventDelegateBase<MapViewer, MapComponentAddedEvent, void>;
/**
 * Event for the map component removed delegate.
 */
export interface MapComponentRemovedEvent extends MapBaseEvent {
    mapComponentId: string;
}
/**
 * Delegate for the map component removed event handler function signature.
 */
export type MapComponentRemovedDelegate = EventDelegateBase<MapViewer, MapComponentRemovedEvent, void>;
/**
 * Event for the map language changed delegate.
 */
export interface MapLanguageChangedEvent extends MapBaseEvent {
    language: TypeDisplayLanguage;
}
/**
 * Delegate for the map language changed event handler function signature.
 */
export type MapLanguageChangedDelegate = EventDelegateBase<MapViewer, MapLanguageChangedEvent, void>;
/**
 * Event for the interaction changed delegate.
 */
export interface MapInteractionChangedEvent extends MapBaseEvent {
    interaction: TypeInteraction;
}
/**
 * Delegate for the interaction changed event handler function signature.
 */
export type MapInteractionChangedDelegate = EventDelegateBase<MapViewer, MapInteractionChangedEvent, void>;
/**
 * Event for the marker icon showed delegate.
 */
export interface MarkerIconShowedEvent extends MapBaseEvent {
    /** The projected coordinates of the marker. */
    projectedCoords: number[];
}
/**
 * Delegate for the marker icon showed event handler function signature.
 */
export type MarkerIconShowedDelegate = EventDelegateBase<MapViewer, MarkerIconShowedEvent, void>;
//# sourceMappingURL=map-viewer.d.ts.map