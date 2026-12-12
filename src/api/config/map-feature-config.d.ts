import type { TypeAppBarProps, TypeConfigMeta, TypeDisplayTheme, TypeFooterBarProps, TypeGlobalSettings, TypeMapConfig, TypeCorePackagesConfig, TypeOverviewMapProps, TypeServiceUrls, TypeMapFeaturesInstance, TypeValidMapCorePackageProps, TypeValidMapComponentProps, TypeValidNavBarProps, TypeExternalPackagesProps, TypeValidFooterBarTabsCoreProps } from '@/api/types/map-schema-types';
/**
 * The map feature configuration class.
 */
export declare class MapFeatureConfig {
    #private;
    /** Map configuration. */
    map: TypeMapConfig;
    /** Display theme, default = geo.ca. */
    theme?: TypeDisplayTheme;
    /** Nav bar properties. */
    navBar?: TypeValidNavBarProps[];
    /** Footer bar properties. */
    footerBar?: TypeFooterBarProps;
    /** App bar properties. */
    appBar?: TypeAppBarProps;
    /** Overview map properties. */
    overviewMap?: TypeOverviewMapProps;
    /** Map components. */
    components?: TypeValidMapComponentProps[];
    /** List of core packages. */
    corePackages?: TypeValidMapCorePackageProps[];
    /** Inline settings keyed by core package id. */
    corePackagesConfig?: TypeCorePackagesConfig;
    /** List of external packages. */
    externalPackages?: TypeExternalPackagesProps[];
    /** Global map settings. */
    globalSettings: TypeGlobalSettings;
    /** Service URLs. */
    serviceUrls: TypeServiceUrls;
    /** Indicates whether schema validation errors were detected during configuration parsing. */
    hasSchemaErrors: boolean;
    /** Panels declared in both appBar and footerBar that were removed from the footer bar during validation. */
    duplicatedPanelsRemovedFromFooter?: TypeValidFooterBarTabsCoreProps[];
    /** Metadata about the configuration file, including version and optional description. */
    configMeta?: TypeConfigMeta;
    /**
     * Creates an instance of MapFeatureConfig.
     *
     * All properties at this inheritance level have no values provided in the metadata. They are therefore initialized
     * from the configuration passed as a parameter or from the default values.
     *
     * @param userMapFeatureConfig - The map feature configuration to instantiate
     */
    constructor(userMapFeatureConfig: TypeMapFeaturesInstance);
}
//# sourceMappingURL=map-feature-config.d.ts.map