# Layers: tiers, proxy, opacity, visibility, filters, scale, time

Public documentation is canonical.

Read only the linked section of each doc: search for its heading and read to the next heading of the same level; expand only if needed (`AGENTS.md` → Reading linked docs).

| Topic                                                                                        | Canonical section                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config/runtime tiers and layer creation                                                      | [Layer architecture](../../docs/development/how-to/adding-layer-types.md#architecture), [Pipeline](../../docs/development/how-to/adding-layer-types.md#layer-creation-pipeline)                                                                                                                            |
| Layer sets                                                                                   | [Layer-set architecture](../../docs/development/architecture/layerset-architecture.md#overview), [Legend data flow](../../docs/development/architecture/layerset-architecture.md#legend-data-flow-styleconfig-icons-and-items), [Store integration](../../docs/development/architecture/layerset-architecture.md#store-integration) |
| Display names, groups, proxy, opacity, visibility, scale, partial success, GeoPackage fields | [Runtime invariants](../../docs/development/how-to/adding-layer-types.md#runtime-invariants), [maintenance notes](#runtime-invariant-maintenance)                                                                                                                                                   |
| Repeated WMS names and path-aware resolution (#3521)                                         | [WMS duplicate names](../../docs/development/troubleshooting.md#duplicate-names-in-nested-groups)                                                                                                                                                                                            |
| Style/time/config/table/panel AND filters                                                    | [Filter sources](../../docs/development/architecture/layer-filters.md#overview)                                                                                                                                                                                                                           |
| Simple geometry visibility limitation, item identity                                         | [Style-based filters](../../docs/development/architecture/layer-filters.md#filter-source-1-class-filter-style-based)                                                                                                                                                                                      |
| Batched legend-item visibility and class-filter store sync                                   | [Batch synchronization](../../docs/development/architecture/layer-filters.md#batch-operations-and-filter-synchronization)                                                                                                                                                                                 |
| Time ranges, handle count, service-specific filters                                          | [Range types](../../docs/development/architecture/time-dimension.md#range-types), [Handle modes](../../docs/development/architecture/time-dimension.md#slider-handle-modes), [Filter generation](../../docs/development/architecture/time-dimension.md#filter-generation)                                                           |
| VCS time overlay                                                                             | [Plugin overrides](../../docs/development/architecture/time-dimension.md#plugin-config-override), [GeoCore resolution](../../docs/guide/config/configuration-reference.md#error-handling)                                                                                                                   |
| Raster defaults                                                                              | [Raster sources](../../docs/guide/config/configuration-reference.md#raster-sources-wms-esri-image-xyz)                                                                                                                                                                                         |

## Enforcement reminders

- Both layer tiers are required; display names use `getLayerNameCascade`; groups specify entryType.
- Proxy is per-instance; group opacity changes affect siblings and restore needs all groups/leaves.
- Effective visibility includes parents; range checks use the current resolution API, not old zoom-only calls.
- Full-path WMS lookup must preserve duplicate segments and cycle protection without breaking ordinary service lookup.
- GeoPackage inference is separate: source-only GeoJSON/CSV fixes do not cover its blank columns.

## Source navigation

- GeoPackage: `api/config/reader/geopackage-reader.ts` → WKB `setProperties` → table `memoColumns`.
  Inspect both inference and consumers; explicitly nest the table entry for deterministic test paths.
- WMS: `geo/layer/geoview-layers/raster/wms.ts` metadata-path helpers (`#buildLayerIdPath`, `#findLayerMetadataInCapabilityByPath`); `add-layer-utils.ts` path lookup; tree walkers and ordered paths.
- Opacity: `abstract-base-layer.ts` cap, `GVGroupLayer` cascade/addLayer reapplication, LayerController snapshot.
- [No-geometry basemaps](../../docs/guide/config/configuration-reference.md#basemapoptions-required): labels can be the only layer;
  `createCoreBasemap` uses their tile metadata (origin, extent, resolutions, zoom) and copyright when no geometry layer
  supplies it (#3788).
- Panel presentation of hidden layers belongs to controller/store and UI logic, not the layer domain:
  see [controller/store routing](controllers-store.md#source-navigation) and [UI routing](ui-style-a11y-i18n.md#source-navigation-and-translation-workflow). Runtime visibility rules remain in the linked runtime invariants.
- Scale: `MapViewer.computeEffectiveLayerScales` → `LayerController.updateLayerInVisibleRange` →
  `AbstractBaseGVLayer.isInVisibleRange(currentResolution)`; inspect signatures before copying old recipes.
- Time: DateMgt OGC parser, ESRI normalization, TimeSliderController filter generation and registration.

### Runtime invariant maintenance

Implementation notes and regression traps for the public [runtime invariants](../../docs/development/how-to/adding-layer-types.md#runtime-invariants).

- **Proxy:** `AbstractBaseLayerEntryConfig` keeps its proxy in a private `#proxy` field (`setProxyUrl` / `getProxyUrl`, which may return undefined); there is no shared mutable static.
  `AbstractGeoViewLayer.fetchServiceMetadata()` records `result.proxyUsed`, and `#processLayerMetadata` adds the `onPreprocessLayerConfig()` ping proxy,
  then copies the instance proxy to each entry config before `onProcessLayerMetadata()`. The stored data access path stays unproxied: requests wrap URLs with
  `getUrlWithProxyWhenNeeded(url)` or `getDataAccessPathProxiedWhenNecessary()`, which prepend `${getProxyUrl()}?` only when `getIsUsingProxy()`.
  Build OL sources from the unproxied `getDataAccessPath()` and proxy in the load function, otherwise the proxy is applied twice.
  `getIsUsingEsriProxy()` / `GeoUtilities.isEsriProxy()` detect `executeFromProxy`; WMS then `encodeURIComponent`s `LAYERS` so it ends up double-encoded.
- **Opacity:** `AbstractBaseGVLayer.onSetOpacity` caps at `Math.min(parent.getOpacity(), opacity)`. Boost ancestors top-down before a leaf.
  `GVGroupLayer.onSetOpacity` cascades to every child, including siblings of a highlighted leaf. Snapshot the whole map's groups and leaves in a
  `Map<string, number>` and restore exact values, rather than repeated multiplication/division. `getLayersAllLeafs()` excludes intermediate groups;
  use `getLayersAll()` for snapshots. `GVGroupLayer.addLayer` sets the parent, then lowers a child whose opacity exceeds the group's with
  `setOpacity(groupOpacity, false)`: this applies the cap that OL constructor options bypassed, without construction-time events.
- **Visibility:** `getVisible()` is the individual OL flag; `getVisibleIncludingParents()` includes the ancestor chain.
- **ESRI Dynamic exports:** the image load function calls `GVEsriDynamic.normalizeExportParamNames(src)` before `getUrlWithProxyWhenNeeded`, so casing is fixed before proxy wrapping.
- **Scale:** `MapViewer.getMapScaleFromZoom` rounds denominators. `MapViewer.computeEffectiveLayerScales` combines config and zoom-derived limits; round effective values.
  `EFFECTIVE_SCALE_VISIBILITY_BUFFER` (currently 0.11) generates `round(maxScale * (1 + buffer))` and `round(minScale * (1 - buffer))` tolerance values, which are
  not an additional gate in the current resolution-only path. LayerController rendering/UI limits convert the effective max/min scales to OL min/max resolution,
  excluding GVGroupLayer (children already carry their limits). Both UI and feature queries call `isInVisibleRange(currentResolution)` (inclusive OL resolution bounds).
  Do not reintroduce zoom-only checks or pass obsolete scale arguments.
- **Partial success:** `createGeoViewLayers` sets `olRootLayer` before checking aggregate errors and throws them only when there is no root layer; otherwise
  per-entry errors are recorded with `addLayerLoadError` and reported through `getLayerLoadErrors()` / `LayerCreatorController.showLayerError`.
  Validation failures must call `updateLayerStatusParent` themselves because no GV lifecycle hook runs. `utilAllChildrenVisible` (layer-state.ts) treats
  error children as "don't care". `#processListOfLayerEntryConfig` skips error leaves but still processes groups: multiple-entry recursion returns even empty
  groups, so a single group can retain an empty recursive group. Do not infer successful child creation merely from a truthy group return.
- **GeoPackage fields:** `GeoPackageReader` converts to WKB and infers outfields itself; because featureInfo is already populated, the
  `AbstractGeoViewVector` inference (which skips blank headers) does not run, so fixing that branch does not fix GeoPackage. WKB preserves blank property
  keys, and the reader checks falsy values, not empty keys. MRT crashes on `{ id: '', accessorFn }`: guard trimmed keys in vector inference and in the
  `data-table.tsx` / `data-table-modal.tsx` column consumers (the consumer guards also cover GeoPackage); `feature-info-table.tsx` drops `geoviewID` and blank
  aliases. A source-only guard is not sufficient. For deterministic table paths keep only the nested table entry, as the test-suite fixture
  `addGeopackageRailwaysCartoFerDebarcadere` does (`<generated id>/carto_fer_debarcadere` from `datasets/geopackages/railways-emptyfieldname.gpkg`),
  rather than relying on the single-table file ID.

### Metadata URL schemes

The [public mixed-content contract](../../docs/development/troubleshooting.md#metadata-advertised-resource-urls)
is implemented by `ServicesManagement.ensureHttpsOnSecurePage` in `geo/utils/services-management.ts`.
Apply it when consuming advertised URLs, before proxy wrapping; do not rewrite embedded query URLs or
XML namespace identifiers. OGC items and next links resolve against their service/page URL before upgrading,
so relative links also follow the secure-page policy after resolution.

### OGC discovery restrictions

The [public URL restriction contract](../../docs/development/troubleshooting.md#wfs-and-wms-url-layer-restrictions)
is shared by WFS/WMS discovery through `core/utils/ogc-layer-helper.ts`. Parse the original unproxied URL
before metadata fetching can normalize it. Scope entry shells, not the capabilities metadata: WMS still
needs its full metadata hierarchy for inheritance and later per-layer processing. Promote matched
subtrees rather than keeping unmatched ancestors that WMS could expand back into unrelated siblings.
Only an advertised WMS root `Name`, never its generated wrapper ID or title, may match a restriction.
The Add layer builder rejects unresolved WFS/WMS view paths instead of manufacturing fallback entries.

### WFS SLD Graphic-Stroke Rendering

- `WfsRenderer.#buildLayerStyleInfoLineSymbolizer()` retains multiple `LineSymbolizer` strokes and stores endpoint graphics with their `firstPoint`/`lastPoint` placement in `TypeLineStringVectorConfig.graphicStrokes`; do not discard them when building the base line stroke.
- `ConfigApi.getStyleFromWMSRenderer()` passes `undefined` as the geometry type so line-only SLDs remain `LineString`. The live WMS path may pass metadata geometry to convert a line-only polygon outline when appropriate.
- `GeoviewRenderer` line processors may return `Style | Style[] | undefined`. Line stroke styles come first (base, then additional strokes), followed by endpoint graphics. Map layer callbacks may return the full array; feature-info thumbnails should use only the base style.
- Endpoint styles are cached by their `GraphicStrokeWithPlacement` descriptor. Use and await `createLineStringCanvasAsync()` for legend/demo canvases so endpoint images finish loading before canvas export.

### Scale Limits & Visibility Range

Routing alias retained for MapGeoExpert: read the public [runtime invariants](../../docs/development/how-to/adding-layer-types.md#runtime-invariants)
and the [scale maintenance notes](#runtime-invariant-maintenance) (buffer 0.11; UI/query gates use OL resolution limits, not the obsolete
three-argument `isInVisibleRange` recipe).
