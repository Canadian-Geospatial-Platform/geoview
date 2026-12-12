import type { Extent } from 'ol/extent';
import type { TypeLayersViewDisplayState, TypeLegendItem, TypeLegendLayer, TypeLegendLayerItem } from '@/core/components/layers/types';
import type { TypeMapFeaturesConfig } from '@/core/types/global-types';
import type { TypeGetStore, TypeSetStore } from '@/core/stores/geoview-store';
import type { TypeLayerStyleConfig, TypeResultSet, TypeResultSetEntry } from '@/api/types/map-schema-types';
import type { TemporalMode, TimeDimension, TimeIANA, TypeDisplayDateFormat } from '@/core/utils/date-mgt';
import type { TypeGeoviewLayerType, TypeLayerControls, TypeLayerStatus, TypeLegend, TypeMetadataEsriRasterFunctionInfos, TypeMetadataWMSCapabilityLayerStyle, TypeMosaicMethod, TypeMosaicRule, VectorStrategy } from '@/api/types/layer-schema-types';
/**
 * Represents the layer Zustand store slice.
 *
 * Manages state for the layer panel including legend layers, the selected
 * and highlighted layer, the display state (view / add / reorder), and
 * a loading indicator.
 */
export interface ILayerState {
    /** The layer path of the currently highlighted layer. */
    highlightedLayer: string;
    /** The layer path of the currently selected layer, or undefined if none is selected. */
    selectedLayerPath?: string;
    /** The array of legend layer objects representing the full layer tree. */
    legendLayers: TypeLegendLayer[];
    /** The current layers panel display state (e.g. 'view', 'add', 'reorder'). */
    displayState: TypeLayersViewDisplayState;
    /** Whether one or more layers are currently loading. */
    layersAreLoading: boolean;
    /** The ordered layer paths controlling display and Z-index order. */
    orderedLayers: string[];
    /** The initial filter strings keyed by layer path. */
    initialFilters: Record<string, string>;
    /**
     * Applies default configuration values from the map config to the layer store.
     *
     * @param geoviewConfig - The map features configuration to extract defaults from
     */
    setDefaultConfigValues: (geoviewConfig: TypeMapFeaturesConfig) => void;
    /** Store setter actions callable from adaptors. */
    actions: {
        setDisplayState: (newDisplayState: TypeLayersViewDisplayState) => void;
        setHighlightLayer: (layerPath: string) => void;
        setLegendLayers: (legendLayers: TypeLegendLayer[]) => void;
        setSelectedLayerPath: (layerPath: string | undefined) => void;
        setLayersAreLoading: (areLoading: boolean) => void;
        setLayerDeletionStartTime: (layerPath: string, startTime: number | undefined) => void;
        setOrderedLayers: (newOrder: string[]) => void;
        setInitialFilters: (filters: Record<string, string>) => void;
        updateLayerByPath: (layerPath: string, updater: (layer: TypeLegendLayer) => TypeLegendLayer) => void;
    };
}
/**
 * Finds a layer and all its children from the ordered layers array.
 *
 * Matches the exact layer path and any paths that start with the given path followed by a separator.
 *
 * @param layerPath - The layer path to search for
 * @param orderedLayers - The ordered layer paths array to search in
 * @returns The matching layer paths including the layer and its children
 */
export declare const utilFindLayerAndChildrenPaths: (layerPath: string, orderedLayers: string[]) => string[];
/**
 * Initializes a Layer State and provide functions which use the get/set Zustand mechanisms.
 *
 * @param set - The setter callback to be used by this state
 * @param get - The getter callback to be used by this state
 * @returns The initialized Layer State
 */
export declare function initializeLayerState(set: TypeSetStore, get: TypeGetStore): ILayerState;
/**
 * Gets the full legend layers array for the given map.
 *
 * GV This getter shouldn't have a hook equivalent, favor precise hooks for specific properties instead to
 * GV avoid unnecessary re-renders of the full layers tree when any single layer property changes.
 * GV See examples below for how to create these precise hooks using the createLayerSelectorHook factory.
 *
 * @param mapId - The map identifier
 * @returns The legend layers array
 */
export declare const getStoreLayerLegendLayers: (mapId: string) => TypeLegendLayer[];
/**
 * Gets a specific legend layer by its path for the given map.
 *
 * @param mapId - The map identifier.
 * @param layerPath - The layer path to look up.
 * @returns The matching legend layer, or undefined if not found.
 */
export declare const getStoreLayerLegendLayerByPath: (mapId: string, layerPath: string) => TypeLegendLayer | undefined;
/**
 * Waits for every specified layer path to have a legend-store entry.
 *
 * @param mapId - The map identifier
 * @param layerPaths - The full layer paths whose entries must be present
 * @returns The matching legend entries in the same order as the requested paths
 */
export declare function waitForStoreLayerLegendEntries(mapId: string, layerPaths: readonly string[]): Promise<TypeLegendLayer[]>;
/**
 * Returns all layer paths from the ordered layers.
 *
 * @param mapId - The map identifier
 * @returns The ordered layer paths array
 */
export declare const getStoreLayerOrderedLayerPaths: (mapId: string) => string[];
/**
 * Selects the ordered layer paths from the store.
 *
 * @returns The ordered layer paths array
 */
export declare const useStoreLayerOrderedLayerPaths: () => string[];
/**
 * Returns the index of a layer in the ordered layers array by its path.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to search for
 * @returns The zero-based index of the layer, or -1 if not found
 */
