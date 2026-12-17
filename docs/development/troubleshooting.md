# Troubleshooting & Service-Specific Fixes

Known issues and fixes for specific service types. Document non-obvious errors here so the team doesn't re-investigate.

---

## How to Use This Document

Each entry has four parts: **Problem** → **Root Cause** → **Fix** → **Takeaways**.

<details>
<summary><strong>Template for New Entries</strong> (click to expand)</summary>

### [Short Title]

> [GitHub Issue #XXXX](https://github.com/Canadian-Geospatial-Platform/geoview/issues/XXXX)

**Problem:** What happens / error message.

**Root Cause:** Why it happens.

**Fix:** What was changed and where.

**Takeaways:**

- Reusable lessons.

</details>

---

## Metadata-advertised resource URLs

**Problem:** A service advertises `http://` resource URLs even though the viewer is hosted on HTTPS.
Browsers can block the resulting mixed-content requests.

**Root Cause:** Capabilities documents, OGC Features responses, and STAC metadata can contain HTTP links
independently of the configured service URL.

**Fix:** On HTTPS pages, GeoView upgrades advertised HTTP resource links to HTTPS for WFS GET/POST,
WMS map endpoints read from XML capabilities and legends, WMTS tiles, OGC Features items and next pages,
STAC GeoTIFF assets and thumbnails, and SLD external graphics. On HTTP pages, those advertised URLs retain their original scheme.
Only the leading scheme changes; query parameters, relative links, and other schemes are preserved.

**Takeaways:** The advertised endpoint must support HTTPS. GeoView does not retry an upgraded URL over
HTTP on a secure page; existing request errors and proxy handling still apply.
See the [implementation reference](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/layers.md#metadata-url-schemes).

---

## GeoPackage

### SQL.js WebAssembly Import Mismatch

**Problem:** Loading a GeoPackage aborts with `WebAssembly.instantiate(): Import #38 "a" "M": function import requires a callable`.

**Root Cause:** The bundled SQL.js JavaScript loader fetched an unversioned WASM binary from
`https://sql.js.org/dist/sql-wasm.wasm`. That binary can differ from the installed package's
version, making its generated imports incompatible with the loader.

**Fix:** `GeoPackageReader` resolves `sql.js/dist/sql-wasm.wasm` through webpack using
`new URL(..., import.meta.url)`. Webpack emits the installed package's matching binary as an
asset alongside the viewer build. Deploy that emitted WASM asset with the JavaScript bundles.

**Takeaways:**

- Keep generated JavaScript loaders and their WASM binaries from the same package version.
- Do not use an unversioned remote binary with a dependency-versioned loader.
- The `-sASSERTIONS` message comes from the third-party Emscripten build; enabling assertions
  in GeoView is not the fix.

---

## GeoTIFF

### Embedded Color Map / Palette Rendering

> [GitHub Issue #3166](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3166)

**Problem:** GeoTIFF layers with embedded color palettes (e.g., land cover classification) render as a solid black square, show opaque black outside the data extent, and display color fringes at pixel boundaries when zoomed in.

**Root Cause:**

| Symptom               | Cause                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| Solid black           | OL normalizes pixel values to `0–1`, so raw value `10` becomes `0.039` → palette index `0` (black). |
| Opaque outside pixels | Palette index `0` (nodata) has no transparency.                                                     |
| Color fringes         | Bilinear interpolation blends adjacent palette indices, producing unrelated colors.                 |

**Fix:**

1. Extract color map before layer creation — `extractGeotiffColorMap()` in `onProcessLayerMetadata()`, stored through `layerConfig.setEmbeddedColorMap()` (private `#embeddedColorMap`, read with `getEmbeddedColorMap()` / `hasEmbeddedColorMap()`).
2. When a color map exists, `normalize: false` on the source so `['band', 1]` returns raw integers (`normalize: !hasColorMap`).
3. When a color map exists, `interpolate: false` (nearest-neighbor) to prevent blending between class indices (`interpolate: !hasColorMap`).
4. Palette index `0` → `rgba(0,0,0,0)` for transparent nodata.
5. Convert tuples to CSS `rgba()` strings — OL palette expressions expect color strings, not number arrays.

Files: `geotiff.ts` (`createGeoTIFFSource`, `onProcessLayerMetadata`), `gv-geotiff.ts` (constructor applies `olLayer.setStyle(getGeotiffPaletteStyle(...))`), `geotiff-layer-entry-config.ts` (`#embeddedColorMap` and its accessors), `core/utils/utilities.ts` (`extractGeotiffColorMap`, `getGeotiffPaletteStyle`). The STAC helper (`geo/utils/stac-layer-helper.ts`) reuses both utilities for STAC GeoTIFF assets.

**Takeaways:**

- Never replace an OL source at runtime if events are already bound — configure it correctly from the start.
- Use `normalize: false` when pixel values have semantic meaning (indices, classes).
- Use `interpolate: false` for categorical rasters; bilinear is only for continuous data.

---

## WFS and WMS URL layer restrictions

The Add layer wizard treats a `LAYERS` URL parameter as an explicit selection restriction for
both WFS and WMS, even when the server returns its full capabilities catalog. Parameter names are
case-insensitive; identifiers are decoded once and matched exactly, including their case and namespace.
Comma-separated identifiers restrict discovery to those entries. A requested advertised WMS group
includes its descendants, but a requested leaf does not include siblings or its enclosing groups.
Generated service wrappers are not advertised groups and cannot satisfy a requested identifier.

An empty identifier or any identifier absent from the discovered entries produces validation feedback;
GeoView does not fall back to another entry. Without `LAYERS`, full-service discovery is unchanged.
The final added configuration uses only entries selected from the current discovery result.

For implementation maintenance, see the
[OGC discovery notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/layers.md#ogc-discovery-restrictions).

---

## WMS

### Duplicate names in nested groups

> [GitHub Issue #3521](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3521)

WMS allows a parent and child to share `<Name>` (`canimage → canimage → canimage-030`).
Bare-ID first-match lookup can re-resolve the outer group and expand indefinitely.
Walk full paths segment-by-segment (`UtilAddLayer.findLayerByPath`), use the same lookup for
name/config builders, and guard recursive UI walkers with `visited: Set<string>` keyed by full path.
`AbstractMapViewerController.generateOrderedLayerPaths` must append every segment, not collapse `endsWith('/' + layerId)`.
In WMS validation use `#findLayerMetadataForConfig` → `#buildLayerIdPath` →
`#findLayerMetadataInCapabilityByPath` **only when the entry's own `layerId` repeats in its ancestor chain**.
Keep lenient whole-tree lookup for ordinary services.

### Inherited TIME Dimension Breaks GetFeatureInfo

> [GitHub Issue #3234](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3234)

**Problem:** `GetFeatureInfo` fails with `LayerNotDefined` when `TIME` is included for child layers that inherit a time dimension from a parent group but don't actually support it (e.g., `dsm-hillshade` under `elevation-hrdem-mosaic`). Removing `TIME` makes the request succeed.

**Root Cause:** WMS child layers inherit `<Dimension>` from parent groups per spec. But derived layers (hillshade, slope, RGB composites) are mosaics — the server doesn't support temporal slicing for them. GeoView sees time on the ancestor and appends `TIME`, which the server rejects.

**Fix:** Fixed at the **service level** — time dimensions were removed from layers that don't support them.

Recommended client-side approach for robustness (not currently implemented in GeoView; `GVWMS` does not retry `GetFeatureInfo` without `TIME`):

- Treat a layer as time-enabled only if it has its **own** `<Extent>` or discrete time values (not just an inherited `<Dimension>`).
- **Fallback**: if `GetFeatureInfo` fails with `TIME`, retry without it. If retry succeeds, mark the layer as non-time-enabled.

**Takeaways:**

- WMS dimension inheritance is unreliable — inherited `<Dimension>` doesn't guarantee the child supports that dimension.
- Derived/mosaic layers (hillshade, slope, aspect) typically don't support temporal queries.
- Validate time support per-layer, not per-service.

---
