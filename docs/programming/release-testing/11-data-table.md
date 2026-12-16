# 11 — Data Table

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-11-data-table.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-11-data-table.html) — Map 1 (CESI uniqueValue and two GeoCore layers, data table in footer bar).
>
> **Which map**: each section's Config line names a navigator config to open in the [Layers Navigator](https://canadian-geospatial-platform.github.io/geoview/public/layers-navigator.html) (**All Layer Types** is `layers/all-layers.json`, **ESRI Feature** is `layers/esri-feature.json`). Map 1 is a quicker alternative for rows that only need a vector layer in the footer data table. The Esri Dynamic row needs **All Layer Types**, which has two Esri Dynamic layers.

Data table display, column/global filtering, map filter sync, export, and row actions. The data table uses Material React Table (MRT) with a custom toolbar for map-specific features. Two display modes exist: interactive panel (footer bar or app bar tab) and read-only modal (opened via layer shortcut when no `data-table` tab configured).

## Basic Display

Config: `configs/navigator/layers/all-layers.json` (footerBar includes `data-table`, multiple queryable layers)

| Test                  | Description                          | Steps                                                                                                                                                                                                                                  | Expected Result                                                                                                                                        | Auto |
| --------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| Table loads           | Table populated for selected layer   | 1. Open the Data Table footer bar tab<br>2. Select a layer from the layer selector                                                                                                                                                     | Table loads with columns and rows matching the layer's features                                                                                        | M    |
| Column headers        | Headers and supported column actions | 1. Check the column headers<br>2. Open a data column's action menu and the Show/Hide columns menu                                                                                                                                      | Headers match field aliases; sorting, filtering and hiding remain available; Pin to left, Pin to right and Unpin are absent                            | M    |
| Row count             | Correct feature count                | 1. Run `testAddGeoJsonCheckDataTablePopulated` in `suite-data-table` (checks the filtered summary with **Filter to extent** on and off)<br>2. Manual fixture: check the row count displayed in the toolbar, then apply a column filter | Without filters the toolbar shows `N feature(s)` for the layer's feature count; with a filter it shows `{rowsFiltered} of {totalRows} row(s) filtered` | C    |
| Default hidden column | geoviewID hidden                     | 1. Run `testAddGeoJsonCheckDataTablePopulated` in `suite-data-table` (checks that `geoviewID` is hidden by default)<br>2. Manual fixture: check the table headers and open the **Show/Hide Columns** menu                              | The internal `geoviewID` column is not shown and is not listed in the menu, so it cannot be shown                                                      | C    |

### Scrollbar containment

Use a layer with enough columns for horizontal overflow and enough rows for vertical overflow.

| Test                 | Steps                                                                                                        | Expected Result                                                                                                                                         | Auto |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Horizontal scrollbar | Open the footer Data Table, select the layer, and scroll to the final column and row                         | The entire horizontal scrollbar remains visible inside the panel; the final column and row are reachable; Icon, Zoom and Details stay fixed on the left | M    |
| Wrapped toolbar      | Narrow the panel until toolbar controls wrap, then change density and toggle column filters                  | The table fits below the toolbar without clipping its scrollbar or hiding controls                                                                      | M    |
| Very short panel     | On a phone or short window, reduce the footer height until the wrapped toolbar fills the panel               | The toolbar and table scroll together inside the panel; the table header and rows stay reachable                                                        | M    |
| Panel modes          | Repeat in the app bar, enlarged and fullscreen views, and on a narrow screen; include a reduced panel height | Scrollbars stay within the panel in every mode; no extra horizontal scrollbar appears when columns fit                                                  | M    |
| Keyboard mode        | Enable keyboard navigation with Exit visible, focus the panel/table, and scroll to its limits                | Focus stays visible, the final row/column remain reachable, and vertical scrolling at the panel boundary does not scroll the page                       | M    |

## Filter by Map Extent

Config: `configs/navigator/layers/all-layers.json` (vector layers — NOT Esri Dynamic which lacks geometry in responses)

| Test                           | Description                  | Steps                                                                                                                                                                   | Expected Result                                                                             | Auto |
| ------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---- |
| Enable filter                  | Only viewport features shown | 1. Open the data table for a vector layer<br>2. Toggle "Filter to extent" switch ON                                                                                     | Only features within the current map viewport are shown in the table                        | M    |
| Pan map                        | Table updates on pan         | 1. With filter active, pan the map to a new area                                                                                                                        | Table updates to show features in the new extent                                            | M    |
| Zoom map                       | Table updates on zoom        | 1. With filter active, zoom in or out                                                                                                                                   | Table updates — zooming in shows fewer features, zooming out shows more                     | M    |
| Disable filter                 | All features return          | 1. Toggle "Filter to extent" OFF                                                                                                                                        | All features reappear in the table regardless of map extent                                 | M    |
| Not available for Esri Dynamic | Switch absent                | 1. Run `testFilterByExtentUnavailableForEsriDynamic` in `suite-data-table`<br>2. Manual fixture: in **All Layer Types**, select an Esri Dynamic layer in the data table | The "Filter to extent" switch is not shown (Esri Dynamic responses do not include geometry) | A    |

