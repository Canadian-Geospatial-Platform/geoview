import type { EventDelegateBase } from '@/api/events/event-helper';
import EventHelper from '@/api/events/event-helper';
import type { Extent, TypeLayerStyleConfig } from '@/api/types/map-schema-types';
import type {
  ConfigClassOrType,
  TypeBaseSourceInitialConfig,
  TypeGeoviewLayerConfig,
  TypeGeoviewLayerType,
  TypeLayerEntryConfig,
  TypeLayerEntryType,
  TypeLayerInitialSettings,
  TypeLayerStatus,
  TypeTileGrid,
  TypeValidSourceProjectionCodes,
} from '@/api/types/layer-schema-types';
import { CONST_LAYER_ENTRY_TYPES, CONST_LAYER_TYPES } from '@/api/types/layer-schema-types';
import { logger } from '@/core/utils/logger';
import { LAYER_STATUS } from '@/core/utils/constant';
import type { GroupLayerEntryConfig, GroupLayerEntryConfigProps } from './group-layer-entry-config';
import { NotSupportedError } from '@/core/exceptions/core-exceptions';
import type { TimeDimension } from '@/core/utils/date-mgt';
import type { AbstractBaseLayerEntryConfig } from '@/api/config/validation-classes/abstract-base-layer-entry-config';
import { GeoUtilities } from '@/geo/utils/utilities';
import { deepMerge } from '@/core/utils/utilities';

export interface ConfigBaseClassProps {
  layerId: string;
  geoviewLayerConfig: TypeGeoviewLayerConfig;
  schemaTag?: TypeGeoviewLayerType; // This property isn't necessary in the config as the class handles them, but we have it explicit here for the ConfigClassOrType thing.
  entryType?: TypeLayerEntryType; // This property isn't necessary in the config as the class handles them, but we have it explicit here for the ConfigClassOrType thing.
  layerPath?: string; // This property isn't necessary in the config, but we have it explicit here for the ConfigClassOrType thing.
  layerName?: string;
  initialSettings?: TypeLayerInitialSettings;
  source?: TypeBaseSourceInitialConfig;
  minScale?: number;
  maxScale?: number;
  isMetadataLayerGroup?: boolean;
  parentLayerConfig?: GroupLayerEntryConfig;
  attributions?: string[];
  bounds?: number[];
  timeDimension?: TimeDimension;
  layerStyle?: TypeLayerStyleConfig;
  wmsUrl?: string;
  wmsLayerId?: string;
  wfsUrl?: string;
  wfsLayerId?: string;
  ogcApiFeaturesUrl?: string;
  ogcApiFeaturesLayerId?: string;
  vectorTimeField?: string;
  listOfLayerEntryConfig?: TypeLayerEntryConfig[];
}

/**
 * Base type used to define a GeoView layer to display on the map. Unless specified, its properties are not part of the schema.
 */
export abstract class ConfigBaseClass {
  /** The identifier of the layer to display on the map. This element is part of the schema. */
  // TODO: This should be #layerId. We should use getLayerId() and setLayerId() instead and fix the issues that come up when doing so. Same with other attributes.
  // GV Cannot put it #layerId as it breaks things
  layerId: string;

  /** The layer entry properties used to create the layer entry config */
  protected layerEntryProps: ConfigBaseClassProps;

  /** The schema tag for the layer entry config */
  #schemaTag: TypeGeoviewLayerType;

  /** The entry type for the layer entry config */
  #entryType: TypeLayerEntryType;

  /** The display name of the layer. */
  #layerName?: string;

  /** It is used to identified unprocessed layers and shows the final layer state */
  #layerStatus: TypeLayerStatus = 'newInstance';

  /** It is used internally to distinguish layer groups derived from the metadata. */
  #isMetadataLayerGroup: boolean;

  /** The time dimension information. */
  #timeDimension?: TimeDimension;

  /** Callback delegates for the layer status changed event */
  #onLayerStatusChangedHandlers: LayerStatusChangedDelegate[] = [];

  /** Callback delegates for the layer name changed event. */
  #onLayerNameChangedHandlers: LayerNameChangedDelegate[] = [];

