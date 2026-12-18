# Time Dimension Architecture

This document explains how GeoView handles temporal data from OGC (WMS) and ESRI services, how time dimensions are parsed into a unified internal model, and how the time slider UI is configured from that model.

This is the reference for temporal behavior. For settings and examples, use [layer-level Temporal Configuration](guide/config/configuration-reference.md#temporal-configuration) or the [Time Slider README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-time-slider/README.md#configuration).

## Table of Contents

- [Service Standards](#service-standards)
  - [OGC WMS Time Dimension](#ogc-wms-time-dimension)
  - [ESRI Time Dimension](#esri-time-dimension)
  - [Comparison Table](#comparison-table)
- [Internal Model](#internal-model)
  - [Date Representation](#date-representation)
  - [TimeDimension Type](#timedimension-type)
  - [RangeItems Type](#rangeitems-type)
- [Range Types](#range-types)
  - [Discrete Range](#discrete-range)
  - [Absolute Range](#absolute-range)
  - [OGC `current` Keyword](#ogc-current-keyword)
  - [Grouped WMS Dimensions](#grouped-wms-dimensions)
  - [Relative Range](#relative-range)
  - [Detection Logic](#detection-logic)
- [Data Flow Pipeline](#data-flow-pipeline)
  - [OGC WMS Path](#ogc-wms-path)
  - [ESRI Path](#esri-path)
  - [Pipeline Diagram](#pipeline-diagram)
- [Slider Handle Modes](#slider-handle-modes)
  - [Single Handle vs Dual Handle](#single-handle-vs-dual-handle)
  - [Handle Resolution Priority](#handle-resolution-priority)
  - [Default Values and Handle Count](#default-values-and-handle-count)
- [Filter Generation](#filter-generation)
  - [WMS TIME Parameter](#wms-time-parameter)
  - [ESRI Image](#esri-image)
  - [ESRI Dynamic](#esri-dynamic)
  - [Vector and Data Table](#vector-and-data-table)
- [Nearest Values Modes](#nearest-values-modes)
  - [Discrete Mode](#discrete-mode)
  - [Continuous Mode](#continuous-mode)
- [Playback and Labels](#playback-and-labels)
- [Plugin Config Override](#plugin-config-override)

---

## Service Standards

### OGC WMS Time Dimension

The WMS specification (OGC WMS 1.1.1 / 1.3.0) defines temporal extent via the `<Dimension>` element in GetCapabilities responses.

**GetCapabilities example:**

```xml
<Dimension name="time" units="ISO8601" default="2025-01-01T05:00:00.000Z">
  1696-01-01T05:00:00.000Z/2025-01-01T05:00:00.000Z/P1Y
</Dimension>
```

**Parsed metadata fields:**

| Field            | Description                                                                                                                         | Example                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `name`           | Dimension name (always `"time"` for temporal)                                                                                       | `"time"`                                                  |
| `units`          | Unit system                                                                                                                         | `"ISO8601"`                                               |
| `default`        | Default value the server uses when TIME is omitted                                                                                  | `"2025-01-01T05:00:00.000Z"`                              |
| `multipleValues` | Whether the server accepts multiple values in a single TIME request (parsed to a boolean: `true` only for `"1"`, unset when absent) | `true`                                                    |
| `nearestValue`   | Whether the server snaps to the nearest available value (`"1"` = yes, `"0"` = no)                                                   | `"0"`                                                     |
| `values`         | The dimension extent — defines available time points                                                                                | `"1696-01-01T05:00:00.000Z/2025-01-01T05:00:00.000Z/P1Y"` |

The `values` string determines the range type and follows three possible formats (see [Range Types](#range-types)).

> **Note on `multipleValues`:** The OGC attribute `multipleValues="1"` indicates the server accepts comma-separated values (e.g., `TIME=date1,date2,date3`) or ranges in a single request. GeoView uses this attribute, together with the `default` attribute, as a signal for determining the slider handle count — see [Default Values and Handle Count](#default-values-and-handle-count).

**WMS TIME request parameter:**

The WMS `GetMap` / `GetFeatureInfo` request includes temporal filtering via the `TIME` parameter:

```text
TIME=2020-01-01T00:00:00Z           (single value)
TIME=2020-01-01T00:00:00Z/2025-01-01T00:00:00Z  (range)
```

### ESRI Time Dimension

ESRI services (MapServer, ImageServer, FeatureServer) expose temporal metadata via the `timeInfo` object in the service's JSON metadata endpoint.

**Service metadata example:**

```json
{
  "timeInfo": {
    "startTimeField": "event_date",
    "endTimeField": "end_date",
    "timeExtent": [1609459200000, 1672531200000],
    "timeInterval": 1,
    "timeIntervalUnits": "esriTimeUnitsYears",
    "hasLiveData": false
  }
}
```

**Metadata fields:**

| Field               | Description                                 | Example                          |
| ------------------- | ------------------------------------------- | -------------------------------- |
| `startTimeField`    | Field name for the start date               | `"event_date"`                   |
| `endTimeField`      | Optional field name for the end date        | `"end_date"`                     |
| `trackIdField`      | Optional field for tracking unique entities | `"station_id"`                   |
| `timeExtent`        | `[startEpoch, endEpoch]` in milliseconds    | `[1609459200000, 1672531200000]` |
| `timeInterval`      | Numeric interval between time steps         | `1`                              |
| `timeIntervalUnits` | Unit for the interval                       | `"esriTimeUnitsYears"`           |
| `hasLiveData`       | Whether the service has live/streaming data | `false`                          |

**ESRI time interval units mapping:**

| ESRI Unit             | ISO 8601 Duration |
| --------------------- | ----------------- |
| `esriTimeUnitsHours`  | `PTnH`            |
| `esriTimeUnitsDays`   | `PnD`             |
| `esriTimeUnitsWeeks`  | `PnW`             |
| `esriTimeUnitsMonths` | `PnM`             |
| `esriTimeUnitsYears`  | `PnY`             |

### Comparison Table

| Aspect                 | OGC WMS                                      | ESRI                                            |
| ---------------------- | -------------------------------------------- | ----------------------------------------------- |
| **Metadata source**    | GetCapabilities XML `<Dimension>`            | Service JSON `/MapServer?f=json` → `timeInfo`   |
| **Date format**        | ISO 8601 strings                             | Epoch milliseconds                              |
| **Extent definition**  | `values` string (3 formats)                  | `timeExtent: [start, end]`                      |
| **Step/interval**      | ISO 8601 duration in values (`/P1Y`)         | `timeInterval` + `timeIntervalUnits`            |
| **Field name**         | `name` (generic, e.g. `"time"`)              | `startTimeField` (actual DB field name)         |
| **Default value**      | `default` attribute on `<Dimension>`         | Not provided (uses full extent)                 |
| **Range support**      | `TIME=start/end` in request                  | `time=epoch1,epoch2` in request                 |
| **Discrete dates**     | Comma-separated in `values`                  | Not natively supported (computed from interval) |
| **Single/dual handle** | Inferred from `default` and `multipleValues` | No metadata indicator                           |

**Key difference:** OGC WMS provides indirect signals for single vs dual handle via the `default` attribute (present → single handle) and `multipleValues` attribute (`"0"` → single handle). ESRI has no equivalent metadata. GeoView defaults to **dual handle** when no signal is present and allows plugin config override.

---

## Internal Model

### Date Representation

Time-dimension ranges and defaults use ISO 8601 date strings, such as `2023-10-29T12:00:00Z`. Slider positions use milliseconds since January 1, 1970 UTC. Service date formats describe how endpoint values are parsed; display formats describe how those dates are labelled for users.

Use the layer's [date-format settings](guide/config/configuration-reference.md#temporal-configuration) for service parsing and general display, or the Time Slider README's per-slider overrides.

### TimeDimension Type

Both OGC and ESRI metadata are normalized into a single `TimeDimension` type defined in `date-mgt.ts`:

```typescript
type TimeDimension = {
  field: string; // Field name for filtering
  default: string[]; // Default value(s) — 1 element (single) or 2 (range)
  unitSymbol?: string; // Unit symbol (e.g. "ISO8601")
  rangeItems: RangeItems; // Parsed range data
  nearestValues: 'discrete' | 'continuous'; // Slider snap behavior
  singleHandle: boolean; // Single or dual handle mode
  displayDateFormat?: TypeDisplayDateFormat;
  displayDateFormatShort?: TypeDisplayDateFormat;
  serviceDateTemporalMode?: TemporalMode;
  displayDateTimezone?: TimeIANA;
  isValid: boolean; // Whether the dimension has a usable range
  isGroupDimension?: boolean; // Whether the dimension comes from a WMS parent group
};
```

### RangeItems Type

```typescript
type RangeItems = {
  type: string; // 'discrete' | 'relative' | 'none'
  range: string[]; // Array of ISO 8601 date strings
  durationInterval?: string; // Original ISO 8601 interval duration
};
```

Absolute ranges expand every aligned value into `range` and preserve their ISO 8601 period in `durationInterval`. Their normalized `type` remains `'discrete'`.

---

## Range Types

The OGC `values` string (and the ESRI-to-OGC converted string) follows three main patterns; a single value without a comma or slash is also accepted (see [Detection Logic](#detection-logic)). Detection is based on string structure:

### Discrete Range

**Format:** Comma-separated individual dates.

```text
1696,1701,1734,1741,1760
2020-01-01T00:00:00Z,2021-01-01T00:00:00Z,2022-01-01T00:00:00Z
```

**Behavior:**

- Each value is an explicit, known time point
- No computation needed — values are used directly
- Slider snaps to these exact values (`nearestValues: 'discrete'`)
- `RangeItems.type = 'discrete'`

**Use case:** Layers with sparse, irregular time points (e.g., specific survey dates).

### Absolute Range

**Format:** `start/end/period` — three slash-separated segments.

```text
2002-09-01T00:00:00Z/2025-01-01T00:00:00Z/P1Y
1696-01-01T05:00:00.000Z/2025-01-01T05:00:00.000Z/P1Y
```

**Behavior:**

- `start` and `end` are ISO 8601 dates
- `period` is an ISO 8601 duration (e.g., `P1Y`, `P1M`, `P1D`, `PT1H`)
- GeoView validates and aligns the interval by advancing from start toward end
- Every aligned value from start through the last value at or before end is stored in `range`, while the period is preserved in `durationInterval`
- Has a 10,000-iteration safety guard to prevent infinite loops from malformed durations
- `nearestValues: 'discrete'`, so the slider can step through every expanded value
- `RangeItems.type = 'discrete'`

**Use case:** Most common for WMS/ESRI — regular intervals over a date range (yearly, monthly, daily data).

### OGC `current` Keyword

A `current` or `present` value (case-insensitive, either the whole value or one slash-separated interval segment) is resolved once during metadata parsing using the current UTC date/time. For slash-separated intervals, the replacement follows the date-only or date-time shape of the other interval segment. It is not a live endpoint that updates after the layer has loaded.

### Grouped WMS Dimensions

For supported QGIS-style parent dimensions, a child layer can inherit the parent range and display metadata. The first direct sibling is registered as the main time-slider layer and the remaining direct siblings are added as filter targets. This synchronization applies to direct siblings; it does not imply recursive synchronization across arbitrary nested groups.

When the parent dimension has no default, GeoView supplies its first range value as the default, producing a single-handle selection.

### Relative Range

**Format:** `start/end` or `start/duration` — two slash-separated segments.

```text
2022-04-27T14:50:00Z/2022-04-27T17:50:00Z
2022-04-27T14:50:00Z/PT10M
```

**Behavior:**

- If the second segment is a valid ISO date → range is `[start, end]`
- If the second segment is an ISO 8601 duration → end is computed as `start + duration`
- Only produces a two-element array `[start, end]`
- Slider allows free movement between min and max (`nearestValues: 'continuous'`)
- The slider's initial step unit comes from a recognized duration (`PT1H`, `P1D`, `P1W`, `P1M` or `P1Y`), otherwise from `guessEstimatedStepUnit()`; a numeric step from `guessEstimatedStep()` is used only when no calendar unit applies (see [Continuous Mode](#continuous-mode))
- `RangeItems.type = 'relative'`

**Use case:** Near-real-time or live data with dense temporal coverage (e.g., weather radar updated every 10 minutes).

### Detection Logic

Detection is ordered and mutually exclusive. `DateMgt.createRangeOGC()` first replaces any `current` or `present` keyword (see [OGC `current` Keyword](#ogc-current-keyword)), then classifies the resolved string:

```text
// 1. Discrete: comma-separated values
if (values.split(',').length > 1) → discrete

// 2. Relative: exactly 2 slash-separated segments (start/end OR start/duration)
else if (values.split('/').length === 2) → relative

// 3. Absolute: exactly 3 slash-separated segments (start/end/period)
else if (values.split('/').length === 3) → absolute

// 4. Single value: no comma and no slash (DateMgt.isDiscreteSingleValue)
else if (!values.includes(',') && !values.includes('/')) → discrete, range = [values]
```

If none of these produces a value, `createRangeOGC()` throws `InvalidTimeDimensionError`.

---

## Data Flow Pipeline

### OGC WMS Path

```text
WMS GetCapabilities
  → XML <Dimension name="time" values="start/end/P1Y" default="...">
  → Parsed into TypeMetadataWMSCapabilityLayerDimension { name, values, default, units, multipleValues }
  → DateMgt.createDimensionFromOGC(dimensionObject)
    → createRangeOGC(dimensionObject.values)
      → Detects range type (discrete/relative/absolute)
      → Returns RangeItems { type, range[] }
    → Builds TimeDimension { singleHandle: default.length === 1, nearestValues, default, ... }
  → layerConfig.setTimeDimension(timeDimension)
```

### ESRI Path

```text
ESRI Service JSON
  → timeInfo: { startTimeField, timeExtent: [epoch1, epoch2], timeInterval, timeIntervalUnits }
  → EsriLayerCommon.#commonProcessTimeDimension(layerConfig, timeInfo)
    → DateMgt.createDimensionFromESRI(timeInfo, displayDateMode, singleHandle=false)
      → Converts ESRI epochs to ISO dates + ESRI units to ISO duration
      → Builds OGC-style string: "2020-01-01T00:00:00Z/2025-01-01T00:00:00Z/P1Y"
      → createRangeOGC(dimensionValues)  ← Same parser as OGC
      → Returns RangeItems { type, range[] }
    → Builds TimeDimension { singleHandle: false, nearestValues, default, ... }
  → layerConfig.setTimeDimension(timeDimension)
```

**Key design:** ESRI metadata is converted to OGC-style strings so that `createRangeOGC()` is the single shared parser for both standards.

### Pipeline Diagram

```text
┌─────────────────────┐    ┌──────────────────────┐
│  WMS GetCapabilities │    │  ESRI Service JSON   │
│  <Dimension> XML     │    │  timeInfo object     │
└────────┬────────────┘    └──────────┬───────────┘
         │                            │
         ▼                            ▼
  createDimensionFromOGC()    createDimensionFromESRI()
         │                            │
         │                  ┌─────────┘
         │                  │ Convert epochs + units
         │                  │ to OGC-style string
         │                  ▼
         └──────►  createRangeOGC()  ◄──────┘
                       │
                 ┌─────┼─────┐
                 ▼     ▼     ▼
            discrete  abs  relative
                 │     │     │
                 └─────┼─────┘
                       ▼
                  TimeDimension
                       │
                       ▼
          TimeSliderController
          #getInitialTimeSliderValues()
                       │
                       ▼
            TypeTimeSliderValues
                       │
                       ▼
              Zustand Store
          (addStoreTimeSliderLayer)
                       │
                       ▼
           TimeSlider Component
            (MUI Slider UI)
```

---

## Slider Handle Modes

### Single Handle vs Dual Handle

| Mode              | Handles | Fallback Values (no default) | Filter Output                 | UI                        |
| ----------------- | ------- | ---------------------------- | ----------------------------- | ------------------------- |
| **Single handle** | 1       | `[lastDate]`                 | Single point or narrow window | One thumb, no lock button |
| **Dual handle**   | 2       | `[firstDate, lastDate]`      | Date range between two values | Two thumbs, lock button   |

The MUI `<Slider>` component automatically shows the correct number of thumbs based on whether `value` is a single-element or two-element array.

### Handle Resolution Priority

The `singleHandle` value is resolved in `TimeSliderController.#getInitialTimeSliderValues()` with the following priority:

```typescript
const singleHandle =
  configTimeDimension?.singleHandle ?? // 1. Plugin config (highest)
  layerTimeDimensionInfo?.singleHandle ?? // 2. Layer metadata
  false; // 3. Default (dual handle)
```

1. **Plugin config** (`corePackagesConfig → time-slider → sliders[n].timeDimension.singleHandle`) — Explicit override per slider
2. **Layer metadata** (`TimeDimension.singleHandle`) — Set during metadata parsing
3. **Default** — `false` (dual handle)

ESRI defaults to `singleHandle: false` (dual handle). OGC WMS derives the mode from `default` and `multipleValues`, as described below.

### Default Values and Handle Count

**The number of slider thumbs is driven by the `default` array length**, not by `singleHandle` alone. The MUI `<Slider>` component renders one thumb when `value` is a single-element array and two thumbs when it is a two-element array.

The slider uses a non-empty configured `default` array first, then the metadata default. Only when neither supplies dates does `singleHandle` choose `[lastDate]` or `[firstDate, lastDate]`. When overriding the handle mode, set both `singleHandle` and a matching one- or two-date `default` array; changing the flag alone does not replace metadata defaults.

For **OGC WMS**, two attributes on `<Dimension>` act as signals:

1. **`default` attribute** — The strongest signal:
   - **Present** → `defaultValues = [default]` (1 element) → **1 thumb** (single handle)
   - **Absent** → `defaultValues = [range[0], range[last]]` (2 elements) → **2 thumbs** (dual handle)

2. **`multipleValues` attribute** — A secondary signal, normalized to a boolean during metadata parsing (`true` only when the attribute is `"1"`):
   - **`multipleValues="0"`** (or any value other than `"1"`) → `false` → The server only accepts a single `TIME=date` value → **1 thumb** (single handle)
   - **`multipleValues="1"`** → `true` → The server accepts multiple values or ranges → dual handle is appropriate
   - **Absent** → left unset; no additional signal, fall back to the `default`-based heuristic

**Resolution logic:** When `default` is present, it always wins (single handle). When `default` is absent and `multipleValues` is `false`, the slider uses single handle because the server cannot accept a range. When both are absent, GeoView defaults to dual handle (best guess for interval selection).

| `default` present? | `multipleValues`        | Result       | Reasoning                             |
| ------------------ | ----------------------- | ------------ | ------------------------------------- |
| Yes                | Any / absent            | **1 thumb**  | `default` is the definitive signal    |
| No                 | `false` (`"0"`)         | **1 thumb**  | Server only accepts single value      |
| No                 | `true` (`"1"`) / absent | **2 thumbs** | Best guess — server can handle ranges |

Examples from real services:

```xml
<!-- default present → 1 handle (near-real-time weather radar, 3-hour window) -->
<Dimension name="time" default="2026-05-27T14:12:00Z">
  2026-05-27T11:12:00Z/2026-05-27T14:12:00Z/PT6M
</Dimension>

<!-- default absent, multipleValues=1 → 2 handles (historical flood imagery) -->
<Dimension name="time" units="ISO8601" multipleValues="1" nearestValue="0">
  2005-05-01T10:25:07.000,2008-05-03T22:12:50.000,...
</Dimension>

<!-- default absent, multipleValues absent → 2 handles (historical data) -->
<Dimension name="time">
  1696-01-01T05:00:00.000Z/2025-01-01T05:00:00.000Z/P1Y
</Dimension>

<!-- default absent, multipleValues=0 → 1 handle (server only accepts single date) -->
<Dimension name="time" multipleValues="0">
  2020-01-01T00:00:00Z,2021-01-01T00:00:00Z,2022-01-01T00:00:00Z
</Dimension>
```

For **ESRI**, `default` is always `[range[0], range[last]]` (2 elements, dual handle) since ESRI metadata does not provide a default time value or a `multipleValues` equivalent.

| Source      | Condition                                       | Default Values            | Thumbs |
| ----------- | ----------------------------------------------- | ------------------------- | ------ |
| **OGC WMS** | `default` present                               | `[default]`               | 1      |
| **OGC WMS** | No `default`, `multipleValues` `false`          | `[range[last]]`           | 1      |
| **OGC WMS** | No `default`, `multipleValues` `true` or absent | `[range[0], range[last]]` | 2      |
| **ESRI**    | Always                                          | `[range[0], range[last]]` | 2      |

---

## Filter Generation

Changing the Time Slider updates the layer's temporal filter fragment, preserving other active filters. For programmatic changes, use `setLayerFiltersTime()` with a supported expression; it applies the filter without a separate apply call but does not synchronize slider controls. See [Layer Filter Architecture](development/architecture/layer-filters.md#map-rendering) for filter composition and the runtime setter contract.

`TimeSliderController.#generateFilterString()` stores service-neutral SQL-like predicates for every layer type:

```text
Single (WMS/Image):         field = 'YYYY-MM-DDTHH:mm:ssZ'
Range (all layer types):    field >= 'start' and field <= 'end'
Single discrete (others):  field >= 'start' and field < 'nextStep'
Single continuous (others): field >= 'start' and field < 'start+step'
```

At the last discrete value there is no next step, so the predicate is `field >= 'start'`. A continuous single-handle selection without an estimated step uses equality. Turning filtering off clears the temporal fragment, not the layer's other filters.

The canonical predicate can be reused for client-side filtering and is converted to service-specific syntax only when an endpoint request is built.

### WMS TIME Parameter

`GVWMS.onSetLayerFilters()` calls the shared `GVLayerUtilities.applyViewFilterOnSource()`, whose private `#parseTimeFilterForWms()` converts the canonical predicate to WMS syntax:

1. Parse the predicate to extract the selected instant or range boundaries
2. `parseDateTimeValuesEsriImageOrWMS()` normalizes each date to ISO format
3. Format the value as a WMS instant or range and set the `TIME` source parameter (for example,
   `TIME=2020-01-01T00:00:00Z/2025-01-01T00:00:00Z`)

### ESRI Image

The shared raster request boundary (`GVLayerUtilities.applyViewFilterOnSource()`, called from `GVEsriImage.onSetLayerFilters()`) uses `#parseTimeFilterForEsriImage()` to convert each ISO value to epoch milliseconds. Esri ImageServer receives `time=epoch` for an instant or
`time=epoch1,epoch2` for a range.

### ESRI Dynamic

`GVEsriDynamic.applyViewFilterOnSource()` converts canonical ISO literals to database-compatible timestamp literals when constructing
`layerDefs`:

```sql
field >= TIMESTAMP 'YYYY-MM-DD HH:mm:ss' and field <= TIMESTAMP 'YYYY-MM-DD HH:mm:ss'
```

### Vector and Data Table

Vector rendering and data-table filtering evaluate the canonical predicate directly. When an ISO literal is compared with an epoch-valued
feature attribute, the evaluator converts the ISO value to milliseconds for the comparison.

For single-handle discrete mode, `nextStep` is the next value in the `range` array after the current position. For continuous mode, the step is
`timeSliderValues.step` when set, otherwise it is estimated via `guessEstimatedStep()`.

---

## Nearest Values Modes

The slider reads `nearestValues`, not `rangeItems.type`, to choose its interaction mode. Metadata parsing derives this setting from the range type: discrete and absolute ranges become `discrete`, while relative ranges become `continuous`. A package override can select a different mode without changing the range shape. The OGC service's `nearestValue` attribute is not the slider's `nearestValues` setting.

### Discrete Mode

Selected by `nearestValues: 'discrete'`. Use it for fixed dates, such as census years or imagery acquisition dates.

- Slider snaps to predefined positions only
- Each position maps to an entry in the `range` array
- Step selector is hidden in the UI
- `TypeTimeSliderValues.discreteValues = true`

### Continuous Mode

Selected by `nearestValues: 'continuous'`. Use it for dense temporal coverage where users select a window rather than a listed observation.

- Selection is not restricted to the dates listed in `range`; the first and last dates define the limits.
- The step selector is visible. A selected calendar unit controls snapping and single-handle playback; it does not change the range's metadata type.
- The initial calendar unit comes from a recognized metadata interval (`PT1H`, `P1D`, `P1W`, `P1M` or `P1Y`), otherwise from `guessEstimatedStepUnit()`. Longer ranges take precedence:

| Total Range             | Estimated Calendar Unit |
| ----------------------- | ----------------------- |
| > 10 years (3,650 days) | year                    |
| > 2 years (730 days)    | month                   |
| > 60 days               | day                     |
| 60 days or less         | none                    |

`TypeTimeSliderValues.discreteValues` is `false`. Numeric filter-window estimation uses `guessEstimatedStep()` (one day, 30 days or 365 days at the same thresholds); it is separate from calendar-based playback.

---

## Playback and Labels

Single-handle playback moves through the listed dates in discrete mode. In continuous mode it advances by the selected calendar unit, or by a numeric interval when no unit is selected. It wraps at the range limits.

Dual-handle playback moves the selected window. Locking keeps the start handle fixed so the range grows; reverse playback locks the end handle instead. Reset restores the initial values, not necessarily the full available range.

Discrete sliders show a labelled mark for every range value. Continuous sliders also show every value when the range has at least four entries and either uses a single handle or has only four or five entries; other continuous sliders use five marks. For long labels, configure a shorter display format in the [Time Slider README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-time-slider/README.md#properties).

---

## Plugin Config Override

When the Time Slider package is loaded, layers with a valid metadata time dimension are registered automatically unless `isTimeAware` is `false`. A layer explicitly listed in the package's sliders is considered regardless of that flag, but still needs a usable configured or metadata range. Setting `isTimeAware: true` alone does not create time metadata.

Per-slider time-dimension settings overlay the metadata-derived model. The configured range replaces the metadata range; handle mode, nearest-values mode and defaults follow the resolution rules above. The main layer uses the configured filter field when supplied. Linked layers use their corresponding `fields` entry when supplied, otherwise their metadata field; the shared field override is accepted when no metadata field exists or it names an outfield on that layer.

The [Time Slider README](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-time-slider/README.md#configuration) owns the configuration properties, defaults and examples, including how to supply a dimension for a layer without time metadata. [Layer-level settings](guide/config/configuration-reference.md#temporal-configuration) remain separate from these per-slider overrides.
