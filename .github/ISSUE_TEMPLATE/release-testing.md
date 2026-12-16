---
name: 🧪 Release Testing
about: Track manual release testing progress for a specific version
title: "[RELEASE TEST] vX.Y.Z"
labels: ["testing", "release"]
---

# Release Testing — vX.Y.Z

**Release candidate**: <!-- link to RC branch or tag -->
**Test environment**: <!-- URL to deployed RC -->
**Date started**: <!-- YYYY-MM-DD -->
**Testers**: <!-- @mention assigned testers -->

---

## Instructions

1. Run the **automated test suite** first ([00-automated-suite.md](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/00-automated-suite.md))
2. Check off each section below as you complete it — click the checkbox to mark done
3. If a section has failures, add a comment below with the section name and link to the bug issue
4. Once all sections are checked, the release is approved for publishing

**Splitting work**: Assign sections to team members using the table below. Edit the "Assignee" column.

| Assignee | Sections | Est. Time |
| -------- | -------- | --------- |
| @tester1 | 01–06    | ~80 min   |
| @tester2 | 07–11    | ~110 min  |
| @tester3 | 12–18    | ~105 min  |
| @tester4 | 19–26    | ~130 min  |

> Adjust assignments based on team size. The split above is for 4 testers. For 2 testers, split at section 12.

---

## 00 — Automated Suite

- [ ] All automated test suites pass ([details](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/00-automated-suite.md))

## 01 — Global