export declare const getStoreLayerOrderedLayerIndexByPath: (mapId: string, layerPath: string) => number;
/**
 * Returns the initial filter string for a layer path, or undefined if none is set.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path
 * @returns The initial filter string, or undefined if none is set
 */
export declare const getStoreLayerInitialFilter: (mapId: string, layerPath: string) => string | undefined;
/**
 * Selects the initial layer filters from the store.
 *
 * @returns A record of filter strings keyed by layer path
 */
export declare const useStoreLayerInitialFilters: () => Record<string, string>;
/**
 * Hook that returns only the top-level layer paths. Re-renders only when layers are added, removed, or reordered.
 *
 * @returns The top-level layer paths
 */
export declare const useStoreLayerTopLevelLayerPaths: () => string[];
/**
 * Gets the selected layer path for the given map.
 *
 * @param mapId - The map identifier
 * @returns The selected layer path, or undefined if none is selected
 */
export declare const getStoreLayerSelectedLayerPath: (mapId: string) => string | undefined;
/**
 * Hook that returns the selected layer path.
 *
 * @returns The selected layer path, or null/undefined if none is selected
 */
export declare const useStoreLayerSelectedLayerPath: () => string | null | undefined;
/**
 * Hook that returns the layer name of the currently selected layer. Primitive string so Object.is prevents spurious re-renders.
 *
 * @returns The selected layer name, or undefined if no layer is selected
 */
export declare const useStoreLayerSelectedLayerName: () => string | undefined;
/**
 * Gets the highlighted layer path for the given map.
 *
 * @param mapId - The map identifier
 * @returns The highlighted layer path
 */
export declare const getStoreLayerHighlightedLayer: (mapId: string) => string;
/**
 * Hook that returns the highlighted layer path.
 *
 * @returns The highlighted layer path
 */
export declare const useStoreLayerHighlightedLayer: () => string;
/**
 * Gets the layers panel display state for the given map.
 *
 * @param mapId - The map identifier
 * @returns The display state
 */
export declare const getStoreLayerDisplayState: (mapId: string) => TypeLayersViewDisplayState;
/**
 * Hook that returns the current layers panel display state.
 *
 * @returns The current display state
 */
export declare const useStoreLayerDisplayState: () => TypeLayersViewDisplayState;
/**
 * Gets whether layers are currently loading for the given map.
 *
 * @param mapId - The map identifier
 * @returns True if layers are loading
 */
export declare const getStoreLayerAreLayersLoading: (mapId: string) => boolean;
/**
 * Hook that returns whether layers are currently loading.
 *
 * @returns True if layers are loading
 */
export declare const useStoreLayerAreLayersLoading: () => boolean;
/**
 * Gets the selected layer path for the given map.
 *
 * @param mapId - The map identifier
 * @returns The selected layer path, or undefined if none is selected
 */
export declare const getStoreLayerId: (mapId: string, layerPath: string) => string | undefined;
/** Hook that returns the layer id for a specific layer. */
export declare const useStoreLayerId: (layerPath: string) => string | undefined;
/**
 * Gets the bounds extent for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer bounds extent, or undefined
 */
export declare const getStoreLayerBounds: (mapId: string, layerPath: string) => Extent | undefined;
/** Hook that returns the bounds extent for a specific layer. */
export declare const useStoreLayerBounds: (layerPath: string) => Extent | undefined;
/**
 * Gets the minimum scale denominator for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The minimum scale denominator, or undefined
 */
export declare const getStoreLayerMinScale: (mapId: string, layerPath: string) => number | undefined;
/** Hook that returns the minimum scale denominator for a specific layer. */
export declare const useStoreLayerMinScale: (layerPath: string) => number | undefined;
/**
 * Gets the maximum scale denominator for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The maximum scale denominator, or undefined
 */
export declare const getStoreLayerMaxScale: (mapId: string, layerPath: string) => number | undefined;
/** Hook that returns the maximum scale denominator for a specific layer. */
export declare const useStoreLayerMaxScale: (layerPath: string) => number | undefined;
/**
 * Gets the maximum page size recorded for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The maximum page size, or undefined when unavailable
 */
export declare const getStoreLayerMaxPageSize: (mapId: string, layerPath: string) => number | undefined;
/** Hook that returns the maximum page size for a specific layer. */
export declare const useStoreLayerMaxPageSize: (layerPath: string) => number | undefined;
/**
 * Gets the maximum record count recorded for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The maximum record count, or undefined when unavailable
 */
export declare const getStoreLayerMaxRecordCount: (mapId: string, layerPath: string) => number | undefined;
/** Hook that returns the maximum record count for a specific layer. */
export declare const useStoreLayerMaxRecordCount: (layerPath: string) => number | undefined;
/**
 * Gets the total matching records reported or fully counted for a layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The matching count, or undefined when unavailable
 */
export declare const getStoreLayerTotalRecordsCount: (mapId: string, layerPath: string) => number | undefined;
/** Hook that returns the total matching records reported or fully counted. */
export declare const useStoreLayerTotalRecordsCount: (layerPath: string) => number | undefined;
/**
 * Gets how the total matching record count was obtained.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The count origin, or undefined when unavailable
 */