  // The layer status weigths
  static #layerStatusWeight = {
    newInstance: 10,
    registered: 20,
    processing: 30,
    processed: 40,
    loading: 50,
    loaded: 60,
    error: 70,
  };

  /**
   * Creates an instance of ConfigBaseClass.
   *
   * @param layerConfig - The layer configuration we want to instantiate
   * @param schemaTag - The GeoView layer type schema tag
   * @param entryType - The layer entry type
   */
  // TODO: REFACTOR - Major TypeLayerEntryConfig - There is an oddity inside LayerCreatorController.addGeoviewLayer to the effect that it's calling validateListOfGeoviewLayerConfig even if it was already called in config-validation.
  // TO.DOCONT: Until this is fixed, this constructor supports sending a ConfigBaseClass in its typing, for now (ConfigClassOrType = ConfigBaseClassProps | ConfigBaseClass)... though it should only be a ConfigBaseClassProps eventually.
  protected constructor(layerConfig: ConfigClassOrType, schemaTag: TypeGeoviewLayerType, entryType: TypeLayerEntryType) {
    // Transfer the properties from the object to the class (without using Object.assign anymore)
    this.layerEntryProps = ConfigBaseClass.getClassOrTypeLayerEntryProps(layerConfig);
    this.layerId = layerConfig.layerId;
    this.#schemaTag = schemaTag;
    this.#entryType = entryType;
    this.#layerName = ConfigBaseClass.getClassOrTypeLayerName(layerConfig);
    this.#isMetadataLayerGroup = ConfigBaseClass.getClassOrTypeIsMetadataLayerGroup(layerConfig);
  }

  /**
   * Overridable method to apply the service metadata to this layer entry and its children.
   *
   * Subclasses should override this method to implement the logic needed
   * to update the service metadata on the current layer entry, including
   * any recursive behavior for child entries or associated sources.
   *
   * @param metadata - The service metadata to set.
   */
  protected abstract onSetServiceMetadata(metadata: unknown): void;

  /**
   * Overridable method to apply the data access path to this layer entry and its children.
   *
   * Subclasses should override this method to implement the logic needed
   * to update the data access path on the current layer entry, including
   * any recursive behavior for child entries or associated sources.
   *
   * @param dataAccessPath - The data access path to set.
   */
  protected abstract onSetDataAccessPath(dataAccessPath: string): void;

  /**
   * The layerPath getter method for the ConfigBaseClass class and its descendant classes.
   *
   * @returns The layer path
   */
  get layerPath(): string {
    return ConfigBaseClass.#evaluateLayerPath(this);
  }

  /**
   * Gets the layer status.
   *
   * @returns The layer status
   */
  get layerStatus(): TypeLayerStatus {
    return this.#layerStatus;
  }

  /**
   * Gets the layer name of the entry layer or
   * fallbacks on the geoviewLayerName from the GeoViewLayerConfig or
   * fallbacks on the geoviewLayerId from the GeoViewLayerConfig or
   * fallsback on the layerPath.
   *
   * @returns The layer name based on the priority.
   */
  getLayerNameCascade(): string {
    return this.#layerName || this.getGeoviewLayerName() || this.getGeoviewLayerId() || this.layerPath;
  }

  /**
   * Gets the layer name of the entry layer if any.
   *
   * @returns The layer name.
   */
  getLayerName(): string | undefined {
    return this.#layerName;
  }

  /**
   * Sets the layer name of the entry layer.
   *
   * @param layerName - The layer name
   */
  setLayerName(layerName: string): void {
    // Validate the input is indeed a string (it happened that this was garbage)
    if (typeof layerName === 'string') {
      this.#layerName = layerName;

      // Notify listeners after updating the stored name.
      this.#emitLayerNameChanged({ layerName });
    } // else skip
  }

  /**
   * Sets the layer name from the metadata layer name, except if the layer entry already had a layer name.
   *
   * @param layerName - The layer name if any.
   */
  initLayerNameFromMetadata(layerName: string | undefined): void {
    // If there already is a layer name from the entry props or we're initializing nothing
    if (this.layerEntryProps.layerName || !layerName) return; // Skip, config has priority

    // If we have no parent layer config and there's already a GeoView layer name
    if (!this.layerEntryProps.parentLayerConfig && this.layerEntryProps.geoviewLayerConfig.geoviewLayerName) return; // Skip, config has priority

    // Set it
    this.setLayerName(layerName);
  }

  /**
   * Gets the schema tag for the layer entry config.
   *
   * @returns The schema tag (or undefined, e.g. groups)
   */
  getSchemaTag(): TypeGeoviewLayerType {
    return this.#schemaTag;
  }

  /**
   * Sets the schema tag for the layer entry config.
   *
   * @param schemaTag - The schema tag
   */
  setSchemaTag(schemaTag: TypeGeoviewLayerType): void {
    this.#schemaTag = schemaTag;
  }

  /**
   * Gets the layer entry type for the layer entry config.
   *
   * @returns The layer entry type
   */
  getEntryType(): TypeLayerEntryType {
    return this.#entryType;
  }

  /**
   * Sets the layer entry type for the layer entry config.
   *
   * @param entryType - The layer entry type
   */
  setEntryType(entryType: TypeLayerEntryType): void {
    this.#entryType = entryType;
  }

  /**
   * Type guard that checks if this entry is a group layer entry.
   *
   * @returns True if this is a GroupLayerEntryConfig
   */
  getEntryTypeIsGroup(): this is GroupLayerEntryConfig {
    return ConfigBaseClass.getClassOrTypeEntryTypeIsGroup(this);
  }

  /**
   * Returns the GeoView layer configuration associated with this layer entry.
   *
   * @returns The GeoView layer configuration object
   */
  getGeoviewLayerConfig(): TypeGeoviewLayerConfig {
    return this.layerEntryProps.geoviewLayerConfig;
  }

  /**
   * Retrieves the parent layer configuration if this layer is part of a group.
   *
   * @returns The parent group layer config, or undefined if not in a group
   */
  getParentLayerConfig(): GroupLayerEntryConfig | undefined {
    return this.layerEntryProps.parentLayerConfig;
  }

  /**
   * Sets the parent layer configuration for this layer.
   *
   * @param parentLayerConfig - The parent group layer configuration to assign
   */
  setParentLayerConfig(parentLayerConfig: GroupLayerEntryConfig): void {
    this.layerEntryProps.parentLayerConfig = parentLayerConfig;
  }

  /**
   * Returns the unique GeoView layer ID associated with this layer entry.
   *
   * @returns The GeoView layer ID
   */
  getGeoviewLayerId(): string {
    return this.getGeoviewLayerConfig().geoviewLayerId;
  }

  /**
   * Returns the display name of the GeoView layer, if defined.
   *
   * @returns The GeoView layer name, or undefined if not set
   */
  getGeoviewLayerName(): string | undefined {
    return this.getGeoviewLayerConfig().geoviewLayerName;
  }

  /**
   * Retrieves the metadata access path used by this GeoView layer.
   *
   * @param endsWithSlash - Optional indicates if the path should end with a '/'
   * @returns The metadata access path, or undefined if not set
   */
  getMetadataAccessPath(endsWithSlash = false): string | undefined {
    let { metadataAccessPath } = this.getGeoviewLayerConfig();
    if (metadataAccessPath) {
      if (endsWithSlash) {
        if (!metadataAccessPath.endsWith('/')) metadataAccessPath += '/';
      } else {
        if (metadataAccessPath.endsWith('/')) metadataAccessPath = metadataAccessPath.slice(0, -1);
      }
    }
    return metadataAccessPath;
  }

  /**
   * Updates the metadata access path for this GeoView layer.
   *
   * @param metadataAccessPath - The new metadata access path to assign
   */
  setMetadataAccessPath(metadataAccessPath: string): void {
    this.getGeoviewLayerConfig().metadataAccessPath = metadataAccessPath;
  }

  /**
   * Gets the layer indication for the metadata layer group.
   */
  getIsMetadataLayerGroup(): boolean {
    return this.#isMetadataLayerGroup;
  }

  /**
   * Sets the layer is metadata layer group indication.
   *
   * @param isMetadataLayerGroup - The indication if it's a metadata layer group
   */
  setIsMetadataLayerGroup(isMetadataLayerGroup: boolean): void {
    this.#isMetadataLayerGroup = isMetadataLayerGroup;
  }

  /**
   * Type guard that checks if this entry is a regular layer entry (not a group layer entry).
   *
   * @returns True if this is an AbstractBaseLayerEntryConfig
   */
  getEntryTypeIsRegular(): this is AbstractBaseLayerEntryConfig {
    return !this.getEntryTypeIsGroup();
  }

  /**
   * Gets the layer min scale if any.
   *
   * @returns The layer min scale if any
   */
  getMinScale(): number | undefined {
    return this.layerEntryProps.minScale;
  }

  /**
   * Sets the layer min scale.
   *
   * @param minScale - Optional the layer min scale or undefined
   */
  setMinScale(minScale?: number): void {
    this.layerEntryProps.minScale = minScale;
  }

  /**
   * Initializes the minimum scale from metadata when available.
   *
   * If a minimum scale is already defined on the layer, the most restrictive
   * (smallest) value between the existing scale and the metadata value is kept.
   * This ensures metadata does not loosen an already constrained scale range.
   *
   * @param minScaleMetadata - Optional the minimum scale value derived from metadata
   */
  initMinScaleFromMetadata(minScaleMetadata?: number): void {
    if (minScaleMetadata) {
      this.setMinScale(Math.min(this.getMinScale() ?? Infinity, minScaleMetadata));
    }
  }

  /**
   * Gets the layer max scale if any.
   *
   * @returns The layer max scale if any
   */
  getMaxScale(): number | undefined {
    return this.layerEntryProps.maxScale;
  }

  /**
   * Sets the layer max scale.
   *
   * @param maxScale - Optional the layer max scale or undefined
   */
  setMaxScale(maxScale?: number): void {
    this.layerEntryProps.maxScale = maxScale;
  }

  /**
   * Initializes the maximum scale from metadata when available.
   *
   * If a maximum scale is already defined on the layer, the most restrictive
   * (largest) value between the existing scale and the metadata value is kept.
   * This ensures metadata does not tighten an already constrained scale range.
   *
   * @param maxScaleMetadata - Optional the maximum scale value derived from metadata
   */
  initMaxScaleFromMetadata(maxScaleMetadata?: number): void {
    if (maxScaleMetadata) {
      this.setMaxScale(Math.max(this.getMaxScale() ?? -Infinity, maxScaleMetadata));
    }
  }

  /**
   * Gets the most restrictive min scale across this layer and all its ancestors.
   *
   * @returns The smallest min scale value found, or undefined if none is defined
   */
  getMinScaleIncludingParent(): number | undefined {
    let result = this.getMinScale();
    let parent = this.getParentLayerConfig();
    while (parent) {
      const parentMinScale = parent.getMinScale();
      if (parentMinScale !== undefined) {
        result = result !== undefined ? Math.min(result, parentMinScale) : parentMinScale;
      }
      parent = parent.getParentLayerConfig();
    }
    return result;
  }

  /**
   * Gets the most restrictive max scale across this layer and all its ancestors.
   *
   * @returns The largest max scale value found, or undefined if none is defined
   */
  getMaxScaleIncludingParent(): number | undefined {
    let result = this.getMaxScale();
    let parent = this.getParentLayerConfig();
    while (parent) {
      const parentMaxScale = parent.getMaxScale();
      if (parentMaxScale !== undefined) {
        result = result !== undefined ? Math.max(result, parentMaxScale) : parentMaxScale;
      }
      parent = parent.getParentLayerConfig();
    }
    return result;
  }

  /**
   * Gets the initial settings.
   *
   * @returns The initial settings
   */
  getInitialSettings(): TypeLayerInitialSettings | undefined {
    return this.layerEntryProps.initialSettings;
  }

  /**
   * Returns a shallow-copy of the initialSettings object.
   *
   * @returns The shallow-copy of the initialSettings object
   */
  cloneInitialSettings(): TypeLayerInitialSettings {
    return { ...this.getInitialSettings(), states: this.getInitialSettings()?.states };
  }

  /**
   * Gets the initial settings extent, if any.
   *
   * @returns The initial settings extent, if any
   */
  getInitialSettingsExtent(): Extent | undefined {
    return this.layerEntryProps.initialSettings?.extent;
  }

  /**
   * Gets the initial settings bounds, if any.
   *
   * @returns The initial settings bounds, if any
   */
  getInitialSettingsBounds(): Extent | undefined {
    return this.layerEntryProps.initialSettings?.bounds;
  }

  /**
   * Gets the initial settings className, if any.
   *
   * @returns The initial settings className, if any
   */
  getInitialSettingsClassName(): string | undefined {
    return this.layerEntryProps.initialSettings?.className;
  }

  /**
   * Gets the temporal dimension, if any, that is associated to the layer.
   *
   * @returns The temporal dimension, or undefined if not set
   */
  getTimeDimension(): TimeDimension | undefined {
    return this.#timeDimension;
  }

  /**
   * Sets the temporal dimension that is associated to the layer.
   *
   * @param timeDimension - The temporal dimension
   */
  setTimeDimension(timeDimension: TimeDimension): void {
    this.#timeDimension = timeDimension;
  }

  /**
   * Gets the time dimension inherited from the parent group when available.
   *
   * If the current layer belongs to a group that exposes a time dimension,
   * that parent value is used as the effective dimension for the layer.
   * Otherwise, the layer's own time dimension is returned.
   *
   * @returns The effective time dimension from the parent group or the layer itself
   */
  getTimeDimensionFavoringGroup(): TimeDimension | undefined {
    return this.getParentLayerConfig()?.getTimeDimension() ?? this.getTimeDimension();
  }

  /**
   * Initializes the initial settings configuration by filling the blanks in our config with the information from the metadata, if necessary.
   *
   * @param initialSettingsMetadata - Optional the initialSettings metadata to use to help fill the blanks in our initialSettings config
   */
  initInitialSettingsFromMetadata(initialSettingsMetadata: TypeLayerInitialSettings | undefined): void {
    this.layerEntryProps.initialSettings = deepMerge(initialSettingsMetadata, this.layerEntryProps.initialSettings);
  }

  /**
   * Validates and initializes the `visible` value in the `initialSettings` object, if necessary.
   *
   * @param visible - Optional the candidate `visible` value to validate against the current setting
   */
  initInitialSettingsStatesVisibleFromMetadata(visible: boolean | undefined): void {
    // Validate and update the extent initial settings
    this.layerEntryProps.initialSettings ??= {};
    this.layerEntryProps.initialSettings.states ??= {};
    this.layerEntryProps.initialSettings.states.visible ??= visible;
  }

  /**
   * Initializes the minimum zoom level in the initial settings using metadata.
   *
   * @param minZoomMetadata - Optional the minimum zoom value from metadata
   */
  initInitialSettingsMinZoomFromMetadata(minZoomMetadata: number | undefined): void {
    // Redirect
    this.#initInitialSettingsMinZoom(minZoomMetadata);
  }

  /**
   * Initializes the maximum zoom level in the initial settings using metadata.
   *
   * @param maxZoomMetadata - Optional the maximum zoom value from metadata
   */
  initInitialSettingsMaxZoomFromMetadata(maxZoomMetadata: number | undefined): void {
    // Redirect
    this.#initInitialSettingsMaxZoom(maxZoomMetadata);
  }

  /**
   * Initializes the extent in the initial settings using the layer configuration, if any.
   */
  initInitialSettingsExtentAndBoundsFromConfig(): void {
    // Redirect
    this.#initInitialSettingsExtent(this.layerEntryProps.initialSettings?.extent);
    this.#initInitialSettingsBounds(this.layerEntryProps.initialSettings?.bounds);
  }

  /**
   * Initializes the bounds in the initial settings using metadata.
   *
   * @param extentToValidate - Optional the bounds from metadata to validate and apply
   */
  initInitialSettingsBoundsFromMetadata(extentToValidate: Extent | undefined): void {
    // Redirect
    this.#initInitialSettingsBounds(extentToValidate);
  }

  /**
   * Returns the sibling layer configurations of the current layer.
   *
   * If the current layer has a parent, this method retrieves all layer entry
   * configs under the same parent. It can optionally exclude layers of type 'group'.
   *
   * @param includeGroups - Whether to include entries of type 'group' in the result. False by default
   * @returns An array of sibling layer configurations. Returns an empty array if there is no parent
   */
  getSiblings(includeGroups = false): ConfigBaseClass[] {
    // Get the parent layer config, if any
    const parentLayerConfig = this.getParentLayerConfig();

    // If there's a parent
    if (parentLayerConfig) {
      return parentLayerConfig.listOfLayerEntryConfig.filter((config) => includeGroups || !config.getEntryTypeIsGroup());
    }

    // No siblings
    return [];
  }

  /**
   * Sets the service metadata for this layer entry.
   *
   * This is the public entry point for updating the service metadata.
   * Internally, it delegates the behavior to the `onSetServiceMetadata` method,
   * which can be overridden by subclasses to implement custom logic.
   *
   * @param metadata - The new service metadata to be used
   */
  setServiceMetadata(metadata: unknown): void {
    // Redirect
    this.onSetServiceMetadata(metadata);
  }

  /**
   * Sets the data access path for this layer entry.
   *
   * This is the public entry point for updating the data access path.
   * Internally, it delegates the behavior to the `onSetDataAccessPath` method,
   * which can be overridden by subclasses to implement custom logic.
   *
   * @param dataAccessPath - The new path to be used for accessing data
   */
  setDataAccessPath(dataAccessPath: string): void {
    // Redirect
    this.onSetDataAccessPath(dataAccessPath);
  }

  /**
   * Sets the layer status to registered.
   */
  setLayerStatusRegistered(): void {
    // Redirect
    this.setLayerStatus(LAYER_STATUS.REGISTERED);
  }

  /**
   * Sets the layer status to processing.
   */
  setLayerStatusProcessing(): void {
    // Redirect
    this.setLayerStatus(LAYER_STATUS.PROCESSING);
  }

  /**
   * Sets the layer status to processed.
   */
  setLayerStatusProcessed(): void {
    // Redirect
    this.setLayerStatus(LAYER_STATUS.PROCESSED);
  }

  /**
   * Sets the layer status to loading.
   *
   * @param updateStatusParents - Indicate whether to update the status of parent layers as well.
   */
  setLayerStatusLoading(updateStatusParents: boolean): void {
    // Redirect
    this.setLayerStatus(LAYER_STATUS.LOADING);

    // If setting parent to loaded as well
    if (updateStatusParents) {
      // Update the parent group if any
      this.updateLayerStatusParent();
    }
  }

  /**
   * Sets the layer status to loaded.
   *
   * @param updateStatusParents - Indicate whether to update the status of parent layers as well.
   */
  setLayerStatusLoaded(updateStatusParents: boolean): void {
    // Redirect
    this.setLayerStatus(LAYER_STATUS.LOADED);

    // If setting parent to loaded as well
    if (updateStatusParents) {
      // Update the parent group if any
      this.updateLayerStatusParent();
    }
  }

  /**
   * Sets the layer status to error.
   *
   * @param updateStatusParents - Indicate whether to update the status of parent layers as well.
   */
  setLayerStatusError(updateStatusParents: boolean): void {
    // Redirect
    this.setLayerStatus(LAYER_STATUS.ERROR);

    // If setting parent to error as well
    if (updateStatusParents) {
      // Update the parent group if any
      this.updateLayerStatusParent();
    }
  }

  /**
   * Sets the layer status and emits an event when changed.
   *
   * @param newLayerStatus - The new layer status value
   */
  setLayerStatus(newLayerStatus: TypeLayerStatus): void {
    // Log
    logger.logTraceCore('LAYERS STATUS -', this.layerPath, newLayerStatus);

    // GV For quick debug, uncomment the line
    // if (newLayerStatus === 'error') debugger;

    // Check if we're not accidentally trying to set a status less than the current one (or setting loading, it's allowed to jump between loading and loaded)
    if (!this.isGreaterThanOrEqualTo(newLayerStatus) || newLayerStatus === 'loading') {
      this.#layerStatus = newLayerStatus;

      // Emit about it
      this.#emitLayerStatusChanged({ layerStatus: newLayerStatus });
    } else if (this.layerStatus !== newLayerStatus) {
      // Log the warning as this shouldn't be happening
      logger.logWarning(
        `The layer status for ${this.layerPath} was already '${this.layerStatus}' and the system wanted to set ${newLayerStatus}`
      );
    }
  }

  /**
   * Updates the status of all parents layers based on the status of their sibling layers.
   *
   * This method checks the statuses of sibling layers (layers sharing the same parent).
   * - If at least one sibling is in a 'loading' state, it sets the parent layer status to 'loading'.
   * - If all siblings are in a 'loaded' state, it sets the parent layer status to 'loaded'.
   * - If all siblings are in an 'error' state, it sets the parent layer status to 'error'.
   * - If neither condition is met, the parent status remains unchanged.
   */
  updateLayerStatusParent(): void {
    // Redirect
    ConfigBaseClass.#updateLayerStatusParentRec(this);
  }

  /**
   * This method compares the internal layer status of the config with the layer status passed as a parameter.
   *
   * @param layerStatus - The layer status to compare with the internal value of the config
   * @returns True if the internal value is greater or equal than the value of the parameter
   */
  isGreaterThanOrEqualTo(layerStatus: TypeLayerStatus): boolean {
    return ConfigBaseClass.#layerStatusWeight[this.layerStatus] >= ConfigBaseClass.#layerStatusWeight[layerStatus];
  }

  /**
   * Waits for this configuration's status to exactly match the requested status.
   *
   * Only a current or future exact match resolves the promise; there is no timeout or cancellation.
   *
   * @param status - The exact layer status to wait for
   * @returns A promise that resolves when the status matches
   */
  async waitForLayerStatus(status: TypeLayerStatus): Promise<void> {
    if (this.layerStatus === status) return;
    await this.onceLayerStatusChanged((event) => event.layerStatus === status);
  }

  /**
   * Creates and returns a deep clone of the layer entry configuration properties.
   *
   * This method returns a cloned copy of the original properties (`layerEntryProps`)
   * that were used to create this layer entry configuration. Modifying the returned
   * object will not affect the internal state of the layer.
   *
   * @returns A deep-cloned copy of the layer entry properties
   */
  cloneLayerProps(): ConfigBaseClassProps {
    // Redirect
    return this.onCloneLayerProps();
  }

  /**
   * Writes the instance as Json.
   *
   * @returns The Json representation of the instance
   */
  toJson<T>(): T {
    // Redirect
    return this.onToJson();
  }

  /**
   * Converts the current layer config instance into a `GroupLayerEntryConfigProps` object.
   *
   * This method serializes the current layer into a configuration object used
   * to represent a group layer within a GeoView configuration. It populates
   * essential properties such as the layer ID, name, configuration references,
   * and initializes it as a metadata layer group.
   *
   * @param name - Optional the layer name. Will use this.getLayerName() when undefined
   * @returns The configuration object representing the group layer
   */
  toGroupLayerConfigProps(name?: string): GroupLayerEntryConfigProps {
    // To json object
    const groupLayerProps = this.toJson<GroupLayerEntryConfigProps>();
    groupLayerProps.layerName = name || this.getLayerName();
    groupLayerProps.geoviewLayerConfig = this.getGeoviewLayerConfig();
    groupLayerProps.parentLayerConfig = this.getParentLayerConfig();
    groupLayerProps.isMetadataLayerGroup = true;
    groupLayerProps.listOfLayerEntryConfig = [];
    return groupLayerProps;
  }

  // #region PROTECTED/PRIVATE METHODS

  /**
   * Validates and initializes the `minZoom` value in the `initialSettings` object, if necessary.
   *
   * Ensures that the `minZoom` is not decreased unintentionally by keeping the more restrictive (higher) value
   * between the existing `minZoom` and the provided `minZoomToValidate`.
   *
   * @param minZoomToValidate - Optional the candidate `minZoom` value to validate against the current setting
   */
  #initInitialSettingsMinZoom(minZoomToValidate: number | undefined): void {
    // If we have something to update it with
    if (minZoomToValidate) {
      this.layerEntryProps.initialSettings ??= {};
      this.layerEntryProps.initialSettings.minZoom = Math.max(this.layerEntryProps.initialSettings.minZoom ?? -Infinity, minZoomToValidate);
    }
  }

  /**
   * Validates and initializes the `maxZoom` value in the `initialSettings` object, if necessary.
   *
   * Ensures that the `maxZoom` is not increased unintentionally by keeping the more restrictive (lower) value
   * between the existing `maxZoom` and the provided `maxZoomToValidate`.
   *
   * @param maxZoomToValidate - Optional the candidate `maxZoom` value to validate against the current setting
   */
  #initInitialSettingsMaxZoom(maxZoomToValidate: number | undefined): void {
    // If we have something to update it with
    if (maxZoomToValidate) {
      this.layerEntryProps.initialSettings ??= {};
      this.layerEntryProps.initialSettings.maxZoom = Math.min(this.layerEntryProps.initialSettings.maxZoom ?? Infinity, maxZoomToValidate);
    }
  }

  /**
   * Validates and initializes the `extent` in the `initialSettings` object, if necessary.
   *
   * If no extent is explicitly provided, the current `initialSettings.extent` is used by default.
   * The provided extent (or existing one) is passed to `validateExtentWhenDefined()` to apply any required corrections.
   *
   * @param extentToValidate - Optional the extent to validate and apply
   */
  #initInitialSettingsExtent(extentToValidate: Extent | undefined): void {
    // If we have something to update it with
    if (extentToValidate) {
      // Validate and update the extent initial settings
      this.layerEntryProps.initialSettings ??= {};
      this.layerEntryProps.initialSettings.extent = GeoUtilities.validateExtentWhenDefined(extentToValidate);
    }
  }

  /**
   * Validates and initializes the `bounds` in the `initialSettings` object, if necessary.
   *
   * If no bounds is explicitly provided, the current `initialSettings.bounds` is used by default.
   * The provided bounds (or existing one) is passed to `validateExtentWhenDefined()` to apply any required corrections.
   *
   * @param boundsToValidate - Optional the bounds to validate and apply
   */
  #initInitialSettingsBounds(boundsToValidate: Extent | undefined): void {
    // If we have something to update it with
    if (boundsToValidate) {
      // Validate and update the bounds initial settings
      this.layerEntryProps.initialSettings ??= {};
      this.layerEntryProps.initialSettings.bounds = GeoUtilities.validateExtentWhenDefined(boundsToValidate);
    }
  }

  /**
   * Overridable function to create and return a deep clone of the layer entry configuration properties.
   *
   * This method returns a cloned copy of the original properties (`layerEntryProps`)
   * that were used to create this layer entry configuration. Modifying the returned
   * object will not affect the internal state of the layer.
   *
   * @returns A deep-cloned copy of the layer entry properties
   */
  protected onCloneLayerProps(): ConfigBaseClassProps {
    // Return a cloned copy of the layer entry props that were used to create this layer entry config
    return { ...this.layerEntryProps };
  }

  /**
   * Overridable function to write the instance as Json.
   *
   * This is used to set properties for the layerEntryConfigs when initially setting the mapConfig in the store
   *
   * @returns The Json representation of the instance
   */
  protected onToJson<T>(): T {
    return {
      schemaTag: this.getSchemaTag(),
      entryType: this.getEntryType(),
      layerId: this.layerId,
      layerName: this.getLayerName(),
      isMetadataLayerGroup: this.getIsMetadataLayerGroup(),
    } as T;
  }

  // #endregion PROTECTED/PRIVATE METHODS

  // #region STATIC

  /**
   * Recursively updates the status of the parent layer based on the status of its sibling layers.
   *
   * This method checks the statuses of sibling layers (layers sharing the same parent).
   * - If at least one sibling is in a 'loading' state, it sets the parent layer status to 'loading'.
   * - If all siblings are in a 'loaded' state, it sets the parent layer status to 'loaded'.
   * - If all siblings are in an 'error' state, it sets the parent layer status to 'error'.
   * - If neither condition is met, the parent status remains unchanged.
   */
  static #updateLayerStatusParentRec(currentConfig: ConfigBaseClass): void {
    // Get the parent config, if any
    const parentLayerConfig = currentConfig.getParentLayerConfig();

    // If there's no parent
    if (!parentLayerConfig) return;

    // Get all siblings of the layer
    const siblings = currentConfig.getSiblings(true);

    // Get all siblings which are in loading state
    const siblingsInLoading = siblings.filter((lyrConfig) => lyrConfig.layerStatus === 'loading');

    // If at least one layer is loading
    if (siblingsInLoading.length > 0) {
      // Set the parent layer status as loading
      parentLayerConfig.setLayerStatusLoading(true);
      return;
    }

    // Get all siblings which are loaded
    const siblingsInLoaded = siblings.filter((lyrConfig) => lyrConfig.layerStatus === 'loaded');

    // If all siblings are loaded
    if (siblings.length === siblingsInLoaded.length) {
      // Set the parent layer status as loaded
      parentLayerConfig.setLayerStatusLoaded(true);
      return;
    }

    // Get all siblings which are in error or loaded (terminal states)
    const siblingsInTerminalState = siblings.filter((lyrConfig) => lyrConfig.layerStatus === 'error' || lyrConfig.layerStatus === 'loaded');

    // If all siblings are in a terminal state (error or loaded)
    if (siblings.length === siblingsInTerminalState.length) {
      // If at least one sibling is loaded, the parent is loaded (partial success — some children loaded, some errored)
      if (siblingsInLoaded.length > 0) {
        parentLayerConfig.setLayerStatusLoaded(true);
      } else {
        // All siblings are in error
        parentLayerConfig.setLayerStatusError(true);
      }
    }
  }

  /**
   * Getter for the layer path of the layer configuration parameter.
   *
   * @param layerConfig - The layer configuration for which we want to get the layer path
   * @param layerPath - Optional internal parameter used to build the layer path (should not be used by the user)
   * @returns The layer path
   */
  static #evaluateLayerPath(layerConfig: ConfigBaseClass, layerPath?: string): string {
    let pathEnding = layerPath;
    if (pathEnding === undefined) pathEnding = layerConfig.layerId;

    // Get the parent config, if any
    const parentLayerConfig = layerConfig.getParentLayerConfig();

    // If no parent
    if (!parentLayerConfig) return `${layerConfig.getGeoviewLayerId()}/${pathEnding}`;

    // Go recursive
    return this.#evaluateLayerPath(parentLayerConfig, `${parentLayerConfig.layerId}/${pathEnding}`);
  }

  /**
   * Recursively checks the list of layer entries to see if all of them are greater than or equal to the provided layer status.
   *
   * @param layerStatus - The layer status to compare with the internal value of the config
   * @param listOfLayerEntryConfig - The list of layer's configuration (default: this.listOfLayerEntryConfig)
   * @returns True when all layers are greater than or equal to the layerStatus parameter
   */
  static allLayerStatusAreGreaterThanOrEqualTo(layerStatus: TypeLayerStatus, listOfLayerEntryConfig: ConfigBaseClass[]): boolean {
    // Try to find a layer that is not greater than or equal to the layerStatus parameter. If you can, return false
    return !listOfLayerEntryConfig.find((layerConfig) => {
      if (ConfigBaseClass.getClassOrTypeEntryTypeIsGroup(layerConfig))
        return !this.allLayerStatusAreGreaterThanOrEqualTo(layerStatus, layerConfig.listOfLayerEntryConfig);
      return !layerConfig.isGreaterThanOrEqualTo(layerStatus);
    });
  }

  /**
   * Returns the corresponding layer entry type for a given GeoView layer type.
   *
   * This method maps a `TypeGeoviewLayerType` (e.g., CSV, WMS, XYZ_TILES)
   * to its associated `TypeLayerEntryType` (e.g., VECTOR, RASTER_IMAGE, RASTER_TILE).
   * Useful for determining how a layer should be handled/rendered internally.
   *
   * @param layerType - The GeoView layer type to convert
   * @returns The corresponding layer entry type
   * @throws {NotSupportedError} When the provided `layerType` is not supported for conversion
   */
  static getLayerEntryTypeFromLayerType(layerType: TypeGeoviewLayerType): TypeLayerEntryType {
    switch (layerType) {
      case CONST_LAYER_TYPES.CSV:
      case CONST_LAYER_TYPES.GEOJSON:
      case CONST_LAYER_TYPES.KML:
      case CONST_LAYER_TYPES.OGC_FEATURE:
      case CONST_LAYER_TYPES.WFS:
      case CONST_LAYER_TYPES.WKB:
      case CONST_LAYER_TYPES.ESRI_FEATURE:
        return CONST_LAYER_ENTRY_TYPES.VECTOR;

      case CONST_LAYER_TYPES.IMAGE_STATIC:
      case CONST_LAYER_TYPES.ESRI_DYNAMIC:
      case CONST_LAYER_TYPES.ESRI_IMAGE:
      case CONST_LAYER_TYPES.WMS:
        return CONST_LAYER_ENTRY_TYPES.RASTER_IMAGE;
      case CONST_LAYER_TYPES.XYZ_TILES:
      case CONST_LAYER_TYPES.WMTS:
      case CONST_LAYER_TYPES.GEOTIFF:
      case CONST_LAYER_TYPES.VECTOR_TILES:
        return CONST_LAYER_ENTRY_TYPES.RASTER_TILE;
      default:
        // Throw unsupported error
        throw new NotSupportedError(`Unsupported layer type ${layerType} to convert to layer entry`);
    }
  }

  // #region HELPER METHODS TO WORK WITH A CONFIG INSTANCE OR A CONFIG JSON OBJECT

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The schema tag or undefined
   */
  static getClassOrTypeSchemaTag(layerConfig: ConfigClassOrType | undefined): TypeGeoviewLayerType | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getSchemaTag();
    }
    return layerConfig?.schemaTag;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param schemaTag - The schema tag
   */
  static setClassOrTypeSchemaTag(layerConfig: ConfigClassOrType, schemaTag: TypeGeoviewLayerType): void {
    if (layerConfig instanceof ConfigBaseClass) {
      layerConfig.setSchemaTag(schemaTag);
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.schemaTag = schemaTag;
    }
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The layer entry type or undefined
   */
  static getClassOrTypeEntryType(layerConfig: ConfigClassOrType | undefined): TypeLayerEntryType | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getEntryType();
    }
    return layerConfig?.entryType;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param entryType - The entry type
   */
  static setClassOrTypeEntryType(layerConfig: ConfigClassOrType, entryType: TypeLayerEntryType): void {
    if (layerConfig instanceof ConfigBaseClass) {
      layerConfig.setEntryType(entryType);
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.entryType = entryType;
    }
  }

  /**
   * Helper typeguard function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The group layer entry config when the layerConfig is a group entry type
   */
  static getClassOrTypeEntryTypeIsGroup(layerConfig: ConfigClassOrType | undefined): layerConfig is GroupLayerEntryConfig {
    return ConfigBaseClass.getClassOrTypeEntryType(layerConfig) === CONST_LAYER_ENTRY_TYPES.GROUP;
  }

  /**
   * Extracts the `layerEntryProps` from either a class instance (`ConfigBaseClass`) or a plain configuration object.
   *
   * This function acts as a type guard and converter to ensure consistent access to `layerEntryProps`,
   * whether the input is a class or a raw configuration type.
   *
   * @template T - A subtype of `ConfigBaseClassProps`
   * @param layerConfig - The configuration, which may be a class or a plain object
   * @returns The extracted `layerEntryProps` cast to the expected type
   */
  static getClassOrTypeLayerEntryProps<T extends ConfigBaseClassProps>(layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig): T {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.layerEntryProps as T;
    }
    // As-is
    return layerConfig as T;
  }

  /**
   * Retrieves the `geoviewLayerConfig` from a layer configuration object or class.
   *
   * Internally uses `getClassOrTypeLayerEntryProps()` to normalize access to the configuration structure.
   *
   * @param layerConfig - The configuration, which may be a class instance or a plain object
   * @returns The `geoviewLayerConfig` associated with the provided configuration
   */
  static getClassOrTypeGeoviewLayerConfig(layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig): TypeGeoviewLayerConfig {
    return ConfigBaseClass.getClassOrTypeLayerEntryProps(layerConfig).geoviewLayerConfig;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param geoviewLayerConfig - The geoviewLayerConfig to apply
   */
  static setClassOrTypeGeoviewLayerConfig(layerConfig: ConfigClassOrType, geoviewLayerConfig: TypeGeoviewLayerConfig): void {
    if (layerConfig instanceof ConfigBaseClass) {
      // eslint-disable-next-line no-param-reassign
      layerConfig.layerEntryProps.geoviewLayerConfig = geoviewLayerConfig;
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.geoviewLayerConfig = geoviewLayerConfig;
    }
  }

  /**
   * Retrieves the `parentLayerConfig` from the provided layer configuration, whether it's a class instance or a plain object.
   *
   * This allows consistent access to the parent group layer config regardless of whether the input is an instance of
   * `ConfigBaseClass` or a raw config type.
   *
   * @param layerConfig - The layer configuration to extract the parent from
   * @returns The parent group layer config, or `undefined` if this layer has no parent
   */
  static getClassOrTypeParentLayerConfig(layerConfig: ConfigClassOrType): GroupLayerEntryConfig | undefined {
    return ConfigBaseClass.getClassOrTypeLayerEntryProps(layerConfig).parentLayerConfig;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param parentLayerConfig - The parentLayerConfig to apply
   */
  static setClassOrTypeParentLayerConfig(layerConfig: ConfigClassOrType, parentLayerConfig: GroupLayerEntryConfig | undefined): void {
    if (layerConfig instanceof ConfigBaseClass) {
      // eslint-disable-next-line no-param-reassign
      layerConfig.layerEntryProps.parentLayerConfig = parentLayerConfig;
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.parentLayerConfig = parentLayerConfig;
    }
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The layer id or undefined
   */
  static getClassOrTypeLayerId(
    layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig | TypeLayerEntryConfig | undefined
  ): string | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.layerId;
    }

    return (layerConfig as ConfigBaseClassProps | TypeLayerEntryConfig)?.layerId;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The layer name or undefined
   */
  static getClassOrTypeLayerName(layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig | undefined): string | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getLayerName();
    }

    return (layerConfig as ConfigBaseClassProps)?.layerName;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param layerName - The layer name to apply
   */
  static setClassOrTypeLayerName(layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig | undefined, layerName: string): void {
    if (layerConfig instanceof ConfigBaseClass) {
      layerConfig.setLayerName(layerName);
    }

    // eslint-disable-next-line no-param-reassign
    if (layerConfig) (layerConfig as ConfigBaseClassProps).layerName = layerName;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The minimum scale or undefined
   */
  static getClassOrTypeMinScale(layerConfig: ConfigClassOrType | undefined): number | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getMinScale();
    }
    return layerConfig?.minScale;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param minScale - The minimum scale to apply
   */
  static setClassOrTypeMinScale(layerConfig: ConfigClassOrType, minScale: number): void {
    if (layerConfig instanceof ConfigBaseClass) {
      layerConfig.setMinScale(minScale);
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.minScale = minScale;
    }
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The maximum scale or undefined
   */
  static getClassOrTypeMaxScale(layerConfig: ConfigClassOrType | undefined): number | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getMaxScale();
    }
    return layerConfig?.maxScale;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param maxScale - The maximum scale to apply
   */
  static setClassOrTypeMaxScale(layerConfig: ConfigClassOrType, maxScale: number): void {
    if (layerConfig instanceof ConfigBaseClass) {
      layerConfig.setMaxScale(maxScale);
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.maxScale = maxScale;
    }
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The initial settings in the layer config or undefined
   */
  static getClassOrTypeInitialSettings(
    layerConfig: ConfigClassOrType | TypeGeoviewLayerConfig | undefined
  ): TypeLayerInitialSettings | undefined {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getInitialSettings();
    }
    return layerConfig?.initialSettings;
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @param initialSettings - The initial settings to apply
   */
  static setClassOrTypeInitialSettings(layerConfig: ConfigClassOrType, initialSettings: TypeLayerInitialSettings): void {
    if (layerConfig instanceof ConfigBaseClass) {
      // eslint-disable-next-line no-param-reassign
      layerConfig.layerEntryProps.initialSettings = initialSettings;
    } else {
      // eslint-disable-next-line no-param-reassign
      layerConfig.initialSettings = initialSettings;
    }
  }

  /**
   * Helper function to support when a layerConfig is either a class instance or a regular json object.
   *
   * @param layerConfig - The layer config class instance or regular json object
   * @returns The indication if the layer config is metadata layer group
   */
  static getClassOrTypeIsMetadataLayerGroup(layerConfig: ConfigClassOrType | undefined): boolean {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getIsMetadataLayerGroup();
    }
    return layerConfig?.isMetadataLayerGroup || false;
  }

  // #endregion

  /**
   * Utility type guard that checks whether the given configuration (class instance or plain object) represents a particular layer type.
   *
   * Supports `ConfigClassOrType` (class instance or plain object) and plain layer config objects (`TypeGeoviewLayerConfig`).
   *
   * @param layerConfig - The layer config to check. Can be an instance of a config class or a raw config object
   * @param layerType - The GeoView layer type to check against
   * @returns `true` if the config is for a particular layer; otherwise `false`
   */
  protected static isClassOrTypeSchemaTag<T extends ConfigClassOrType | TypeGeoviewLayerConfig>(
    layerConfig: T,
    layerType: TypeGeoviewLayerType
  ): layerConfig is T {
    if (layerConfig instanceof ConfigBaseClass) {
      return layerConfig.getSchemaTag() === layerType;
    }

    // Try to cast it as ConfigBaseClassProps and check schemaTag
    const configBaseProps = layerConfig as ConfigBaseClassProps;
    if (configBaseProps.schemaTag) {
      return configBaseProps.schemaTag === layerType;
    }

    // Try from within the geoviewLayerConfig property
    if (configBaseProps.geoviewLayerConfig) {
      return configBaseProps.geoviewLayerConfig.geoviewLayerType === layerType;
    }

    // Try to use it as a TypeGeoviewLayerConfig
    const configType = layerConfig as TypeGeoviewLayerConfig;
    return configType.geoviewLayerType === layerType;
  }

  // #endregion

  // #region EVENTS

  /**
   * Emits a layer name changed event to all handlers.
   *
   * @param event - The event to emit
   */
  #emitLayerNameChanged(event: LayerNameChangedEvent): void {
    // Emit the event for all handlers
    EventHelper.emitEvent(this, this.#onLayerNameChangedHandlers, event);
  }

  /**
   * Registers a layer name changed event handler.
   *
   * @param callback - The callback to be executed whenever the event is emitted
   * @returns The registered callback, which can be used to unregister the event handler later
   */
  onLayerNameChanged(callback: LayerNameChangedDelegate): LayerNameChangedDelegate {
    // Register the event handler
    return EventHelper.onEvent(this.#onLayerNameChangedHandlers, callback);
  }

  /**
   * Unregisters a layer name changed event handler.
   *
   * @param callback - The callback to stop being called whenever the event is emitted
   */
  offLayerNameChanged(callback: LayerNameChangedDelegate | undefined): void {
    // Unregister the event handler
    EventHelper.offEvent(this.#onLayerNameChangedHandlers, callback);
  }

  /**
   * Emits an event to all handlers.
   *
   * @param event - The event to emit
   */
  #emitLayerStatusChanged(event: LayerStatusChangedEvent): void {
    // Emit the event for all handlers
    EventHelper.emitEvent(this, this.#onLayerStatusChangedHandlers, event);
  }

  /**
   * Returns a promise that resolves the next time the layer status changed event fires and passes the optional filter.
   *
   * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
   * @returns A promise that resolves with the layer status changed event payload
   */
  onceLayerStatusChanged(filter?: (event: LayerStatusChangedEvent) => boolean): Promise<LayerStatusChangedEvent> {
    // Register a one-shot event handler that resolves a promise
    return EventHelper.onceEventPromise(this.#onLayerStatusChangedHandlers, filter);
  }

  /**
   * Registers a layer status changed event handler.
   *
   * @param callback - The callback to be executed whenever the event is emitted
   */
  onLayerStatusChanged(callback: LayerStatusChangedDelegate): LayerStatusChangedDelegate {
    // Register the event handler
    return EventHelper.onEvent(this.#onLayerStatusChangedHandlers, callback);
  }

  /**
   * Unregisters a layer status changed event handler.
   *
   * @param callback - The callback to stop being called whenever the event is emitted
   */
  offLayerStatusChanged(callback: LayerStatusChangedDelegate | undefined): void {
    // Unregister the event handler
    EventHelper.offEvent(this.#onLayerStatusChangedHandlers, callback);
  }

  // #endregion
}

// #region TYPES

export type TypeLayerEntryShell = {
  id: number | string;
  index?: number; // This property is used for the config responses coming from Geocore which have 'index' in 'layerEntries' array
  layerId?: number | string;
  layerName?: string;
  tileGrid?: TypeTileGrid;
  tileMatrixSet?: string;
  subLayers?: TypeLayerEntryShell[];
  source?: TypeLayerEntryShellSource;
  geoviewLayerConfig?: TypeGeoviewLayerConfig;
  wmsLayerId?: string;
  wfsLayerId?: string;
  listOfLayerEntryConfig?: TypeLayerEntryShell[]; // For the groups
};

export type TypeLayerEntryShellSource = {
  dataAccessPath?: string;
  extent?: Extent;
  projection?: TypeValidSourceProjectionCodes;
};

// #endregion

// #region EVENT TYPES

/** Defines an event for the delegate. */
export interface LayerStatusChangedEvent {
  // The new layer status.
  layerStatus: TypeLayerStatus;
}

/** Defines a delegate for the event handler function signature. */
export type LayerStatusChangedDelegate = EventDelegateBase<ConfigBaseClass, LayerStatusChangedEvent, void>;

/** Defines a layer name changed event. */
export interface LayerNameChangedEvent {
  /** The new layer name. */
  layerName: string;
}

/** Defines a delegate for the event handler function signature. */
export type LayerNameChangedDelegate = EventDelegateBase<ConfigBaseClass, LayerNameChangedEvent, void>;

// #endregion
