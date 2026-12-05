import type { TypeLayerEntryShell } from '@/api/config/validation-classes/config-base-class';
/**
 * Reads an explicit OGC LAYERS restriction without changing identifier case or decoding twice.
 *
 * @param url - The original, unproxied service URL
 * @returns Requested identifiers, or undefined when LAYERS is absent
 * @throws {GeoViewError} When LAYERS contains an empty identifier
 */
export declare function getRequestedOgcLayerIds(url: string): string[] | undefined;
/**
 * Selects exact advertised entries, retaining a matched group's complete subtree.
 * Unmatched ancestors are omitted rather than becoming selectable, expandable service groups.
 *
 * @param entries - Advertised entries, excluding any synthetic service wrapper
 * @param requestedIds - Requested identifiers, or undefined for unrestricted discovery
 * @returns Only matching entries and descendants of matching groups
 * @throws {GeoViewError} When any requested identifier is not advertised
 */
export declare function restrictOgcLayerEntries(entries: TypeLayerEntryShell[], requestedIds: string[] | undefined): TypeLayerEntryShell[];
//# sourceMappingURL=ogc-layer-helper.d.ts.map