export declare const getStoreLayerTotalRecordsCountSource: (mapId: string, layerPath: string) => TypeLegendLayer["totalRecordsCountSource"];
/** Hook that returns how the total matching record count was obtained. */
export declare const useStoreLayerTotalRecordsCountSource: (layerPath: string) => import("../../../api/config/validation-classes/vector-layer-entry-config").TypeRecordsCountSource | undefined;
/**
 * Gets the vector loading strategy recorded for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The vector loading strategy, or undefined when unavailable
 */
export declare const getStoreLayerVectorStrategy: (mapId: string, layerPath: string) => VectorStrategy | undefined;
/** Hook that returns the vector loading strategy for a specific layer. */
export declare const useStoreLayerVectorStrategy: (layerPath: string) => VectorStrategy | undefined;
/**
 * Gets the data projection code for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The data projection code, or undefined
 */
export declare const getStoreLayerDataProjectionCode: (mapId: string, layerPath: string) => string | undefined;
/** Hook that returns the data projection code for a specific layer. */
export declare const useStoreLayerDataProjectionCode: (layerPath: string) => string | undefined;
/**
 * Gets the layer status for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer status, or undefined
 */
export declare const getStoreLayerStatus: (mapId: string, layerPath: string) => TypeLayerStatus | undefined;
/** Hook that returns the layer status for a specific layer. */
export declare const useStoreLayerStatus: (layerPath: string) => TypeLayerStatus | undefined;
/**
 * Gets the queryable state for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer queryable state, defaults to true
 */
export declare const getStoreLayerQueryable: (mapId: string, layerPath: string) => boolean;
/** Hook that returns the queryable state for a specific layer. */
export declare const useStoreLayerQueryable: (layerPath: string) => boolean | undefined;
/**
 * Gets the queryable source metadata state for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer queryable source metadata state, defaults to true
 */
export declare const getStoreLayerQueryableSource: (mapId: string, layerPath: string) => boolean;
/** Hook that returns the queryable source metadata state for a specific layer. */
export declare const useStoreLayerQueryableSource: (layerPath: string) => boolean | undefined;
/**
 * Hooks on the queryable states for multiple layer paths.
 *
 * @param layerPaths - The layer paths to check queryable state for
 * @returns A record mapping each layer path to its queryable state
 */
export declare const useStoreLayerQueryableByPaths: (layerPaths: string[]) => Record<string, boolean>;
/**
 * Gets the hoverable state for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer hoverable state, defaults to true
 */
export declare const getStoreLayerHoverable: (mapId: string, layerPath: string) => boolean;
/** Hook that returns the hoverable state for a specific layer. */
export declare const useStoreLayerHoverable: (layerPath: string) => boolean | undefined;
/**
 * Hook that returns a record of layer statuses for all layers.
 *
 * @returns A record of layer statuses keyed by layer path, defaulting to 'newInstance'
 */
export declare const useStoreLayerStatusSet: () => Record<string, TypeLayerStatus>;
/**
 * Gets the visible state for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer visible state, defaults to false
 */
export declare const getStoreLayerVisible: (mapId: string, layerPath: string) => boolean;
/**
 * Selects whether a layer is within its visible zoom range.
 *
 * @returns True if the layer is in visible range
 */
export declare const useStoreLayerVisible: (layerPath: string) => boolean | undefined;
/**
 * Hook that returns a record of layer visibility flags for all layers.
 *
 * @returns A record of visibility flags keyed by layer path, defaulting to false
 */
export declare const useStoreLayerVisibleSet: () => Record<string, boolean>;
/**
 * Returns the layer paths of all layers currently visible.
 *
 * @param mapId - The map identifier
 * @returns An array of layer paths that are currently visible
 */
export declare const getStoreLayerVisibleLayerPaths: (mapId: string) => string[];
/**
 * Selects whether any of the given layer paths are visible.
 *
 * A group layer is considered visible when at least one child layer is visible.
 *
 * @param layerPaths - The layer paths to check visibility for
 * @returns True if at least one layer is visible, false otherwise
 */
export declare const useStoreLayerArrayVisibility: (layerPaths: string[]) => boolean;
/**
 * Returns whether any parent of the given layer is hidden.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to check parent visibility for
 * @returns True if any parent layer is hidden
 */
export declare const getStoreLayerParentHidden: (mapId: string, layerPath: string) => boolean;
/**
 * Gets the InVisibleRange flag for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The InVisibleRange flag, or true if not defined
 */
export declare const getStoreLayerInVisibleRange: (mapId: string, layerPath: string) => boolean;
/**
 * Selects whether a layer is within its visible zoom range.
 *
 * @param layerPath - The layer path to check
 * @returns True if the layer is in visible range
 */
export declare const useStoreLayerInVisibleRange: (layerPath: string) => boolean | undefined;
/**
 * Returns the layer paths of all layers currently in their visible zoom range.
 *
 * @param mapId - The map identifier
 * @returns An array of layer paths that are in their visible zoom range
 */
export declare const getStoreLayerInVisibleRangeLayerPaths: (mapId: string) => string[];
/**
 * Selects whether all layers are visible (excluding errored layers).
 *
 * @returns True if all non-errored layers are visible
 */
export declare const useStoreLayerAllLayersVisibleToggle: () => boolean;
/**
 * Selects whether any legend layer is not in an error state.
 *
 * @returns True when the visibility toggle has a non-error layer to control
 */
export declare const useStoreLayerHasNonErrorLayersToggle: () => boolean;
/**
 * Returns whether a layer is effectively hidden on the map (parent hidden, out of range, or not visible).
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to check
 * @returns True if the layer is hidden on the map
 */
