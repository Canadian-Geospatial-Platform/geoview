# 06 — Overview Map

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-06-overview-map.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-06-overview-map.html) — Map 1 (LCC with overview map, hideOnZoom: 7, projection switch), Map 2 (no overview map).

Overview map behavior, hide on zoom, and projection switch. The overview map is only available for LCC (EPSG:3978), WM (EPSG:3857), and North Pole LAEA (EPSG:3573).

## Presence

| Test                 | Description                      | Steps                                                                                                                                            | Expected Result                                                                                                 | Auto |
| -------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ---- |
| Overview map visible | Appears when enabled in config   | 1. Check Map 1 (has `overview-map` in `components`)                                                                                              | Overview map appears in the corner of the map                                                                   | A    |
| Overview map absent  | Does not appear when omitted     | 1. Check Map 2 (omits `overview-map` from components)                                                                                            | No overview map is displayed                                                                                    | A    |
| Minimum map size     | Hidden on small maps             | 1. On Map 1 (zoom above 7), narrow the browser window until the map is under 700 px wide, or shorten it under 361 px high<br>2. Enlarge it again | The overview map hides while the map is smaller than 700 × 361 px and reappears at or above that size           | M    |
| Overview toggle      | Collapse and expand the overview | 1. On Map 1, hover the chevron button on the overview map<br>2. Click it, then click it again                                                    | The tooltip reads **Toggle overview map**; the first click collapses the overview map and the second expands it | M    |

## Hide on Zoom

| Test                 | Description                         | Steps                                                                                            | Expected Result                                                                              | Auto |
| -------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | ---- |
| Hide when zoomed out | Overview hides below threshold      | 1. On Map 1, zoom out past zoom level 7                                                          | Overview map disappears                                                                      | A    |
| Show when zoomed in  | Overview reappears above threshold  | 1. Zoom back in above level 7                                                                    | Overview map reappears                                                                       | A    |
| Threshold boundary   | Correct behavior at exact threshold | 1. On Map 1, enter `7` in **Set zoom** above the map and click **Apply**<br>2. Repeat with `7.1` | Hidden at zoom 7 and shown at 7.1: the overview map is visible only when zoom > `hideOnZoom` | C    |

> `testOverviewMapHideOnZoom` in `suite-map-config` checks zooms 4.5, 8 and 4 with `hideOnZoom: 7`; it does not check the exact threshold.

## Projection Switch

| Test                          | Description                           | Steps                                                        | Expected Result                                                        | Auto |
| ----------------------------- | ------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- | ---- |
| Overview map switches basemap | Basemap updates on projection change  | 1. On Map 1, switch projection (LCC → WM → North Pole LAEA)  | Overview map updates its basemap to match the new projection           | M    |
| Overview map extent           | Extent indicator correct after switch | 1. After switching projection, check the overview map extent | Overview map shows the correct extent indicator for the new projection | M    |

## Combined: Hide on Zoom + Projection Switch

| Test      | Description                          | Steps                                                                                                                                                                                                                 | Expected Result                                                                                 | Auto |
| --------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---- |
| Full flow | Hide/show persists across projection | 1. On Map 1, start zoomed in above 7 (overview visible)<br>2. Switch to WM<br>3. Verify overview visible with correct basemap<br>4. Zoom out below level 7 in WM<br>5. Verify overview hides<br>6. Switch back to LCC | Overview map shows/hides correctly across projection switches, basemap updates match projection | C    |

> `testOverviewMapHideOnZoomWithReprojection` in `suite-map-config` checks the overview visibility through LCC → WM → LCC with `hideOnZoom: 7`. Check the overview basemap manually.