## Column Filtering

Config: `configs/navigator/layers/all-layers.json`

| Test                     | Description            | Steps                                                                                                                | Expected Result                                                                                                                | Auto |
| ------------------------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---- |
| Show filter row          | Filter inputs appear   | 1. Turn on the **Show filters** switch in the toolbar                                                                | A filter input row appears below the column headers and the switch label changes to **Hide filters**                           | M    |
| Text filter (contains)   | Matching rows only     | 1. Type a search term in a string column's filter input                                                              | Only rows where that column contains the text are shown                                                                        | M    |
| Numeric filter (between) | Rows within range      | 1. Set a numeric range filter (e.g., between 100 and 500) on a numeric column                                        | Only rows within the range appear                                                                                              | M    |
| Invalid numeric filter   | Error helper text      | 1. In a numeric column's range filter, enter a whole number beyond safe integer precision (e.g., `9007199254740993`) | The input shows an error with "Enter a valid number. Whole numbers must stay within the supported precision."                  | M    |
| Date filter              | Rows within date range | 1. Set a date range filter on a date column                                                                          | Only rows within the date range appear                                                                                         | M    |
| Multiple column filters  | AND logic applied      | 1. Apply filters on two or more columns simultaneously                                                               | Only rows matching ALL filters appear (AND logic)                                                                              | M    |
| Clear filters            | All rows return        | 1. Click the **Clear filters** button in the toolbar                                                                 | All column filters and the global search are cleared and all rows reappear; the button is unavailable when no filter is active | C    |

## Map Filtering from Table

Config: `configs/navigator/layers/all-layers.json`

| Test                          | Description            | Steps                                                                                                                                                               | Expected Result                                                                                                                                       | Auto |
| ----------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Apply filter to map           | Map features filtered  | 1. Apply a column filter to reduce visible rows<br>2. Turn the **Filter map** switch ON                                                                             | The map only renders features matching the table filter                                                                                               | M    |
| Remove map filter             | Map shows all features | 1. Turn **Filter map** OFF or clear the column filter                                                                                                               | Map renders all features again                                                                                                                        | M    |
| Disabled during global search | Switch greyed out      | 1. Run `testAddGeoJsonCheckDataTablePopulated` in `suite-data-table`<br>2. Manual fixture: type text in the global search box<br>3. Check the **Filter map** switch | Switch is disabled (cannot apply global search as a map filter)                                                                                       | A    |
| Zoom to filtered extent       | Map fits filtered rows | 1. Apply a column filter<br>2. Click **Zoom to filtered extent** in the toolbar<br>3. Clear the filters and click it again                                          | The map zooms to the filtered rows; with no active filter it zooms to the full layer extent. When the table is in the app bar, its panel closes first | M    |

## Global Search

Config: `configs/navigator/layers/all-layers.json`

| Test         | Description                      | Steps                                                 | Expected Result                                                 | Auto |
| ------------ | -------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------- | ---- |
| Search text  | Rows filtered across all columns | 1. Type a search term in the global search text field | Table shows only rows containing the term in any visible column | M    |
| Search clear | All rows return                  | 1. Clear the global search text field                 | All rows reappear in the table                                  | M    |

## Table with Style Classes

Config: `configs/navigator/layers/esri-feature.json` (layer with uniqueValue or classBreaks style)

| Test                   | Description                        | Steps                                                                                                                                              | Expected Result                                                                            | Auto |
| ---------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---- |
| Class filter reflected | Hidden classes excluded from table | 1. Open data table for a layer with style classes<br>2. Go to Legend/Layers panel and toggle OFF some style classes<br>3. Return to the data table | Table excludes rows belonging to the hidden style classes (filtered by `layerFilterClass`) | M    |

## Export

Config: `configs/navigator/layers/all-layers.json`

| Test                       | Description                 | Steps                                                                                                    | Expected Result                                                                                                                                                                            | Auto |
| -------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| Export to CSV              | CSV file downloaded         | 1. Click the **Download** button in the toolbar and choose **Download CSV**                              | A CSV file is downloaded with filename `table-{layerName}.csv` (spaces become hyphens) containing correct column headers and data, without the Icon, Zoom, Details and `geoviewID` columns | M    |
| Export to GeoJSON          | GeoJSON file downloaded     | 1. Click the **Download** button in the toolbar and choose **Download GeoJSON**                          | A file named `table-{layerName}.json` is downloaded with features including geometry                                                                                                       | M    |
| Export filtered            | Only filtered rows exported | 1. Apply a column filter<br>2. Export to CSV                                                             | Only the filtered rows are included in the exported file                                                                                                                                   | M    |
| Re-import exported GeoJSON | Round-trip data integrity   | 1. Export table to GeoJSON<br>2. Add the exported GeoJSON as a new GeoJSON layer via the Add Layer panel | New layer loads with features matching the original data                                                                                                                                   | M    |