export declare const getStoreLayerIsHiddenOnMap: (mapId: string, layerPath: string) => boolean;
/**
 * Selects whether a layer is effectively hidden on the map.
 *
 * A layer is hidden if any parent is hidden, or if it is out of visible range, or if it is not visible.
 *
 * @param layerPath - The layer path to check
 * @returns True if the layer is hidden on the map
 */
export declare const useStoreLayerIsHiddenOnMap: (layerPath: string) => boolean;
/**
 * Selects the hidden-on-map state for all layers.
 *
 * @returns A record mapping each layer path to whether it is hidden on the map
 */
export declare const useStoreLayerIsHiddenOnMapSet: () => Record<string, boolean>;
/**
 * Selects whether any parent of the given layer is hidden.
 *
 * @param layerPath - The layer path to check parent visibility for
 * @returns True if any parent layer is hidden
 */
export declare const useStoreLayerIsParentHiddenOnMap: (layerPath: string) => boolean;
/**
 * Selects the parent-hidden state for all layers.
 *
 * @returns A record mapping each layer path to whether any of its parents are hidden
 */
export declare const useStoreLayerIsParentHiddenOnMapSet: () => Record<string, boolean>;
/**
 * Selects the in-visible-range state for all layers.
 *
 * Component panels use this to keep out-of-scale-range layers filtered out while still showing
 * visibility-toggle-hidden layers (which are in range) as a disabled "Hidden layers" group.
 *
 * @returns A record mapping each layer path to whether it is within its visible zoom range
 */
export declare const useStoreLayerInVisibleRangeSet: () => Record<string, boolean>;
/**
 * Selects the visible layer paths derived from legendLayers.
 *
 * @returns The array of visible layer paths
 */
export declare const useStoreLayerVisibleLayers: () => string[];
/**
 * Selects the layer paths that are either visible or in their visible zoom range.
 *
 * Used by data-table, details, geochart, and time-slider left panel components.
 *
 * @returns The deduplicated array of layer paths that are visible or in visible range
 */
export declare const useStoreLayerAllVisibleAndInRangeLayers: () => string[];
/**
 * Returns the legend collapsed state for all layers, defaulting to false if not found.
 *
 * @param mapId - The map identifier
 * @returns A record mapping each layer path to its collapsed state
 */
export declare const getStoreLayerLegendCollapsedSet: (mapId: string) => Record<string, boolean>;
/**
 * Returns the ordered layer info entries that have collapsible legends.
 *
 * @param mapId - The map identifier
 * @returns The layers with collapsible legends
 */
export declare const getStoreLayerLegendCollapsibleLayers: (mapId: string) => TypeLegendLayer[];
/**
 * Returns the legend collapsed state for a layer, defaulting to false if not found.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to check
 * @returns True if the layer legend is collapsed
 */
export declare const getStoreLayerLegendCollapsed: (mapId: string, layerPath: string) => boolean;
/**
 * Selects the legend collapsed state for a given layer.
 *
 * @param layerPath - The layer path to check
 * @returns True if the layer legend is collapsed
 */
export declare const useStoreLayerLegendCollapsed: (layerPath: string) => boolean | undefined;
/**
 * Gets the legend query status for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer legend query status, defaults to undefined
 */
export declare const getStoreLayerLegendQueryStatus: (mapId: string, layerPath: string) => LegendQueryStatus | undefined;
/** Hook that returns the legend query status for a specific layer. */
export declare const useStoreLayerLegendQueryStatus: (layerPath: string) => LegendQueryStatus | undefined;
/**
 * Gets the legend schema tag for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer legend schema tag, defaults to undefined
 */
export declare const getStoreLayerLegendSchemaTag: (mapId: string, layerPath: string) => TypeGeoviewLayerType | undefined;
/** Hook that returns the legend schema tag for a specific layer. */
export declare const useStoreLayerLegendSchemaTag: (layerPath: string) => TypeGeoviewLayerType | undefined;
/**
 * Gets the legend style config for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer legend style config, defaults to undefined
 */
export declare const getStoreLayerStyleConfig: (mapId: string, layerPath: string) => TypeLayerStyleConfig | undefined;
/** Hook that returns the style configuration for a specific layer. */
export declare const useStoreLayerStyleConfig: (layerPath: string) => Partial<Record<"Point" | "MultiPoint" | "LineString" | "MultiLineString" | "Polygon" | "MultiPolygon" | "GeometryCollection", import("@/api/types/map-schema-types").TypeLayerStyleSettings>> | undefined;
/**
 * Gets the legend icons for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer legend icons, defaults to undefined
 */
export declare const getStoreLayerIcons: (mapId: string, layerPath: string) => TypeLegendLayerItem[] | undefined;
/** Hook that returns the legend icons for a specific layer. */
export declare const useStoreLayerIcons: (layerPath: string) => TypeLegendLayerItem[] | undefined;
/**
 * Gets the legend items for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer legend items, defaults to undefined
 */
export declare const getStoreLayerItems: (mapId: string, layerPath: string) => TypeLegendItem[] | undefined;
/** Hook that returns the legend items for a specific layer. */
export declare const useStoreLayerItems: (layerPath: string) => TypeLegendItem[] | undefined;
/**
 * Selects whether all collapsible layer legends are collapsed.
 *
 * Non-collapsible leaf layers are considered inherently collapsed (nothing to expand),
 * so they do not prevent this from returning true.
 *
 * @returns True if all collapsible legends are collapsed, or if there are no collapsible layers
 */
