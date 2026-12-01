import { ConfigBaseClass } from '@/api/config/validation-classes/config-base-class';
import type { TypeGeoviewLayerConfig, TypeLayerEntryConfig } from '@/api/types/layer-schema-types';
import type { TypeMapMouseInfo } from '@/api/types/map-schema-types';
import { AbstractController } from './abstract-controller';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import type { TypeFeatureInfoResultSet } from '@/core/stores/states/feature-info-state';
import type { TypeMapClickOrigin } from '@/core/stores/states/map-state';
import { getStoreAppIsFullscreenActive, getStoreAppIsFullscreenFallback } from '@/core/stores/states/app-state';
import { DomHelper } from '@/core/utils/dom-helper';
import type { MapViewer } from '@/geo/map/map-viewer';
import type { GeometryApi } from '@/geo/layer/geometry/geometry';
import type { BasemapApi } from '@/geo/layer/basemap/basemap';

// GV Controllers shouldn't import DomHelper

/**
 * Base class for controllers that operate on a specific map instance.
 *
 * Extends `AbstractController` with convenient access to the `MapViewer`,
 * the map identifier, and the `ControllerRegistry` for cross-controller
 * communication.
 */
export class AbstractMapViewerController extends AbstractController {
  /** The map viewer instance associated with this controller */
  #mapViewer: MapViewer;

  /** The controller registry associated with this controller */
  #controllerRegistry: ControllerRegistry;

  /**
   * Creates an instance of AbstractMapViewerController.
   *
   * @param mapViewer - The map viewer instance to associate with this controller
   * @param controllerRegistry - The controller registry for accessing sibling controllers
   */
  constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super();
    this.#mapViewer = mapViewer;
    this.#controllerRegistry = controllerRegistry;
  }

  /**
   * Gets the map viewer instance.
   *
   * @returns The map viewer associated with this controller
   */
  getMapViewer(): MapViewer {
    return this.#mapViewer;
  }

  /**
   * Gets the map identifier.
   *
   * @returns The unique identifier of the map
   */
  getMapId(): string {
    return this.getMapViewer().mapId;
  }

  /**
   * Gets the controller registry for accessing sibling controllers.
   *
   * @returns The controller registry owned by the map viewer
   */
  getControllersRegistry(): ControllerRegistry {
    return this.#controllerRegistry;
  }

  /**
   * Gets the basemap API from the map viewer.
   *
   * @returns The basemap API instance
   */
  getBasemapApi(): BasemapApi {
    return this.getMapViewer().basemap;
  }

  /**
   * Gets the geometry API from the map viewer.
   *
   * @returns The geometry API instance
   */
  getGeometryApi(): GeometryApi {
    return this.getMapViewer().geometry;
  }

  /**
   * Performs the map click action by setting the clicked coordinates in the map controller and querying layers at that location.
   *
   * @param coordinates - The coordinates of the map click event
   * @param abortSignal - Optional signal to abort the operation
   * @param clickOrigin - The query input origin, defaults to other
   */
  performMapClickAction(
    coordinates: TypeMapMouseInfo,
    abortSignal?: AbortSignal,
    clickOrigin: TypeMapClickOrigin = 'other'
  ): Promise<TypeFeatureInfoResultSet> {
    // Redirect to map controller
    this.getControllersRegistry().mapController.setClickCoordinates(coordinates, abortSignal, clickOrigin);

    // Perform a query at the clicked lonlat using layerSetController
    return this.getControllersRegistry().layerSetController.queryAtLonLat(coordinates.lonlat);
  }

  // #region STATIC METHODS

  /**
   * Generates an array of layer paths for the ordered layer list.
   *
   * @param geoviewLayerConfig - The config to get the info from
   * @returns The array of ordered layer paths
   */
  static generateOrderedLayerPaths(geoviewLayerConfig: TypeGeoviewLayerConfig | ConfigBaseClass): string[] {
    const layerPaths: string[] = [];

    // Adds the given layer entry's exact path, then recurses into its children by appending each child's
    // layerId. Using the node's full path directly (rather than an endsWith check) keeps WMS groups that share
    // the same name at different nesting levels (e.g. a 'canimage' group inside a 'canimage' group) as unique,
    // correctly-deepened paths instead of collapsing them into duplicates.
    const addSubLayerPathToLayerOrder = (layerEntryConfig: TypeLayerEntryConfig, currentLayerPath: string): void => {
      layerPaths.push(currentLayerPath);
      layerEntryConfig.listOfLayerEntryConfig?.forEach((subLayerEntryConfig) => {
        addSubLayerPathToLayerOrder(subLayerEntryConfig, `${currentLayerPath}/${subLayerEntryConfig.layerId}`);
      });
    };

    // TODO: REFACTOR listOfLayerEntryConfig types - This function has issues with the expected types and what it's truly doing.
    // TO.DOCONT: Sometimes, geoviewLayerConfig is a ConfigBaseClass instance and sometimes a regular json object
    // GV: The old code was doing `if (theGeoviewLayerConfig.geoviewLayerId)` which condition is only possible when `geoviewLayerId` is a property of the class instance.
    // GV: However, since that it's not a property anymore, that code was only being executed when the objet was a json object. For a while now...
    // GV: Attempting to fix it by supporting both the class instance and the json object by doing something like:
    // GV: const theGeoviewLayerConfig = ConfigBaseClass.getClassOrTypeGeoviewLayerConfig(geoviewLayerConfig);
    // GV: was actually making it worse. Therefore, I'm assuming the correct condition check is to check if the variable is a
    // GV: json object (not a class instance), so I'm changing it for clarity. However, I'm not sure what the whole intention is here.

    if (!(geoviewLayerConfig instanceof ConfigBaseClass)) {
      if (geoviewLayerConfig.listOfLayerEntryConfig?.length > 1) {
        const layerPath = `${geoviewLayerConfig.geoviewLayerId}/base-group`;

        layerPaths.push(layerPath);
        geoviewLayerConfig.listOfLayerEntryConfig.forEach((layerEntryConfig) => {
          addSubLayerPathToLayerOrder(layerEntryConfig, `${layerPath}/${layerEntryConfig.layerId}`);
        });
      } else {
        // GV: Use geoviewLayerId instead of layerEntryConfig.layerPath because for duplicate geocore layers,
        // GV: geocore.ts updates geoviewLayerId with the ':suffix' but does not propagate it to the sub-entries'
        // GV: layerPath property. Using geoviewLayerId ensures the suffix is included in the ordered layer path.
        const layerEntryConfig = geoviewLayerConfig.listOfLayerEntryConfig[0];
        if (layerEntryConfig) {
          addSubLayerPathToLayerOrder(layerEntryConfig, `${geoviewLayerConfig.geoviewLayerId}/${layerEntryConfig.layerId}`);
        }
      }
    } else {
      addSubLayerPathToLayerOrder(geoviewLayerConfig as TypeLayerEntryConfig, geoviewLayerConfig.layerPath);
    }

    return layerPaths;
  }

  /**
   * Checks whether focus can return from the map to a tool button.
   *
   * @param mapId - The map identifier
   * @returns True when the map target has focus and native fullscreen (where the browser reserves Escape) is inactive
   */
  protected static isToolButtonFocusable(mapId: string): boolean {
    const isNativeFullscreen = getStoreAppIsFullscreenActive(mapId) && !getStoreAppIsFullscreenFallback(mapId);
    return !(isNativeFullscreen || document.activeElement !== DomHelper.getMapTargetElement(mapId));
  }

  // #endregion STATIC METHODS
}
