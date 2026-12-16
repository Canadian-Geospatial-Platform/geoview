# 01 — Global

Cross-cutting tests that apply to all panels and the viewer shell.

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-01-global.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-01-global.html) — Map 1 (EN, shared, all panels, includes a bad layer for notifications), Map 2 (FR, no share, for two-map and language tests).

## Full Screen

| Test                | Description                          | Steps                                                                                                                                                                                                                             | Expected Result                                                                                                            | Auto |
| ------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---- |
| Panel full screen   | Panel content opens in full screen   | 1. On Map 1, open each panel: footer bar (Layers, Data Table, Guide) and app bar (Legend, Details)<br>2. Click the panel's **Full screen** button (Legend: the full screen icon button)<br>3. Press ESC or click the close button | Panel content opens in a full screen dialog with its title; ESC or close exits and focus returns to the Full screen button | C    |
| Viewer full screen  | Entire map fills browser window      | 1. On Map 1, click the viewer full screen button (in navbar)<br>2. Exit with ESC                                                                                                                                                  | Map + footer bar fills the browser window                                                                                  | C    |
| Footer bar resizing | Footer height change reflows content | 1. On Map 1, enter viewer full screen and open a footer panel<br>2. Change the height with the footer resize button (see [Footer Bar Resize](#footer-bar-resize-full-screen-mode-only))<br>3. Switch panels                       | Content reflows correctly in all panels                                                                                    | M    |

> Fullscreen navbar button also tested in [05 — Navbar](programming/release-testing/05-navbar.md#full-screen). Outside viewer full screen, the footer bar has no resize control.

## Panel Shortcuts

| Test                 | Description                            | Steps                                                                                                                                                                                                                 | Expected Result                                                                                | Auto |
| -------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---- |
| Details → Chart      | Cross-panel shortcut to Geochart       | 1. On Map 1, open Details panel<br>2. Select a layer with geochart data<br>3. Click the chart shortcut icon                                                                                                           | Geochart panel opens for that layer                                                            | A    |
| Legend → Layers      | Shortcut from legend to layer settings | 1. On Map 1, in Legend panel, click the layer settings shortcut                                                                                                                                                       | Layers panel opens with correct layer selected                                                 | A    |
| Layers → Time Slider | Shortcut to time slider                | 1. On Map 1, in Layers panel, click the time slider shortcut on a time-aware layer                                                                                                                                    | Time Slider panel opens for that layer                                                         | A    |
| Layers → Data Table  | Shortcut to data table                 | 1. On Map 1, in Layers panel, click the data table shortcut                                                                                                                                                           | Data Table panel opens for that layer                                                          | A    |
| Disabled shortcuts   | Config-disabled shortcuts unavailable  | 1. In the Demos Navigator (`demos-navigator.html`), load `configs/navigator/demos/24b-initial-settings-states-controls.json`<br>2. In Layers, select **OGC WFS - All controls off**<br>3. Activate its table shortcut | Table shortcut is disabled / not shown; activation leaves panels and table selection unchanged | A    |

> Automated by `testDetailsToGeochartShortcut`, `testLegendToLayersShortcut`,
> `testLayersToTimeSliderShortcut`, and `testLayersToDataTableShortcut` in their destination suites.
> See the [test catalog](app/testing/test-catalog.md).
> `testConfigDisabledDataTableShortcut` in `suite-data-table` also verifies the configuration-disabled shortcut.

## Navigation Focus Shortcuts

> Keyboard focus checks are owned by [21 — WCAG Accessibility](programming/release-testing/21-wcag-accessibility.md):
> `Ctrl+M` map focus in [Map Focus & Crosshair](programming/release-testing/21-wcag-accessibility.md#map-focus-amp-crosshair),
> `Ctrl+Q` in [Ctrl+Q Exit WCAG Mode](programming/release-testing/21-wcag-accessibility.md#ctrlq-exit-wcag-mode),
> and Tab cycling in [Tab Order](programming/release-testing/21-wcag-accessibility.md#tab-order) and
> [Footer Bar Panels](programming/release-testing/21-wcag-accessibility.md#footer-bar-panels).
> See [Keyboard Navigation Mode](app/accessibility.md#keyboard-navigation-mode) for the behaviour.

## Map Section Scrolling

| Test                                | Description                                      | Steps                                                                                                                                                                                                                                                                                                                                        | Expected Result                                                                                                                                                                                                                    | Auto |
| ----------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Partial map and transitions (#3708) | Activation brings the map section into view      | On Map 1, scroll until map-info is clipped; activate an app-bar control. Repeat with the map clipped at the top, from the footer, and by clicking the map-info bar (its buttons stop propagation by design). Activate a footer tab.                                                                                                          | Complete map section fits with a top gap (reduced when needed to fit); footer retains its own alignment; repeated activation is stable.                                                                                            | A    |
| Native keyboard and focus           | Keyboard activation keeps focus                  | On Map 1, with the map partially visible, Tab to an app-bar control and activate with Enter, then Space. Repeat for map-info.                                                                                                                                                                                                                | Native control action works; the section scrolls into view without focus being stolen by scrolling.                                                                                                                                | M    |
| Reduced motion                      | Scrolling honours reduced motion                 | Enable OS/browser reduced motion and repeat partial-map activation on Map 1.                                                                                                                                                                                                                                                                 | Immediate scrolling reveals the map section without smooth animation.                                                                                                                                                              | M    |
| Resize and fullscreen               | Scrolling adapts to viewport size and fullscreen | On Map 1, resize the viewport above/below the map height; repeat activation, enter viewer fullscreen, activate controls, exit, and repeat. In a short desktop window and on a phone, keep the bottom app-bar buttons visible while the map top is off-screen; open and close About/Version and Notifications and use their popover controls. | Fitting sections are visible; oversized sections settle with a top gap without repeated jumps; fullscreen controls retain their normal behavior. About/Version and Notifications stay by their buttons without scrolling the page. | M    |

**Automation:** The four `testMapSectionScroll` scenarios use the suite's assigned viewer and its real
app-bar, footer and map-info controls under the page lock. Temporary scroll clearance and viewer-height
changes provide fitting and oversized layouts without creating another map or removing existing layers.
Cleanup restores the incoming layout, view, panels, focus and page position.

## Guide Access

| Test                  | Description                            | Steps                                                                      | Expected Result                            | Auto |
| --------------------- | -------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------ | ---- |
| Guide from Legend     | Guide opens from Legend panel          | 1. On Map 1, open the Guide from the Legend panel                          | Guide opens and content loads              | A    |
| Guide from Layers     | Guide opens from Layers panel          | 1. On Map 1, open the Guide from the Layers panel                          | Guide opens and content loads              | A    |
| Guide from Data Table | Guide opens from Data Table panel      | 1. On Map 1, open the Guide from the Data Table panel                      | Guide opens and content loads              | A    |
| Guide from Details    | Guide opens from Details panel         | 1. On Map 1, open the Guide from the Details panel                         | Guide opens and content loads              | A    |
| Guide persistence     | Guide stays open across panel switches | 1. On Map 1, open any panel<br>2. Open Guide<br>3. Switch to another panel | Guide stays open (or reopens consistently) | A    |

> These Guide Access scenarios are automated by `MapTester.testGuideAccessAcrossPanels()` in `suite-map`.

## Cross-Panel Layer Visibility

| Test            | Description                            | Steps                                                                                                            | Expected Result                                                                                                         | Auto |
| --------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---- |
| Visibility sync | Hiding layer propagates to all panels  | 1. On Map 1, turn off visibility of a layer in the Layers panel<br>2. Check Legend, Data Table, Details, and Map | Legend greyed out; selected Data Table and Details content cleared; Details query returns no features; Map layer hidden | A    |
| Visibility on   | Showing layer propagates to all panels | 1. Turn the layer back on<br>2. Check all panels<br>3. Select the layer in Data Table and query it in Details    | Legend styling restored; Data Table and Details content available again; Map layer visible                              | A    |

> Both transitions are automated by `LayerTester.testCrossPanelLayerVisibility()` in `suite-layer-functions`. Hidden layers remain in the panels' Hidden layers lists; cached feature data is retained.

## All Global Settings

> Tested in [18 — Global Settings](programming/release-testing/18-global-settings.md). That file covers individual global settings (coord info, unsymbolized features, sublayer removal, disabled types, theme, highlight color, service URLs) against `configs/navigator/demos/20-global-settings.json`.

## Geolocator / Search

The geolocator is an app bar tab providing place-name search with geocoding.

The Map Functions suite exercises these scenarios against the configured live service. Postal coverage uses
lowercase/spaced `H2X 1Y4`, checks the shared normalization output, and verifies Montréal results; the service
currently returns no matches for the example `K1A 0B1`. Address and NTS searches verify `24 Sussex Drive`
and mapsheet `031G05 OTTAWA` respectively; their results depend on the live service. Empty-result coverage remains a strict assertion:
the live service returned unrelated matches for the gibberish query during validation, so `testGeolocatorNoResults` stays
registered but is skipped (`TestSkippedError`) until the service is fixed; check that row manually.
Result tab order, Tab/Shift+Tab handling, and Enter activation are automated. Proving that no request
occurs below three characters remains outside this coverage.

| Test                  | Description                     | Steps                                                                                                          | Expected Result                                                                  | Auto |
| --------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---- |
| Search by name        | Geocoding by city name          | 1. On Map 1, open the Geolocator tab<br>2. Type a city name (e.g., "Toronto")                                  | Results appear in dropdown with province/country labels                          | A    |
| Search by postal code | Geocoding by postal code        | 1. Type a Canadian postal code (e.g., "H2X 1Y4")                                                               | Normalizes input and returns a result                                            | A    |
| Search by coordinates | Geocoding by lat/lon            | 1. Type decimal coordinates (e.g., "45.5,-73.5")                                                               | Coordinate result is added to the list                                           | A    |
| Search by address     | Geocoding by street address     | 1. Type `24 Sussex Drive`                                                                                      | A matching Ontario address appears                                               | A    |
| Search by NTS         | Locate an NTS mapsheet          | 1. Type `031G05`                                                                                               | The Ottawa mapsheet appears as an NTS result                                     | A    |
| Click result zooms    | Result selection zooms map      | 1. Click a search result                                                                                       | Map pans and zooms to the location's bounding box                                | A    |
| Minimum characters    | No search under 3 chars         | 1. Type fewer than 3 characters                                                                                | No search is triggered                                                           | C    |
| Loading indicator     | Progress bar during search      | 1. Trigger a search and observe                                                                                | Loading progress bar appears while searching                                     | A    |
| No results            | Graceful empty state            | 1. Search for gibberish text                                                                                   | "No results" message is displayed                                                | C    |
| Keyboard navigation   | Tab navigates results           | 1. Use Tab and Shift+Tab to navigate the controls and result list<br>2. Press Enter to select a focused result | Selection zooms map                                                              | A    |
| Filter by province    | Province filter narrows results | 1. Type a search term<br>2. Select a province filter from the dropdown                                         | Results are filtered to only show matches within the selected province           | A    |
| Filter by type        | Type filter narrows results     | 1. Type a search term<br>2. Select a type filter (e.g., city, lake, river)                                     | Results are filtered to only show matches of the selected type                   | A    |
| Language switch       | Results update on lang change   | 1. Switch language while results are displayed                                                                 | Results update to the new language; filter values (provinces, types) also update | A    |

## Share URL

The share button (app bar) encodes map state into a URL. Requires `data-shared` attribute on the map div.

| Test                    | Description                      | Steps                                                           | Expected Result                                                  | Auto |
| ----------------------- | -------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------- | ---- |
| Share button visible    | Button shown when shared enabled | 1. On Map 1 (has `data-shared`), verify share button in app bar | Share button appears in the app bar                              | A    |
| Share dialog opens      | Dialog with URL appears          | 1. Click the share button                                       | Dialog opens with a readonly URL                                 | A    |
| URL contains state      | URL encodes map state params     | 1. Click share<br>2. Inspect the URL                            | URL includes `p=`, `z=`, `c=`, `b=` parameters                   | A    |
| URL contains layers     | URL includes geocore UUIDs       | 1. Click share<br>2. Inspect `keys=` param                      | `keys=` includes valid geocore UUIDs from loaded layers          | A    |
| Copy to clipboard       | Copy button works                | 1. Click the copy button                                        | URL is copied to the clipboard                                   | M    |
| Restore from URL        | Shared URL restores state        | 1. Open the shared URL in a new tab                             | Map loads with correct projection, zoom, center, basemap, layers | M    |
| Share without attribute | Button hidden when not shared    | 1. On Map 2 (no `data-shared`), check for share button          | Share button is hidden                                           | A    |

Automated coverage uses Map 4 (`data-shared`) in the map-functions suite and Map 6 (without it)
in its own map-config suite on the test-suite page. Each test inspects only its suite's assigned viewer.
`testShareButtonVisibility` checks the host attribute, initialized shared mode and button presence;
`testShareUrl` checks the readonly dialog, exact current-state parameters, and unique UUID roots using
a live GeoCore fixture. Clipboard copying and fresh-tab restoration remain manual; URL serialization
checks do not prove restoration.

## Notifications Panel

The notifications panel (app bar icon with badge) shows persistent message history. Two API paths exist:

- **Message** (`show*`) → snackbar popup + notification panel entry
- **Notification** (`addNotification*`) → notification panel entry only (no snackbar)

Use the buttons above Map 1 to test both paths.

| Test               | Description                    | Steps                                                                                                     | Expected Result                                                        | Auto |
| ------------------ | ------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---- |
| Badge count        | Badge shows notification count | 1. On Map 1, check notification badge (bad layer generates error on load)                                 | Notification badge shows a count                                       | A    |
| Panel opens        | Click icon opens panel         | 1. Click the notifications icon in the app bar                                                            | Panel opens with listed notifications                                  | A    |
| Message types      | Correct icons per type         | 1. Click each "Message" button (Success, Info, Warning, Error)<br>2. Open the notifications panel         | Correct icons and theme severity colors: success, error, warning, info | A    |
| Snackbar appears   | Transient popup shown          | 1. Click a "Message" button                                                                               | Snackbar popup appears at the bottom and auto-dismisses                | A    |
| Notification only  | No snackbar for silent notif   | 1. Click a "Notification only" button<br>2. Verify no snackbar appears<br>3. Open the notifications panel | No snackbar shown; entry appears in notifications panel                | A    |
| Stacking           | Repeated messages stack        | 1. Click the same button multiple times                                                                   | Repetition count badge shown (no duplicates)                           | A    |
| Remove individual  | Single notification removable  | 1. Click Remove on a notification                                                                         | Notification removed, count updates                                    | A    |
| Remove all         | Bulk removal works             | 1. Click "Remove All"                                                                                     | List clears and button disables                                        | A    |
| Persistence        | Notifications survive close    | 1. Close and reopen the panel                                                                             | Notifications are still listed                                         | A    |
| Multi-map snackbar | Snackbar shows on correct map  | 1. On this page (Map 1 + Map 2), trigger a snackbar on Map 1<br>2. Trigger a snackbar on Map 2            | Each snackbar appears on its own map, not on the other                 | M    |

Automated by `MapTester.testNotificationPanel` and `testNotificationMessage` in the map-functions suite.
Tests use known unique messages on their assigned Map 4, not an external layer failure. They check
the rendered badge, rows, severity icons and semantic color classes, real snackbar appearance and
natural dismissal, notification-only event/queue/DOM absence, repetition counts, actual removal
controls and close/reopen persistence. Existing history, panel state and focus are restored afterward.
The cross-viewer snackbar comparison remains manual; each suite inspects only its assigned viewer.

## Footer Bar Resize (full screen mode only)

| Test             | Description                | Steps                                                                                                 | Expected Result                              | Auto |
| ---------------- | -------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---- |
| Resize button    | Resize popper opens        | 1. On Map 1, enter viewer full screen<br>2. Click the resize button (height icon) near the footer bar | Resize popper opens                          | M    |
| Drag to 50%      | Slider sets footer height  | 1. Drag the slider to 50%                                                                             | Footer panel takes ~50% of the viewer height | M    |
| Snap to marks    | Slider snaps to positions  | 1. Drag near 35%, 50%, or 100%                                                                        | Slider snaps to the exact mark               | M    |
| Keyboard control | Arrow keys control slider  | 1. Use arrow keys on the slider                                                                       | Slider snaps between marks (35, 50, 100)     | M    |
| Close popper     | Popper dismisses correctly | 1. Press Escape or click outside                                                                      | Popper closes                                | M    |

## Language Switching

| Test                | Description                     | Steps                                                                         | Expected Result                                                                                        | Auto |
| ------------------- | ------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---- |
| Switch EN → FR      | UI inventory updates to French  | 1. On Map 1, switch language to French                                        | Defined control labels, panel tabs, and tooltips update to French                                      | A    |
| Switch FR → EN      | UI inventory updates to English | 1. Switch back to English                                                     | The same inventory updates to English                                                                  | A    |
| Layer names update  | GeoCore names follow language   | 1. Switch language with GeoCore reloading enabled (Map 1 has a GeoCore layer) | Runtime, legend-store, and rendered layer names update in both directions                              | A    |
| Date formats update | Dates follow locale             | 1. Switch language<br>2. Check time slider and details panel                  | Selected feature dates and slider thumb dates use the new locale without replacing their source values | A    |

> Automated by `MapTester.testLanguageSwitchUI` (both directions), `LayerTester.testGeocoreLanguageSwitch`,
> and `testDateLanguageSwitch` in both `DetailsTester` and `TimeSliderTester`.
> The UI inventory covers Zoom in/out, Home, Full screen, Settings, About, and configured Export button labels and actual tooltips;
> configured core-panel labels cover Details, Legend, Layers, Data Table, Guide, and app-bar Geolocator.
> This is a defined regression inventory, not an exhaustive audit of every string in every plugin.
> GeoCore names require `setLanguage(language, true)`; the default UI-only switch does not reload catalog layers.
> See the [test catalog](app/testing/test-catalog.md).

## Two-Map Shortcuts

| Test                  | Description                  | Steps                                                                                                   | Expected Result                                              | Auto |
| --------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---- |
| Correct map targeting | Shortcuts target correct map | 1. On this page (has Map 1 + Map 2)<br>2. Use shortcuts (data table, layers) from each map's footer bar | Shortcut navigates to the correct map's panel, not the other | M    |