export declare const useStoreLayerAllLayersCollapsedToggle: () => boolean;
/**
 * Selects whether there are any layers with collapsible legends.
 *
 * @returns True if at least one layer has a collapsible legend
 */
export declare const useStoreLayerHasCollapsibleLayersToggle: () => boolean;
/**
 * Gets the WMS style for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The WMS style name, or undefined
 */
export declare const getStoreLayerWmsStyle: (mapId: string, layerPath: string) => string | undefined;
/** Hook that returns the WMS style for a specific layer. */
export declare const useStoreLayerWmsStyle: (layerPath: string) => string | undefined;
/**
 * Gets the available WMS styles metadata for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The WMS styles metadata, or undefined
 */
export declare const getStoreLayerWmsStyles: (mapId: string, layerPath: string) => TypeMetadataWMSCapabilityLayerStyle[] | undefined;
/** Hook that returns the available WMS styles metadata for a specific layer. */
export declare const useStoreLayerWmsStyles: (layerPath: string) => TypeMetadataWMSCapabilityLayerStyle[] | undefined;
/**
 * Gets the OGC Version for a OGC (WMS/WMTS/WFS) layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The OGC version, or undefined
 */
export declare const getStoreLayerOgcVersion: (mapId: string, layerPath: string) => string | undefined;
/** Hook that returns the OGC version for a specific layer. */
export declare const useStoreLayerOgcVersion: (layerPath: string) => string | undefined;
/**
 * Gets the mosaic rule for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The mosaic rule, or undefined
 */
export declare const getStoreLayerMosaicRule: (mapId: string, layerPath: string) => TypeMosaicRule | undefined;
/** Hook that returns the mosaic rule for a specific layer. */
export declare const useStoreLayerMosaicRule: (layerPath: string) => TypeMosaicRule | undefined;
/**
 * Gets the raster function for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The raster function name, or undefined
 */
export declare const getStoreLayerRasterFunction: (mapId: string, layerPath: string) => string | undefined;
/** Hook that returns the raster function for a specific layer. */
export declare const useStoreLayerRasterFunction: (layerPath: string) => string | undefined;
/**
 * Gets the raster function infos for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The raster function infos, or undefined
 */
export declare const getStoreLayerRasterFunctionInfos: (mapId: string, layerPath: string) => TypeMetadataEsriRasterFunctionInfos[] | undefined;
/** Hook that returns the raster function infos for a specific layer. */
export declare const useStoreLayerRasterFunctionInfos: (layerPath: string) => TypeMetadataEsriRasterFunctionInfos[] | undefined;
/**
 * Gets the allowed mosaic methods for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The allowed mosaic methods, or undefined
 */
export declare const getStoreLayerAllowedMosaicMethods: (mapId: string, layerPath: string) => TypeMosaicMethod[] | undefined;
/** Hook that returns the allowed mosaic methods for a specific layer. */
export declare const useStoreLayerAllowedMosaicMethods: (layerPath: string) => TypeMosaicMethod[] | undefined;
/**
 * Gets the time dimension for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The time dimension, or undefined
 */
export declare const getStoreLayerTimeDimension: (mapId: string, layerPath: string) => TimeDimension | undefined;
/** Hook that returns the time dimension for a specific layer. */
export declare const useStoreLayerTimeDimension: (layerPath: string) => TimeDimension | undefined;
/**
 * Gets the available style settings for a layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path
 * @returns Array of available style setting types
 */
export declare const getStoreLayerStyleSettings: (mapId: string, layerPath: string) => string[];
/**
 * Gets a specific legend item by name for a layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @param name - The legend item name to find
 * @returns The matching legend item, or undefined
 */
export declare const getStoreLayerItemVisibility: (mapId: string, layerPath: string, name: string) => TypeLegendItem | undefined;
/** Hook that returns the EPSG:4326 bounds for a specific layer. */
export declare const useStoreLayerBounds4326: (layerPath: string) => Extent | undefined;
/** Hook that returns whether toggling is allowed for a specific layer. */
export declare const useStoreLayerCanToggle: (layerPath: string) => boolean | undefined;
/**
 * Selects whether all sublayers of a layer are visible.
 *
 * Reads from layerState children tree and each layer's visible property.
 *
 * @param layerPath - The layer path to check
 * @returns True if all children and descendants are visible
 */
export declare const useStoreLayerAllChildrenVisible: (layerPath: string) => boolean;
/**
 * Selects the child layer paths for a specific layer.
 *
 * Uses useStableSelector with shallowObjectEqual so the component only re-renders
 * when children are added, removed, or reordered â€” not when a descendant's property changes.
 *
 * @param layerPath - The layer path to look up
 * @returns The child layer paths, or undefined if no children exist
 */
export declare const useStoreLayerChildPaths: (layerPath: string) => string[] | undefined;
/**
 * Selects whether any layer in the subtree (including the layer itself) has visibility disabled.
 *
 * @param layerPath - The layer path to check
 * @returns True if any node in the subtree has controls.visibility === false
 */
export declare const useStoreLayerHasDisabledVisibility: (layerPath: string) => boolean;
/**
 * Gets the controls configuration for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The layer controls configuration, or undefined if not found
 */
