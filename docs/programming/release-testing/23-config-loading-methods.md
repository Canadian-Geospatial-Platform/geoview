# 23 — Config Loading Methods

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-23-config-loading-methods.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-23-config-loading-methods.html) — Links to default-config, demo-flood, demo-custom-footer-height demo pages.
>
> **Blocked:** The demo links on rt-23 use a `../` path and do not open. Use the direct demo link in each section.

Testing all supported methods for loading map configurations, including div attributes, URL parameters, function calls, and share mechanics. For the attributes and URL parameters, see [Create a map](app/config/create-map.md).

## Default Config Loading (All Methods)

Demo: [default-config.html](https://canadian-geospatial-platform.github.io/geoview/public/default-config.html)

| Test                         | Description                           | Steps                                                                                                  | Expected Result                                                                                   | Auto |
| ---------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---- |
| Empty div (no config) — map1 | Default settings load                 | 1. Check `map1` (no `data-config` or `data-config-url`)                                                | Viewer initializes with default settings (transport basemap, LCC projection, default extent)      | M    |
| Malformed JSON — map2        | Error but no crash                    | 1. Check `map2` (invalid coordinate 'x', invalid projection 1111)                                      | Error is logged/notified; no crash                                                                | M    |
| Invalid properties — map3    | Validation errors reported            | 1. Check `map3` (zoom out of range, bad basemapId, invalid property, invalid `data-lang="test_sp-CA"`) | Validation errors reported; map renders with defaults; the invalid language falls back to English | M    |
| Invalid layer entries — map4 | Bad layers reported, good layers load | 1. Check `map4` (ESRI Dynamic with invalid entry)                                                      | Invalid layers reported as errors; valid layers still load                                        | M    |

## Config from URL Parameters

Demo: [default-config.html](https://canadian-geospatial-platform.github.io/geoview/public/default-config.html) — `map5A`

URL parameters apply only to a map div with `data-shared`. On a div that also has `data-config` or `data-config-url`, they override the projection, zoom, center and basemap, and the `keys` layers are added to the config layers. `i` sets the interaction and `v` the config version. See [`data-shared`](app/config/create-map.md#data-shared).

| Test                    | Description                 | Steps                                                                                                                                      | Expected Result                                                                                                            | Auto |
| ----------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ---- |
| URL params load — map5A | Shared params applied       | 1. Open `default-config.html?p=3857&z=6&c=-100,40&b=id:transport,s:off,l:on&keys=ccc75c12-5acc-4a6a-959f-ef6f621147b9`<br>2. Check `map5A` | `map5A` (`data-shared`, no base config) uses projection 3857, zoom 6, that center and basemap, and loads the GeoCore layer | M    |
| Params need data-shared | Other maps ignore params    | 1. With the same URL, check `map6` (`data-config-url`, no `data-shared`)                                                                   | `map6` keeps the projection, zoom and layers from its config file                                                          | M    |
| GeoCORE keys — map5B    | Keys attribute loads layers | 1. Check `map5B` which uses `data-geocore-keys`                                                                                            | Geocore layers load from the specified keys                                                                                | M    |

## Config from Div Parameters

| Test                           | Description                    | Steps                                                                                                                                                                                       | Expected Result                                      | Auto |
| ------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---- |
| data-lang="fr" + inline config | French language from attribute | 1. Load [demo-flood.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-flood.html)<br>2. Check `map2` (uses `data-lang="fr"` with inline `data-config`)               | Map loads in French with all layers from inline JSON | M    |
| data-config inline (English)   | Inline JSON config             | 1. On same page, check `map1` (uses `data-lang="en"` with inline `data-config`)                                                                                                             | Map initializes with inline config in English        | M    |
| data-config-url — map6         | External file config           | 1. Load [default-config.html](https://canadian-geospatial-platform.github.io/geoview/public/default-config.html)<br>2. Check `map6` which uses `data-config-url="./configs/my-config.json"` | Config loaded from the external file (static map)    | M    |

When a div has both `data-config` and `data-config-url`, GeoView uses `data-config`. No test page sets both attributes.

## Config from Function Call

Demo: [default-config.html](https://canadian-geospatial-platform.github.io/geoview/public/default-config.html) — `map7`

| Test                           | Description               | Steps                                        | Expected Result                                                                                                                                                         | Auto |
| ------------------------------ | ------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| createMapFromConfigFast — map7 | Programmatic map creation | 1. Load the page<br>2. Verify `map7` appears | The page script calls `cgpv.api.createMapFromConfigFast()` on load, with no delay, and `map7` shows the earthquakes layer. The page text "after 10 seconds" is outdated | M    |

## Custom Footer Height

Demo: [demo-custom-footer-height.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-custom-footer-height.html)

| Test                       | Description               | Steps                                          | Expected Result                                  | Auto |
| -------------------------- | ------------------------- | ---------------------------------------------- | ------------------------------------------------ | ---- |
| data-footer-height="400px" | Fixed footer height       | 1. Check `Map1` (`data-footer-height="400px"`) | Footer bar panel area is exactly 400px tall      | M    |
| data-footer-height="100vh" | Full viewport footer      | 1. Check `Map2` (`data-footer-height="100vh"`) | Footer bar panel expands to full viewport height | M    |
| Default height             | No attribute uses default | 1. Load a map without `data-footer-height`     | Footer bar uses the default height               | M    |

## Share Function & URL Parameters

Demo: [demo-share.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-share.html). `Map1` has `data-shared` and an inline `data-config` (projection 3978, shaded transport basemap, one GeoCore layer `ccc75c12-…`).

> Basic share button visibility, dialog, URL contents and URL restore are tested in [01 — Global](programming/release-testing/01-global.md#share-url).

| Test                 | Description                  | Steps                                                                                            | Expected Result                                                                                                                                                                         | Auto |
| -------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| Config merging       | URL params merge into config | 1. Click "Apply Static Share URL" (`p=3857`, `z=4`, `c=-100,40`, unshaded basemap, 3 `keys`)     | The map uses 3857, zoom 4, that center and the unshaded basemap; the config GeoCore layer stays and the 3 `keys` layers are added; components, nav bar and tabs come from `data-config` | M    |
| Clipboard URL        | Shared state round trip      | 1. Change the zoom and projection<br>2. Click Share, then Copy<br>3. Click "Apply Clipboard URL" | The page reloads with the copied projection and zoom; the config GeoCore layer is not added twice                                                                                       | M    |
| Clear URL parameters | Base config restored         | 1. Click "Clear URL Parameters"                                                                  | The page reloads without parameters and the map uses the `data-config` values again                                                                                                     | M    |

## App Geo v2 (createMapFromConfigFast)

Demo: [demo-app-geo-v2.html](https://canadian-geospatial-platform.github.io/geoview/public/demo-app-geo-v2.html)

| Test                   | Description                | Steps                                  | Expected Result                                                   | Auto |
| ---------------------- | -------------------------- | -------------------------------------- | ----------------------------------------------------------------- | ---- |
| URL param UUID loading | UUID from URL creates map  | 1. Load with `?id=<geocore-uuid>`      | Map creates and loads the specified UUID layer                    | M    |
| Reload/remount         | Clean destroy and recreate | 1. Click "Reload (remount)" button     | Map destroys and recreates cleanly without errors or memory leaks | M    |
| Different UUIDs        | Each UUID loads correctly  | 1. Try multiple UUID links on the page | Each loads the correct layer configuration                        | M    |

## UI Components Demo

Demo: [ui-components.html](https://canadian-geospatial-platform.github.io/geoview/public/ui-components.html)

| Test                   | Description               | Steps                                                   | Expected Result                                              | Auto |
| ---------------------- | ------------------------- | ------------------------------------------------------- | ------------------------------------------------------------ | ---- |
| Components render      | All components render     | 1. Load the page                                        | All showcased UI components render without errors            | M    |
| Interactive components | Interactions work         | 1. Click buttons, toggle switches, interact with inputs | They respond correctly                                       | M    |
| Theme consistency      | Correct theme tokens used | 1. Visually inspect components                          | Components use correct theme tokens (colors, spacing, fonts) | M    |
