import type { GeoViewGeoChartConfig, GeoViewTimeSliderConfig } from '@/api/config/reader/uuid-config-reader';
import { UUIDmapConfigReader } from '@/api/config/reader/uuid-config-reader';
import { Config } from '@/api/config/config';
import { ConfigValidation } from '@/api/config/config-validation';
import { ConfigBaseClass } from '@/api/config/validation-classes/config-base-class';
import type { ConfigClassOrType } from '@/api/types/layer-schema-types';
import type { GroupLayerEntryConfigProps } from '@/api/config/validation-classes/group-layer-entry-config';
import { generateId } from '@/core/utils/utilities';

import type { TypeDisplayLanguage } from '@/api/types/map-schema-types';
import { DEFAULT_MAP_FEATURE_CONFIG } from '@/api/types/map-schema-types';
import type { GeoCoreLayerConfig, TypeGeoviewLayerConfig, TypeLayerEntryConfig } from '@/api/types/layer-schema-types';
import type { GeoViewError } from '@/core/exceptions/geoview-exceptions';
import { getStoreMapConfigServiceUrls, getStoreMapConfigState } from '@/core/stores/states/map-state';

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
export function resolveGeoCoreLayerEntries(
  inlineEntries: GeoCoreLayerEntryInput[] | undefined,
  customEntries: TypeLayerEntryConfig[] | undefined,
  rcsEntries: TypeLayerEntryConfig[]
): {
  inlineGroup: GeoCoreLayerEntryInput | undefined;
  resolvedEntries: TypeLayerEntryConfig[];
  selectedListOfLayerEntryConfig: GeoCoreLayerEntryInput[];
  useRcsFallback: boolean;
} {
  // A lone empty inline group is a wrapper for resolved entries, not an explicit sublayer selection.
  const inlineGroup =
    inlineEntries?.length === 1 &&
    ConfigBaseClass.getClassOrTypeEntryTypeIsGroup(inlineEntries[0]) &&
    !inlineEntries[0].listOfLayerEntryConfig?.length
      ? inlineEntries[0]
      : undefined;

  // An empty custom list does not override the RCS defaults.
  const resolvedEntries = customEntries?.length ? customEntries : rcsEntries;
  const useRcsFallback = (!inlineEntries?.length || !!inlineGroup) && !customEntries?.length;
  let selectedListOfLayerEntryConfig: GeoCoreLayerEntryInput[] = inlineEntries?.length ? inlineEntries : resolvedEntries;
  if (inlineGroup) {
    const group = inlineGroup instanceof ConfigBaseClass ? inlineGroup.toJson<TypeLayerEntryConfig>() : Object.assign({}, inlineGroup);
    if (inlineGroup instanceof ConfigBaseClass) {
      // Remove class-only fields while preserving settings stored by the config instance.
      Reflect.deleteProperty(group, 'schemaTag');
      Reflect.deleteProperty(group, 'isMetadataLayerGroup');
      Object.assign(group, { initialSettings: inlineGroup.getInitialSettings() });
    }

    // RCS class instances are attached after the plain inline group passes schema validation.
    group.listOfLayerEntryConfig = useRcsFallback ? [] : resolvedEntries;
    selectedListOfLayerEntryConfig = [group];
  } else if (useRcsFallback) {
    selectedListOfLayerEntryConfig = [];
  }

  return { inlineGroup, resolvedEntries, selectedListOfLayerEntryConfig, useRcsFallback };
}

/**
 * Attaches resolved GeoCore entries after schema-checking an empty inline wrapper.
 *
 * @param validatedConfig - The prevalidated GeoCore layer config
 * @param inlineGroup - The inline empty group, if one was supplied
 * @param resolvedEntries - The resolved GeoCore entries to attach
 */
export function attachGeoCoreResolvedEntries(
  validatedConfig: TypeGeoviewLayerConfig,
  inlineGroup: GeoCoreLayerEntryInput | undefined,
  resolvedEntries: TypeLayerEntryConfig[]
): void {
  const configToUpdate = validatedConfig;
  if (inlineGroup) {
    const group = configToUpdate.listOfLayerEntryConfig[0];
    group.listOfLayerEntryConfig = resolvedEntries;
    // Revalidation rebuilds groups from their stored props, so keep both representations synchronized.
    ConfigBaseClass.getClassOrTypeLayerEntryProps<GroupLayerEntryConfigProps>(group).listOfLayerEntryConfig = resolvedEntries;
  } else configToUpdate.listOfLayerEntryConfig = resolvedEntries;
}