export declare const getStoreLayerControls: (mapId: string, layerPath: string) => TypeLayerControls | undefined;
/** Hook that returns the controls configuration for a specific layer. */
export declare const useStoreLayerControls: (layerPath: string) => TypeLayerControls | undefined;
/** Hook that returns the deletion start time for a specific layer. */
export declare const useStoreLayerDeletionStartTime: (layerPath: string) => number | undefined;
/** Hook that returns the entry type for a specific layer. */
export declare const useStoreLayerEntryType: (layerPath: string) => import("@/api/types/layer-schema-types").TypeLayerEntryType | undefined;
/** Hook that returns if the layer has text. */
export declare const useStoreLayerHasText: (layerPath: string) => boolean | undefined;
/** Hook that returns the layer filter for a specific layer. */
export declare const useStoreLayerFilter: (layerPath: string) => string | undefined;
/** Hook that returns the layer filter class for a specific layer. */
export declare const useStoreLayerFilterClass: (layerPath: string) => string | undefined;
/** Hook that returns the schema tag for a specific layer. */
export declare const useStoreLayerSchemaTag: (layerPath: string) => TypeGeoviewLayerType | undefined;
/** Hook that returns the text visibility for a specific layer. */
export declare const useStoreLayerTextVisibility: (layerPath: string) => boolean | undefined;
/** Hook that returns the layer attribution for a specific layer. */
export declare const useStoreLayerAttribution: (layerPath: string) => string[] | undefined;
/** Hook that returns the layer opacity for a specific layer. */
export declare const useStoreLayerOpacity: (layerPath: string) => number | undefined;
/** Hook that returns the max opacity inherited from parent for a specific layer. */
export declare const useStoreLayerOpacityMaxFromParent: (layerPath: string) => number | undefined;
/** Hook that returns the URL for a specific layer. */
export declare const useStoreLayerUrl: (layerPath: string) => string | undefined;
/** Hook that returns the layer name for a specific layer. */
export declare const useStoreLayerName: (layerPath: string) => string | undefined;
/** Hook that returns the vector time field for a specific layer with temporal data associated with a WMS layer. */
export declare const useStoreLayerVectorTimeField: (layerPath: string) => string | undefined;
/**
 * Hook that returns a record of layer names for all layers.
 *
 * @returns A record of layer names keyed by layer path
 */
export declare const useStoreLayerNameSet: () => Record<string, string>;
/**
 * Hook that returns the icon set (image URLs) for a specific layer.
 *
 * For WMS layers, returns canvas icon images; for other types, returns item icons.
 *
 * @param layerPath - The layer path to get icons for
 * @returns An array of icon image strings
 */
export declare const useStoreLayerIconLayerSet: (layerPath: string) => string[];
/**
 * React hook that returns if the temporal mode of the dates for the layer.
 *
 * @param layerPath - Unique path identifying the layer in the legend state
 * @returns The temporal mode of the dates for the layer. Default: DateMgt.DEFAULT_TEMPORAL_MODE
 */
export declare const useStoreLayerDateTemporalMode: (layerPath: string | undefined) => TemporalMode;
/**
 * React hook that returns if the temporal modes for the layers.
 *
 * @returns The temporal mode of the dates for the layer
 */
export declare const useStoreLayerDateTemporalModeSet: () => Record<string, TemporalMode>;
/**
 * Gets the display date format for a specific layer.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to look up
 * @returns The display date format, or undefined
 */
export declare const getStoreLayerDisplayDateFormat: (mapId: string, layerPath: string) => TypeDisplayDateFormat | undefined;
/**
 * React hook that returns the display date format for a specific layer.
 *
 * The hook first attempts to resolve a layer-specific display date format
 * using the provided layer path. If the layer does not define its own
 * display date format (or cannot be found), the application-wide display
 * date format for the current map is returned as a fallback.
 *
 * @param layerPath - Unique path identifying the layer in the legend state
 * @returns The display date format to use for the layer, falling back to the
 * application's default display date format when none is defined.
 */
export declare const useStoreLayerDisplayDateFormat: (layerPath: string | undefined) => TypeDisplayDateFormat;
/**
 * React hook that returns if the display date formats for the layers.
 *
 * @returns The display date format of the dates for the layer
 */
export declare const useStoreLayerDisplayDateFormatSet: () => Record<string, TypeDisplayDateFormat>;
/**
 * React hook that returns the display date format for a specific layer.
 *
 * The hook first attempts to resolve a layer-specific display date format
 * using the provided layer path. If the layer does not define its own
 * display date format (or cannot be found), the application-wide display
 * date format for the current map is returned as a fallback.
 *
 * @param layerPath - Unique path identifying the layer in the legend state
 * @returns The display date format to use for the layer, falling back to the
 * application's default display date format when none is defined.
 */
export declare const useStoreLayerDisplayDateFormatShort: (layerPath: string | undefined) => TypeDisplayDateFormat;
/**
 * React hook that returns the display date timezone for a specific layer.
 *
 * The hook first attempts to resolve a layer-specific display date timezone
 * using the provided layer path. If the layer does not define its own
 * display date timezone (or cannot be found), the application-wide display
 * date timezone for the current map is returned as a fallback.
 *
 * @param layerPath - Unique path identifying the layer in the legend state
 * @returns The display date timezone to use for the layer, falling back to the
 * application's default display date timezone when none is defined.
 */
