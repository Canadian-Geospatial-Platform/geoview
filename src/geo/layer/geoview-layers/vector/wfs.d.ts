import type { Feature } from 'ol';
import type { ReadOptions } from 'ol/format/Feature';
import type { Options as SourceOptions } from 'ol/source/Vector';
import type { Projection as OLProjection } from 'ol/proj';
import { AbstractGeoViewVector } from '@/geo/layer/geoview-layers/vector/abstract-geoview-vector';
import type { DisplayDateMode, TypeOutfields, TypeOutfieldsType } from '@/api/types/map-schema-types';
import type { TypeGeoviewLayerConfig, TypeMetadataWFSCapabilities, VectorStrategy } from '@/api/types/layer-schema-types';
import { CONST_LAYER_TYPES } from '@/api/types/layer-schema-types';
import { OgcWfsLayerEntryConfig } from '@/api/config/validation-classes/vector-validation-classes/wfs-layer-entry-config';
import type { VectorLayerEntryConfig } from '@/api/config/validation-classes/vector-layer-entry-config';
import type { ConfigBaseClass, TypeLayerEntryShell } from '@/api/config/validation-classes/config-base-class';
import { GVWFS } from '@/geo/layer/gv-layers/vector/gv-wfs';
import { type FetchWithProxyResult, type SourceFeaturesInfo } from '@/geo/utils/utilities';
export interface TypeWFSLayerConfig extends Omit<TypeGeoviewLayerConfig, 'geoviewLayerType'> {
    geoviewLayerType: typeof CONST_LAYER_TYPES.WFS;
    fetchStylesOnWMS?: boolean;
    listOfLayerEntryConfig: OgcWfsLayerEntryConfig[];
}
/**
 * A class to add WFS layer.
 */
