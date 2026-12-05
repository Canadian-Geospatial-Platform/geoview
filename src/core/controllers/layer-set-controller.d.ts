import type { Coordinate } from 'ol/coordinate';
import type { TypeFeatureInfoResult } from '@/api/types/map-schema-types';
import { AbstractMapViewerController } from '@/core/controllers/base/abstract-map-viewer-controller';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import type { LayerDomain } from '@/core/domains/layer-domain';
import { type TypeFeatureInfoResultSet } from '@/core/stores/states/feature-info-state';
import { AllFeatureInfoLayerSet } from '@/geo/layer/layer-sets/all-feature-info-layer-set';
import { HoverFeatureInfoLayerSet } from '@/geo/layer/layer-sets/hover-feature-info-layer-set';
import { LegendsLayerSet } from '@/geo/layer/layer-sets/legends-layer-set';
import type { AbstractLayerSet } from '@/geo/layer/layer-sets/abstract-layer-set';
import { MapViewer } from '@/geo/map/map-viewer';
import { FeatureInfoLayerSet } from '@/geo/layer/layer-sets/feature-info-layer-set';
/**
 * LayerSetController class that extends the AbstractMapViewerController and provides methods to interact with map layers.
 */
export declare class LayerSetController extends AbstractMapViewerController {
    #private;
    /** Legends layer set associated to the map */
    legendsLayerSet: LegendsLayerSet;
    /** Hover feature info layer set associated to the map */
    hoverFeatureInfoLayerSet: HoverFeatureInfoLayerSet;
    /** All feature info layer set associated to the map */
    allFeatureInfoLayerSet: AllFeatureInfoLayerSet;
    /** Feature info layer set associated to the map */
    featureInfoLayerSet: FeatureInfoLayerSet;
    /** All the layer sets */
    allLayerSets: AbstractLayerSet[];
    /**
     * Creates an instance of LayerSetController.
     *
     * @param mapViewer - The map viewer instance to associate with this controller
     * @param controllerRegistry - The controller registry for accessing sibling controllers
     * @param layerDomain - The layer domain instance to associate with this controller
     */
    constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry, layerDomain: LayerDomain);
    /**
     * Hooks the controller into action.
     */
    protected onHook(): void;
    /**
     * Unhooks the controller from the action.
     */
    protected onUnhook(): void;
    /**
     * Queries all feature info for a given layer path.
     *
     * @param layerPath - The layer path to query the features from
     * @returns A promise that resolves with the feature info result
     */
    triggerGetAllFeatureInfo(layerPath: string, waitForLayer?: boolean): Promise<TypeFeatureInfoResult>;
    /**
     * Resets the data-table features for a given layer path.
     *
     * Clears the queried features and resets the selected layer path in the store.
     *
     * @param layerPath - The layer path to reset the features for
     */
    triggerResetFeatureInfo(layerPath: string): void;
    /**
     * Resets the feature info result set for a specific layer path.
     *
     * Clears features from the result set and propagates the change to the store.
     * Also removes highlighted features and the click marker when the layer path
     * matches the currently selected details layer path.
     *
     * @param layerPath - The layer path to clear features for
     */
    resetResultSet(layerPath: string): void;
    /**
     * Clears the feature info query results for a specific layer path.
     *
     * @param layerPath - The layer path to clear results for
     */
    clearFeatureInfoLayerResults(layerPath: string): void;
    /**
     * Performs a details query at the provided longitude/latitude.
     * This call will also open the details panel if not already open.
     *
     * This will return the results of the query itself as a promise.
     * Remember than the UI is batched and you should await for the batched results to propagate before verifying the results are appearing in the UI.
     *
     * @param longlat - The longitude/latitude coordinates to query
     */
    queryAtLonLat(longlat: Coordinate): Promise<TypeFeatureInfoResultSet>;
    /**
     * Repeats the last feature info query.
     * This method waits for the map viewer layers to be rendered before performing the query.
     *
     * @param waitForRender - Whether to wait for the map viewer layers to be rendered before performing the query, defaults to true
     * @returns A promise that resolves with the result of the query
     * @throws {LayerNoLastQueryToPerformError} When there's no last query to perform
     */
    repeatLastQuery(waitForRender?: boolean): Promise<TypeFeatureInfoResultSet>;
    /**
     * Repeats the last feature info query, if any.
     * This method waits for the map viewer layers to be rendered before performing the query.
     *
     * @param waitForRender - Whether to wait for the map viewer layers to be rendered before performing the query, defaults to true
     * @returns A promise that resolves with the result of the query or undefined when no query to repeat
     */
    repeatLastQueryIfAny(waitForRender?: boolean): Promise<TypeFeatureInfoResultSet | undefined>;
    /**
     * Gets the last query longitude/latitude coordinate.
     *
     * @returns The last query longitude/latitude coordinate, if available
     */
    getLastQueryLonLat(): Coordinate | undefined;
    /**
     * Clears all vector features from every layer in the All Feature Info Layer Set.
     */
    clearVectorFeaturesFromAllFeatureInfoLayerSet(): void;
    /**
     * Switches the open panel to the details tab when a map click occurs.
     *
     * If the current footer-bar tab is neither 'details' nor 'geochart', the footer bar
     * switches to 'details'. When the footer does not host details, the app-bar details tab
     * is opened instead. Only one details panel is activated so two focus traps never compete
     * (which caused a focus-trap loop in crosshair/WCAG mode when details was in both bars).
     *
     * @param isFocusTrapped - Optional whether to trap focus in the app-bar details panel, defaults to true.
     * Pass false when no user interaction triggered the query (e.g. the configured initial click) so focus stays where it is.
     */
    openDetailsPanelOnMapClick(isFocusTrapped?: boolean): void;
    /**
     * Propagates the information stored in the legend layer set to the store.
     *
     * @param layerPath - The layer path that triggered the propagation
     * @deprecated This function should be replaced, it's called too often and does too many things, see TODO.
     */
    propagateLegendToStore(layerPath: string): void;
}
//# sourceMappingURL=layer-set-controller.d.ts.map