export declare const useStoreLayerDisplayDateTimezone: (layerPath: string | undefined) => TimeIANA;
/**
 * React hook that returns if the display date timezones for the layers.
 *
 * @returns The display date timezone of the dates for the layer
 */
export declare const useStoreLayerDisplayDateTimezoneSet: () => Record<string, TimeIANA>;
/**
 * Hook that returns the available style settings for a layer.
 *
 * @param layerPath - The layer path to get settings for
 * @returns Array of available style setting types
 */
export declare const useStoreLayerStyleSettings: (layerPath: string) => string[];
/**
 * Selects the URL used to retrieve a layer's vector structure.
 *
 * @param layerPath - The layer path to look up
 * @returns The vector structure URL, or undefined if the layer or URL is unavailable
 */
export declare const useStoreLayerVectorStructureFullUrl: (layerPath: string | undefined) => string | undefined;
/**
 * Selects the WMS GetStyles request URL recorded for a layer.
 *
 * @param layerPath - The layer path to look up
 * @returns The WMS GetStyles URL, or undefined if the layer or URL is unavailable
 */
export declare const useStoreLayerWMSGetStylesFullUrl: (layerPath: string | undefined) => string | undefined;
/**
 * Sets the layers panel display state in the store.
 *
 * @param mapId - The map identifier
 * @param displayState - The display state to set
 */
export declare const setStoreLayerDisplayState: (mapId: string, displayState: TypeLayersViewDisplayState) => void;
/**
 * Sets the status for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param layerStatus - The new layer status
 */
export declare const setStoreLayerStatus: (mapId: string, layerPath: string, layerStatus: TypeLayerStatus) => void;
/**
 * Updates the matching count and its origin after a layer loading state change.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param totalRecordsCount - The matching count, or undefined when unavailable
 * @param totalRecordsCountSource - How the count was obtained, or undefined when unavailable
 */
export declare const setStoreLayerTotalRecordsCount: (mapId: string, layerPath: string, totalRecordsCount: number | undefined, totalRecordsCountSource: TypeLegendLayer["totalRecordsCountSource"]) => void;
/**
 * Sets the layer name of the layer and its children in the store.
 *
 * @param mapId - The ID of the map
 * @param layerPath - The layer path of the layer to change
 * @param layerName - The layer name to set
 */
export declare const setStoreLayerName: (mapId: string, layerPath: string, layerName: string | undefined) => void;
/**
 * Sets the queryable flag for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param queryable - Whether the layer should be queryable
 */
export declare const setStoreLayerQueryable: (mapId: string, layerPath: string, queryable: boolean) => void;
/**
 * Sets the hoverable flag for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param hoverable - Whether the layer should be hoverable
 */
export declare const setStoreLayerHoverable: (mapId: string, layerPath: string, hoverable: boolean) => void;
/**
 * Sets the bounds for a specific layer in the store.
 *
 * Also computes and stores the EPSG:4326 projected bounds.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param bounds - The new bounds extent, or undefined to clear
 * @param bounds4326 - The new bounds extent in 4326, or undefined to clear
 */
export declare const setStoreLayerBounds: (mapId: string, layerPath: string, bounds: Extent | undefined, bounds4326: Extent | undefined) => void;
/**
 * Sets the visibility of a specific legend item and updates the class filter.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path containing the item
 * @param item - The legend item to update (mutated in place)
 * @param visibility - The new visibility state
 * @param classFilter - Optional class filter string to apply
 */
export declare const setStoreLayerItemVisibility: (mapId: string, layerPath: string, item: TypeLegendItem, visibility: boolean, classFilter: string | undefined) => void;
/**
 * Sets the class filter query string of a specific legend item and updates the class filter.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path containing the item
 * @param classFilter - Optional class filter string to apply
 */
export declare const setStoreLayerClassFilter: (mapId: string, layerPath: string, classFilter: string | undefined) => void;
/**
 * Sets the opacity for a specific layer and propagates it to children.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param opacity - The opacity value (0 - 1)
 */
export declare const setStoreLayerOpacity: (mapId: string, layerPath: string, opacity: number) => void;
/**
 * Sets the highlighted layer path in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to highlight
 */
export declare const setStoreLayerHighlightedLayer: (mapId: string, layerPath: string) => void;
/**
 * Sets the visibility of a layer in the store.
 *
 * @param mapId - The ID of the map
 * @param layerPath - The layer path of the layer to change
 * @param visible - The visible state to set
 */
export declare const setStoreLayerVisibility: (mapId: string, layerPath: string, visible: boolean) => void;
/**
 * Sets the visibility range state for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The unique layer path identifier
 * @param inVisibleRange - Whether the layer is within its visible zoom range
 */
export declare const setStoreLayerInVisibleRange: (mapId: string, layerPath: string, inVisibleRange: boolean) => void;
/**
 * Sets the legend collapsed state for a layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param legendCollapsed - Whether the legend should be collapsed
 */
export declare const setStoreLayerLegendCollapsed: (mapId: string, layerPath: string, legendCollapsed: boolean) => void;
/**
 * Sets the legend collapsed state for all layers in the store.
 *
 * @param mapId - The map identifier
 * @param newCollapsed - Whether all legends should be collapsed
 */
export declare const setStoreLayerAllMapLayerCollapsed: (mapId: string, newCollapsed: boolean) => void;
/**
 * Sets the display date format for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param displayDateFormat - The display date format to set
 */
