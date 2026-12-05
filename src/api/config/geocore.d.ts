import type { GeoViewGeoChartConfig, GeoViewTimeSliderConfig } from '@/api/config/reader/uuid-config-reader';
import type { ConfigClassOrType } from '@/api/types/layer-schema-types';
import type { TypeDisplayLanguage } from '@/api/types/map-schema-types';
import type { GeoCoreLayerConfig, TypeGeoviewLayerConfig, TypeLayerEntryConfig } from '@/api/types/layer-schema-types';
type GeoCoreLayerEntryInput = ConfigClassOrType & {
    listOfLayerEntryConfig?: TypeLayerEntryConfig[];
};
/**
 * Resolves the selected GeoCore entries and any empty inline group wrapper.
 *
 * @param inlineEntries - Optional inline entries supplied by the caller
 * @param customEntries - Optional GeoCore custom entries
 * @param rcsEntries - Default entries from the GeoCore response
 * @returns The selected entries and the source used for fallback
 */
export declare function resolveGeoCoreLayerEntries(inlineEntries: GeoCoreLayerEntryInput[] | undefined, customEntries: TypeLayerEntryConfig[] | undefined, rcsEntries: TypeLayerEntryConfig[]): {
    inlineGroup: GeoCoreLayerEntryInput | undefined;
    resolvedEntries: TypeLayerEntryConfig[];
    selectedListOfLayerEntryConfig: GeoCoreLayerEntryInput[];
    useRcsFallback: boolean;
};
/**
 * Attaches resolved GeoCore entries after schema-checking an empty inline wrapper.
 *
 * @param validatedConfig - The prevalidated GeoCore layer config
 * @param inlineGroup - The inline empty group, if one was supplied
 * @param resolvedEntries - The resolved GeoCore entries to attach
 */
export declare function attachGeoCoreResolvedEntries(validatedConfig: TypeGeoviewLayerConfig, inlineGroup: GeoCoreLayerEntryInput | undefined, resolvedEntries: TypeLayerEntryConfig[]): void;
/** Class used to add GeoCore layers to the map. */
export declare class GeoCore {
    /**
     * Gets GeoView layer configurations list from the UUIDs of the list of layer entry configurations.
     *
     * @param uuid - The UUID of the layer
     * @param currentLayerIds - The current layer ids already registered on the map
     * @param language - The language
     * @param mapId - Optional map id
     * @param layerConfig - Optional layer configuration
     * @param abortSignal - Optional {@link AbortSignal} used to cancel the layer creation process
     * @returns A promise that resolves with the layer configuration and associated geocharts
     * @throws {LayerGeoCoreServiceFailError} When the Geocore service fails to respond
     * @throws {LayerGeoCoreInvalidResponseError} When the Geocore service fails to respond with a valid payload
     * @throws {LayerGeoCoreNoLayersError} When the Geocore service responds a 'valid' payload with missing layers information
     * @throws {NotSupportedError} When the layer type read in the layerType property from Geocore payload isn't a supported type
     */
    static createLayerConfigFromUUID(uuid: string, currentLayerIds: string[], language: TypeDisplayLanguage, mapId?: string, layerConfig?: GeoCoreLayerConfig, abortSignal?: AbortSignal): Promise<GeoCoreLayerConfigResponse>;
    /**
     * Gets GeoView layer configurations list from the RCS UUIDs of the list of layer entry configurations.
     *
     * @param uuid - The UUID of the layer
     * @param language - The language
     * @param mapId - The map identifier
     * @param abortSignal - Optional {@link AbortSignal} used to handle cancelling of fetch
     * @returns A promise that resolves with the layer configuration to add to the map
     * @throws {LayerGeoCoreServiceFailError} When the Geocore service fails to respond
     * @throws {LayerGeoCoreInvalidResponseError} When the Geocore service fails to respond with a valid payload
     * @throws {LayerGeoCoreNoLayersError} When the Geocore service responds a 'valid' payload with missing layers information
     * @throws {NotSupportedError} When the layer type read in the layerType property from Geocore payload isn't a supported type
     */
    static createLayerConfigFromRCSUUID(uuid: string, language: TypeDisplayLanguage, mapId: string, abortSignal?: AbortSignal): Promise<TypeGeoviewLayerConfig>;
}
/** Response structure containing the layer configuration and associated geocharts. */
export type GeoCoreLayerConfigResponse = {
    /** The resolved layer configuration. */
    config: TypeGeoviewLayerConfig;
    /** The geochart configurations keyed by layer path. */
    geocharts: {
        [key: string]: GeoViewGeoChartConfig;
    };
    /** The time-slider configurations from GeoCore. */
    timeSliderConfigs: GeoViewTimeSliderConfig[];
};
export {};
//# sourceMappingURL=geocore.d.ts.map