## Column Visibility

Config: `configs/navigator/layers/all-layers.json`

| Test                    | Description                | Steps                                                    | Expected Result                                                                                                                                                                                   | Auto |
| ----------------------- | -------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Show/hide columns menu  | Column toggle list appears | 1. Click the **Show/Hide Columns** button in the toolbar | A menu appears with **Show All** and **Hide All**, then a switch for each data column (Icon, Zoom, Details and `geoviewID` are not listed); the button tooltip shows how many columns are visible | M    |
| Hide a column           | Column removed from table  | 1. Toggle a column OFF in the menu                       | That column disappears from the table                                                                                                                                                             | M    |
| Show a column           | Column restored            | 1. Toggle the column back ON                             | Column reappears in its original position                                                                                                                                                         | M    |
| Multiple columns hidden | All hidden columns removed | 1. Hide multiple columns                                 | All toggled-off columns are removed; remaining columns fill the space                                                                                                                             | M    |

## Density Toggle

Config: `configs/navigator/layers/all-layers.json`

| Test           | Description                 | Steps                                                                                                           | Expected Result                                                                                          | Auto |
| -------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---- |
| Density button | One button cycles densities | 1. Open the table and check the row height<br>2. Click the **Toggle density** button in the toolbar three times | The table opens compact; each click moves to the next density: spacious, comfortable, then compact again | M    |
| Switch density | Row height changes          | 1. Compare the row height at each density                                                                       | Row height/padding changes accordingly (compact is smallest, spacious is largest)                        | M    |

## Row Actions

Config: `configs/navigator/layers/all-layers.json`

| Test                  | Description                 | Steps                                                   | Expected Result                                                         | Auto |
| --------------------- | --------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- | ---- |
| Icon column           | Feature symbology shown     | 1. Check the first column of each row                   | Feature style icon is displayed representing the layer's symbology      | M    |
| Zoom to feature       | Map zooms to feature        | 1. Click the zoom icon (`ZoomInSearchIcon`) on a row    | Map zooms to that feature's extent and highlights it                    | M    |
| Open details from row | Details panel shows feature | 1. Click the details icon (`InfoOutlinedIcon`) on a row | Details panel/modal opens showing full feature information for that row | M    |

## Data Table in App Bar

Config: `configs/navigator/demos/10-basic-appbar-data-table-tab.json` (data table as appBar tab, footerBar disabled)

| Test                  | Description                  | Steps                                                                     | Expected Result                                                                                                                                             | Auto |
| --------------------- | ---------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| AppBar data table tab | Table opens in app bar panel | 1. Load the config<br>2. Click the data table icon in the app bar         | Data table opens as an app bar panel (not footer bar)                                                                                                       | A    |
| Pre-selected layer    | Layer auto-selected on open  | 1. Check which layer is selected when the table opens                     | The layer specified by `appBar.selectedDataTableLayerPath` is pre-selected                                                                                  | A    |
| Zoom with open panel  | Feature stays visible        | 1. With the panel open, click the zoom icon (`ZoomInSearchIcon`) on a row | The feature is fitted in the part of the map not covered by the panel; with the panel closed, or when the table is in the footer bar, the zoom is unchanged | M    |

## Read-only Modal

Opening the modal from the layer's data table shortcut is tested in [08 — Shortcuts](programming/release-testing/08-layers.md#shortcuts).

| Test           | Description              | Steps                                                                                                                                                                                                                                                                                     | Expected Result                                                                                                                                                                                                                      | Auto |
| -------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| Modal contents | Sorting only, no toolbar | 1. On [rt-08-layers.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-08-layers.html) Map 3 (footer bar has no `data-table` tab), select a sublayer in the Layers panel and click its data table shortcut<br>2. Sort a text column and look for the toolbar controls | The modal lists the layer's rows and allows sorting; there is no toolbar, global search, column filters, density toggle or column hiding. Pagination (50 or 100 rows per page) appears only when the layer has more than 50 features | M    |

## Column Management

| Test                   | Description    | Steps                                           | Expected Result                                | Auto |
| ---------------------- | -------------- | ----------------------------------------------- | ---------------------------------------------- | ---- |
| Column sort ascending  | Sort by column | 1. Click a text column header to sort ascending | Rows reorder by that column in ascending order | C    |
| Column sort descending | Reverse sort   | 1. Click the same column header again           | Rows reorder in descending order               | C    |
| Column sort reset      | Remove sort    | 1. Click the column header a third time         | Sort is cleared, rows return to original order | C    |

Hiding and restoring columns is tested in [Column Visibility](#column-visibility).
