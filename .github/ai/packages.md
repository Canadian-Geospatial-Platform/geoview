# Package integration and runtime routing

Public documentation is canonical. Read only the linked section for the package/task; expand only
when needed (`AGENTS.md` → Reading linked docs). This index routes package-specific work, including
behavior implemented in core controllers/stores, rather than duplicating shared architecture rules.

## Shared integration

| Topic                                                         | Canonical section                                                                                           |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Rush/webpack package registration                             | [Creating a core package](../../docs/extending/core-packages.md#creating-a-core-package)                 |
| Plugin lifecycle and package development                      | [Creating the plugin entry point](../../docs/extending/core-packages.md#creating-the-plugin-entry-point) |
| Package dependencies, building, and testing                   | [Package Management](../../docs/extending/core-packages.md#package-management)                           |
| Package `schema.json` root and draft-07 rules                 | [Package folder files](../../docs/extending/core-packages.md#create-a-folder-for-your-package)           |
| Loading through app bar, footer bar, nav bar, or corePackages | [Loading Packages](../../docs/guide/packages/README.md#loading-packages)                                      |
| Component/controller/store ownership                          | [Controller relationships](../../docs/development/architecture/controller-architecture.md#the-controller-paradigm)       |
| UI wrappers, styles, and translation conventions              | [UI reference](ui-style-a11y-i18n.md#source-navigation-and-translation-workflow)                            |

For a selected package, start with `packages/geoview-<name>/src/index.tsx`: inspect its plugin base,
`schema()`, `defaultConfig()`, `defaultTranslations()`, and lifecycle overrides when present.
Follow their actual imports to the schema, default config, components, and translations; do not
assume every package uses the same filenames or core's translation JSON files. Trace initialization
and cleanup into core controllers/stores where applicable. Use [test-suite routing](test-suite.md)
for automated tests rather than treating the test engine as a normal viewer plugin.

## Package-specific sections

| Package       | Canonical section                                                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Time slider   | [Time slider README](../../packages/geoview-time-slider/README.md), [Time dimension overrides](../../docs/development/architecture/time-dimension.md#plugin-config-override) |
| Geochart      | [Geochart README](../../packages/geoview-geochart/README.md)                                                                                                    |
| Swiper        | [Swiper README](../../packages/geoview-swiper/README.md)                                                                                                        |
| Drawer        | [Drawer README](../../packages/geoview-drawer/README.md)                                                                                                        |
| AOI panel     | [AOI panel README](../../packages/geoview-aoi-panel/README.md)                                                                                                  |
| Custom legend | [Custom legend README](../../packages/geoview-custom-legend/README.md)                                                                                          |
| About panel   | [About panel README](../../packages/geoview-about-panel/README.md)                                                                                              |
| Filter panel  | [Filter panel README](../../packages/geoview-filter-panel/README.md)                                                                                            |
| STAC browser  | [STAC browser README](../../packages/geoview-stac-browser/README.md)                                                                                            |

For packages without a dedicated public section, inspect their entry point and record verified
shared behavior in the appropriate public doc before adding a routing link here.

### Time Slider runtime

See the [footer lifecycle contract](../../packages/geoview-time-slider/README.md#overview).
After removal, `removeStoreTimeSliderLayer` must read `getStoreTimeSliderLayers(mapId)` before its empty
check: Zustand actions replace the slice, so a previously captured state object remains stale.
Keep tab hiding in `LayerCreatorController`'s removal callback and showing in `TimeSliderController`'s
registration flow; removing an unrelated layer must not be needed to hide an empty Time Slider (#3796).

### Drawer runtime

Public contract: [Drawing behavior](../../packages/geoview-drawer/README.md#drawing-behavior).

- History snapshots omit measurement overlays; removal detaches them from the map, and updates reuse an already-registered overlay (#3772).
- `DrawerStyle`, `DrawerText`, and `DrawerIcon` must retain their subclasses and independent metadata when cloned for history (#3772).
- Drawer measurements use the current map projection; see [measurement projection switches](map-architecture.md#measurement-geometries-and-projection-switches).
- Text completion in `OLTransform` differs by input: a map click outside the text applies changes before clearing selection; Enter applies changes without deselecting, whereas Esc cancels pending text edits and clears selection. Keep the EN/FR mouse and keyboard hints distinct; see [text entry](../../packages/geoview-drawer/README.md#drawing-with-the-crosshair).

### Swiper runtime

Public contract: [Swiper README](../../packages/geoview-swiper/README.md) and the
[SwiperController overview](../../docs/development/architecture/controller-architecture.md#swipercontroller).
Swiper behavior spans the package UI and core controllers; it is not owned by MapController alone.

- **SwiperController — render clipping:** Clip selected outputs through per-layer `prerender` /
  `postrender`, never renderer-container CSS `clip-path` (OL containers/canvases can be shared).
  Use `getRenderPixel` for canvas coordinates and restore WebGL scissor state. Regressions must
  prove non-target layers have no handlers.
- **SwiperController — registration:** Register each resolved path progressively, not behind
  `Promise.all`; reconcile removed paths without clearing already clipped layers while slower
  descendants load.
- **LayerSetController — hover queries:** Gate hover in `LayerSetController.#handleMapPointerStopped`
  with the SwiperController pixel hit test; clear hover results over tight divider and larger
  centered-handle bands. React `stopPropagation` can run after OL's listener and cannot reliably
  suppress queries.
- **Swiper component — drag lifecycle:** During dragging, use controller APIs to disable `DragPan`
  and viewport pointer-events; restore both on stop and unmount. An `isDragging` ref guards resize
  remounts so diagonal drag streams are not destroyed. MapController supplies generic map operations;
  rendered components must not access MapViewer or the raw OpenLayers map directly.

Verify selected descendant handlers, non-target independence, progressive loading, hover hit bands,
diagonal drag and resize/unmount restoration.

Activation must update sides even when membership already exists: `addStoreSwiperLayerPath` deduplicates
`layerPaths` but always writes the resolved side. The interactive settings subscribe to both paths and
sides; preserve the `interactive` gate rather than exposing controls for static swipers.
See the [activation contract](../../packages/geoview-swiper/README.md#plugin-methods) (#3790).