/** Class used to add GeoCore layers to the map. */
export class GeoCore {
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
  static async createLayerConfigFromUUID(
    uuid: string,
    currentLayerIds: string[],
    language: TypeDisplayLanguage,
    mapId?: string,
    layerConfig?: GeoCoreLayerConfig,
    abortSignal?: AbortSignal
  ): Promise<GeoCoreLayerConfigResponse> {
    // Resolve GeoCore URL and duplicate-safe UUID in map context.
    let { geocoreUrl } = DEFAULT_MAP_FEATURE_CONFIG.serviceUrls;

    if (mapId) {
      // Check if the provided uuid is in the list of current layer ids
      if (currentLayerIds.includes(uuid)) {
        // eslint-disable-next-line no-param-reassign
        uuid = `${uuid}:${generateId(8)}`;
      }

      // Get the map config
      const mapConfig = getStoreMapConfigState(mapId);

      // Generate the url using the geocore url
      ({ geocoreUrl } = mapConfig.serviceUrls);
    }

    // Get the GV config from UUID and await
    const response = await UUIDmapConfigReader.getGVConfigFromUUIDs(geocoreUrl!, language, [uuid.split(':')[0]], abortSignal);

    // For each found GeoChart associated with the Geocore UUIDs
    const geocharts: { [key: string]: GeoViewGeoChartConfig } = {};
    response.geocharts?.forEach((geochartConfig) => {
      // Get the layerPath from geocore response
      geocharts[geochartConfig.layers[0].layerId] = geochartConfig;
    });

    // Collect all time-slider configs from the response
    const timeSliderConfigs = response.timeSliderConfigs ?? [];

    const { inlineGroup, resolvedEntries, selectedListOfLayerEntryConfig, useRcsFallback } = resolveGeoCoreLayerEntries(
      layerConfig?.listOfLayerEntryConfig,
      response.customListOfLayerEntryConfig,
      response.layers[0].listOfLayerEntryConfig
    );

    // Use custom layer entry config (inline config has precedence over GCS custom config).
    if (layerConfig?.listOfLayerEntryConfig || response.customListOfLayerEntryConfig || layerConfig?.initialSettings) {
      // TODO: CHECK - Should we really spread here and create a 'new' TypeGeoviewLayerConfig json object here?
      const tempLayerConfig = { ...layerConfig } as unknown as TypeGeoviewLayerConfig;
      tempLayerConfig.geoviewLayerId = layerConfig?.geoviewLayerId ?? response.layers[0].geoviewLayerId;
      tempLayerConfig.metadataAccessPath = response.layers[0].metadataAccessPath;
      tempLayerConfig.geoviewLayerType = response.layers[0].geoviewLayerType;
      tempLayerConfig.listOfLayerEntryConfig = (selectedListOfLayerEntryConfig ?? []) as TypeLayerEntryConfig[];
      if (response.layers[0].isTimeAware === true || response.layers[0].isTimeAware === false)
        tempLayerConfig.isTimeAware = response.layers[0].isTimeAware;

      // Use the name from the first layer if none is provided in the config
      tempLayerConfig.geoviewLayerName ??= response.layers[0].geoviewLayerName;

      const newLayerConfig = Config.prevalidateGeoviewLayersConfig([tempLayerConfig], (error: GeoViewError) => {
        // When an error happens, raise the exception, we handle it higher in this case
        throw error;
      });

      if (useRcsFallback) {
        const validatedConfig = newLayerConfig[0] as TypeGeoviewLayerConfig;
        attachGeoCoreResolvedEntries(validatedConfig, inlineGroup, resolvedEntries);
        // RCS entries are already config instances; attach them after schema-checking the inline group.
        ConfigValidation.validateListOfGeoviewLayerConfig([validatedConfig]);
      }

      // Make sure if it's a duplicate, the response has the duplicates safe ID.
      if (uuid.includes(':') && uuid.split(':')[0] === newLayerConfig[0].geoviewLayerId) {
        newLayerConfig[0].geoviewLayerId = uuid;
      }

      // Return the created layer config from the merged config informations
      return { config: newLayerConfig[0] as TypeGeoviewLayerConfig, geocharts, timeSliderConfigs };
    }

    // In case of simplified geocoreConfig being provided, just update geoviewLayerName and the first layer
    // GV This fixes the test like adding DFO via custom layer config such as:
    // [
    //   {
    //     "layerName": "Critical Habitat for Aquatic Species at Risk - Canada"
    //   }
    // ]
    // GV and called like cgpv.api.getMapViewer('map1').layer.addGeoviewLayerByGeoCoreUUID(uuid, customListOfLayerEntries);
    if (layerConfig?.geoviewLayerName) {
      response.layers[0].geoviewLayerName = layerConfig.geoviewLayerName;
      if (response.layers[0].listOfLayerEntryConfig.length === 1)
        response.layers[0].listOfLayerEntryConfig[0].setLayerName(layerConfig.geoviewLayerName);
    }

    // Make sure if it's a duplicate, the response has the duplicates safe ID
    if (uuid.includes(':') && uuid.split(':')[0] === response.layers[0].geoviewLayerId) {
      // Update the geoview layer id
      response.layers[0].geoviewLayerId = uuid;
    }

    // Always only first one
    return { config: response.layers[0], geocharts, timeSliderConfigs };
  }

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
  static async createLayerConfigFromRCSUUID(
    uuid: string,
    language: TypeDisplayLanguage,
    mapId: string,
    abortSignal?: AbortSignal
  ): Promise<TypeGeoviewLayerConfig> {
    // Get the map config and rcsUrl if it overrides the default
    const rcsUrl = getStoreMapConfigServiceUrls(mapId)?.rcsUrl ?? DEFAULT_MAP_FEATURE_CONFIG.serviceUrls.rcsUrl;

    // Get the GV config from UUID and await
    const response = await UUIDmapConfigReader.getGVConfigFromUUIDsRCS(`${rcsUrl}`, language, [uuid], abortSignal);

    // Validate the generated Geoview Layer Config
    ConfigValidation.validateListOfGeoviewLayerConfig(response.layers);

    // Always only first one
    return response.layers[0];
  }
}

/** Response structure containing the layer configuration and associated geocharts. */
export type GeoCoreLayerConfigResponse = {
  /** The resolved layer configuration. */
  config: TypeGeoviewLayerConfig;
  /** The geochart configurations keyed by layer path. */
  geocharts: { [key: string]: GeoViewGeoChartConfig };
  /** The time-slider configurations from GeoCore. */
  timeSliderConfigs: GeoViewTimeSliderConfig[];
};
