import type { Feature, MapBrowserEvent } from 'ol';
import type { ReadOptions } from 'ol/format/Feature';
import type Geometry from 'ol/geom/Geometry';
import type { ProjectionLike } from 'ol/proj';
import { Style } from 'ol/style';
import type { Color } from 'ol/color';
import type { Extent } from 'ol/extent';
import type { OSM, VectorTile } from 'ol/source';
import { XYZ } from 'ol/source';
import TileLayer from 'ol/layer/Tile';
import { Polygon } from 'ol/geom';
import type { Coordinate } from 'ol/coordinate';
import { type TypeFeatureInfoEntry, type TypeMapMouseInfo, type TypeDisplayLanguage, type TypeOutfields, type TypeStyleGeometry, type TypeValidMapProjectionCodes } from '@/api/types/map-schema-types';
import type { TypeGeoviewLayerType, TypeLegend, TypeMetadataWFS, TypeMetadataWFSCapabilities, TypeMetadataWMS, TypeMetadataWMSCapabilities, TypeMetadataWMTS, TypeMetadataWMTSCapabilities, TypeOGCService, TypeVectorLayerStyles } from '@/api/types/layer-schema-types';
import type { TypeLegendItem, TypeLegendLayerItem } from '@/core/components/layers/types';
import type { TypeFeatureStyle } from '@/geo/layer/geometry/geometry-types';
export declare const layerTypes: Record<"CSV" | "KML" | "WKB" | "ESRI_DYNAMIC" | "ESRI_FEATURE" | "ESRI_IMAGE" | "IMAGE_STATIC" | "GEOJSON" | "GEOTIFF" | "XYZ_TILES" | "VECTOR_TILES" | "OGC_FEATURE" | "WFS" | "WMS" | "WMTS", TypeGeoviewLayerType>;
/** Number of segments used when converting a circle to a polygon for measurement or export. */
export declare const CIRCLE_POLYGON_SEGMENTS = 64;
interface EsriJSONReadResult {
    features: Feature<Geometry>[];
    hadInvalidGeometries: boolean;
    dataProjection?: ProjectionLike;
}
export declare abstract class GeoUtilities {
    #private;
    /** The base URL for EPSG.io, used for projection lookups. */
    static readonly EPSG_URL = "https://epsg.io";
    /** The ISO reference url for the dimension interval tags */
    static readonly ISO_8601_REF_DIMENSION_INTERVAL = "https://docs.digi.com//resources/documentation/digidocs/90001488-13/default.htm#reference/r_iso_8601_duration_format.htm";
    /**
     * Checks if the provided proxy URL is an Esri proxy.
     *
     * @param proxyUrl - The proxy URL to check
     * @returns `true` if the proxy URL includes "executeFromProxy", indicating an Esri proxy; otherwise, `false`.
     */
    static isEsriProxy(proxyUrl: string | undefined): boolean;
    /**
     * Extracts the base URL (origin + pathname) from a full URL string,
     * removing any query parameters, hash fragments, or authentication data.
     *
     * @param url - The full URL string to process
     * @returns The normalized base URL consisting of the origin and pathname
     */
    static getBaseUrl(url: string): string;
    /**
     * Ensures a service URL includes standardized OGC parameters (`SERVICE`, `REQUEST`, `VERSION`),
     * overriding any existing ones with the correct casing and values.
     *
     * The function normalizes query parameter keys, removes lowercase variants (`service`, `request`),
     * and ensures the final URL contains correctly capitalized parameters with the specified values.
     * If the `VERSION` parameter is missing, a default value of 1.3.0 is added for WMS, 2.0.0 for WFS, and 1.0.0 for WMTS.
     *
     * @param url - The input service URL, which may be absolute or relative
     * @param service - The OGC service type (e.g., `"WMS"`, `"WFS"`, `"WMTS"`)
     * @param request - The OGC request type (e.g., `"GetMap"`, `"GetFeature"`, `"GetCapabilities"`)
     * @param version - The default service version to enforce if not already present
     * @returns The normalized and fully qualified service request URL
     */
    static ensureServiceRequestUrl(url: string, service: TypeOGCService, request: string, version?: string): string;
    /**
     * Builds a complete GetCapabilities URL for a specific OGC service.
     *
     * @param url - The base service URL
     * @param service - The service type (e.g., "WMS", "WFS")
     * @param layers - Optional layer name(s) to include in the request
     * @returns A fully qualified GetCapabilities request URL
     */
    static ensureServiceRequestUrlGetCapabilities(url: string, service: TypeOGCService, layers?: string): string;
    /**
     * Builds a complete GetStyles URL for a WMS service.
     *
     * @param url - The base WMS service URL
     * @param layers - Optional layer name(s) to include in the request
     * @param version - Optional WMS version
     * @returns A fully qualified GetStyles request URL
     */
    static ensureServiceRequestUrlGetStyles(url: string, layers?: string, version?: string): string;
    /**
     * Builds a complete GetLegendGraphic URL for a WMS service.
     *
     * @param url - The base WMS service URL
     * @param layerId - The layer name for which to retrieve the legend
     * @param version - The WMS version
     * @param format - Optional image format for the legend (e.g., "image/png")
     * @returns A fully qualified GetLegendGraphic request URL
     */
    static ensureServiceRequestUrlGetLegendGraphic(url: string, layerId: string, version: string, format?: string): string;
    /**
     * Builds a complete DescribeFeatureType URL for a WFS service.
     *
     * @param url - The base WFS service URL
     * @param layerId - The layer or feature type name to describe
     * @param version - The WFS version
     * @param outputFormat - Optional output format (e.g., "application/json", "text/xml")
     * @returns A fully qualified DescribeFeatureType request URL
     */
    static ensureServiceRequestUrlDescribeFeatureType(url: string, layerId: string, version: string, outputFormat: string | undefined): string;
    /**
     * Builds a complete GetFeature URL for a WMS/WFS service.
     *
     * @param url - The base WFS service URL
     * @param layerId - The layer or feature type name to request
     * @param version - The WFS version
     * @param outputFormat - Optional output format (e.g., "application/json")
     * @returns A fully qualified GetFeature request URL
     */
    static ensureServiceRequestUrlGetFeature(url: string, layerId: string, version: string, outputFormat: string | undefined, outfields: TypeOutfields[] | undefined, xmlFilter: string | undefined, outputProjectionCode: string | undefined): string;
    /**
     * Removes specified query parameters from a URL, preserving all others.
     *
     * This method normalizes a URL by stripping out any query parameters whose
     * keys match the ones provided in `removeParams`. It works even if the URL
     * contains multiple `?` or `&` characters (e.g., proxy-wrapped URLs).
     *
     * @param url - The URL to normalize
     * @param removeParams - Array of parameter names (case-insensitive)
     *   to remove from the URL
     * @returns The normalized URL with the specified parameters removed
     */
    static ensureURLForOpenLayersSource(url: string, removeParams: string[]): string;
    /**
     * Fetch the json response from the ESRI map server to get REST endpoint metadata.
     *
     * @param url - The url of the ESRI map server
     * @returns A promise that resolves with the JSON metadata from the server
     * @deprecated - Unused in our framework and templates, is it used by external devs? If not, remove it
     */
    static getESRIServiceMetadata(url: string): Promise<unknown>;
    /**
     * Fetch the json response from the XML response of a WMS getCapabilities request.
     *
     * @param url - The url of the WMS server
     * @param configProxyUrl - Proxy URL to use when necessary (defaults to CONFIG_PROXY_URL)
     * @param layers - Optional layers to query, separated by comma
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the parsed WMS metadata and proxy information
     * @throws {RequestTimeoutError} When the request exceeds the timeout duration
     * @throws {RequestAbortedError} When the request was aborted by the caller's signal
     * @throws {ResponseError} When the response is not OK (non-2xx)
     * @throws {ResponseEmptyError} When the JSON response is empty
     * @throws {NetworkError} When a network issue happened
     */
    static getWMSServiceMetadata(url: string, configProxyUrl?: string, layers?: string, abortSignal?: AbortSignal): Promise<FetchWithProxyResult<TypeMetadataWMSCapabilities>>;
    /**
     * Fetch the json response from the XML response of a WFS getCapabilities request.
     *
     * @param url - The url of the WFS server
     * @param configProxyUrl - Proxy URL to use when necessary (defaults to CONFIG_PROXY_URL)
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the parsed WFS metadata and proxy information
     * @throws {RequestTimeoutError} When the request exceeds the timeout duration
     * @throws {RequestAbortedError} When the request was aborted by the caller's signal
     * @throws {ResponseError} When the response is not OK (non-2xx)
     * @throws {ResponseEmptyError} When the JSON response is empty
     * @throws {NetworkError} When a network issue happened
     */
    static getWFSServiceMetadata(url: string, configProxyUrl?: string, abortSignal?: AbortSignal): Promise<FetchWithProxyResult<TypeMetadataWFSCapabilities>>;
    /**
     * Fetch the json response from the XML response of a WMTS getCapabilities request.
     *
     * @param url - The url of the WMTS server
     * @param configProxyUrl - Proxy URL to use when necessary (defaults to CONFIG_PROXY_URL)
     * @param layers - Optional layers to query, separated by comma
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the parsed WMTS metadata and proxy information
     * @throws {RequestTimeoutError} When the request exceeds the timeout duration
     * @throws {RequestAbortedError} When the request was aborted by the caller's signal
     * @throws {ResponseError} When the response is not OK (non-2xx)
     * @throws {ResponseEmptyError} When the JSON response is empty
     * @throws {NetworkError} When a network issue happened
     */
    static getWMTSServiceMetadata(url: string, configProxyUrl?: string, layers?: string, abortSignal?: AbortSignal): Promise<FetchWithProxyResult<TypeMetadataWMTSCapabilities>>;
    /**
     * Fetches JSON metadata, retrying through a proxy on network errors.
     *
     * @param url - The base URL to fetch the metadata from (e.g., ArcGIS REST endpoint)
     * @param configProxyUrl - Proxy URL to use when necessary (defaults to CONFIG_PROXY_URL)
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the request
     * @returns A promise resolving to the fetched data and proxy information
     * @throws {RequestTimeoutError} When the request exceeds the timeout duration
     * @throws {RequestAbortedError} When the request was aborted by the caller's signal
     * @throws {ResponseError} When the response is not OK (non-2xx)
     * @throws {ResponseEmptyError} When the JSON response is empty
     * @throws {NetworkError} When a network issue happened and no proxy is available
     */
    static fetchJsonWithProxyFallback<T>(url: string, configProxyUrl?: string, abortSignal?: AbortSignal): Promise<FetchWithProxyResult<T>>;
    /**
     * Fetches the raw text response from a service URL, retrying through a proxy on network errors.
     *
     * @param url - The service URL to fetch
     * @param configProxyUrl - Proxy URL to use when necessary (defaults to CONFIG_PROXY_URL)
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the response text and proxy information
     * @throws {RequestTimeoutError} When the request exceeds the timeout duration
     * @throws {RequestAbortedError} When the request was aborted by the caller's signal
     * @throws {ResponseError} When the response is not OK (non-2xx)
     * @throws {ResponseEmptyError} When the JSON response is empty
     * @throws {NetworkError} When a network issue happened
     */
    static fetchTextWithProxyFallback(url: string, configProxyUrl?: string, abortSignal?: AbortSignal): Promise<FetchWithProxyResult<string>>;
    /**
     * Return the map server url from a layer service.
     *
     * @param url - The service url for a wms / dynamic or feature layers
     * @param rest - Boolean value to add rest services if not present (default false)
     * @returns The map server url
     * @deprecated As it's not being used anymore (or only used by external developers?)
     */
    static getMapServerUrl(url: string, rest?: boolean): string;
    /**
     * Return the root server url from a OGC layer service.
     *
     * @param url - The service url for an ogc layer
     * @returns The root ogc server url
     * @deprecated As it's not being used anymore (or only used by external developers?)
     */
    static getOGCServerUrl(url: string): string;
    /**
     * Replaces or adds the BBOX parameter in a WMS GetMap URL.
     *
     * @param url - The original WMS GetMap URL
     * @param newCRS - The new CRS
     * @param newBBOX - The new BBOX to set, as an array of 4 numbers: [minX, minY, maxX, maxY]
     * @returns A new URL string with the updated BBOX parameter
     */
    static replaceCRSandBBOXParam(url: string, newCRS: string, newBBOX: number[]): string;
    /**
     * Validates the Esri proxy error in the parsed metadata.
     *
     * @param metadataParsed - The parsed metadata object
     * @throws {NetworkError} When the Esri proxy returned an error
     * @deprecated The Esri proxy should be eventually completely replaced via the default configuration. Once it's gone, this can be removed for cleanup.
     */
    static validateEsriProxyError<T extends TypeMetadataWMS | TypeMetadataWMTS | TypeMetadataWFS>(metadataParsed: T | undefined): void;
    /**
     * Validates the Esri proxy error in the parsed metadata.
     *
     * @param metadataParsed - The parsed metadata object
     * @throws {NetworkError} When the Esri proxy returned an error
     * @deprecated The Esri proxy should be eventually completely replaced via the default configuration. Once it's gone, this can be removed for cleanup.
     */
    static validateEsriProxyErrorXML(metadataXML: string): void;
    /**
     * Generates legend layer icon metadata from a layer legend definition.
     *
     * This method extracts icon imagery and legend item details from the provided
     * `layerLegend`, handling both vector and non-vector legends.
     * Behavior:
     * - **Vector legends**:
     *   - Iterates through each geometry type in the legend definition.
     *   - Generates icon images from HTML canvas elements using `toDataURL()`.
     *   - Supports both `simple` and categorized style configurations.
     *   - Builds an `iconList` of {@link TypeLegendItem} entries per geometry type.
     *   - Assigns:
     *     - `iconImage` as the primary icon (first legend item)
     *     - `iconImageStacked` as the secondary icon when multiple entries exist
     * - **Non-vector legends**:
     *   - Attempts to extract a canvas image directly from `layerLegend.legend`.
     *   - Falls back to `'no data'` if no canvas is available.
     * Notes:
     * - Duplicate legend labels within categorized styles are filtered out.
     * - Visibility defaults to `true` unless explicitly set to `false`.
     * - Returns `undefined` if `layerLegend` is `null` or `undefined`.
     *
     * @param schemaTag - The layer schema type used to determine whether the legend should be interpreted as vector-based
     * @param layerLegend - The legend configuration object associated with the layer
     * @returns An array of legend layer item metadata containing icon images and legend entries,
     * or `undefined` if no legend is provided.
     */
    static getLayerIconImage(schemaTag: TypeGeoviewLayerType, layerLegend: TypeLegend | undefined): TypeLegendLayerItem[] | undefined;
    /**
     * Extracts and normalizes legend items from a collection of legend layer icons.
     *
     * This method:
     * - Flattens all `iconList` entries from the provided legend layer items.
     * - Handles special layer types (`imageStatic` and `GeoTIFF`) by dynamically
     *   creating a legend item using the `iconImage` property.
     * For `imageStatic` and `GeoTIFF` schema tags, if at least one icon is present,
     * an additional legend item is created with:
     * - `geometryType` set to `'Point'`
     * - `name` set to `'image'`
     * - `icon` set from `icons[0].iconImage`
     * - `isVisible` set to `true`
     *
     * @param schemaTag - The layer schema type used to determine
     * special handling logic (e.g., `'imageStatic'`, `'GeoTIFF'`).
     * @param icons - The list of legend layer items containing
     * optional `iconList` collections and optional `iconImage` values.
     * @returns A flattened array of legend items derived from the
     * provided icons, including any dynamically generated items for special layer types.
     */
    static getLayerItemsFromIcons(schemaTag: TypeGeoviewLayerType, icons: TypeLegendLayerItem[] | undefined): TypeLegendItem[];
    /**
     * Type guard function that redefines a TypeLegend as a TypeVectorLegend
     * if the type attribute of the verifyIfLegend parameter is valid.
     *
     * The type ascention applies only to the true block of the if clause.
     *
     * @param verifyIfLegend - Object to test in order to determine if the type ascention is valid
     * @returns True if the payload is valid
     */
    static isVectorLegend(verifyIfLegend: TypeLegend, schemaTag: TypeGeoviewLayerType): verifyIfLegend is TypeVectorLegend;
    /**
     * Extracts a scalar time position from a parsed GML temporal value.
     *
     * @param feature - Feature containing the date field.
     * @param fieldName - Name of the date field to read.
     * @returns A date-compatible value, or its string representation when the value is an unsupported object
     */
    static readFeatureField(feature: Feature, fieldName: string): unknown;
    /**
     * Returns the WKT representation of a given geometry.
     *
     * @param geometry - The geometry
     * @returns The WKT representation of the geometry, or undefined if no geometry is provided
     */
    static geometryToWKT(geometry: Geometry): string | undefined;
    /**
     * Returns the Geometry representation of a given wkt.
     *
     * @param wkt - The well known text
     * @param readOptions - Read options to convert the wkt to a geometry
     * @returns The Geometry representation of the wkt, or undefined if no wkt is provided
     */
    static wktToGeometry(wkt: string, readOptions: ReadOptions): Geometry | undefined;
    /**
     * Returns the Geometry representation of a given geojson.
     *
     * @param geojson - The geojson
     * @param readOptions - Read options to convert the geojson to a geometry
     * @returns The Geometry representation of the geojson, or undefined if no geojson is provided
     */
    static geojsonToGeometry(geojson: string, readOptions: ReadOptions): Geometry | undefined;
    /**
     * Checks whether a given value is a valid GeoJSON FeatureCollection object.
     *
     * @param value - The value to test (can be any type)
     * @returns True if the value appears to be a GeoJSON FeatureCollection, otherwise false
     */
    static isGeoJSONObject(value: any): boolean;
    /**
     * Collects every position of a GeoJSON geometry, including the members of a GeometryCollection.
     *
     * @param geometry - The GeoJSON geometry value to read
     * @returns The 2D positions of the geometry, or an empty array when the value is not a GeoJSON geometry
     */
    static getGeoJsonCoordinates(geometry: unknown): Coordinate[];
    /**
     * Extracts polygons from GeoJSON Polygon, MultiPolygon, or GeometryCollection values.
     *
     * @param geometry - GeoJSON geometry value
     * @returns Polygons as arrays of valid rings, in the GeoJSON coordinate order
     */
    static getGeoJsonPolygons(geometry: unknown): [number, number][][][];
    /**
     * Extracts the EPSG code from a GeoJSON object's CRS definition.
     *
     * Accepts either a GeoJSON object or a JSON string. If the GeoJSON contains
     * a `crs` entry with a `properties.name` field in the form
     * `"urn:ogc:def:crs:EPSG::<code>"`, it is normalized to `"EPSG:<code>"`.
     *
     * @param geojson - A GeoJSON object or a JSON string representing one
     * @returns The normalized EPSG code (e.g., `"EPSG:3005"`), or undefined if the CRS is not defined
     */
    static readEPSGOfGeoJSON(geojson: any): string | undefined;
    /**
     * Extracts the EPSG code from a GML object's CRS definition.
     *
     * Accepts either a GML object or an XML string. If the GML contains
     * an element with a `srsName` attribute in the form
     * `"urn:ogc:def:crs:EPSG::<code>"`, it is normalized to `"EPSG:<code>"`.
     *
     * @param gml - A GML object or an XML string representing one
     * @returns The normalized EPSG code (e.g., `"EPSG:3005"`), or undefined if the CRS is not defined
     */
    static readEPSGOfGML(gml: any): string | undefined;
    /**
     * Reads OpenLayers features from an Esri features object.
     *
     * If `inProjection` is provided, it is registered via `addProjectionIfMissing` and used as the data projection.
     * Otherwise, the projection is detected from the `spatialReference` embedded in the Esri JSON response.
     * When parsing fails due to invalid geometries, the method attempts to clean them and retries.
     *
     * @param features - The Esri JSON features data to read
     * @param inProjection - Optional input data projection (falls back to spatialReference embedded in the Esri JSON)
     * @param outProjection - Optional output feature projection
     * @returns A promise that resolves with the parsed features, the interpreted source data projection, and whether there were any invalid geometries
     * @throws {Error} When the EsriJSON data is invalid and cannot be parsed, even after attempting to clean invalid geometries
     */
    static readFeaturesFromEsriJSON(features: unknown, inProjection?: ProjectionLike, outProjection?: ProjectionLike): Promise<EsriJSONReadResult>;
    /**
     * Reads OpenLayers features from a GeoJSON object.
     *
     * The projection is resolved in priority order: CRS embedded in the GeoJSON > `inProjection` > format default.
     * When resolved, the projection is registered via `addProjectionIfMissing` before reading features.
     *
     * @param geojson - The GeoJSON data to read
     * @param inProjection - Optional input data projection (overridden by CRS embedded in the GeoJSON)
     * @param outProjection - Optional output feature projection
     * @returns A promise that resolves with the parsed features and the interpreted source data projection
     */
    static readFeaturesFromGeoJSON(geojson: unknown, inProjection?: ProjectionLike, outProjection?: ProjectionLike): Promise<SourceFeaturesInfo>;
    /**
     * Reads OpenLayers features from a WFS features object.
     *
     * The projection is resolved in priority order: srsName embedded in the GML > `inProjection` > format default.
     * When resolved, the projection is registered via `addProjectionIfMissing` before reading features.
     *
     * @param wfs - The WFS data to read (XML string or document)
     * @param version - The WFS version
     * @param inProjection - Optional input data projection (overridden by srsName embedded in the GML)
     * @param outProjection - Optional output feature projection
     * @returns A promise that resolves with the parsed features and the interpreted source data projection
     */
    static readFeaturesFromWFS(wfs: unknown, version: string, inProjection?: ProjectionLike, outProjection?: ProjectionLike): Promise<SourceFeaturesInfo>;
    /**
     * Reads OpenLayers features from a WKB object.
     *
     * WKB does not embed projection metadata, so `inProjection` defaults to EPSG:4326 when not provided.
     * The resolved projection is registered via `addProjectionIfMissing` before reading features.
     *
     * @param wkbObject - The WKB data to read (string, ArrayBuffer, or ArrayBufferView)
     * @param inProjection - Optional input data projection (defaults to EPSG:4326 if not provided)
     * @param outProjection - Optional output feature projection
     * @returns A promise that resolves with the parsed features and the interpreted source data projection
     */
    static readFeaturesFromWKB(wkbObject: string | ArrayBuffer | ArrayBufferView<ArrayBufferLike>, inProjection?: ProjectionLike, outProjection?: ProjectionLike): Promise<SourceFeaturesInfo>;
    /**
     * Reads OpenLayers features from a KML object.
     *
     * The projection is resolved in priority order: srsName embedded in the KML > `inProjection` > format default.
     * When resolved, the projection is registered via `addProjectionIfMissing` before reading features.
     *
     * @param kmlObject - The KML data to read
     * @param inProjection - Optional input data projection (overridden by srsName embedded in the KML)
     * @param outProjection - Optional output feature projection
     * @returns A promise that resolves with the parsed features and the interpreted source data projection
     */
    static readFeaturesFromKML(kmlObject: unknown, inProjection?: ProjectionLike, outProjection?: ProjectionLike): Promise<SourceFeaturesInfo>;
    /**
     * Default drawing style for GeoView.
     *
     * @param strokeColor - Optional stroke color
     * @param strokeWidth - Optional stroke width
     * @param fillColor - Optional fill color
     * @returns An Open Layers styling for drawing on a map
     */
    static getDefaultDrawingStyle(strokeColor?: Color | string, strokeWidth?: number, fillColor?: Color | string): Style;
    /**
     * Create empty basemap tilelayer to use as initial basemap while we load basemap
     * so the viewer will not fails if basemap is not avialable.
     *
     * @returns The created empty basemap
     */
    static createEmptyBasemap(): TileLayer<XYZ | OSM | VectorTile>;
    /**
     * Format the coordinates for degrees - minutes - seconds (lat, long).
     *
     * @param value - The value to format
     * @returns The formatted value
     */
    static coordFormatDMS(value: number): string;
    /**
     * Converts a TypeFeatureStyle to an Open Layers Style object.
     *
     * @param style - Optional feature style to convert
     * @returns An Open Layers styling for drawing on a map
     */
    static convertTypeFeatureStyleToOpenLayersStyle(style?: TypeFeatureStyle): Style;
    /**
     * Check if a point is contained in an extent.
     *
     * @param point - The point
     * @param extent - The extent
     * @returns True if point is within the extent, false otherwise
     */
    static isPointInExtent(point: Coordinate, extent: Extent): boolean;
    /**
     * Returns the union of 2 extents.
     *
     * @param extentA - First extent
     * @param extentB - Optional second extent
     * @returns The union of the extents, or the valid extent when the other one is undefined or contains NaN values
     */
    static getExtentUnion(extentA: Extent | undefined, extentB?: Extent | undefined): Extent | undefined;
    /**
     * Returns the intersection of 2 extents.
     *
     * @param extentA - First extent
     * @param extentB - Optional second extent
     * @returns The intersection of the extents, or the valid extent when the other one is undefined or contains NaN values
     */
    static getExtentIntersection(extentA: Extent | undefined, extentB?: Extent | undefined): Extent | undefined;
    /**
     * Converts an extent to a polygon.
     *
     * @param extent - The extent to convert
     * @returns The created polygon
     */
    static extentToPolygon(extent: Extent): Polygon;
    /**
     * Converts a polygon to an extent.
     *
     * @param polygon - The polygon to convert
     * @returns The created extent
     */
    static polygonToExtent(polygon: Polygon): Extent;
    /**
     * Checks whether an extent is defined and contains exactly four finite numeric coordinates.
     *
     * An extent is invalid when it is undefined, has a length other than four, or contains `NaN` or infinite coordinates.
     *
     * @param extent - The extent to validate
     * @returns `true` when the extent is valid; otherwise, `false`
     */
    static isValidExtent(extent: Extent | undefined): boolean;
    /**
     * Checks whether an extent is valid (see `isValidExtent`) and not inverted (minimum not above maximum).
     *
     * Points (zero-size extents) are accepted.
     *
     * @param extent - The extent to check
     * @returns True when the extent is valid and not inverted
     */
    static isValidOrderedExtent(extent: Extent | undefined): extent is Extent;
    /**
     * Checks whether a feature info entry has a geometry with a valid, non-inverted extent.
     *
     * Entries without geometry (e.g. pure WMS GetFeatureInfo results) only carry the click point as extent,
     * which does not represent the feature location.
     *
     * @param feature - The feature info entry to check
     * @returns True when the entry has a geometry and a valid, non-inverted extent
     */
    static hasFeatureGeometryExtent(feature: TypeFeatureInfoEntry): feature is TypeFeatureInfoEntry & {
        extent: Extent;
    };
    /**
     * Unions the geometry extents of feature info entries, ignoring entries rejected by `hasFeatureGeometryExtent`.
     *
     * @param features - The feature info entries
     * @returns The union of the geometry extents, or undefined when no entry has a valid geometry extent
     */
    static getFeaturesGeometryExtent(features: TypeFeatureInfoEntry[] | undefined): Extent | undefined;
    /**
     * Gets the name of the object id field of feature info entries, from the first entry that has one.
     *
     * @param features - The feature info entries
     * @returns The object id field name, or undefined when no entry has an object id field
     */
    static getFeaturesOidFieldName(features: TypeFeatureInfoEntry[]): string | undefined;
    /**
     * Checks validity of lat long, LCC, or Web Mercator extent and updates values if invalid.
     *
     * @param extent - The extent to validate
     * @param code - The projection code of the extent. Default EPSG:4326
     * @returns The validated extent
     */
    static validateExtent(extent: Extent, code?: string): Extent;
    /**
     * Validates lat long, LCC, or Web Mercator extent if it is defined.
     *
     * @param extent - The extent to validate
     * @param code - The projection code of the extent. Default EPSG:4326
     * @returns The validated extent if it was defined, or undefined
     */
    static validateExtentWhenDefined(extent: Extent | undefined, code?: string): Extent | undefined;
    /**
     * Checks if a given extent is long/lat.
     *
     * @param extent - The extent to check
     * @returns Whether or not the extent is long/lat
     */
    static isExtentLonLat(extent: Extent): boolean;
    /**
     * Converts a 2D or 3D GeoJSON bbox to a 2D extent.
     *
     * @param bbox - A bbox ordered as [minX, minY, maxX, maxY] or [minX, minY, minZ, maxX, maxY, maxZ]
     * @returns The 2D extent [minX, minY, maxX, maxY], or undefined when the bbox length is unsupported
     */
    static bboxToExtent2D(bbox?: number[]): [number, number, number, number] | undefined;
    /**
     * Checks if a given coordinate is a valid longitude/latitude pair.
     *
     * @param coord - The coordinate to check
     * @returns Whether or not the coordinate is valid
     */
    static isValidLonLatCoord(coord: Coordinate | number[]): boolean;
    /**
     * Checks if a given coordinate is an unwrapped longitude/latitude pair.
     *
     * @param coord - The coordinate to check
     * @returns Whether or not the coordinate is unwrapped
     */
    static isUnwrappedLonLatCoord(coord: Coordinate | number[]): boolean;
    /**
     * Gets the area of a given geometry.
     *
     * @param geometry - The geometry to calculate the area
     * @param projection - The projection of the geometry coordinates
     * @returns The geodesic area of the given geometry in square meters
     */
    static getArea(geometry: Geometry, projection: ProjectionLike): number;
    /**
     * Gets the length of a given geometry.
     *
     * @param geometry - The geometry to calculate the length
     * @param projection - The projection of the geometry coordinates
     * @returns The geodesic length of the given geometry in meters
     */
    static getLength(geometry: Geometry, projection: ProjectionLike): number;
    /**
     * Measures a line, polygon or circle geodesically and formats the results for display.
     *
     * Lines are anchored at their last vertex, polygons at an interior point and circles at their center.
     *
     * @param geometry - The geometry to measure
     * @param projection - The projection of the geometry coordinates
     * @param displayLanguage - The display language used to format the values
     * @returns The formatted length (or perimeter), the formatted area for polygons and circles, and the label anchor,
     * or undefined when the geometry type is not measurable
     */
    static getGeometryMeasurement(geometry: Geometry, projection: ProjectionLike, displayLanguage: TypeDisplayLanguage): TypeGeometryMeasurement | undefined;
    /**
     * Joins a geometry measurement into a single label, sanitizing HTML output.
     *
     * @param measurement - The measurement returned by getGeometryMeasurement
     * @param asCanvasText - True for OpenLayers canvas text (newline, Unicode superscript), false for HTML overlays
     * @returns A sanitized HTML label or canvas text with Unicode superscript units
     */
    static formatGeometryMeasurementLabel(measurement: TypeGeometryMeasurement, asCanvasText: boolean): string;
    /**
     * Calculates distance along a path define by array of Coordinates.
     *
     * @param coordinates - Array of coordinates
     * @param inProj - Input projection (EPSG:4326, EPSG:3978, ESPG:3857)
     * @param outProj - Output projection (EPSG:3978, ESPG:3857)
     * @returns The total distance in kilometers and distance for each section
     */
    static calculateDistance(coordinates: Coordinate[], inProj: string, outProj: string): {
        total: number;
        sections: number[];
    };
    /**
     * Gets meters per pixel for different projections.
     *
     * @param projection - The projection of the map
     * @param resolution - The resolution of the map
     * @param lat - Optional latitude, only needed for Web Mercator
     * @returns Number representing meters per pixel
     */
    static getMetersPerPixel(projection: TypeValidMapProjectionCodes, resolution: number, lat?: number): number;
    /**
     * Gets the pointer position information from a Map Event and a specified projection.
     *
     * @param mapEvent - The map event
     * @param projCode - The map projection code
     * @returns An object representing pointer position information in EPSG:4326
     */
    static getPointerPositionFromMapEvent(mapEvent: MapBrowserEvent, projCode: string): TypeMapMouseInfo;
    /**
     * Function for checking if two geometries have the same coordinates.
     *
     * Note: will return false for geometry collections.
     *
     * @param geom1 - The first geometry
     * @param geom2 - The second geometry
     * @returns Whether the two geometries are equal or not
     */
    static geometriesAreEqual(geom1: Geometry | undefined, geom2: Geometry | undefined): boolean;
    /**
     * Apply buffer to extent.
     *
     * @param extent - The extent to check and buffer
     * @param bufferSize - Buffer size in map units (default: 5000)
     * @returns Buffered extent
     */
    static bufferExtent(extent: Extent, bufferSize?: number): Extent;
    /**
     * Serializes an OpenLayers geometry into a GML3 string.
     *
     * This method uses the OpenLayers `GML3` format to convert the provided
     * `Geometry` object into a GML XML string, using the specified spatial
     * reference system (`srsName`). The GML3 writer hardcodes the default
     * `http://www.opengis.net/gml` namespace on the root element, so the
     * serialized output is post-processed to rewrite both the default and `gml:`
     * namespace declarations to the supplied `gmlNamespace` (e.g.
     * `http://www.opengis.net/gml/3.2` for GML 3.2 / WFS 2.0).
     *
     * @param geometry - The OpenLayers geometry to serialize
     * @param srsName - The spatial reference system (e.g., 'EPSG:3857') to assign to the GML geometry
     * @param gmlNamespace - The GML namespace URI to apply on the serialized root element (e.g. `http://www.opengis.net/gml/3.2` for GML 3.2)
     * @returns The serialized GML geometry as a string
     */
    static writeGeometryToGML(geometry: Geometry, srsName: string, gmlNamespace: string): string;
    /**
     * Determines whether a field type represents a GML geometry property.
     *
     * @param fieldType - The field type string to inspect
     * @returns `true` if the field type is a GML geometry type; otherwise, `false`
     */
    static isGmlGeometryField(fieldType: string | undefined): boolean;
    /**
     * Converts a WFS geometry type string to a TypeStyleGeometry.
     *
     * @param wfsGeometryType - The wfs geometry type to convert
     * @returns The corresponding TypeStyleGeometry
     * @throws {NotSupportedError} When the geometry type is not supported
     */
    static wfsConvertGeometryTypeToOLGeometryType(wfsGeometryType: string | undefined): TypeStyleGeometry;
    /**
     * Converts an esri geometry type string to a TypeStyleGeometry.
     *
     * @param esriGeometryType - The esri geometry type to convert
     * @returns The corresponding TypeStyleGeometry
     * @throws {NotSupportedError} When the geometry type is not supported
     */
    static esriConvertEsriGeometryTypeToOLGeometryType(esriGeometryType: string | undefined): TypeStyleGeometry;
}
/** Result from a fetch operation that may have required a proxy fallback. */
export type FetchWithProxyResult<T> = {
    /** The fetched data. */
    data: T;
    /** The proxy URL that was used, or undefined if no proxy was needed. */
    proxyUsed?: string;
};
/** Empty result for layers that have no metadata to fetch. */
export declare const EMPTY_FETCH_RESULT: FetchWithProxyResult<undefined>;
export interface TypeVectorLegend extends TypeLegend {
    legend: TypeVectorLayerStyles;
}
/** Represents the result of reading features from a source, including the parsed features and their original projection. */
export type SourceFeaturesInfo = {
    /** The array of parsed OpenLayers features. */
    features: Feature<Geometry>[];
    /** The projection the source data was in, or undefined if it could not be determined. */
    dataProjection: ProjectionLike;
};
/** Formatted geodesic measurement of a line, polygon or circle. */
export type TypeGeometryMeasurement = {
    /** Formatted length for lines, or perimeter for polygons and circles. */
    length: string;
    /** Formatted area (HTML superscript units) for polygons and circles. */
    area?: string;
    /** Coordinate where the measurement label is anchored. */
    anchor: Coordinate;
};
export {};
//# sourceMappingURL=utilities.d.ts.map