- [ ] [Full Screen](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#full-screen) (3 tests)
- [ ] [Panel Shortcuts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#panel-shortcuts) (5 tests)
- [ ] [Navigation Focus Shortcuts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#navigation-focus-shortcuts) (see 21 — WCAG Accessibility)
- [ ] [Map Section Scrolling](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#map-section-scrolling) (4 tests)
- [ ] [Guide Access](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#guide-access) (5 tests)
- [ ] [Cross-Panel Layer Visibility](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#cross-panel-layer-visibility) (2 tests)
- [ ] [All Global Settings](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#all-global-settings) (see 18 — Global Settings)
- [ ] [Geolocator / Search](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#geolocator--search) (13 tests)
- [ ] [Share URL](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#share-url) (7 tests)
- [ ] [Notifications Panel](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#notifications-panel) (10 tests)
- [ ] [Footer Bar Resize](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#footer-bar-resize-full-screen-mode-only) (5 tests)
- [ ] [Language Switching](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#language-switching) (4 tests)
- [ ] [Two-Map Shortcuts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/01-global.md#two-map-shortcuts) (1 test)

## 02 — Map

- [ ] [Projections](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/02-map.md#projections) (3 tests)
- [ ] [North Pole & North Arrow](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/02-map.md#north-pole--north-arrow) (6 tests)
- [ ] [Map Rotation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/02-map.md#map-rotation) (5 tests)
- [ ] [Map Interaction](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/02-map.md#map-interaction) (7 tests)
- [ ] [Static Map](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/02-map.md#static-map) (1 test)

## 03 — Config

- [ ] [Duplicate UUIDs](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#duplicate-uuids) (3 tests)
- [ ] [Duplicate Layer via Add Layer](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#duplicate-layer-via-add-layer) (1 test)
- [ ] [Bad Layer ID](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#bad-layer-id) (1 test)
- [ ] [Wrong Layer Type](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#wrong-layer-type) (1 test)
- [ ] [Error Layer Configs](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#error-layer-configs) (17 tests)
- [ ] [Notifications on Error](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#notifications-on-error) (1 test)
- [ ] [Default Config Behavior](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#default-config-behavior) (6 tests)
- [ ] [Duplicate Panels Across Bars](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/03-config.md#duplicate-panels-across-bars) (2 tests)

## 04 — Basemap

- [ ] [Basemap Selector](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/04-basemap.md#basemap-selector) (4 tests)
- [ ] [Labels & Shaded Relief](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/04-basemap.md#labels--shaded-relief) (6 tests)
- [ ] [Basemap with Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/04-basemap.md#basemap-with-projection-switch) (1 test)
- [ ] [useAsBasemap Layer Property](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/04-basemap.md#useasbasemap-layer-property) (1 test)

## 05 — Navbar

- [ ] [Zoom Controls](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#zoom-controls) (2 tests)
- [ ] [Rotation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#rotation) (1 test)
- [ ] [Home / Initial Extent](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#home--initial-extent) (1 test)
- [ ] [Geolocation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#geolocation) (2 tests)
- [ ] [Full Screen](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#full-screen) (4 tests)
- [ ] [Basemap Select](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#basemap-select) (1 test)
- [ ] [Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#projection-switch) (1 test)
- [ ] [Measurement Tool](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#measurement-tool) (19 tests)
- [ ] [Drawer (Plugin)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#drawer-plugin) (2 tests)
- [ ] [Navbar Visibility](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/05-navbar.md#navbar-visibility) (2 tests)

## 06 — Overview Map

- [ ] [Presence](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/06-overview-map.md#presence) (4 tests)
- [ ] [Hide on Zoom](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/06-overview-map.md#hide-on-zoom) (3 tests)
- [ ] [Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/06-overview-map.md#projection-switch) (2 tests)
- [ ] [Combined: Hide on Zoom + Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/06-overview-map.md#combined-hide-on-zoom--projection-switch) (1 test)

## 07 — Legend

- [ ] [Basic Display](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#basic-display) (3 tests)
- [ ] [Loading Status](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#loading-status) (3 tests)
- [ ] [Toggle All Controls](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#toggle-all-controls) (8 tests)
- [ ] [Visibility Toggle](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#visibility-toggle) (3 tests)
- [ ] [Full Screen & ESC](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#full-screen--esc) (4 tests)
- [ ] [Shortcuts & Actions](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#shortcuts--actions) (4 tests)
- [ ] [Style Classes Visibility](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#style-classes-visibility) (6 tests)
- [ ] [WMS Legend Images](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/07-legend.md#wms-legend-images) (2 tests)

## 08 — Layers

- [ ] [Left Panel — Layer List](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/08-layers.md#left-panel--layer-list) (11 tests)
- [ ] [Hidden Layers in Component Panels](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/08-layers.md#hidden-layers-in-component-panels) (7 tests)
- [ ] [Add Layer](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/08-layers.md#add-layer) (37 tests)
- [ ] [Right Panel — Layer Info & Settings](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/08-layers.md#right-panel--layer-info--settings) (47 tests)
- [ ] [Layer Type Configs](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/08-layers.md#layer-type-configs) (26 tests)

## 09 — Styles

- [ ] [Polygon GeoJSON](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/09-styles.md#polygon-geojson) (1 test)
- [ ] [Visual Variables](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/09-styles.md#visual-variables) (5 tests)
- [ ] [Complex Classifications](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/09-styles.md#complex-classifications) (3 tests)
- [ ] [Symbol Shapes & Fill Patterns](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/09-styles.md#symbol-shapes--fill-patterns) (4 tests)
- [ ] [Feature Labels](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/09-styles.md#feature-labels) (6 tests)

## 10 — Details

- [ ] [Basic Queries](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#basic-queries) (3 tests)
- [ ] [Layer Query Status](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#layer-query-status) (2 tests)
- [ ] [Highlighting](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#highlighting) (6 tests)
- [ ] [Active Layer Selection](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#active-layer-selection) (2 tests)
- [ ] [Lightbox Images](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#lightbox-images) (2 tests)
- [ ] [Hover Tooltip](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#hover-tooltip) (4 tests)
- [ ] [Non-Queryable Layer](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#non-queryable-layer) (1 test)
- [ ] [Feature Navigation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#feature-navigation) (5 tests)
- [ ] [Summary & Out Fields](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/10-details.md#summary--out-fields) (4 tests)

## 11 — Data Table

- [ ] [Basic Display](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#basic-display) (9 tests)
- [ ] [Filter by Map Extent](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#filter-by-map-extent) (5 tests)
- [ ] [Column Filtering](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#column-filtering) (7 tests)
- [ ] [Map Filtering from Table](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#map-filtering-from-table) (4 tests)
- [ ] [Global Search](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#global-search) (2 tests)
- [ ] [Table with Style Classes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#table-with-style-classes) (1 test)
- [ ] [Export](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#export) (4 tests)
- [ ] [Column Visibility](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#column-visibility) (4 tests)
- [ ] [Density Toggle](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#density-toggle) (2 tests)
- [ ] [Row Actions](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#row-actions) (3 tests)
- [ ] [Data Table in App Bar](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#data-table-in-app-bar) (3 tests)
- [ ] [Read-only Modal](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#read-only-modal) (1 test)
- [ ] [Column Management](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/11-data-table.md#column-management) (3 tests)

## 12 — View Settings

- [ ] [Restricted Zoom](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#restricted-zoom) (4 tests)
- [ ] [Initial View — extent](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#initial-view--extent) (1 test)
- [ ] [Initial View — layerIds](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#initial-view--layerids) (1 test)
- [ ] [Max Extent](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#max-extent) (3 tests)
- [ ] [Rotation & Home View](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#rotation--home-view) (4 tests)
- [ ] [Initial Click Coordinate](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#initial-click-coordinate) (1 test)
- [ ] [Rotation Disabled](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/12-view-settings.md#rotation-disabled) (2 tests)

## 13 — Projection

- [ ] [Geometry & Projection](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/13-projection.md#geometry--projection) (3 tests)
- [ ] [Data Table & Projection](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/13-projection.md#data-table--projection) (2 tests)
- [ ] [North Pole Flag on Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/13-projection.md#north-pole-flag-on-projection-switch) (1 test)
- [ ] [Max Extent Override & Projection](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/13-projection.md#max-extent-override--projection) (3 tests)
- [ ] [Vector Tile on Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/13-projection.md#vector-tile-on-projection-switch) (1 test)

## 14 — Map Info

- [ ] [Scale](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/14-map-info.md#scale) (2 tests)
- [ ] [Mouse Position](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/14-map-info.md#mouse-position) (2 tests)
- [ ] [Expand Map Info](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/14-map-info.md#expand-map-info) (2 tests)
- [ ] [Attribution](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/14-map-info.md#attribution) (2 tests)
- [ ] [Rotation Indicator](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/14-map-info.md#rotation-indicator) (1 test)
- [ ] [Static Map Info Bar](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/14-map-info.md#static-map-info-bar) (1 test)

## 15 — Export

- [ ] [Export Modal](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-modal) (7 tests)
- [ ] [Export Content Verification](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-content-verification) (2 tests)
- [ ] [Export with Large Legend](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-with-large-legend) (2 tests)
- [ ] [Export with Edge-Case Legend](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-with-edge-case-legend) (1 test)
- [ ] [Export by Layer Type](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-by-layer-type) (9 tests)
- [ ] [Export Formats](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-formats) (3 tests)
- [ ] [Export Edge Cases](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/15-export.md#export-edge-cases) (3 tests)

## 16 — Initial Settings

- [ ] [Selected Tab & Layer](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#selected-tab--layer) (3 tests)
- [ ] [Initial Controls](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#initial-controls) (6 tests)
- [ ] [Initial States](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#initial-states) (11 tests)
- [ ] [Cascading Behavior](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#cascading-behavior) (5 tests)
- [ ] [Opacity Cascading](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#opacity-cascading) (3 tests)
- [ ] [Initial Filters](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#initial-filters) (6 tests)
- [ ] [Filter Combination (Cross-Source)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#filter-combination-cross-source) (10 tests)
- [ ] [Layer Entry Source Config](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#layer-entry-source-config) (5 tests)
- [ ] [Deep Nesting Cascading](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/16-initial-settings.md#deep-nesting-cascading-4-levels) (3 tests)

## 17a — Time Slider

- [ ] [Layer Types](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17a-package-time-slider.md#layer-types) (4 tests)
- [ ] [Custom Time Slider](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17a-package-time-slider.md#custom-time-slider) (2 tests)
- [ ] [Slider Controls](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17a-package-time-slider.md#slider-controls) (12 tests)
- [ ] [Time Filtering](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17a-package-time-slider.md#time-filtering) (4 tests)
- [ ] [Geocore Auto-Creation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17a-package-time-slider.md#geocore-auto-creation) (1 test)

## 17b — Geochart

- [ ] [Chart Types](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17b-package-geochart.md#chart-types) (3 tests)
- [ ] [Interaction](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17b-package-geochart.md#interaction) (6 tests)
- [ ] [Geochart with CDTK](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17b-package-geochart.md#geochart-with-cdtk) (1 test)
- [ ] [Shortcut from Details](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17b-package-geochart.md#shortcut-from-details) (1 test)
- [ ] [Geocore Auto-Creation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17b-package-geochart.md#geocore-auto-creation) (1 test)

## 17c — Swiper

- [ ] [Lifecycle](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#lifecycle) (3 tests)
- [ ] [Layer Management](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#layer-management) (4 tests)
- [ ] [Orientation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#orientation) (4 tests)
- [ ] [Map Rotation with Swiper](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#map-rotation-with-swiper) (3 tests)
- [ ] [Map Resize with Swiper](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#map-resize-with-swiper) (2 tests)
- [ ] [Interactive Mode (Layer Settings Panel)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#interactive-mode-layer-settings-panel) (4 tests)
- [ ] [Swiper + Details Interaction](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17c-package-swiper.md#swiper--details-interaction) (2 tests)

## 17d — Panels

- [ ] [About Panel](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17d-package-panels.md#about-panel) (6 tests)
- [ ] [Area of Interest (AOI)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17d-package-panels.md#area-of-interest-aoi) (4 tests)
- [ ] [Custom Legend](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17d-package-panels.md#custom-legend) (6 tests)
- [ ] [Filter Panel](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17d-package-panels.md#filter-panel) (11 tests)
- [ ] [STAC Browser](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17d-package-panels.md#stac-browser) (17 tests)

## 17e — Drawer

- [ ] [Drawing Geometries](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#drawing-geometries) (11 tests)
- [ ] [Editing & Tools](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#editing--tools) (8 tests)
- [ ] [Style](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#style) (5 tests)
- [ ] [Export / Import](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#export--import) (2 tests)
- [ ] [Config Options](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#config-options) (4 tests)
- [ ] [Keyboard Shortcuts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#keyboard-shortcuts) (20 tests)
- [ ] [Projection Switch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/17e-package-drawer.md#projection-switch) (3 tests)

## 18 — Global Settings

- [ ] [Coord Info Toggle](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#coord-info-toggle) (6 tests)
- [ ] [Unsymbolized Features](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#unsymbolized-features) (2 tests)
- [ ] [Sublayer Removal](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#sublayer-removal) (2 tests)
- [ ] [Highlight Layer](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#highlight-layer) (1 test)
- [ ] [Disabled Layer Types](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#disabled-layer-types) (1 test)
- [ ] [Theme](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#theme) (4 tests)
- [ ] [Highlight Color](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#highlight-color) (2 tests)
- [ ] [Service URLs Override](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#service-urls-override) (4 tests)
- [ ] [Date Display Mode](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/18-global-settings.md#date-display-mode) (3 tests)

## 19 — Integration Flows

- [ ] [Zoom to Layer Extent](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19-integration-flows.md#zoom-to-layer-extent) (2 tests)
- [ ] [Highlight & Opacity Restore](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19-integration-flows.md#highlight--opacity-restore) (3 tests)
- [ ] [Style Classes + Toggle All](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19-integration-flows.md#style-classes--toggle-all) (2 tests)
- [ ] [Dynamic Footer Tab Lifecycle](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19-integration-flows.md#dynamic-footer-tab-lifecycle) (9 tests)

## 19b — Store Verification

- [ ] [Layer State](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19b-store-verification.md#layer-state) (3 tests)
- [ ] [Data Table State](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19b-store-verification.md#data-table-state) (4 tests)
- [ ] [Time Slider State](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19b-store-verification.md#time-slider-state) (3 tests)
- [ ] [UI State](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/19b-store-verification.md#ui-state) (2 tests)

## 20 — Edge Cases

- [ ] [Custom Legend with Error Layers](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#custom-legend-with-error-layers) (1 test)
- [ ] [Metadata Edge Cases](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#metadata-edge-cases) (4 tests)
- [ ] [Circumpolar Config](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#circumpolar-config) (1 test)
- [ ] [Error Layer Reload](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#error-layer-reload) (3 tests)
- [ ] [Two-Map Page](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#two-map-page) (1 test)
- [ ] [Outlier Test Pages](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#outlier-test-pages) (8 tests)
- [ ] [Overlay Objects](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#overlay-objects) (3 tests)
- [ ] [Config Sandbox](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#config-sandbox) (3 tests)
- [ ] [Mobile / Responsive Layout](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#mobile--responsive-layout) (3 tests)
- [ ] [Resizable Host Container](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/20-edge-cases.md#resizable-host-container) (1 test)

## 21 — WCAG Accessibility

- [ ] [Skip Links](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#skip-links) (3 tests)
- [ ] [WCAG Mode Dialog](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#wcag-mode-dialog) (4 tests)
- [ ] [Ctrl+Q Exit WCAG Mode](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#ctrlq-exit-wcag-mode) (4 tests)
- [ ] [Map Focus & Crosshair](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#map-focus--crosshair) (20 tests)
- [ ] [Tab Order](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#tab-order) (5 tests)
- [ ] [Panel Focus Trapping (WCAG Mode)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#panel-focus-trapping-wcag-mode) (30 tests)
- [ ] [Panel Full Screen Mode Focus](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#panel-full-screen-mode-focus) (10 tests)
- [ ] [Guide Panel Keyboard Navigation](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#guide-panel-keyboard-navigation) (11 tests)
- [ ] [Screen Reader & ARIA](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#screen-reader--aria) (9 tests)
- [ ] [Contrast & Visual Indicators](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#contrast--visual-indicators) (3 tests)
- [ ] [Resize, Reflow & Text Spacing](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#resize-reflow--text-spacing) (3 tests)
- [ ] [Multi-Map WCAG](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/21-wcag-accessibility.md#multi-map-wcag) (2 tests)

## 22 — API / Programmatic

- [ ] [API Functions & Events](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#api-functions--events) (6 tests)
- [ ] [Geometry API (Programmatic)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#geometry-api-programmatic) (8 tests)
- [ ] [Interactions API (Low-Level Draw)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#interactions-api-low-level-draw) (6 tests)
- [ ] [Bounding Box Selector](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#bounding-box-selector) (5 tests)
- [ ] [Add Panels API](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#add-panels-api) (5 tests)
- [ ] [API Loads (Geometry Endpoint)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#api-loads-geometry-endpoint) (3 tests)
- [ ] [PyGeoAPI Process Integration](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#pygeoapi-process-integration) (2 tests)
- [ ] [GeoJSON Feature Injection](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#geojson-feature-injection) (5 tests)
- [ ] [Events Demo](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#events-demo) (4 tests)
- [ ] [Event Lifecycle](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#event-lifecycle) (6 tests)
- [ ] [Controller Direct API](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/22-api-programmatic.md#controller-direct-api) (7 tests)

## 23 — Config Loading Methods

- [ ] [Default Config Loading (All Methods)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#default-config-loading-all-methods) (4 tests)
- [ ] [Config from URL Parameters](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#config-from-url-parameters) (3 tests)
- [ ] [Config from Div Parameters](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#config-from-div-parameters) (3 tests)
- [ ] [Config from Function Call](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#config-from-function-call) (1 test)
- [ ] [Custom Footer Height](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#custom-footer-height) (3 tests)
- [ ] [Share Function & URL Parameters](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#share-function--url-parameters) (3 tests)
- [ ] [App Geo v2 (createMapFromConfigFast)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#app-geo-v2-createmapfromconfigfast) (3 tests)
- [ ] [UI Components Demo](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/23-config-loading-methods.md#ui-components-demo) (3 tests)

## 24 — CDTK / RCS / Geocore Custom

- [ ] [CDTK WMS Services](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/24-cdtk-rcs-geocore-custom.md#cdtk-wms-services) (9 tests)
- [ ] [CDTK WFS Services](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/24-cdtk-rcs-geocore-custom.md#cdtk-wfs-services) (6 tests)
- [ ] [RCS](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/24-cdtk-rcs-geocore-custom.md#rcs-remote-config-service) (4 tests)
- [ ] [Geocore Custom](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/24-cdtk-rcs-geocore-custom.md#geocore-with-custom-inline-config) (5 tests)
- [ ] [Geocore with VCS Custom Config](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/24-cdtk-rcs-geocore-custom.md#geocore-with-vcs-custom-config) (3 tests)
- [ ] [Geocore WMS](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/24-cdtk-rcs-geocore-custom.md#geocore-wms) (3 tests)

## 25 — Developer Tools

- [ ] [ESRI Renderer Style Configuration Tool](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/25-developer-tools.md#esri-renderer-style-configuration-tool) (8 tests)
- [ ] [WFS Renderer Style Configuration Tool](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/25-developer-tools.md#wfs-renderer-style-configuration-tool) (9 tests)

## 26 — Production Configs

- [ ] [GeoDiscovery + Geochart](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#geodiscovery--geochart) (5 tests)
- [ ] [OSDP](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#osdp-open-science-data-platform) (10 tests)
- [ ] [Open Maps](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#open-maps) (6 tests)
- [ ] [Arctic SDI](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#arctic-sdi) (5 tests)
- [ ] [GSC](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#gsc-geological-survey-of-canada) (3 tests)
- [ ] [CGDI Water Resources](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#cgdi-water-resources) (3 tests)
- [ ] [World of Maps / NTS Search](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#world-of-maps--nts-search) (3 tests)
- [ ] [Flood Demo (EGS)](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/docs/programming/release-testing/26-production-configs.md#flood-demo-egs) (3 tests)

---

## Results Summary

| Section     | Pass | Fail | Blocked | Notes |
| ----------- | ---- | ---- | ------- | ----- |
| 01 — Global |      |      |         |       |
| 02 — Map    |      |      |         |       |
| 03 — Config |      |      |         |       |
| ...         |      |      |         |       |

## Issues Found

<!-- Link issues discovered during testing -->

- [ ] #XXXX — Description
- [ ] #XXXX — Description

## Sign-Off

- [ ] All sections tested
- [ ] All critical issues resolved or documented
- [ ] Release approved by: <!-- @approver -->
