# Layers: tiers, proxy, opacity, visibility, filters, scale, time

Public documentation is canonical.

Read only the linked section of each doc: search for its heading and read to the next heading of the same level; expand only if needed (`AGENTS.md` → Reading linked docs).

| Topic                                                                                        | Canonical section                                                                                                                                                                                                                  |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config/runtime tiers and layer creation                                                      | [Layer architecture](../../docs/programming/adding-layer-types.md#architecture), [Pipeline](../../docs/programming/adding-layer-types.md#layer-creation-pipeline)                                                                  |
| Layer sets                                                                                   | [Layer-set architecture](../../docs/programming/layerset-architecture.md#overview)                                                                                                                                                 |
| Display names, groups, proxy, opacity, visibility, scale, partial success, GeoPackage fields | [Runtime invariants](../../docs/programming/adding-layer-types.md#runtime-invariants)                                                                                                                                              |
| Repeated WMS names and path-aware resolution (#3521)                                         | [WMS duplicate names](../../docs/programming/troubleshooting.md#duplicate-names-in-nested-groups)                                                                                                                                  |
| Style/time/config/table AND filters                                                          | [Filter sources](../../docs/programming/layer-filters.md#overview)                                                                                                                                                                 |
| Simple geometry visibility limitation, item identity                                         | [Style-based filters](../../docs/programming/layer-filters.md#filter-source-1-class-filter-style-based)                                                                                                                            |
| Batched filter updates                                                                       | [Batch synchronization](../../docs/programming/layer-filters.md#batch-operations-and-filter-synchronization)                                                                                                                       |
| Time ranges, handle count, service-specific filters                                          | [Range types](../../docs/programming/time-dimension.md#range-types), [Handle modes](../../docs/programming/time-dimension.md#slider-handle-modes), [Filter generation](../../docs/programming/time-dimension.md#filter-generation) |
| VCS time overlay                                                                             | [Plugin overrides](../../docs/programming/time-dimension.md#plugin-config-override), [GeoCore resolution](../../docs/app/config/configuration-reference.md#error-handling)                                                         |
| Raster defaults                                                                              | [Raster sources](../../docs/app/config/configuration-reference.md#raster-sources-wms-esri-image-xyz)                                                                                                                               |

## Enforcement reminders

- Both layer tiers are required; display names use `getLayerNameCascade`; groups specify entryType.
- Proxy is per-instance; group opacity changes affect siblings and restore needs all groups/leaves.
- Effective visibility includes parents; range checks use the current resolution API, not old zoom-only calls.
- Full-path WMS lookup must preserve duplicate segments and cycle protection without breaking ordinary service lookup.
- GeoPackage inference is separate: source-only GeoJSON/CSV fixes do not cover its blank columns.

## Source navigation

- GeoPackage: `api/config/reader/geopackage-reader.ts` → WKB `setProperties` → table `memoColumns`.
  Inspect both inference and consumers; explicitly nest the table entry for deterministic test paths.
- WMS: `ogc-wms.ts` metadata-path helpers; `add-layer-utils.ts` path lookup; tree walkers and ordered paths.
- Opacity: `abstract-base-layer.ts` cap, `GVGroupLayer` cascade/addLayer reapplication, LayerController snapshot.
- [No-geometry basemaps](../../docs/app/config/configuration-reference.md#basemapoptions-required): labels can be the only layer;
  `createCoreBasemap` uses their tile metadata (origin, extent, resolutions, zoom) and copyright when no geometry layer
  supplies it (#3788).
- Panel presentation of hidden layers belongs to controller/store and UI logic, not the layer domain:
  see [controller/store routing](controllers-store.md#source-navigation) and [UI routing](ui-style-a11y-i18n.md#source-navigation-and-translation-workflow). Runtime visibility rules remain in the linked runtime invariants.
- Scale: `MapViewer.computeEffectiveLayerScales` → `LayerController.updateLayerInVisibleRange` →
  `AbstractBaseGVLayer.isInVisibleRange(currentResolution)`; inspect signatures before copying old recipes.
- Time: DateMgt OGC parser, ESRI normalization, TimeSliderController filter generation and registration.

### Feature-info query responsiveness

The [query coordination contract](../../docs/programming/layerset-architecture.md#feature-info-query-flow)
is implemented by `FeatureInfoLayerSet` and `vector/query-point-features.ts`.
Keep query-local abort controllers across every yield and deferred geometry callback; checking the
replaceable instance field can let an old query write into the latest query's store.
Completion events still settle each caller, including `MapViewer.simulateMapClick`; unfinished
entries in a superseded caller's result are marked `cancelled` without publishing to the store.

The Shoreline BC CSV reproduction in #3789 loads 12,673 **points**, despite the issue describing
lines. A prior profiling note attributed the hotspot to OL canvas hit-test readbacks rather than
formatting/icons; verify that attribution with a browser profile. The point-query helper starts
from the layer's rendered extent, cooperatively resolves styles, and bounds candidates using symbol
anchor/size/scale/displacement before replaying OL
builders/executors for exact pixel hits in batches. Expand each executor batch's hit buffer to its
largest symbol radius: OL otherwise culls source geometries by the layer render buffer before testing
their rendered pixels. Unsupported styles and wrapped/decluttered replays must retain the standard
map query; do not replace them with geometry-only proximity tests. Non-point queries also fall back,
and feature-info formatting remains synchronous.

### Metadata URL schemes

The [public mixed-content contract](../../docs/programming/troubleshooting.md#metadata-advertised-resource-urls)
is implemented by `ServicesManagement.ensureHttpsOnSecurePage` in `geo/utils/services-management.ts`.
Apply it when consuming advertised URLs, before proxy wrapping; do not rewrite embedded query URLs or
XML namespace identifiers. OGC items and next links resolve against their service/page URL before upgrading,
so relative links also follow the secure-page policy after resolution.

### OGC discovery restrictions

The [public URL restriction contract](../../docs/programming/troubleshooting.md#wfs-and-wms-url-layer-restrictions)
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

Routing alias retained for MapGeoExpert: read [runtime invariants](../../docs/programming/adding-layer-types.md#runtime-invariants).
The current source's buffer is 0.11; UI/query gates use OL resolution limits, not the obsolete
three-argument `isInVisibleRange` recipe.