export declare class WFS extends AbstractGeoViewVector {
    #private;
    /**
     * Constructs a WFS Layer configuration processor.
     *
     * @param layerConfig - The layer configuration
     */
    constructor(layerConfig: TypeWFSLayerConfig);
    /**
     * Overrides the parent class's getter to provide a more specific return type (covariant return).
     *
     * @returns The strongly-typed layer configuration specific to this layer
     */
    getGeoviewLayerConfig(): TypeWFSLayerConfig;
    /**
     * Overrides the parent class's getter to provide a more specific return type (covariant return).
     *
     * @returns The strongly-typed metadata specific to this layer
     */
    getMetadata(): TypeMetadataWFSCapabilities | undefined;
    /**
     * Overrides the way the metadata is fetched.
     *
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the fetched metadata and proxy information
     * @throws {LayerServiceMetadataUnableToFetchError} When the metadata fetch fails (network, proxy, or HTTP error)
     * @throws {LayerNoCapabilitiesError} When the metadata is empty (no Capabilities)
     */
    protected onFetchServiceMetadata(abortSignal?: AbortSignal): Promise<FetchWithProxyResult<unknown>>;
    /**
     * Overrides the way a geoview layer config initializes its layer entries.
     *
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves once the layer entries have been initialized
     * @throws {GeoViewError} When LAYERS is empty or contains an unadvertised identifier
     * @throws {LayerServiceMetadataUnableToFetchError} When the metadata fetch fails or contains an error
     * @throws {LayerNoCapabilitiesError} When the metadata is empty (no Capabilities)
     */
    protected onInitLayerEntries(abortSignal?: AbortSignal): Promise<TypeGeoviewLayerConfig>;
    /**
     * Overrides the validation of a layer entry config.
     *
     * @param layerConfig - The layer entry config to validate
     */
    protected onValidateLayerEntryConfig(layerConfig: ConfigBaseClass): void;
    /**
     * Overrides the way the layer metadata is processed.
     *
     * DescribeFeatureType requests first use the service default, then try advertised output formats if needed.
     *
     * @param layerConfig - The layer entry configuration to process
     * @param displayDateMode - The display date mode to use for processing time dimensions in the metadata
     * @param mapProjection - Optional map projection
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves once the layer entry configuration has gotten its metadata processed
     * @throws {LayerDataAccessPathMandatoryError} When the Data Access Path was undefined, likely because initDataAccessPath wasn't called
     * @throws {RequestTimeoutError} When the DescribeFeatureType request exceeds the timeout duration
     * @throws {RequestAbortedError} When the DescribeFeatureType request is aborted
     * @throws {ResponseError} When all output format attempts return unsuccessful HTTP responses
     * @throws {ResponseEmptyError} When all output format attempts return empty responses
     * @throws {NetworkError} When the DescribeFeatureType request encounters a network error
     */
    protected onProcessLayerMetadata(layerConfig: VectorLayerEntryConfig, displayDateMode: DisplayDateMode, mapProjection?: OLProjection, abortSignal?: AbortSignal): Promise<VectorLayerEntryConfig>;
    /**
     * Overrides the loading of the vector features for the layer by fetching WFS data and converting it
     * into OpenLayers {@link Feature} feature instances.
     *
     * @param layerConfig - The configuration object for the vector layer, containing source and data access information
     * @param sourceOptions - The OpenLayers vector source options associated with the layer
     * @param readOptions - Options controlling how features are read, including the target `featureProjection`
     * @returns A promise that resolves to an array of OpenLayers features
     */
    protected onCreateVectorSourceLoadFeatures(layerConfig: VectorLayerEntryConfig, _sourceOptions: SourceOptions<Feature>, readOptions: ReadOptions): Promise<SourceFeaturesInfo>;
    /**
     * Overrides the creation of the GV Layer.
     *
     * @param layerConfig - The layer entry configuration
     * @returns The GV Layer
     */
    protected onCreateGVLayer(layerConfig: OgcWfsLayerEntryConfig): GVWFS;
    /**
     * Creates a configuration object for an WFS Feature layer.
     *
     * This function constructs a `TypeWFSLayerConfig` object that describes an WFS Feature layer
     * and its associated entry configurations based on the provided parameters.
     *
     * @param geoviewLayerId - A unique identifier for the GeoView layer
     * @param geoviewLayerName - The display name of the GeoView layer
     * @param metadataAccessPath - The full service URL to the layer endpoint
     * @param isTimeAware - Indicates whether the layer supports time-based filtering
     * @param strategy - Indicates the strategy to use to fetch vector data
     * @param layerEntries - An array of layer entries objects to be included in the configuration
     * @returns The constructed configuration object for the WFS Feature layer
     */
    static createGeoviewLayerConfig(geoviewLayerId: string, geoviewLayerName: string | undefined, metadataAccessPath: string, isTimeAware: boolean | undefined, strategy: VectorStrategy, layerEntries: TypeLayerEntryShell[]): TypeWFSLayerConfig;
    /**
     * Initializes a GeoView layer configuration for a WFS layer.
     *
     * This method creates a basic TypeGeoviewLayerConfig using the provided
     * ID, name, and metadata access path URL. It then initializes the layer entries by calling
     * `initGeoViewLayerEntries`, which may involve fetching metadata or sublayer info.
     *
     * @param geoviewLayerId - A unique identifier for the layer
     * @param geoviewLayerName - The display name of the layer
     * @param metadataAccessPath - The full service URL to the layer endpoint
     * @param isTimeAware - Optional to indicates whether the layer supports time-based filtering
     * @returns A promise that resolves to an initialized GeoView layer configuration with layer entries
     */
    static initGeoviewLayerConfig(geoviewLayerId: string, geoviewLayerName: string, metadataAccessPath: string, isTimeAware?: boolean): Promise<TypeGeoviewLayerConfig>;
    /**
     * Initializes the layer metadata for a WFS layer entry configuration based on the provided feature type properties.
     *
     * This method processes the list of feature type properties obtained from a DescribeFeatureType response, identifies geometry fields,
     * and sets the appropriate metadata on the layer configuration.
     *
     * @param layerConfig - The vector layer entry to configure
     * @param fields - An array of field names and its aliases
     */
    static initLayerMetadata(layerConfig: OgcWfsLayerEntryConfig, fields: TypeOutfields[] | undefined): void;
    /**
     * Processes a WFS (Web Feature Service) GeoviewLayerConfig and returns a promise
     * that resolves to an array of `ConfigBaseClass` layer entry configurations.
     *
     * This method:
     * 1. Creates a Geoview layer configuration using the provided parameters.
     * 2. Instantiates a layer with that configuration.
     * 3. Processes the layer configuration and returns the result.
     *
     * @param geoviewLayerId - The unique identifier for the GeoView layer
     * @param geoviewLayerName - The display name for the GeoView layer
     * @param url - The URL of the service endpoint
     * @param configProxyUrl - Proxy URL to use when necessary
     * @param layerEntries - An array of layer entry shells to include in the configuration
     * @param isTimeAware - Indicates if the layer is time aware
     * @param vectorStrategy - The strategy to use for fetching vector data
     * @param fetchStylesOnWMS - Indicates whether to fetch styles from WMS
     * @returns A promise that resolves to an array of layer configurations
     * @throws {LayerServiceMetadataUnableToFetchError} When WFS service metadata cannot be fetched
     * @throws {LayerNoCapabilitiesError} When the WFS capabilities response is empty
     * @throws {LayerServiceMetadataEmptyError} When the WFS service metadata is incomplete
     * @throws {LayerEntryConfigLayerIdNotFoundError} When a configured feature type is not found
     * @throws {LayerDataAccessPathMandatoryError} When a layer data access path is not configured
     * @throws {RequestTimeoutError} When a DescribeFeatureType request exceeds the timeout duration
     * @throws {RequestAbortedError} When a DescribeFeatureType request is aborted
     * @throws {ResponseError} When a DescribeFeatureType response is not successful
     * @throws {ResponseEmptyError} When a DescribeFeatureType response is empty
     * @throws {NetworkError} When a DescribeFeatureType request encounters a network error
     * @throws {LayerEntryConfigEmptyLayerGroupError} When an empty layer group prevents the root layer from being created
     * @throws {LayerEntryConfigUnableToCreateGroupLayerError} When a layer group cannot be created
     * @throws {AggregateError} When multiple layer entries fail to process
     */
    static processGeoviewLayerConfig(geoviewLayerId: string, geoviewLayerName: string, url: string, configProxyUrl: string | undefined, layerEntries: TypeLayerEntryShell[], isTimeAware: boolean, vectorStrategy: VectorStrategy, fetchStylesOnWMS: boolean): Promise<ConfigBaseClass[]>;
    /**
     * Fetches the metadata for a typical WFS class.
     *
     * @param url - The url to query the metadata from
     * @param configProxyUrl - Proxy URL to use when necessary
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the parsed WFS metadata and proxy information
     * @throws {RequestTimeoutError} When the request exceeds the timeout duration
     * @throws {RequestAbortedError} When the request was aborted by the caller's signal
     * @throws {ResponseError} When the response is not OK (non-2xx)
     * @throws {ResponseEmptyError} When the JSON response is empty
     * @throws {NetworkError} When a network issue happened
     */
    static fetchMetadata(url: string, configProxyUrl: string | undefined, abortSignal?: AbortSignal): Promise<FetchWithProxyResult<TypeMetadataWFSCapabilities>>;
    /**
     * Determines the simplified data type of a specified field from a WFS layer configuration.
     *
     * Extracts the field definition from the layer's metadata, interprets its WFS type
     * (e.g., `xsd:int`, `xsd:date`), and maps it to a normalized internal type
     * (`'string'`, `'number'`, `'date'`, or `'dateTime'`).
     *
     * @param fieldName - The name of the field whose type should be retrieved
     * @param layerConfig - The WFS layer configuration containing metadata definitions
     * @returns The normalized field type (`'string'`, `'number'`, `'date'`, or `'dateTime'`)
     */
    static getFieldType(fieldName: string, layerConfig: OgcWfsLayerEntryConfig): TypeOutfieldsType;
    /**
     * Generic format fallback strategy: tries the preferred format first, then falls back to no specific format.
     * Accepts custom parse functions while retaining a common parsed WFS feature-page shape for paging.
     *
     * @param layerConfig - The WFS layer entry configuration
     * @param queryFnJSON - A function that receives a URL and optional request settings and queries the response as JSON
     * @param queryFnFallback - A function that receives a URL and optional request settings and queries the response as text
     * @param bboxExtent - Optional bbox extent string (e.g., 'minx,miny,maxx,maxy,EPSG:3978')
     * @param outfields - Optional list of fields to return (propertyName parameter)
     * @param filter - Optional OGC XML filter string
     * @param srsName - Optional output projection code (e.g., 'EPSG:3857')
     * @param onPage - Optional loading observer; undefined starts a new format attempt
     * @returns A promise that resolves with all parsed features and their source projection
     * @throws {ResponseError} When GetFeature requests remain too long and no POST fallback succeeds
     * @throws {LayerInvalidFeatureInfoFormatWFSError} When no format produces usable results
     * @throws {LayerTooManyFeatures} When an all-features request exceeds the feature limit
     * @throws {LayerTooManyFeaturesInBBOX} When a BBOX request exceeds the feature limit
     */
    static fetchWithFormatFallback(layerConfig: OgcWfsLayerEntryConfig, queryFnJSON: (url: string, requestInit?: RequestInit) => Promise<TypeWFSFeaturePage>, queryFnFallback: (url: string, requestInit?: RequestInit) => Promise<TypeWFSFeaturePage>, outfields: TypeOutfields[] | undefined, bboxExtent: string | undefined, filter: string | undefined, srsName: string | undefined, onPage?: (page: TypeWFSFeaturePage | undefined) => void): Promise<TypeWFSFeaturePage>;
    /**
     * Reads WFS result paging counts from a JSON or XML feature collection.
     *
     * @param responseData - The raw WFS response
     * @returns The numeric matched and returned counts, when provided by the service
     */
    static readWFSPageMetadata(responseData: unknown): TypeWFSPageMetadata;
}
/** Numeric result counts advertised by a WFS feature collection. */
export type TypeWFSPageMetadata = {
    /** Total matching features, when the service reports a numeric total. */
    numberMatched?: number;
    /** Features returned in this response page, when reported. */
    numberReturned?: number;
};
/** Parsed WFS features and the response counts needed to detect a capped result. */
export type TypeWFSFeaturePage = SourceFeaturesInfo & TypeWFSPageMetadata;
//# sourceMappingURL=wfs.d.ts.map