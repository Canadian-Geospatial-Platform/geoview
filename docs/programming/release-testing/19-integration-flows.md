# 19 — Integration Flows

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-19-integration-flows.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-19-integration-flows.html) — Links to referenced test pages and navigator configs.

Multi-step workflows that test cross-panel and cross-feature interactions. These tests validate that state stays consistent across panels and operations.

## Cross-Referenced Flows

The following integration scenarios are fully covered in their domain-specific test files:

- **North Pole Lifecycle** → [13 — Projection](programming/release-testing/13-projection.md#north-pole-flag-on-projection-switch)
- **Unrestricted Zoom Extent** → [12 — View Settings](programming/release-testing/12-view-settings.md#max-extent)
- **Layers in Visible Range** → [08 — Layers](programming/release-testing/08-layers.md#layer-zoom-levels)
- **Data Table Filter by Extent** → [11 — Data Table](programming/release-testing/11-data-table.md#filter-by-map-extent)
- **Geocore Auto-Creation** → [17a — Time Slider](programming/release-testing/17a-package-time-slider.md#geocore-auto-creation) and [17b — Geochart](programming/release-testing/17b-package-geochart.md#geocore-auto-creation)
- **Time Slider Filter Store** → [19b — Store Verification](programming/release-testing/19b-store-verification.md#time-slider-state)
- **Data Table + Style Classes** → [11 — Data Table](programming/release-testing/11-data-table.md#table-with-style-classes)
- **Parent/Child Visibility** → [08 — Layers](programming/release-testing/08-layers.md#visibility) and [01 — Global](programming/release-testing/01-global.md#cross-panel-layer-visibility)
- **Wrong Layer Type Crash** → [03 — Config Validation](programming/release-testing/03-config.md#wrong-layer-type)
- **Layer Config with Table Disabled** (disabled Data Table shortcut, click does nothing) → [16 — Initial Settings](programming/release-testing/16-initial-settings.md#initial-controls), row "Table control disabled"

## Zoom to Layer Extent

Config: `configs/navigator/demos/06-zoom-layer.json`

> UI-level zoom-to-extent buttons also tested in [07 — Legend](programming/release-testing/07-legend.md#shortcuts-amp-actions) and [08 — Layers](programming/release-testing/08-layers.md#actions).

| Test                   | Description                              | Steps                                                   | Expected Result                                     | Auto |
| ---------------------- | ---------------------------------------- | ------------------------------------------------------- | --------------------------------------------------- | ---- |
| Zoom to specific layer | Map zooms to a layer's geographic extent | 1. Trigger zoom to layer extent for a specific layer ID | Map zooms to that layer's bounding extent           | M    |
| Extent bounds check    | Resulting extent matches expected values | 1. After zoom, check the resulting map extent           | Extent matches expected bounds for the target layer | M    |

## Highlight & Opacity Restore

Map: [rt-16 Map 4](https://canadian-geospatial-platform.github.io/geoview/public/rt-16-initial-settings.html) (Deep Nesting Test → Parent Group → Child (opacity 0.5), plus Child (inherits parent) and Sibling (outside group)). The layer starts hidden: turn it on first. This flow is owned here: the store check in [19b](programming/release-testing/19b-store-verification.md#layer-state) links here, and [27](programming/release-testing/27-automation-candidates.md#highlight-amp-opacity-suite-map) #25 lists it as an automation candidate.

| Test                      | Description                                | Steps                                                                                                                   | Expected Result                                                                                                                                           | Auto |
| ------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Set multi-level opacity   | Opacity at group and leaf levels           | 1. In the Layers panel, set Deep Nesting Test to 80%<br>2. Set Parent Group to 60%<br>3. Set Child (opacity 0.5) to 40% | Each level shows its assigned opacity                                                                                                                     | M    |
| Highlight boosts opacity  | Highlighting overrides opacity values      | 1. Turn on "Highlight layer" for Child (opacity 0.5)                                                                    | The highlighted layer and its parent groups display at 100%; the other layers (Child (inherits parent), Sibling) are dimmed to a quarter of their opacity | M    |
| Remove highlight restores | Removing highlight restores original state | 1. Turn off the highlight                                                                                               | All layers return to original opacities (80%, 60%, 40%)                                                                                                   | M    |

## Style Classes + Toggle All

Map: [rt-08 Map 1](https://canadian-geospatial-platform.github.io/geoview/public/rt-08-layers.html) (uniqueValue and classBreaks layers).

> Individual class toggles tested in [08 — Layers](programming/release-testing/08-layers.md#style-classes-visibility). Table reflecting class filter tested in [11 — Data Table](programming/release-testing/11-data-table.md#table-with-style-classes).

| Test                      | Description                              | Steps                                                                                      | Expected Result                                          | Auto |
| ------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ---- |
| Toggle individual classes | Toggling classes updates layer rendering | 1. Open Layers panel for a layer with style classes<br>2. Toggle individual classes on/off | Layer rendering updates to show only visible classes     | M    |
| Toggle All consistency    | Toggle All switches all classes together | 1. Click the "Toggle classes visibility" checkbox above the class list                     | All classes toggle to the same state (all on or all off) | M    |

## Dynamic Footer Tab Lifecycle

Page: [add-layers.html](https://canadian-geospatial-platform.github.io/geoview/public/add-layers.html). The map starts with no layers, and its footer bar lists the Chart (`geochart`), Time Slider and Data Table tabs, which stay hidden until a matching layer exists. Add layers with the GeoCore field: "Airborne (dynamic) - Geochart from geocore" (`21b821cf-0f1c-40ee-8925-eab12d357668`) has a chart, and "Wireless network (feature)- Time slider from geocore" (`16ec36d1-b320-4dcd-b71f-94670a59095a`) has a time dimension. Remove layers from the Layers panel.

### Chart & Time Slider Tabs

| Test                       | Description                                | Steps                                                          | Expected Result                                                                                                                                                                                                                            | Auto |
| -------------------------- | ------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| No tabs initially          | Tabs absent when no matching layers        | 1. Open the page (no layers)                                   | No Chart tab and no Time Slider tab in footer bar                                                                                                                                                                                          | C    |
| Chart tab appears          | Adding geochart layer creates tab          | 1. Add the Airborne GeoCore layer                              | Chart tab appears in the footer bar                                                                                                                                                                                                        | C    |
| Time Slider tab appears    | Adding time-aware layer creates tab        | 1. Add the Wireless network GeoCore layer                      | Time Slider tab appears in the footer bar. Automated in `testFooterTabLifecycle` (suite-time-slider)                                                                                                                                       | A    |
| Chart tab disappears       | Removing last geochart layer removes tab   | 1. Remove the geochart layer (no others have geochart)         | Chart tab disappears from the footer bar                                                                                                                                                                                                   | M    |
| Time Slider tab disappears | Removing last time-aware layer removes tab | 1. Remove the time-aware layer (no others have time dimension) | Time Slider tab disappears from the footer bar, but only once the last time-aware layer is deleted (it stays while another one remains or while the delete can still be undone). Automated in `testFooterTabLifecycle` (suite-time-slider) | A    |
| Both tabs reappear         | Re-adding layers restores tabs             | 1. Add both layers back                                        | Both Chart and Time Slider tabs reappear. Only the Time Slider tab is covered by `testFooterTabLifecycle`                                                                                                                                  | M    |

### Data Table Tab

| Test             | Description                           | Steps                        | Expected Result                               | Auto |
| ---------------- | ------------------------------------- | ---------------------------- | --------------------------------------------- | ---- |
| No tab initially | Data Table tab absent with no layers  | 1. Open the page (no layers) | No Data Table tab in the footer bar           | C    |
| Tab appears      | Adding a layer creates Data Table tab | 1. Add a layer               | Data Table tab appears in the footer bar      | C    |
| Tab disappears   | Removing last layer removes tab       | 1. Remove the layer          | Data Table tab disappears from the footer bar | M    |