export declare const setStoreLayerDisplayDateFormat: (mapId: string, layerPath: string, displayDateFormat: TypeDisplayDateFormat) => void;
/**
 * Sets the short display date format for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param displayDateFormat - The short display date format to set
 */
export declare const setStoreLayerDisplayDateFormatShort: (mapId: string, layerPath: string, displayDateFormat: TypeDisplayDateFormat) => void;
/**
 * Sets the date temporal mode for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param temporalMode - The temporal mode to set
 */
export declare const setStoreLayerDateTemporal: (mapId: string, layerPath: string, temporalMode: TemporalMode) => void;
/**
 * Sets the mosaic rule for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param mosaicRule - The mosaic rule to set, or undefined to clear
 */
export declare const setStoreLayerMosaicRule: (mapId: string, layerPath: string, mosaicRule: TypeMosaicRule | undefined) => void;
/**
 * Sets the raster function for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param rasterFunctionId - The raster function id to set, or undefined to clear
 */
export declare const setStoreLayerRasterFunction: (mapId: string, layerPath: string, rasterFunctionId: string | undefined) => void;
/**
 * Sets the WMS style for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param wmsStyleName - The WMS style name to set, or undefined to clear
 */
export declare const setStoreLayerWmsStyle: (mapId: string, layerPath: string, wmsStyleName: string | undefined) => void;
/**
 * Sets the Text Visibility for a specific layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param textVisible - Whether the text is visible
 */
export declare const setStoreLayerTextVisibility: (mapId: string, layerPath: string, textVisible: boolean) => void;
/**
 * Sets the selected layer path in the layers tab.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to select, or undefined to clear the selection
 */
export declare const setStoreLayerSelectedLayersTabLayer: (mapId: string, layerPath: string | undefined) => void;
/**
 * Reorders the legend layers based on the map's ordered layer info.
 *
 * @param mapId - The map identifier
 */
export declare const setStoreReorderLegendLayers: (mapId: string) => void;
/**
 * Sets whether layers are currently loading in the store.
 *
 * @param mapId - The map identifier
 * @param areLoading - Whether layers are loading
 */
export declare const setStoreLayersAreLoading: (mapId: string, areLoading: boolean) => void;
/**
 * Sets the legend query status and associated legend data for a specific layer.
 *
 * Updates the layer's `legendQueryStatus`, `legendSchemaTag`, `styleConfig`, `icons`, and `items` in one
 * atomic mutation. Icons and items default to empty arrays when not provided.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param legendQueryStatus - The new legend query status
 * @param legendSchemaTag - Optional GeoView layer type tag describing the legend schema
 * @param styleConfig - Optional layer style configuration to associate with the legend
 * @param icons - Optional legend icon images to associate with the layer
 * @param items - Optional legend items to associate with the layer
 */
export declare const setStoreLegendQueryStatus: (mapId: string, layerPath: string, legendQueryStatus: LegendQueryStatus, legendSchemaTag: TypeGeoviewLayerType | undefined, styleConfig: TypeLayerStyleConfig | undefined, icons: TypeLegendLayerItem[] | undefined, items: TypeLegendItem[] | undefined) => void;
/**
 * Deletes a layer from the legend layers in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to remove
 */
export declare const deleteStoreLayerFromLegendLayers: (mapId: string, layerPath: string) => void;
/**
 * Sets the deletion start time for a layer in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to update
 * @param startTime - The deletion start timestamp, or undefined to clear
 */
export declare const setStoreLayerDeletionStartTime: (mapId: string, layerPath: string, startTime: number | undefined) => void;
/**
 * Temporary method to set the legend layers directly in the store, used for the moment to set the
 * legend layers with the data from the query result of the legend.
 *
 * This method should be used with caution and only in specific cases, as it bypasses the usual
 * state update patterns and may lead to unintended side effects if not used properly.
 *
 * @param mapId - The map identifier
 * @param legendLayers - The legend layers to set
 * @deprecated Try to use another more direct method to update the store
 */
export declare const setStoreLegendLayersDirectly: (mapId: string, legendLayers: TypeLegendLayer[]) => void;
/**
 * Sets the ordered layers directly in the store.
 *
 * @param mapId - The map identifier
 * @param layerPaths - The ordered layer paths to set
 */
export declare const setStoreLayerOrderedLayers: (mapId: string, layerPaths: string[]) => void;
/**
 * Adds an initial filter for a layer path in the store.
 *
 * @param mapId - The map identifier
 * @param layerPath - The layer path to set the filter for
 * @param filter - The filter string to add
 */
export declare const addStoreLayerInitialFilter: (mapId: string, layerPath: string, filter: string) => void;
/**
 * Represents legend result info for a layer including status and legend data.
 */
export type TypeLegendResultInfo = {
    /** The current status of the layer. */
    layerStatus: TypeLayerStatus;
    /** The current legend query status. */
    legendQueryStatus: LegendQueryStatus;
    /** The legend data, or undefined if not yet loaded. */
    data: TypeLegend | undefined;
};
/** The possible states of a legend query. */
export type LegendQueryStatus = 'init' | 'querying' | 'queried' | 'error';
/** A legend result set entry combining result set metadata with legend result info. */
export type TypeLegendResultSetEntry = TypeResultSetEntry & TypeLegendResultInfo;
/** A full result set of legend entries for all layers. */
export type TypeLegendResultSet = TypeResultSet<TypeLegendResultSetEntry>;
//# sourceMappingURL=layer-state.d.ts.map