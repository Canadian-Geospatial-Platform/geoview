# Release Candidate — v2.4.0

> **Instructions:** One line per merged pull request change, newest week first. Put details in the pull request description, not here.
> Follow the [release candidate maintenance procedure](testing/release/README.md#release-candidate-maintenance).

## Breaking Changes

| Change                                                                                                                                                                                                                                                        | Migration                                                                                                                                                       | Issue                                                                        | PR                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `MapViewer` removed `getPluginAsync`, `getCenter`, `getMapSize`, `getCoordinateFromPixel`, `setExtent`, `setMaxExtent`, `waitAllLayersStatus`, `waitForLayersLoaded`                                                                                          | Use `getView().getCenter()`, `map.getSize()`, `zoomToExtent()`, `layer.waitForAllLayersStatus()`, `layer.waitForLayersLoaded()`; the others have no replacement | —                                                                            | [PR #3544](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3544) |
| `MapViewer.zoomToExtent(extent, useAnimation, options)` and `LayerApi.zoomToLayerExtent(layerPath, useAnimation, fitOptions?)` gained `useAnimation`; `setMapZoomLevel` no longer returns a Promise                                                           | Pass `useAnimation` before the options; do not await `setMapZoomLevel`                                                                                          | —                                                                            | [PR #3544](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3544) |
| `getNorthArrowAngle()` and `degreeRotation` are numbers instead of strings; `whenThisThen` has no default timeout                                                                                                                                             | Remove string parsing; pass a timeout to `whenThisThen` when one is needed                                                                                      | —                                                                            | [PR #3544](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3544) |
| Events renamed: `onMapZoomEnd` → `onMapResolutionChanged`, `onMapChangeSize` → `onMapSizeChanged`; `mapController.setClickCoordinates` → `performMapClickAction`; `emitLayerFilterApplied` is private                                                         | Use the new names (and matching `off*` methods)                                                                                                                 | —                                                                            | [PR #3544](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3544) |
| Layer config creation takes `TypeLayerEntryShell[]` (`layerEntries`) instead of `layerIds`; `fetchWMSMetadata`/`fetchWFSMetadata`/`fetchWMTSMetadata` return `FetchWithProxyResult<T>`; `CallbackNewMetadataDelegate` removed; `getOLLayerAsync()` deprecated | Pass layer entry objects; read data from the result wrapper; use GV layer types                                                                                 | [#3562](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3562) | [PR #3589](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3589) |
| `getScaleInfoFromDomElement(mapId)` is an instance method without `mapId`                                                                                                                                                                                     | Call it on the map viewer instance                                                                                                                              | [#3575](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3575) | [PR #3580](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3580) |
| Map, layer, controller and STAC browser zoom methods resolve `true` when the zoom completes and `false` when interrupted (previously `undefined`)                                                                                                             | Callers that test for `undefined` must handle a boolean                                                                                                         | [#3332](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3332) | [PR #3804](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3804) |
| `StacBrowserLayoutUtils`, `StacBrowserController.ZOOM_PADDING` and `TypeStacZoomPadding` removed; `zoomToLonLatBbox` requires `padding`                                                                                                                       | Use `TypeMapFitPadding` and the `DomHelper.Map` fit-padding helpers                                                                                             | [#3747](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3747) | [PR #3750](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3750) |
| `GeoViewMUIShape` export removed                                                                                                                                                                                                                              | Use `GeoViewShapeTokens`                                                                                                                                        | [#3681](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3681) | [PR #3684](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3684) |
| UI `Select` requires exactly one `label` or `aria-label`, and `inputLabel.id` is removed; `Slider` removed `ariaLabelledby`                                                                                                                                   | Use `labelId`; use `aria-labelledby` or `getAriaLabel(index)`                                                                                                   | [#3657](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3657) | [PR #3678](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3678) |
| WMS layer config `fetchVectorsOnWFS` renamed `fetchVectorsExternally` (covers WFS and OGC API Features)                                                                                                                                                       | Rename the property; default stays `true`                                                                                                                       | —                                                                            | [PR #3662](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3662) |
| Swiper `layers` items are `{ layerPath, side }` objects instead of strings; swiper schema `version` 1.0 → 1.1                                                                                                                                                 | Replace `"path/0"` with `{ "layerPath": "path/0", "side": "left" }`                                                                                             | [#3625](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3625) | [PR #3659](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3659) |
| `MapViewer.setView` `rotation` is in degrees, like the config                                                                                                                                                                                                 | Convert radians to degrees before calling                                                                                                                       | [#3788](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3788) | [PR #3799](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3799) |
| `coordinateInfoEnabled: true` with `hideCoordinateInfoSwitch: true` keeps coordinate info on (it was forced off)                                                                                                                                              | Set `coordinateInfoEnabled: false` to keep it off                                                                                                               | [#3788](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3788) | [PR #3799](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3799) |
| `GeoUtilities.getLength()` and `getArea()` require a `projection` argument                                                                                                                                                                                    | Pass the projection of the geometry coordinates                                                                                                                 | [#3771](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3771) | [PR #3783](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3783) |
| Core `schema.json` validates `zoomAndCenter`, rejects `geochart`/`share` in `appBar.tabs.core`, uses `pointMarkers` `projectionCode` and requires `footerBar.tabs.custom` `id`                                                                                | Fix configs that now log `SCHEMA VALIDATION` warnings; rename `projection` to `projectionCode`                                                                  | [#3667](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3667) | [PR #3816](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3816) |
| Package schemas match package code: custom-legend requires `legendList` and group `text`; geochart requires `layers`/`layerId`; swiper `keyboardOffset` removed                                                                                               | Update package configs that log schema errors                                                                                                                   | [#3667](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3667) | [PR #3816](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3816) |
| Developer: MUI v7 → v9 (`inputProps` → `slotProps.input`, `PopperProps` → `slotProps.popper`, system props → `sx`, `*Outline` icons → `*Outlined`)                                                                                                            | Update MUI props and icon names in plugins                                                                                                                      | —                                                                            | [PR #3545](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3545) |
| Developer: viewer element IDs use `${mapId}-suffix` (`${mapId}-shell`, `${mapId}-map`, `${mapId}-main-map`, ...)                                                                                                                                              | Update plugin, test and CSS selectors                                                                                                                           | [#3221](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3221) | [PR #3634](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3634) |
| Developer: Node.js 24.22.1+ (<25), Rush 5.181.0, pnpm 11.1.1; `rush build` runs non-mutating `npm run check`                                                                                                                                                  | Install Node 24, `rush install`; run `npm run format`/`npm run fix` from `packages/`                                                                            | [#3702](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3702) | [PR #3721](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3721) |
| Developer: internal folder index files removed; `unmountMap`/`initMapDivFromFunctionCall` moved to `core/map-mount.tsx`; ESLint enforces direct imports and `import/no-cycle`                                                                                 | Import from defining modules; plugins use only `geoview-core` and `geoview-core/ui`                                                                             | [#3711](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3711) | [PR #3727](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3727) |
| Developer: `theme.zIndex.focusDialog` removed | Use `theme.zIndex.modal` | [#3582](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3582) | [PR #3838](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3838) |

## Config Schema Changes

- Added `canada.ca` to `theme`; default stays `geo.ca` — [#3609](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3609) · [PR #3616](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3616)
- `map.interaction` is optional and defaults to `dynamic` — [PR #3584](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3584)
- Added `guide` to `footerBar.tabs.core` and `selectedTab` enums — [#3648](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3648) · [PR #3649](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3649)
- Added swiper `interactive` (default `false`); `layers` shape change is in Breaking Changes — [#3625](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3625) · [PR #3659](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3659)
- Added custom-legend header `fontSizeStep`; numeric `fontSize` is deprecated — [#3737](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3737) · [PR #3741](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3741)
- Renamed WMS `fetchVectorsOnWFS` to `fetchVectorsExternally` (see Breaking Changes) — [PR #3662](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3662)
- Added ESRI Dynamic `hitToleranceOffset` — [PR #3733](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3733)
- EPSG:3573 accepts core basemap ids and `shaded`/`labeled: true` — [PR #3767](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3767)
- `coordinateInfoEnabled` default annotation is `false`; `schema-default-config.json` lists coordinate-info settings and `enableRotation` — [#3788](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3788) · [PR #3799](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3799)
- Core and package schemas match TypeScript types and runtime defaults; drawer `style` is an object schema; filter-panel `currency` default is `CAD` — [#3667](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3667) · [PR #3816](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3816)

## Week of 2026-12-14

- [fix] App-bar panels animate on close; closed panels leave the tab order and respect reduced motion — [#3829](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3829) · [PR #3838](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3838)
- [fix] z-index uses named theme layers; spacing, line heights and transitions use theme tokens — [#3582](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3582) · [PR #3838](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3838)
- [docs] Weekly one-line release candidate tracker; new `/prepare-release` skill archives it, bumps versions and drafts release notes — [#3839](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3839)
- [docs] Reorganized `docs/` by reader goal; `overview/moved-pages.md` maps old URLs — [#3825](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3825) · [PR #3833](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3833)
- [docs] Corrected developer docs and release-testing definitions 01–26 against the source — [#3828](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3828) · [PR #3831](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3831)
- [build] Removed `@react-spring/web` from core; fades use the MUI Fade wrapper and reduced-motion-aware CSS — [#3740](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3740) · [PR #3827](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3827)
- [docs] Labelled Markdown code fences, single-quoted JS/TS examples and new `npm run docs:format:check` — [#3815](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3815) · [PR #3826](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3826)
- [build] New `npm run docs:check` link checker and `docs-links.yml` workflow; fixed broken links and heading IDs — [#3817](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3817) · [PR #3826](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3826)
- [a11y] Lightbox controls follow the active theme and shared focus indicator; removed `vendor.css` — [#3822](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3822) · [PR #3824](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3824)
- [build] ESLint warns on zero-length CSS values with units; normalized affected styles — [#3719](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3719) · [PR #3820](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3820)
- [build] Dependency updates — [PR #3823](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3823)

## Week of 2026-12-07

- [docs] One owner per documentation topic; package READMEs follow one template — [#3667](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3667) · [PR #3816](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3816)
- [fix] Core and package schemas match TypeScript types and runtime defaults (see Breaking Changes) — [#3667](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3667) · [PR #3816](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3816)
- [fix] Sanitized HTML in particular feature attributes — [PR #3819](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3819)
- [a11y] Normalized theme colour roles; severity colours meet AA contrast; restored map-info hover feedback — [#3720](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3720) · [PR #3814](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3814)
- [test] Automated Global Language Switching and panel shortcut checks — [PR #3810](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3810)
- [a11y] Zoom methods report completion; "Zoom to layer" stays `aria-disabled` after its zoom — [#3332](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3332) · [PR #3804](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3804)
- [fix] Drawer undo/redo, style clone, Star sketch, measurement projection and text-editing regressions — [#3772](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3772) · [PR #3803](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3803)
- [fix] Layer panel, Data Table and Swiper interaction fixes; Time Slider tab hides after the last temporal layer is removed — [#3790](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3790), [#3796](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3796) · [PR #3802](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3802)
- [build] Dependency updates — [PR #3807](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3807)

## Week of 2026-11-30

- [a11y] Escape distinguishes crosshair and mouse Details; guide-only Details sub-panel Close restores focus — [#3779](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3779), [#3798](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3798) · [PR #3800](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3800)
- [fix] Map view settings: `nogeom` labels, `enableRotation`, rotation in degrees, coordinate info, initial click opens Details — [#3788](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3788) · [PR #3799](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3799)
- [fix] Add Layer limits WMS and WFS to listed `LAYERS`; GeoCore empty lists fall back to resolved entries — [#3707](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3707), [#3777](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3777) · [PR #3784](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3784)
- [a11y] Ctrl+M scrolls a clipped map into view; fullscreen exit restores keyboard tools; Data Table header tooltip fixes — [#3775](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3775), [#3780](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3780) · [PR #3793](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3793)
- [fix] Measure results stay correct after a projection switch; live total while drawing — [#3771](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3771) · [PR #3783](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3783)
- [fix] Zoom to elements applies map padding so features stay visible — [PR #3795](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3795)
- [docs] Documented accessible Collapse controls and Slider thumb names — [PR #3792](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3792)
- [test] More layer function tests and shared tester optimizations — [PR #3764](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3764)
- [build] Dependency updates — [PR #3794](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3794)

## Week of 2026-11-23

- [a11y] Layer info sections use `<h3>` headings and semantic lists — [#3781](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3781) · [PR #3785](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3785)
- [a11y] Settings button with keyboard navigation switch; Ctrl/Cmd+M closes app-bar panels and popovers — [#3694](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3694) · [PR #3751](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3751)
- [perf] Data panel stops re-rendering the Data Table on map extent changes unless Filter to extent is on — [#3730](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3730) · [PR #3770](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3770)
- [feat] EPSG:3573 core basemaps, projection selector and overview map — [PR #3767](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3767)
- [fix] Drag panning without focus, fullscreen fallback, shared page-scroll gap and short Data Table panels — [#3742](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3742) · [PR #3765](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3765)
- [fix] HTTPS for all service calls — [PR #3769](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3769)
- [build] Dependency updates — [PR #3768](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3768)

## Week of 2026-11-16

- [feat] Details "Zoom to all results"; bounded feature zoom; fit padding avoids map controls — [#3705](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3705) · [PR #3759](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3759)
- [fix] OGC API Features pagination, GeoCore ESRI Feature `layerId`, ESRI Dynamic `BBOX` case and fetch retry — [#3756](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3756), [#3754](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3754), [#3755](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3755) · [PR #3758](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3758)
- [build] Dependency updates — [PR #3761](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3761)

## Week of 2026-11-09

- [feat] Feature zoom keeps the feature visible beside an open app-bar panel; shared 25px fit padding — [#3747](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3747) · [PR #3750](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3750)
- [test] Optimized test suites; layer-registration waits reject when the config errors — [PR #3749](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3749)
- [feat] Fixed ESRI Feature icon offsets; added ESRI Dynamic `hitToleranceOffset` — [PR #3733](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3733)
- [build] Dependency updates — [PR #3753](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3753)

## Week of 2026-11-02

- [fix] App-bar and map-info activation scrolls the whole map section into view — [#3708](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3708) · [PR #3746](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3746)
- [a11y] Design-pixel typography scale and theme tokens; `geoViewFontSize` deprecated — [#3737](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3737), [#2846](https://github.com/Canadian-Geospatial-Platform/geoview/issues/2846) · [PR #3741](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3741)
- [fix] WFS 2.0 paging, Details highlight synchronization and data-table filter clearing — [PR #3736](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3736)
- [build] `no-floating-promises` with `ignoreVoid: false`; `ControllerRegistry` dependency injection restored — [PR #3736](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3736)
- [a11y] On-map measure and drawer guidance, Ctrl+Z vertex undo and Enter/Space at the pointer — [#3712](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3712) · [PR #3738](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3738)
- [fix] GeoJSON injection accepts OpenLayers projections; `setGeojsonSource` accepts objects and JSON strings — [#3706](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3706) · [PR #3735](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3735)

## Week of 2026-10-26

- [a11y] Data Table toolbar zoom, extent-filter row count and row-zoom highlight — [#3704](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3704), [#3700](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3700), [#3709](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3709) · [PR #3734](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3734)
- [build] Removed barrel-import cycles and stale `package-lock.json` files — [#3711](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3711) · [PR #3727](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3727)
- [a11y] Right panel and Data Table scrolling keep the table and scrollbar visible — [#3697](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3697) · [PR #3728](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3728)
- [fix] Theme generation uses semantic MUI palette roles and theme-aware scrollbars — [#3698](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3698) · [PR #3717](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3717)
- [build] Node 24 toolchain, Rush 5.181.0, pnpm 11.1.1 and GitHub Actions modernization — [#3702](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3702) · [PR #3721](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3721)
- [docs] Added comparison, capabilities and installation sections — [#3710](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3710) · [PR #3715](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3715)
- [fix] Fullscreen exit restores the original center and zoom — [#3674](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3674) · [PR #3714](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3714)

## Week of 2026-10-19

- [feat] STAC browser functions, customization and NAPL demo — [PR #3687](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3687)
- [feat] Expanded WFS SLD rendering and line-endpoint symbology; improved WFS GML field types — [PR #3662](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3662)
- [feat] WMS feature info and time filtering through an associated WFS or OGC API Features service — [PR #3662](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3662)

## Week of 2026-10-12

- [feat] `getViewportBoundaryLonLat()` and `fitViewportToMidpointsLonLat()` — [#3675](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3675) · [PR #3693](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3693)
- [a11y] MUI 9.4 theme `focusVisible`, native buttons, `jsx-a11y` lint and accessible Swiper slider — [#3641](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3641), [#3642](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3642), [#3679](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3679), [#3691](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3691) · [PR #3692](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3692)
- [docs] Refactored AI documentation — [#3688](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3688) · [PR #3690](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3690)
- [fix] Maps resize with their host or parent container — [#3621](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3621) · [PR #3685](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3685)
- [fix] Filter Panel raster layers and number formatting — [PR #3686](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3686)

## Week of 2026-10-05

- [fix] Layers panel reloads layers that failed on first load — [#3666](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3666) · [PR #3682](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3682)
- [a11y] Border radius uses named MUI shape tokens — [#3681](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3681) · [PR #3684](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3684)
- [a11y] Slider thumb names and value text; native buttons in layer settings; Select naming — [#3657](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3657), [#3656](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3656) · [PR #3678](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3678)
- [fix] CanNor demo and WCAG Shift+Tab fix — [PR #3676](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3676)

## Week of 2026-09-28

- [feat] Filter Panel search bar and zoom to filtered features — [PR #3653](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3653)
- [feat] Improved ESRI `drawingInfo` conversion, including picture fill legends — [PR #3665](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3665)
- [fix] Theme spacing uses the 8px MUI scale; removed redundant CSS — [#3069](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3069) · [PR #3658](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3658)
- [feat] Interactive Swiper with per-layer sides; smoother drag, resize alignment and hover suppression — [#3625](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3625) · [PR #3659](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3659)

## Week of 2026-09-21

- [feat] WMS style and ESRI raster-function selection; temporal metadata in Layer Info; QGIS group dimension — [#3570](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3570) · [PR #3645](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3645)
- [fix] Calendar-aware time-slider steps, faster long ranges and WMS group selection in Add Layer — [#3570](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3570) · [PR #3645](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3645)
- [fix] `selectedLayersLayerPath` resolves GeoCore UUIDs; new `getGeoviewLayerByRootId()` — [#3633](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3633) · [PR #3655](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3655)
- [fix] ESRI Dynamic identify pairs geometries by OBJECTID — [#3636](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3636) · [PR #3654](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3654)
- [fix] A panel configured in both bars is kept in the app bar only — [#3648](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3648) · [PR #3649](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3649)

## Week of 2026-09-14

- [fix] Specific layer-load errors and grouped progress notifications — [#3388](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3388) · [PR #3646](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3646)
- [feat] Hidden layers section with eye toggle in Details, Data Table, Chart and Time Slider — [#3635](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3635) · [PR #3643](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3643)
- [a11y] Native `:focus-visible`, keyboard-only form focus indicators and lightbox navigation focus — [#3607](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3607), [#3630](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3630), [#3637](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3637) · [PR #3639](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3639)
- [fix] Map-scoped DOM helpers and `cgpv.api.utilities.dom`; multi-map guide search and layer scrolling — [#3221](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3221) · [PR #3634](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3634)

## Week of 2026-09-07

- [fix] Very complex ESRI Dynamic geometries no longer freeze highlighting — [#3162](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3162) · [PR #3631](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3631)
- [fix] `zoomToExtentRestricted` scale limits, WMS fallback formats and feature-info result mapping — [#3475](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3475) · [PR #3627](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3627)
- [a11y] Footer close focus trap, notification count styling and unique map-scoped IDs — [#3618](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3618), [#3622](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3622), [#3220](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3220) · [PR #3629](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3629)
- [fix] Large ESRI Feature layers load on first try; data-table loading indicator for vector layers — [#3613](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3613) · [PR #3628](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3628)
- [fix] Data Table no longer crashes on an empty field name — [PR #3626](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3626)
- [fix] WMS duplicate group names and invalid native CRS — [#3521](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3521) · [PR #3624](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3624)
- [a11y] Theme focus indicator system — [#3604](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3604), [#3236](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3236) · [PR #3606](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3606)

## Week of 2026-08-31

- [feat] `canada.ca` display theme — [#3609](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3609) · [PR #3616](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3616)
- [test] Test-suite duration timers and timing fixes — [PR #3615](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3615)
- [build] Development builds show a `-dev.<shortHash>` version suffix — [#3610](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3610) · [PR #3617](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3617)
- [fix] Collapsed footer bar no longer exceeds the configured map height — [#3601](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3601) · [PR #3602](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3602)
- [fix] Swiper clips only selected layers; time-slider reset and dual-handle limits — [#3597](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3597), [#3569](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3569), [#3599](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3599) · [PR #3600](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3600)

## Week of 2026-08-24

- [fix] OSDP configs set `canRemoveSublayers: false` — [PR #3603](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3603)

## Week of 2026-08-17

- [a11y] Export and time-slider reflow, About panel theme tokens and typed style files — [#3594](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3594), [#3595](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3595), [#3490](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3490), [#3477](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3477) · [PR #3596](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3596)
- [a11y] Guide anchors, footer tabs, Details prev/next focus, fullscreen keyboard mode and legend styling — [#3524](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3524), [#3418](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3418), [#3567](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3567), [#3591](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3591) · [PR #3593](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3593)

## Week of 2026-08-10

- [fix] Proxy metadata results, map-info view padding, overview map visibility, Swiper opacity and WMS proxy CRS — [#3562](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3562) · [PR #3589](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3589)
- [a11y] Responsive version, attribution, notifications and nav bar poppers — [#3558](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3558) · [PR #3588](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3588)

## Week of 2026-08-03

- [docs] Updated the release candidate tracker — [PR #3586](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3586)
- [a11y] Nav bar and map info bar reflow; store-driven overview map visibility — [PR #3581](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3581)
- [fix] App bar CSS regressions — [PR #3585](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3585)
- [fix] `map.interaction` is optional — [PR #3584](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3584)

## Week of 2026-07-27

- [fix] Zoom-to-extent completion, WMTS metadata and WFS response formats — [#3575](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3575) · [PR #3580](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3580)
- [a11y] App bar reflow with overflow navigation arrows — [PR #3579](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3579)

## Week of 2026-07-20

- [a11y] Data Table keyboard focus, spacer-cell semantics and long-word wrapping — [#3568](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3568), [#3572](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3572), [#3450](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3450), [#3460](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3460) · [PR #3574](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3574)
- [fix] Proxy configuration, OGC URL validation and tile-load status — [PR #3564](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3564)

## Week of 2026-07-13

- [fix] GeoCore inline layer overrides take precedence over GCS custom configs — [#3548](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3548) · [PR #3563](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3563)
- [docs] AI instructions, TestCreator and automation-candidate updates — [PR #3556](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3556)
- [a11y] Panels reflow at 400% zoom — [#3560](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3560) · [PR #3561](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3561)
- [fix] WMS queries through WFS, projection metadata, inherited scales and invalid dates — [PR #3555](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3555)
- [feat] New Filter Panel package — [PR #3535](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3535)

## Week of 2026-07-06

- [fix] KML malformed HTML, Add Layer spinner and group error status — [#3549](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3549), [#3550](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3550), [#3551](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3551) · [PR #3554](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3554)
- [fix] Config merge no longer duplicates `geoviewLayerConfig` — [PR #3547](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3547)
- [test] Release testing pages and release candidate tracker — [PR #3537](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3537)
- [feat] One-shot event helpers, `waitForMapViewer` and zoom without animation; map controller refactor — [PR #3544](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3544)
- [build] MUI v7 → v9 upgrade — [PR #3545](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3545)

## Week of 2026-06-29

- [a11y] Add Layer inline validation — [PR #3541](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3541)

## Test Plan Changes

- [A] `suite-map-config`: view-settings rotation, `nogeom` labels, coordinate info and initial click Details — [#3788](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3788) · [PR #3799](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3799)
- [M] `10-details.md`, `12-view-settings.md`: coordinate info before a click; gestures after a projection change — [#3788](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3788) · [PR #3799](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3799)
- [A] `suite-time-slider`, `suite-swiper`: grouped selection, footer tab lifecycle and repeated activation sides — [#3790](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3790), [#3796](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3796) · [PR #3802](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3802)
- [C] ESRI Dynamic Time Slider footer lifecycle — [#3796](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3796) · [PR #3802](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3802)
- [A] `suite-utilities`, `suite-map-functions`: geodesic measures across projections and measurement reprojection — [#3771](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3771) · [PR #3783](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3783)
- [M] `05-navbar.md`: Measure live total, projection switch and language switch — [#3771](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3771) · [PR #3783](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3783)
- [A] `suite-core`: Drawer style history clones and Star undo geometry — [#3772](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3772) · [PR #3803](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3803)
- [M] `13-projection.md`, `17e-package-drawer.md`: Drawer measurements, Star cancel, history, Ctrl+M and text — [#3772](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3772) · [PR #3803](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3803)
- [A] `suite-map-functions`, `suite-layer-functions`, `suite-details`, `suite-time-slider`: language switching — [PR #3810](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3810)
- [A] `suite-geochart`, `suite-layer-functions`, `suite-time-slider`, `suite-data-table`: panel shortcuts — [PR #3810](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3810)
- [M] `02-map.md`, `11-data-table.md`: unfocused touch panning, fullscreen fallback and very short panels — [#3742](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3742) · [PR #3765](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3765)
- [M] `21-wcag-accessibility.md`: Ctrl+M closure, overlay guards, Details focus and map click checks — [#3694](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3694) · [PR #3751](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3751)
- [A] `suite-a11y-ux`: Details sub-panel Close/Escape focus and reverse Enable map link — [#3779](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3779), [#3798](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3798) · [PR #3800](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3800)
- [A] `suite-config`: WMS/WFS `LAYERS` filtering and GeoCore list fallback — [#3707](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3707), [#3777](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3777) · [PR #3784](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3784)
- [M] `08-layers.md`: WFS `LAYERS` restriction with the BC water-wells service — [#3707](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3707), [#3777](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3777) · [PR #3784](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3784)
- [A] `suite-details`: group extent zoom, bounded feature zoom and zoom button state — [#3705](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3705) · [PR #3759](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3759)
- [A] `suite-layer-functions`, `suite-map-functions`: `setOrToggleLayerVisibility`; UI tests merged and Map 7 removed — [PR #3749](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3749)
- [A] `suite-layer-functions`, `suite-utilities`: GeoJSON source injection, reprojection and projection dispatch — [#3706](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3706) · [PR #3735](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3735)
- [A] `suite-layer`: large WFS/WMS configurations and Geomet legend tolerance — [PR #3736](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3736)
- [A] `suite-map-config`: viewport boundary and midpoint fitting — [#3675](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3675) · [PR #3693](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3693)
- [M] `20-edge-cases.md`: resizable host container — [#3621](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3621) · [PR #3685](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3685)
- [A] `suite-core`: ESRI picture fill legend styles — [PR #3665](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3665)
- [A] `suite-swiper`: per-layer sides, progressive registration, config persistence, settings and hover — [#3625](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3625) · [PR #3659](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3659)
- [M] `17c-package-swiper.md`: map resize and interactive mode — [#3625](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3625) · [PR #3659](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3659)
- [A] `suite-layer`, `suite-time-slider`: CDT landcover group dimension — [#3570](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3570) · [PR #3645](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3645)
- [A] `suite-layer-functions`, `suite-map-config`: GeoCore root-id lookup and `selectedLayersLayerPath` resolution — [#3633](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3633) · [PR #3655](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3655)
- [A] `suite-layer-functions`: ESRI Dynamic junction geometry pairing; the `10-details.md` row is `C` — [#3636](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3636) · [PR #3654](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3654)
- [A] `suite-layer-functions`: `setLayerVisibleIncludingParents` — [#3635](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3635) · [PR #3643](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3643)
- [M] `08-layers.md`: hidden layer lists in Details, Data Table, Chart and Time Slider (Map 11) — [#3635](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3635) · [PR #3643](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3643)
- [A] `suite-map-functions`: `testControllerGetFooterHeight` — [#3221](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3221) · [PR #3634](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3634)
- [A] `suite-data-table`: empty field name does not crash the table — [PR #3626](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3626)
- [A] `suite-layer-functions`: geometry without `outFields` and `zoomToExtent` cases — [#3475](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3475) · [PR #3627](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3627)
- [A] `suite-layer-functions`: WMS duplicate group names — [#3521](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3521) · [PR #3624](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3624)
- [M] `08-layers.md`: WMS duplicate group names in Add Layer and Map 10 — [#3521](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3521) · [PR #3624](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3624)
- [A] `suite-map-config`: fixed-height maps with and without a footer — [#3601](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3601) · [PR #3602](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3602)
- [A] `suite-swiper`, `suite-time-slider`: Swiper render isolation, time-slider reset and dual-handle limits — [#3597](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3597), [#3569](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3569), [#3599](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3599) · [PR #3600](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3600)
- [A] `suite-layer`: WMTS, Vector Tiles and XYZ tiles; explicit DOM waits in testers — [#3562](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3562) · [PR #3589](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3589)
- [A] `suite-data-table`, `suite-details`, `suite-map-config`: table filters, Details queries and field aliases — [PR #3556](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3556)
- [A] `suite-layer-functions`: GeoCore group with `defaultVisibility: false` — [PR #3544](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3544)
- [M] `docs/testing/release/`: release testing pages — [PR #3537](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3537)
- [M] `docs/testing/release/`: definitions 01–26 corrected; new sections 14, 17d and 21 — [#3828](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3828) · [PR #3831](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3831)

## Notes for Release Notes Author

Highlight the temporal-layer improvements: WMS group dimensions now synchronize supported sibling layers with the time slider, normalized metadata retains ISO 8601 interval durations, and Layer Info exposes the resulting temporal metadata. Layer Settings also provides metadata-aware WMS style and ESRI Image raster-function selection.

Call out the new hidden-layer workflow in Details, Data Table, Chart, and Time Slider panels, including parent visibility restoration and accessible list behavior. The release includes regression coverage for WMS group dimensions, duplicate WMS group names, large ESRI Feature loading, and ESRI Dynamic geometry pairing.

Also highlight that time-slider navigation now treats month and year intervals as calendar units, preserving dates across leap years, while long daily ranges remain responsive through sparse marks and calendar snapping.
