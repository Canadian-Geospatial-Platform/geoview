# Core Packages Reference

This document provides comprehensive API reference and configuration details for all GeoView core packages.

## Table of Contents

1. [geoview-time-slider](#_1-geoview-time-slider)
2. [geoview-geochart](#_2-geoview-geochart)
3. [geoview-swiper](#_3-geoview-swiper)
4. [geoview-drawer](#_4-geoview-drawer)
5. [geoview-aoi-panel](#_5-geoview-aoi-panel)
6. [geoview-custom-legend](#_6-geoview-custom-legend)
7. [geoview-about-panel](#_7-geoview-about-panel)
8. [geoview-filter-panel](#_8-geoview-filter-panel)

---

## 1. geoview-time-slider

**Description:** A time slider package that provides temporal navigation and filtering capabilities for layers with time dimensions (WMS and ESRI Image layers). Supports both discrete and continuous temporal modes.

**Version:** 2.0.x

**Author:** Damon Ulmi

**Repository:** `packages/geoview-time-slider/`

**Features:**

- Time slider UI in footer panel
- Support for WMS and ESRI Image layers with time dimensions
- **Discrete mode**: Snap to predefined time points (e.g., yearly data)
- **Continuous mode**: Free movement with step-based filtering (e.g., hourly data)
- Single handle and range (two-handle) selection modes
- Play/pause animation controls
- Configurable time step for continuous mode
- Temporal filtering synchronized across multiple layers
- Automatic synchronization of direct sibling layers for supported grouped WMS time dimensions
- Automatic timezone handling (UTC)

The footer tab is available while at least one time-slider layer is registered. Permanently removing
the final temporal layer hides the tab; adding a temporal layer shows it again. Undoing a pending
deletion preserves the layer and its Time Slider availability.

**Dependencies:**

- `geoview-core`: ^2.0.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

The time slider is typically included in the GeoView build. To use it:

**Via Configuration:**

```json
{
  "footerBar": {
    "tabs": {
      "core": ["time-slider"]
    },
    "selectedTab": "time-slider",
    "selectedTimeSliderLayerPath": "layerPath"
  }
}
```

```json
"corePackagesConfig": [
  {
    "time-slider": {
      "sliders": [
        {
          "layerPaths": ["layer-path"],
          "timeDimension": {
            "nearestValues": "discrete",  // or "continuous"
            "rangeItems": {
              "range": ["2020-01-01T00:00:00Z", "2021-01-01T00:00:00Z"]
            }
          }
        }
      ]
    }
  }
]
```

**Programmatic:**

```typescript
// Access time slider state via store getter functions
import { isStoreTimeSliderInitialized, getStoreTimeSliderLayers, getStoreTimeSliderFilters } from 'geoview-core';

// Check if time slider is initialized
if (isStoreTimeSliderInitialized('mapId')) {
  // Get time-enabled layers
  const timeLayers = getStoreTimeSliderLayers('mapId');

  // Get current filters
  const filters = getStoreTimeSliderFilters('mapId');
}
```

### Temporal Modes

The time slider supports two distinct modes for handling temporal data:

#### Discrete Mode (`nearestValues: 'discrete'`)

**Use When:**

- Data has distinct, predefined time points (e.g., yearly, monthly, specific dates)
- Satellite imagery with specific collection dates
- Model outputs at scheduled intervals
- Census data for specific years

**Behavior:**

- Slider handle snaps only to values in the `range` array
- No in-between positions allowed
- Step selector is hidden (not applicable)
- Animation moves through discrete time points
- Filter uses exact range boundaries

**Example Configuration:**

```json
{
  "time-slider": {
    "sliders": [
      {
        "layerPaths": ["census-data"],
        "title": "Census Years",
        "timeDimension": {
          "field": "Year",
          "nearestValues": "discrete",
          "singleHandle": true,
          "rangeItems": {
            "type": "discrete",
            "range": [
              "2000-01-01T00:00:00Z",
              "2005-01-01T00:00:00Z",
              "2010-01-01T00:00:00Z",
              "2015-01-01T00:00:00Z",
              "2020-01-01T00:00:00Z"
            ]
          }
        }
      }
    ]
  }
}
```

**Generated Filter:**

```sql
Year >= date '2010-01-01T00:00:00Z' AND Year < date '2015-01-01T00:00:00Z'
```

---

#### Continuous Mode (`nearestValues: 'continuous'`)

**Use When:**

- Data has dense temporal coverage (hourly, daily measurements)
- Streaming or real-time data
- Weather data with frequent updates
- Sensor data with continuous readings

**Behavior:**

- Slider allows free movement between min and max
- Step selector visible to control filter range
- User can position handle anywhere on timeline
- Filter uses step-based ranges (e.g., "show data within 1 hour")
- Animation advances by configured step

**Example Configuration:**

```json
{
  "time-slider": {
    "sliders": [
      {
        "layerPaths": ["weather-data/temperature"],
        "title": "Hourly Temperature",
        "timeDimension": {
          "field": "timestamp",
          "nearestValues": "continuous",
          "singleHandle": true,
          "rangeItems": {
            "type": "relative",
            "range": ["2024-01-01T00:00:00Z", "2024-01-31T23:59:59Z"]
          }
        }
      }
    ]
  }
}
```

**Generated Filter (with 1-hour step):**

```sql
timestamp >= date '2024-01-15T14:30:00Z' AND timestamp < date '2024-01-15T15:30:00Z'
```

**Step Options (Continuous Mode Only):**

- 1 hour (`3600000` ms)
- 1 day (`86400000` ms)
- 1 week (`604800000` ms)
- 1 month (`2592000000` ms)
- 1 year (`31536000000` ms)

---

### Configuration Examples

**Example 1: Discrete Mode - Yearly Satellite Imagery**

```json
{
  "map": {
    "listOfGeoviewLayerConfig": [
      {
        "geoviewLayerId": "satellite-yearly",
        "geoviewLayerType": "esriImage",
        "metadataAccessPath": "https://example.com/arcgis/rest/services/Satellite",
        "listOfLayerEntryConfig": [
          {
            "layerId": "0",
            "layerName": "Annual Imagery"
          }
        ]
      }
    ]
  },
  "footerBar": {
    "tabs": {
      "core": ["time-slider"]
    },
    "selectedTab": "time-slider"
  },
  "corePackagesConfig": [
    {
      "time-slider": {
        "sliders": [
          {
            "layerPaths": ["satellite-yearly/0"],
            "title": "Satellite Imagery by Year",
            "description": "Annual satellite imagery from 2015-2024",
            "delay": 2000,
            "filtering": true,
            "timeDimension": {
              "field": "AcquisitionDate",
              "nearestValues": "discrete",
              "singleHandle": true,
              "displayPattern": [{ "datePrecision": "year" }],
              "rangeItems": {
                "type": "discrete",
                "range": [
                  "2015-01-01T00:00:00Z",
                  "2016-01-01T00:00:00Z",
                  "2017-01-01T00:00:00Z",
                  "2018-01-01T00:00:00Z",
                  "2019-01-01T00:00:00Z",
                  "2020-01-01T00:00:00Z",
                  "2021-01-01T00:00:00Z",
                  "2022-01-01T00:00:00Z",
                  "2023-01-01T00:00:00Z",
                  "2024-01-01T00:00:00Z"
                ]
              }
            }
          }
        ]
      }
    }
  ]
}
```

**Example 2: Continuous Mode - Hourly Weather Data**

```json
{
  "map": {
    "listOfGeoviewLayerConfig": [
      {
        "geoviewLayerId": "weather-wms",
        "geoviewLayerType": "ogcWms",
        "metadataAccessPath": "https://example.com/wms",
        "listOfLayerEntryConfig": [
          {
            "layerId": "temperature",
            "layerName": "Temperature",
            "source": {
              "featureInfo": {
                "queryable": true
              }
            }
          }
        ]
      }
    ]
  },
  "footerBar": {
    "tabs": {
      "core": ["time-slider"]
    },
    "selectedTab": "time-slider"
  },
  "corePackagesConfig": [
    {
      "time-slider": {
        "sliders": [
          {
            "layerPaths": ["weather-wms/temperature"],
            "title": "Hourly Temperature Forecast",
            "description": "7-day temperature forecast with hourly resolution",
            "delay": 500,
            "filtering": true,
            "timeDimension": {
              "field": "time",
              "nearestValues": "continuous",
              "singleHandle": true,
              "displayPattern": [{ "datePrecision": "day" }, { "timePrecision": "hour" }],
              "rangeItems": {
                "type": "relative",
                "range": ["2024-01-01T00:00:00Z", "2024-01-07T23:00:00Z"]
              }
            }
          }
        ]
      }
    }
  ]
}
```

**Example 3: Multiple Layers with Range Handles (Discrete)**

```json
{
  "corePackagesConfig": [
    {
      "time-slider": {
        "sliders": [
          {
            "layerPaths": ["temperature-layer/data", "precipitation-layer/data"],
            "fields": ["timestamp", "date"],
            "title": "Climate Data Time Range",
            "description": "Select a time range for temperature and precipitation",
            "delay": 1000,
            "filtering": true,
            "locked": false,
            "reversed": false,
            "timeDimension": {
              "nearestValues": "discrete",
              "singleHandle": false,
              "displayPattern": [{ "datePrecision": "month" }],
              "rangeItems": {
                "type": "discrete",
                "range": [
                  "2023-01-01T00:00:00Z",
                  "2023-02-01T00:00:00Z",
                  "2023-03-01T00:00:00Z",
                  "2023-04-01T00:00:00Z",
                  "2023-05-01T00:00:00Z",
                  "2023-06-01T00:00:00Z",
                  "2023-07-01T00:00:00Z",
                  "2023-08-01T00:00:00Z",
                  "2023-09-01T00:00:00Z",
                  "2023-10-01T00:00:00Z",
                  "2023-11-01T00:00:00Z",
                  "2023-12-01T00:00:00Z"
                ]
              }
            }
          }
        ]
      }
    }
  ]
}
```

### API Methods

The time slider state is managed through the `TimeSliderController` and Zustand store hooks. Configuration is the primary way to set up time slider behavior:

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');

// Access time slider controller
const timeSliderController = mapViewer.controllers.timeSliderController;

// Time slider filtering is managed automatically by the UI
// Configuration-driven setup is the recommended approach
```

### TypeTimeSliderValues Interface

```typescript
interface TypeTimeSliderValues {
  // Configuration
  additionalLayerpaths?: string[]; // Linked layers
  delay: number; // Animation delay (ms)
  description?: string; // Display description
  discreteValues: boolean; // true = discrete mode, false = continuous mode
  step?: number; // Step size for continuous mode (ms)
  field: string; // Field name for filtering
  fieldAlias: string; // Display name for field
  filtering: boolean; // Is filtering active
  isMainLayerPath: boolean; // Is this the primary layer
  locked?: boolean; // Are handles locked together
  reversed?: boolean; // Is animation reversed
  singleHandle: boolean; // Single vs range selection (auto-detected from WMS metadata, overridable via config)
  title?: string; // Display title
  // Data
  minAndMax: number[]; // [min, max] timestamps (ms)
  range: string[]; // Array of ISO date strings
  values: number[]; // Current position(s) (ms)
  displayPattern: [DatePrecision, TimePrecision]; // Display format
}
```

### Best Practices

**Choosing the Right Mode:**

| Data Characteristic                  | Recommended Mode |
| ------------------------------------ | ---------------- |
| Yearly, quarterly, monthly data      | Discrete         |
| Specific collection dates            | Discrete         |
| Model outputs at scheduled intervals | Discrete         |
| Hourly, minute-level data            | Continuous       |
| Real-time/streaming data             | Continuous       |
| Dense temporal coverage              | Continuous       |
| Sparse, irregular intervals          | Discrete         |

**Performance Considerations:**

- **Discrete mode**: Works efficiently with 50-100 time points
- **Continuous mode**: Works well for any range size
- Use appropriate `delay` based on data density (slower for many points)
- Consider layer caching for frequently accessed time periods

**UI/UX Tips:**

- Provide clear `title` and `description` for user context
- Use appropriate `displayPattern` for your data's temporal resolution
- Set `delay` based on desired animation speed (500ms-5000ms)
- Use `locked` handles for synchronized comparison in range mode
- Consider `reversed` animation for countdown scenarios

---

## 2. geoview-geochart

**Description:** A charting package that visualizes layer data in interactive charts using the geochart library.

**Version:** 2.0.x

**Author:** Alexandre Roy

**Repository:** `packages/geoview-geochart/`

**Features:**

- Line charts, bar charts, pie charts
- Interactive chart controls
- Data filtering and aggregation
- Chart export capabilities
- Synchronized with map selections
- Multiple chart instances per map

**Dependencies:**

- `geoview-core`: ^2.0.0
- `geochart`: github:Canadian-Geospatial-Platform/geochart#develop
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

**Via Configuration:**

```json
{
  "footerBar": {
    "tabs": {
      "core": ["geochart"]
    }
  }
}
```

**Programmatic:**

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const geochartPlugin = mapViewer.plugins['geochart'];

if (geochartPlugin) {
  // Geochart state is managed via Zustand store
  // Configure via corePackagesConfig in map config
}
```

### Configuration Example

```json
{
  "footerBar": {
    "tabs": {
      "core": ["geochart"]
    },
    "selectedTab": "geochart"
  }
}
```

```json
"corePackagesConfig": [
        {
            "geochart": {
                "charts": [
                    {
                      ...
                    }]
            }
        }]
```

### API Methods

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const geochartPlugin = mapViewer.plugins['geochart'];

// Geochart state is managed through Zustand store hooks
// Configure charts via corePackagesConfig in map configuration
```

**See Also:** [Controllers API](app/events/controllers.md)

---

## 3. geoview-swiper

**Description:** A layer comparison tool that allows users to swipe between layers to compare them side-by-side.

**Version:** 2.0.x

**Author:** Saleh Yassin

**Repository:** `packages/geoview-swiper/`

**Features:**

- Interactive swiper bar
- Layer visibility toggle on each side
- Per-layer side placement (left/right for vertical, up/down for horizontal)
- Optional user customization from the layer settings panel (`interactive` flag)
- Draggable swiper control
- Vertical or horizontal orientation
- Synchronized map views

**Dependencies:**

- `geoview-core`: ^2.0.0
- `react-draggable`: ^4.4.6
- `lodash`: ^4.17.21
- `ol`: 10.5.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

**Based on:**

- https://viglino.github.io/ol-ext/examples/control/map.control.swipe.html
- https://openlayers.org/en/latest/examples/layer-swipe.html

### Installation

**Via Configuration:**

```json
{
  "corePackages": ["swiper"]
}
```

**Programmatic:**

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const swiperPlugin = mapViewer.plugins['swiper'];

if (swiperPlugin) {
  swiperPlugin.activateForLayer('layerPath', 'right');
  swiperPlugin.setOrientation('vertical');
}
```

### Configuration Example

```json
{
  "map": {
    "listOfGeoviewLayerConfig": [
      {
        "geoviewLayerId": "layer2020",
        "geoviewLayerName": "2020 Imagery",
        "geoviewLayerType": "xyzTiles",
        "metadataAccessPath": "https://tiles.example.com/2020/{z}/{x}/{y}.png"
      },
      {
        "geoviewLayerId": "layer2024",
        "geoviewLayerName": "2024 Imagery",
        "geoviewLayerType": "xyzTiles",
        "metadataAccessPath": "https://tiles.example.com/2024/{z}/{x}/{y}.png"
      }
    ]
  },
  "corePackages": ["swiper"],
  "corePackagesConfig": [
    {
      "swiper": {
        "orientation": "horizontal",
        "keyboardOffset": 10,
        "interactive": true,
        "layers": [{ "layerPath": "esriFeatureLYR4/0", "side": "up" }]
      }
    }
  ]
}
```

> **Interactive mode:** When `interactive` is `true`, a **Swiper** section appears in each layer's right panel (settings gear). Users can toggle a layer in/out of the swiper and pick its visible side. The side options follow the current orientation (left/right for vertical, up/down for horizontal). When `interactive` is `false` (default) the swiper stays static and author-defined. Each `layers` entry is an object `{ layerPath, side }`; `side` names the visible side of the divider.

For API activation and default-side behavior, see [Swiper API access](../events/controllers.md#swiper-plugin).

### API Methods

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
const swiperPlugin = mapViewer.plugins['swiper'];

if (swiperPlugin) {
  // Activate swiper for a layer on the right side
  swiperPlugin.activateForLayer('layerPath', 'right');

  // Deactivate for a layer
  swiperPlugin.deActivateForLayer('layerPath');

  // Change the visible side for an active layer
  swiperPlugin.setLayerSide('layerPath', 'left');

  // Set orientation
  swiperPlugin.setOrientation('vertical');

  // Deactivate all
  swiperPlugin.deActivateAll();
}
```

> The swiper controller (accessible on the map's controller registry as `swiperController`) also exposes `setLayers(entries)`, `addLayerPath(layerPath, side?)`, `setLayerSide(layerPath, side)`, and `setInteractive(interactive)` for finer-grained control, including per-layer side placement.

### Swiper runtime integration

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

**See Also:** [Controllers API](app/events/controllers.md), [Swiper implementation notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/packages.md#swiper-runtime).

---

## 4. geoview-drawer

**Description:** A drawing and geometry editing package that allows users to create, modify, and manage geometries on the map.

**Version:** 1.0.0

**Repository:** `packages/geoview-drawer/`

**Features:**

- Draw points, lines, polygons, circles, rectangles
- Edit and modify existing geometries
- Delete geometries
- Snap to features
- Measure distances and areas
- Export drawn geometries as GeoJSON
- Import geometries

**Dependencies:**

- `geoview-core`: ^2.0.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

**Via Configuration:**

```json
{
  "navBar": ["drawer"]
}
```

**Programmatic:**

```typescript
const mapViewer = cgpv.api.getMapViewer('mapId');
// The drawer plugin wraps the DrawerController
// Drawing operations are managed via the controller
```

### Configuration Example

```json
{
  "navBar": ["drawer"],
  "corePackagesConfig": [
    {
      "drawer": {
        "style": {
          "fillColor": "rgba(252, 241, 0, 0.3)",
          "strokeColor": "#000000",
          "strokeWidth": 1.3
        },
        "activeGeom": "LineString",
        "geomTypes": ["Point", "Text", "LineString", "Polygon", "Rectangle", "Circle", "Star"],
        "hideMeasurements": false
      }
    }
  ]
}
```

### Measurements and History

Drawer labels show geodesic lengths, perimeters, and areas in the current map projection. Drawing history preserves styles and the
measurement visibility setting when features are restored. For implementation notes, see
[Drawer runtime](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/packages.md#drawer-runtime).

### Keyboard Shortcuts

The Drawer package provides comprehensive keyboard shortcuts for efficient drawing and editing. These shortcuts (except undo/redo/escape) can be toggled on/off via the shortcuts button in the drawer toolbar, with the backtick key \`, or programmatically via `DrawerController.setShortcutsEnabled()`.

**Note:** Undo (**Ctrl+Z**), Redo (**Ctrl+Y** / **Ctrl+Shift+Z**), and Escape remain active at all times, regardless of the shortcuts toggle state.

| Shortcut                  | Action                             |
| ------------------------- | ---------------------------------- |
| **D**                     | Toggle Drawing mode                |
| **E**                     | Toggle Editing mode                |
| **G**                     | Cycle Geometry Type (forward)      |
| **Shift+G**               | Cycle Geometry Type (backward)     |
| **S**                     | Open Style Menu                    |
| **M**                     | Toggle Measurements visibility     |
| **N**                     | Toggle Snapping                    |
| **Ctrl+Z**                | Undo last action                   |
| **Ctrl+Y / Ctrl+Shift+Z** | Redo action                        |
| **Shift+S**               | Save / Download drawings (GeoJSON) |
| **Shift+O**               | Open / Upload drawings             |
| **Shift+C**               | Clear all drawings                 |
| **Escape**                | Clear selection / Exit edit mode   |

### Crosshair Integration

When keyboard navigation is enabled (crosshair mode), the Drawer tool provides enhanced interaction capabilities:

#### Drawing with Crosshairs

- **Multi-vertex geometries** (LineString, Polygon): Press **Enter** or **Spacebar** to add a vertex at the crosshair position. Press **Shift+Enter** or **Shift+Spacebar** to finish the geometry.
- **Two-coordinate geometries** (Circle, Rectangle, Star): Press **Enter** or **Spacebar** to set the first coordinate (center or first corner). A marker visualizes the pending coordinate. Press **Enter** or **Spacebar** again to set the second coordinate (edge or opposite corner), completing the geometry automatically.
- **Point geometries**: Press **Enter** or **Spacebar** to place the feature at the crosshair position.
- **Text geometries**: Press **Enter** or **Spacebar** to place text at the crosshair and open its editor. Type your text and press **Shift+Enter** to add a line. The mouse and keyboard on-map hints describe their respective completion steps and are announced by screen readers.
  - **Keyboard**: Press **Enter** to apply the text (it stays selected, so you can move or resize it), then **Esc** to finish the feature. The crosshair stays active, so the next feature can be placed right away.
  - **Mouse**: Click to place text and type your changes, then click on the map outside the text to apply them and finish the feature. **Enter** is not required. Clicking outside also applies changes when editing existing text.
  - **Esc while typing**: Closes the editor without applying your typing, so the feature keeps the default text (or its previous text when editing existing text). Unlike clicking outside, Esc does not apply the changes.
- **Text geometry behavior**: Text features default to horizontal orientation (rotation=0) when created via keyboard, regardless of the style state.

#### Editing with Crosshairs

- **Select geometries**: Position the crosshair over a geometry and press **Enter** or **Spacebar** to select it.
- **Manipulate handles**: Position the crosshair over a vertex handle, press **Enter** or **Spacebar** to grab it, use **arrow keys** to move it, then press **Enter** or **Spacebar** again to release. Press **Escape** to cancel.
- **Edit text content**: With a text feature selected, press **Shift+Enter** or **Shift+Spacebar** when the crosshair is inside the text bounds to open the text editor (keyboard double-click equivalent).
- **Hit tolerance**: The hit tolerance is increased (30px vs 5px for mouse) for easier targeting with the crosshair.

#### Zoom Control with Crosshairs

While in drawing or editing mode with crosshairs active:

- **Ctrl+Up Arrow**: Zoom in centered on the crosshair position
- **Ctrl+Down Arrow**: Zoom out centered on the crosshair position

### API Methods

The drawer functionality is managed through the `DrawerController`. The drawer plugin wraps the controller and provides the UI.

```typescript
// Drawing operations are managed internally by the DrawerController
// The controller provides methods like:
// - startDrawing(geomType)
// - stopDrawing()
// - toggleDrawing()
// - startEditing() / stopEditing()
// - undo() / redo()
// - clearDrawings()
// - downloadDrawings() (exports as GeoJSON)
// - uploadDrawings(file) (imports GeoJSON)
```

**See Also:** [Controllers API](app/events/controllers.md)

---

## 5. geoview-aoi-panel

**Description:** An Area of Interest (AOI) selection panel that allows users to define and manage areas of interest on the map.

**Version:** 2.0.x

**Repository:** `packages/geoview-aoi-panel/`

**Features:**

- Define AOI by drawing or selecting features
- Import AOI from file (GeoJSON, KML)
- Export AOI to various formats
- Multiple AOI management
- AOI-based filtering and analysis
- Saved AOI library

**Dependencies:**

- `geoview-core`: ^2.0.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

**Via Configuration:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["aoi-panel"]
    }
  }
}
```

### Configuration Example

```json
{
  "appBar": {
    "tabs": {
      "core": ["aoi-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "aoi-panel": {
        "isOpen": true,
        "aoiList": [
          {
            "imageUrl": "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcSbleN5tjC2Dilx77SCBJD9f3CxlnDEEGx5qY786BpVlu4JLzUd1ixjIOfO1WX5mJjUQLmSSg4JFuNWgqGZJZDV7LBH8y3QBz3KrjuHdg",
            "aoiTitle": "CN Tower",
            "extent": [-79.3881, 43.6416, -79.3861, 43.6436]
          },
          {
            "imageUrl": "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcTCSU8D4pV4fY9MfYa6NZvpcMrCDhxE-ySOSzbxqSCC67_loNeJ9WI-2Ki7zCfU36M0Iwt7-4aw0y3_Vg8t_8sxo86xS6HVewQdYjOOXA",
            "aoiTitle": "Parliament Hill",
            "extent": [-75.7019, 45.4226, -75.6999, 45.4246]
          }
        ],
        "version": "1.0"
      }
    }
  ]
}
```

---

## 6. geoview-custom-legend

**Description:** A customizable legend panel that allows users to create highly customized legend layouts with headers, groups, and standard layer legends organized in a specific order.

**Version:** 2.0.x

**Repository:** `packages/geoview-custom-legend/`

**Features:**

- Custom legend organization with headers and groups
- Collapsible group sections
- Layer legend integration from GeoView core
- Custom text descriptions for headers and groups
- Configurable typography (font size, weight)
- Nested group support
- Layer visibility control

**Dependencies:**

- `geoview-core`: ^2.0.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

**Via Configuration:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["custom-legend"]
    }
  }
}
```

### Configuration Schema

```typescript
interface CustomLegendConfig {
  // Optional
  isOpen?: boolean;
  title?: string;
  legendList?: Array<TypeLegendItem>;
  version?: string;
}

type TypeLegendItem = TypeLegendLayer | TypeHeaderLayer | TypeGroupLayer;

interface TypeLegendLayer {
  type: 'layer';
  layerPath: string;
}

interface TypeHeaderLayer {
  type: 'header';
  text: string;
  description?: TypeDescription;
  fontSizeStep?: 'xs' | 'sm' | 'default' | 'md' | 'lg' | 'xl' | 'xxl' | 'display';
  /** @deprecated Use fontSizeStep instead. */
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
}

interface TypeGroupLayer {
  type: 'group';
  text: string;
  description?: TypeDescription;
  collapsed?: boolean;
  children: Array<TypeLegendItem>;
}

interface TypeDescription {
  text: string;
  collapsed?: boolean;
}
```

### Configuration Properties

**Root Configuration:**

- **isOpen** (boolean, default: false): Initial panel open state
- **title** (string): Custom title for the legend panel
- **legendList** (array): Ordered list of legend items to display
- **version** (string, default: "1.0"): Schema version

**Legend Item Types:**

1. **TypeLegendLayer** - Display a standard GeoView layer legend:
   - **type** (required): Must be `"layer"`
   - **layerPath** (required): Layer path identifying the layer (e.g., "layerId/sublayerId")

2. **TypeHeaderLayer** - Display a text header for organizing sections:
   - **type** (required): Must be `"header"`
   - **text** (required): Header text to display
   - **description**: Optional description object with:
     - **text** (required): Descriptive text to display below header
     - **collapsed** (optional): Whether description starts collapsed (default: false)
   - **fontSizeStep**: Named typography size: `xs` (12), `sm` (14), `default` (16), `md` (18), `lg` (20), `xl` (24), `xxl` (32), or `display` (48 design pixels). Uses the owning map's calibrated theme and takes precedence over `fontSize`.
   - **fontSize** (deprecated; removed in the next breaking release; number, range: 8-32, schema default: 16): Exact design-pixel size converted through the owning map's calibrated `pxToRem`, without rounding. Prefer `fontSizeStep`. With neither property, existing default sizing is unchanged.
   - **fontWeight** (string, default: "bold"): Font weight ("normal" or "bold")

3. **TypeGroupLayer** - Display a collapsible group of legend items:
   - **type** (required): Must be `"group"`
   - **text** (required): Group title text
   - **description**: Optional description object with:
     - **text** (required): Descriptive text to display below group title
     - **collapsed** (optional): Whether description starts collapsed (default: false)
   - **collapsed** (boolean, default: false): Initial collapsed state of the group itself
   - **children** (required): Array of child legend items (minimum 1 item)

### Configuration Examples

**Basic Custom Legend:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["custom-legend"]
    }
  },
  "corePackagesConfig": [
    {
      "custom-legend": {
        "isOpen": false,
        "title": "Map Layers",
        "legendList": [
          {
            "type": "layer",
            "layerPath": "weather-layer/temperature"
          },
          {
            "type": "layer",
            "layerPath": "weather-layer/precipitation"
          }
        ]
      }
    }
  ]
}
```

**With Headers and Groups:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["custom-legend"]
    }
  },
  "corePackagesConfig": [
    {
      "custom-legend": {
        "isOpen": true,
        "title": "Environmental Data",
        "legendList": [
          {
            "type": "header",
            "text": "Weather Layers",
            "description": {
              "text": "Current weather conditions and forecasts",
              "collapsed": false
            },
            "fontSizeStep": "md",
            "fontWeight": "bold"
          },
          {
            "type": "group",
            "text": "Temperature Data",
            "description": {
              "text": "Temperature forecasts and historical data",
              "collapsed": true
            },
            "collapsed": false,
            "children": [
              {
                "type": "layer",
                "layerPath": "weather/current-temp"
              },
              {
                "type": "layer",
                "layerPath": "weather/forecast-temp"
              }
            ]
          },
          {
            "type": "header",
            "text": "Administrative Boundaries",
            "fontSizeStep": "default"
          },
          {
            "type": "layer",
            "layerPath": "boundaries/provinces"
          }
        ]
      }
    }
  ]
}
```

**Nested Groups:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["custom-legend"]
    }
  },
  "corePackagesConfig": [
    {
      "custom-legend": {
        "title": "Advanced Legend",
        "legendList": [
          {
            "type": "group",
            "text": "Environmental",
            "collapsed": false,
            "children": [
              {
                "type": "group",
                "text": "Weather",
                "description": {
                  "text": "Real-time weather data and forecasts",
                  "collapsed": false
                },
                "collapsed": true,
                "children": [
                  {
                    "type": "layer",
                    "layerPath": "weather/temperature"
                  },
                  {
                    "type": "layer",
                    "layerPath": "weather/precipitation"
                  }
                ]
              },
              {
                "type": "group",
                "text": "Air Quality",
                "description": {
                  "text": "Air quality monitoring stations and measurements",
                  "collapsed": true
                },
                "collapsed": true,
                "children": [
                  {
                    "type": "layer",
                    "layerPath": "air-quality/pm25"
                  },
                  {
                    "type": "layer",
                    "layerPath": "air-quality/ozone"
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  ]
}
```

### Usage Notes

- **Layer Paths:** Must reference existing layers in your map configuration
- **Groups:** Can be nested within other groups for hierarchical organization
- **Headers:** Useful for visually separating sections of related layers
- **Descriptions:** Optional text that provides additional context for headers and groups
- **Description Collapsing:** Each description can be independently toggled by users
- **Order:** Legend items appear in the order specified in the `legendList` array

### Common Use Cases

**1. Organizing by Data Type:**

```json
{
  "legendList": [
    {
      "type": "header",
      "text": "Satellite Imagery"
    },
    {
      "type": "layer",
      "layerPath": "satellite/2024"
    },
    {
      "type": "layer",
      "layerPath": "satellite/2020"
    },
    {
      "type": "header",
      "text": "Reference Layers"
    },
    {
      "type": "layer",
      "layerPath": "boundaries/provinces"
    }
  ]
}
```

**2. Thematic Grouping:**

```json
{
  "legendList": [
    {
      "type": "group",
      "text": "Transportation",
      "children": [
        {
          "type": "layer",
          "layerPath": "transport/roads"
        },
        {
          "type": "layer",
          "layerPath": "transport/railways"
        },
        {
          "type": "layer",
          "layerPath": "transport/airports"
        }
      ]
    }
  ]
}
```

**3. Multi-Level Organization:**

```json
{
  "legendList": [
    {
      "type": "group",
      "text": "Base Maps",
      "collapsed": false,
      "children": [
        {
          "type": "group",
          "text": "Topographic",
          "children": [
            {
              "type": "layer",
              "layerPath": "basemap/topo-light"
            },
            {
              "type": "layer",
              "layerPath": "basemap/topo-dark"
            }
          ]
        },
        {
          "type": "group",
          "text": "Satellite",
          "children": [
            {
              "type": "layer",
              "layerPath": "basemap/satellite"
            }
          ]
        }
      ]
    }
  ]
}
```

**See Also:**

- [Configuration Reference](app/config/configuration-reference.md) - Package configuration options

---

---

## 7. geoview-about-panel

**Description:** An information panel package that displays content about the map or application. Supports multiple content formats including Markdown documents, custom content arrays, or structured information with title, logo, description, and links.

**Version:** 2.0.x

**Repository:** `packages/geoview-about-panel/`

**Features:**

- Display Markdown documents from file paths
- Render arrays of Markdown content strings
- Show structured content (title, logo, description, link)
- Custom icon support for panel button
- Flexible content priority system
- Fully customizable panel header
- Empty panel support (for placeholder configurations)

**Dependencies:**

- `geoview-core`: ^2.0.0
- `markdown-to-jsx`: ^7.5.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

**Via Configuration:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["about-panel"]
    }
  }
}
```

**Programmatic:**

```typescript
// About Panel is automatically loaded when included in appBar.tabs.core
// Access via AppBar tabs
const appBarApi = cgpv.api.maps['mapId'].appBar;
```

### Content Formats

The About Panel supports three content formats with the following priority:

1. **Markdown File Path** (`mdPath`) - Highest priority, displays content from a Markdown document
2. **Markdown Content Array** (`mdContent`) - Displays multiple Markdown strings as separate sections
3. **Default Content** (`title`, `logoPath`, `description`, `link`) - Lowest priority, displays structured content

If no content is configured, an empty panel will be displayed.

### Configuration Schema

```typescript
interface AboutPanelConfig {
  // Optional
  isOpen?: boolean;
  aboutTitle?: string;
  iconPath?: string;
  mdPath?: string;
  mdContent?: string[];
  title?: string;
  logoPath?: string;
  description?: string;
  link?: string;
  version?: string;
}
```

### Configuration Properties

- **isOpen** (boolean, default: false): Initial panel open state
- **aboutTitle** (string, default: "About"): Text for aria-label and panel header
- **iconPath** (string): Custom icon path for the about button (uses default PublicIcon if not provided)
- **mdPath** (string): Path to Markdown file to display (highest priority)
- **mdContent** (string[]): Array of Markdown strings to display as sections
- **title** (string): Title for default content view
- **logoPath** (string): Path to logo image for default content view
- **description** (string): Description text for default content view
- **link** (string): URL link for default content view
- **version** (string, default: "1.0"): Schema version

### Configuration Examples

**Example 1: Markdown File**

```json
{
  "map": {
    "interaction": "dynamic",
    "viewSettings": {
      "projection": 3978
    }
  },
  "appBar": {
    "tabs": {
      "core": ["about-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "about-panel": {
        "isOpen": true,
        "aboutTitle": "About Atlas of Canada",
        "iconPath": "./img/canada-icon.png",
        "mdPath": "./img/about-atlas.md"
      }
    }
  ]
}
```

**Example 2: Markdown Content Array**

```json
{
  "appBar": {
    "tabs": {
      "core": ["about-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "about-panel": {
        "isOpen": false,
        "mdContent": [
          "# Atlas of Canada\n\n![Atlas Banner](./img/atlas_banner.png)",
          "## Discover Canada through geography\n\nThe Atlas of Canada provides interactive and static maps of Canada.",
          "## Key Features\n\n- **Interactive Maps** - Dynamic maps with multiple layers\n- **Historical Archive** - Digitized atlas editions from 1906\n- **Educational Resources** - Teaching materials and data",
          "## Learn More\n\n[Visit the Atlas of Canada →](https://natural-resources.canada.ca/maps-tools-publications/maps/atlas-canada)"
        ]
      }
    }
  ]
}
```

**Example 3: Default Content (Structured)**

```json
{
  "appBar": {
    "tabs": {
      "core": ["about-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "about-panel": {
        "isOpen": false,
        "title": "GeoView Mapping Application",
        "logoPath": "./img/logo.png",
        "description": "A powerful and flexible geospatial viewer for the Canadian Geospatial Platform. Explore maps, analyze data, and discover geographic insights.",
        "link": "https://canadian-geospatial-platform.github.io/geoview/"
      }
    }
  ]
}
```

**Example 4: Minimal Configuration**

```json
{
  "appBar": {
    "tabs": {
      "core": ["about-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "about-panel": {
        "title": "About This Map"
      }
    }
  ]
}
```

### Markdown Support

When using `mdPath` or `mdContent`, the About Panel supports standard Markdown syntax including:

- **Headers** - `# H1`, `## H2`, etc.
- **Emphasis** - `**bold**`, `*italic*`
- **Links** - `[text](url)`
- **Images** - `![alt](path)`
- **Lists** - `- item` or `1. item`
- **Code** - `` `inline` `` or ` ```block``` `
- **Line Breaks** - `\n` for new lines in strings

**Markdown Example File:**

```markdown
# Atlas of Canada

![Atlas Banner](../img/atlas_banner.png)

## Discover Canada through geography

The Atlas of Canada provides interactive and static maps of Canada, from past to present.

## Key Features

- **Interactive Maps** - Explore dynamic maps with layers covering physical geography, demographics, economy, and more
- **Historical Archive** - Access digitized versions of atlas editions dating back to 1906
- **Thematic Collections** - Browse curated map collections on topics like climate and natural resources

## Learn More

Visit the full Atlas of Canada and discover the stories told through maps:

[Visit the Atlas of Canada →](https://natural-resources.canada.ca/maps-tools-publications/maps/atlas-canada)

---

_Mapping Canada's past, present, and future since 1906_
```

### Usage Notes

- **Content Priority:** Only one content format will be displayed based on priority (mdPath > mdContent > default)
- **Markdown Paths:** Can be relative or absolute paths
- **Image Paths:** In Markdown, images use paths relative to the HTML page location
- **Custom Icons:** Should be 24x24 pixels for optimal display in the app bar
- **aboutTitle:** Customizes both the panel header text and accessibility label
- **Empty Panel:** If no content is provided, the panel will be empty but functional

### Common Use Cases

**1. Simple About Page:**

```json
{
  "about-panel": {
    "title": "My Mapping Application",
    "description": "A custom GeoView application for environmental monitoring.",
    "link": "https://example.com/help"
  }
}
```

**2. Documentation from Markdown File:**

```json
{
  "about-panel": {
    "isOpen": false,
    "aboutTitle": "User Guide",
    "mdPath": "./docs/user-guide.md"
  }
}
```

**3. Multi-Section Content:**

```json
{
  "about-panel": {
    "isOpen": true,
    "mdContent": [
      "# About This Map\n\nWelcome to our interactive mapping application.",
      "## Data Sources\n\n- Natural Resources Canada\n- Statistics Canada",
      "## Terms of Use\n\nThis application is provided as-is..."
    ]
  }
}
```

**4. Atlas of Canada Example:**

```json
{
  "about-panel": {
    "isOpen": true,
    "title": "Atlas of Canada",
    "logoPath": "../../../img/atlas_banner.png",
    "description": "The Atlas of Canada provides interactive and static maps of Canada, from past to present. Find, explore and download a variety of maps and discover other sources of Canadian geographic information.",
    "link": "https://natural-resources.canada.ca/maps-tools-publications/maps/atlas-canada"
  }
}
```

### Accessibility

The About Panel includes:

- Proper ARIA labels via `aboutTitle` property
- Keyboard navigation support
- Screen reader compatibility
- Semantic HTML structure in rendered Markdown
- Focus management when panel opens/closes

### Performance Considerations

- **Markdown Files:** Fetched asynchronously on panel open
- **Large Content:** Markdown rendering is optimized but very large files may impact initial render
- **Images:** Consider image size and format for optimal loading
- **Caching:** Markdown files are cached after first load

### Error Handling

The panel gracefully handles:

- **Missing Markdown Files:** Displays error message if `mdPath` fails to load
- **Invalid Markdown:** Renders as plain text if parsing fails
- **Missing Images:** Shows broken image placeholder
- **Empty Configuration:** Displays empty panel (not an error)

**See Also:**

- [Configuration Reference](app/config/configuration-reference.md) - Package configuration options

---

## 8. geoview-filter-panel

**Description:** A customizable filter panel package that provides layer attribute filtering capabilities. Supports multiple filter types including select, multiselect, range, and date filters for querying and displaying map layer data based on attribute values.

**Version:** 2.0.x

**Repository:** `packages/geoview-filter-panel/`

**Features:**

- Multiple filter types (select, multiselect, range, date)
- Real-time or manual filter application
- Layer organization with collapsible sections
- Theme-aware UI (adapts to geo.ca, light, dark themes)
- Clear a layer's active filters with one click
- Optional search box for multiselect filters with long value lists
- Zoom to the extent of features matching a layer's active filters
- Integration with GeoView's LayerFilters system

**Dependencies:**

- `geoview-core`: ^2.0.0
- `react`: ^18.3.1
- `zustand`: ~5.0.0

### Installation

**Via Configuration:**

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  }
}
```

**Programmatic:**

```typescript
// Filter Panel is automatically loaded when included in appBar.tabs.core
// Access via AppBar tabs
const appBarApi = cgpv.api.maps['mapId'].appBar;
```

### Filter Types

The Filter Panel supports four filter types:

1. **Select** - Single-value dropdown selection
2. **Multiselect** - Multiple-value checkbox list with "All" option
3. **Range** - Numeric min/max range with slider
4. **Date** - Date range picker with start/end dates and calendar-aware keyboard stepping

### Configuration Schema

The schema uses a discriminated union based on `filterType`. Each filter type has specific properties:

```typescript
interface FilterPanelConfig {
  isOpen?: boolean;
  version?: string;
  title?: string;
  layers?: Array<{
    layerPath: string;
    filterName?: string;
    enabled?: boolean;
    defaultCollapsed?: boolean;
    attributes?: Array<SelectFilterAttribute | MultiselectFilterAttribute | RangeFilterAttribute | DateFilterAttribute>;
  }>;
}

type SelectFilterAttribute = {
  fieldName: string;
  displayLabel: string;
  filterType: 'select';
  enabled?: boolean;
  defaultValues?: string | number | null;
  domain?: Array<{ value: string | number; label: string }>;
  filterMissingDomainValues?: boolean;
};

type MultiselectFilterAttribute = {
  fieldName: string;
  displayLabel: string;
  filterType: 'multiselect';
  enabled?: boolean;
  defaultValues?: Array<string | number> | null;
  domain?: Array<{ value: string | number; label: string }>;
  filterMissingDomainValues?: boolean;
  searchable?: boolean;
};

type RangeFilterAttribute = {
  fieldName: string;
  displayLabel: string;
  filterType: 'range';
  enabled?: boolean;
  rangeStep?: number;
  numberFormat?: 'number' | 'currency';
  currency?: string;
  defaultValues?: { min: number | null; max: number | null } | null;
};

type DateFilterAttribute = {
  fieldName: string;
  displayLabel: string;
  filterType: 'date';
  enabled?: boolean;
  dateStep?: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
  defaultValues?: { start: string | null; end: string | null } | null;
};
```

### Configuration Properties

**Top-level properties:**

- **isOpen** (boolean, default: false): Initial panel open state
- **version** (string, default: "1.0"): Configuration version
- **title** (string, default: "Filter Layers"): Panel header title
- **layers** (array): Array of layer configurations for filtering

**Layer properties:**

- **layerPath** (string, required): Unique layer path identifier
- **filterName** (string, optional): Display name for the layer (if not provided, layer path is used)
- **enabled** (boolean, default: true): Whether filtering is enabled for this layer
- **defaultCollapsed** (boolean, default: false): Default collapsed state for this layer section.
- **attributes** (array): Array of filterable attributes

**Attribute properties (common to all types):**

- **fieldName** (string, required): Field name from the layer schema
- **displayLabel** (string, required): Label displayed in the UI
- **filterType** (string, required): One of: `"select"`, `"multiselect"`, `"range"`, `"date"`
- **enabled** (boolean, default: true): Whether this filter is enabled

**Select filter properties:**

- **defaultValues** (string | number | null): Initial single value
- **domain** (array, optional): Domain mapping for value labels. Each domain entry has:
  - **value** (string | number, required): The raw value from the layer
  - **label** (string, required): The display label for this value
- **filterMissingDomainValues** (boolean, default: false): If true, values not in the domain are filtered out

**Multiselect filter properties:**

- **defaultValues** (array | null): Initial array of selected values (e.g., `["value1", "value2"]`)
- **domain** (array, optional): Same structure as select filter
- **filterMissingDomainValues** (boolean, default: false): Same behavior as select filter
- **searchable** (boolean, default: false): Shows a search box below the label to filter the checkbox list, useful for long value lists

**Range filter properties:**

- **defaultValues** (object | null): Initial range with `min` and `max` properties (e.g., `{ "min": 0, "max": 100 }`)
- **rangeStep** (number, default: 1): Keyboard arrow key increment for range slider navigation. Useful for large ranges (e.g., 0-100000 with step of 1000) or small/decimal ranges (e.g., 0.0-1.0 with step of 0.01). Must be a positive number.
- **numberFormat** (string, default: "number"): Display formatting for the slider's value labels. `"number"` shows plain numbers grouped with thousand separators; `"currency"` adds a currency symbol and two decimal places. Formatting is locale-aware based on the viewer's display language (e.g., `1,234.56` in English vs `1 234,56` in French).
- **currency** (string, default: "USD"): [ISO 4217](https://en.wikipedia.org/wiki/ISO_4217) currency code used when `numberFormat` is `"currency"` (e.g., `"CAD"`, `"USD"`, `"JPY"`, `"EUR"`).

**Date filter properties:**

- **defaultValues** (object | null): Initial date range with `start` and `end` properties in YYYY-MM-DD format (e.g., `{ "start": "2020-01-01", "end": "2020-12-31" }`)
- **dateStep** (string, default: "day"): Keyboard arrow key increment for date slider navigation. Uses calendar-aware stepping (e.g., "month" correctly handles variable month lengths). Valid values:
  - `"second"` - Second-level precision
  - `"minute"` - Minute-level precision
  - `"hour"` - Hourly increments
  - `"day"` - Daily increments (default)
  - `"week"` - Weekly increments
  - `"month"` - Monthly increments (calendar-aware, handles 28-31 day months)
  - `"year"` - Yearly increments (calendar-aware, handles leap years)

### Configuration Examples

**Example 1: Basic Multiselect Filter**

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "isOpen": false,
        "title": "Filter Layers",
        "layers": [
          {
            "layerPath": "cities-layer",
            "filterName": "Canadian Cities",
            "enabled": true,
            "defaultCollapsed": false,
            "attributes": [
              {
                "fieldName": "province",
                "displayLabel": "Province",
                "filterType": "multiselect",
                "enabled": true,
                "defaultValues": []
              }
            ]
          }
        ]
      }
    }
  ]
}
```

**Example 2: Date Filter with Custom Step**

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "isOpen": true,
        "title": "Historical Events",
        "layers": [
          {
            "layerPath": "historical-data/0",
            "filterName": "Historical Events",
            "enabled": true,
            "attributes": [
              {
                "fieldName": "event_date",
                "displayLabel": "Event Date",
                "filterType": "date",
                "enabled": true,
                "dateStep": "year",
                "defaultValues": {
                  "start": "1800-01-01",
                  "end": "2000-12-31"
                }
              }
            ]
          }
        ]
      }
    }
  ]
}
```

**Example 3: Multiple Filter Types**

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "isOpen": true,
        "title": "Population Filters",
        "layers": [
          {
            "layerPath": "population-data",
            "filterName": "Population Data",
            "enabled": true,
            "defaultCollapsed": false,
            "attributes": [
              {
                "fieldName": "city_name",
                "displayLabel": "City",
                "filterType": "select",
                "enabled": true
              },
              {
                "fieldName": "population",
                "displayLabel": "Population Range",
                "filterType": "range",
                "enabled": true,
                "rangeStep": 10000,
                "defaultValues": { "min": null, "max": null }
              },
              {
                "fieldName": "census_date",
                "displayLabel": "Census Date",
                "filterType": "date",
                "enabled": true,
                "defaultValues": { "start": null, "end": null }
              }
            ]
          }
        ]
      }
    }
  ]
}
```

**Example 3: Custom Settings**

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "isOpen": false,
        "title": "Environmental Filters",
        "layers": [
          {
            "layerPath": "environmental-data",
            "filterName": "Environmental Monitoring",
            "enabled": true,
            "attributes": [
              {
                "fieldName": "pollutant_type",
                "displayLabel": "Pollutant Type",
                "filterType": "multiselect"
              },
              {
                "fieldName": "concentration",
                "displayLabel": "Concentration (ppm)",
                "filterType": "range",
                "rangeStep": 0.1
              }
            ]
          }
        ]
      }
    }
  ]
}
```

**Example 4: Multiple Layers**

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "layers": [
          {
            "layerPath": "weather-stations",
            "filterName": "Weather Stations",
            "attributes": [
              {
                "fieldName": "station_type",
                "displayLabel": "Station Type",
                "filterType": "select"
              },
              {
                "fieldName": "elevation",
                "displayLabel": "Elevation (m)",
                "filterType": "range"
              }
            ]
          },
          {
            "layerPath": "climate-data",
            "filterName": "Climate Data",
            "attributes": [
              {
                "fieldName": "temperature",
                "displayLabel": "Temperature (°C)",
                "filterType": "range"
              },
              {
                "fieldName": "observation_date",
                "displayLabel": "Observation Date",
                "filterType": "date"
              }
            ]
          }
        ]
      }
    }
  ]
}
```

**Example 5: Domain Mapping with Custom Labels**

Domain mapping allows you to display user-friendly labels for coded values in select and multiselect filters. This is particularly useful when your layer data contains abbreviations or codes.

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "enabled": true,
        "layers": [
          {
            "layerPath": "land-use",
            "filterName": "Land Use Classification",
            "attributes": [
              {
                "fieldName": "use_code",
                "displayLabel": "Land Use Type",
                "filterType": "multiselect",
                "domain": [
                  { "value": "RES", "label": "Residential" },
                  { "value": "COM", "label": "Commercial" },
                  { "value": "IND", "label": "Industrial" },
                  { "value": "AGR", "label": "Agricultural" },
                  { "value": "FOR", "label": "Forest" },
                  { "value": "WAT", "label": "Water Body" }
                ]
              }
            ]
          }
        ]
      }
    }
  ]
}
```

In this example, the layer contains land use codes like "RES", "COM", "IND", but users see "Residential", "Commercial", "Industrial" in the filter dropdown.

**Example 6: Domain Filtering with filterMissingDomainValues**

When `filterMissingDomainValues` is true, only features with values in the domain are shown. This is useful for cleaning up data with unexpected or invalid values.

```json
{
  "appBar": {
    "tabs": {
      "core": ["filter-panel"]
    }
  },
  "corePackagesConfig": [
    {
      "filter-panel": {
        "enabled": true,
        "layers": [
          {
            "layerPath": "infrastructure",
            "filterName": "Infrastructure Assets",
            "attributes": [
              {
                "fieldName": "asset_status",
                "displayLabel": "Asset Status",
                "filterType": "select",
                "domain": [
                  { "value": "A", "label": "Active" },
                  { "value": "P", "label": "Planned" },
                  { "value": "R", "label": "Retired" },
                  { "value": "M", "label": "Maintenance" }
                ],
                "filterMissingDomainValues": true
              },
              {
                "fieldName": "priority",
                "displayLabel": "Priority Level",
                "filterType": "multiselect",
                "domain": [
                  { "value": 1, "label": "Critical" },
                  { "value": 2, "label": "High" },
                  { "value": 3, "label": "Medium" },
                  { "value": 4, "label": "Low" }
                ],
                "filterMissingDomainValues": true
              }
            ]
          }
        ]
      }
    }
  ]
}
```

In this example:

- `filterMissingDomainValues: true` ensures only features with status codes A, P, R, or M are displayed
- Any features with unexpected status values (like "X" or null) are automatically filtered out
- The priority filter only shows features with priority levels 1-4

**Domain Mapping Notes:**

- Domain mapping only applies to `"select"` and `"multiselect"` filter types
- Values in the dropdown are ordered according to the domain array order (not alphabetically)
- When `filterMissingDomainValues: false` (default), values not in the domain appear with their raw value
- When `filterMissingDomainValues: true`, features with values outside the domain are hidden from the map
- Domain values can be strings or numbers to match your layer's field type

### Filter Type Details

**Select Filter:**

- Single-value dropdown
- Automatically populated with unique field values
- Default: no selection (all values pass)

```json
{
  "fieldName": "status",
  "displayLabel": "Status",
  "filterType": "select"
}
```

**Multiselect Filter:**

- Multiple-value checkbox list
- "All" option to select/deselect all values
- Optional search box (`searchable: true`) to filter the checkbox list, useful for long value lists
- Default: all values selected

```json
{
  "fieldName": "category",
  "displayLabel": "Category",
  "filterType": "multiselect",
  "defaultValues": [],
  "searchable": true
}
```

**Range Filter:**

- Numeric min/max range with slider
- Automatically detects field min/max values
- Default: full range

```json
{
  "fieldName": "population",
  "displayLabel": "Population",
  "filterType": "range",
  "defaultValues": { "min": null, "max": null }
}
```

**Date Filter:**

- Date range picker
- Start and end date selection
- Default: no date restriction

```json
{
  "fieldName": "date_created",
  "displayLabel": "Date Created",
  "filterType": "date",
  "defaultValues": { "start": null, "end": null }
}
```

### Usage Notes

- **Layer Paths:** Must reference existing layers in the map configuration
- **Filter Names:** Optional - if not provided, the layer path will be used as the display name
- **Field Names:** Must match actual field names in the layer schema
- **Reset:** Each layer section has a "Clear" button that resets that layer's active filters
- **Zoom to Filtered:** Each layer section has a "Zoom to filtered" button (next to Clear) that zooms the map to the extent of features currently matching that layer's active filters. Disabled when no filters are active; shows a warning notification instead of an error if no feature currently matches
- **Theme Integration:** UI automatically adapts to the map's theme (geo.ca, light, dark)
- **Performance:** Range and date filters are optimized for large datasets

### Common Use Cases

**1. City Explorer:**

```json
{
  "filter-panel": {
    "layers": [
      {
        "layerPath": "canadian-cities",
        "filterName": "Canadian Cities",
        "attributes": [
          {
            "fieldName": "province",
            "displayLabel": "Province",
            "filterType": "multiselect"
          },
          {
            "fieldName": "population",
            "displayLabel": "Population",
            "filterType": "range"
          }
        ]
      }
    ]
  }
}
```

**2. Environmental Monitoring:**

```json
{
  "filter-panel": {
    "layers": [
      {
        "layerPath": "air-quality",
        "filterName": "Air Quality Stations",
        "attributes": [
          {
            "fieldName": "pollutant",
            "displayLabel": "Pollutant Type",
            "filterType": "select"
          },
          {
            "fieldName": "concentration",
            "displayLabel": "Concentration (ppm)",
            "filterType": "range"
          },
          {
            "fieldName": "measurement_date",
            "displayLabel": "Date",
            "filterType": "date"
          }
        ]
      }
    ]
  }
}
```

**3. Real Estate Search:**

```json
{
  "filter-panel": {
    "layers": [
      {
        "layerPath": "properties",
        "filterName": "Properties",
        "attributes": [
          {
            "fieldName": "property_type",
            "displayLabel": "Type",
            "filterType": "multiselect"
          },
          {
            "fieldName": "price",
            "displayLabel": "Price Range",
            "filterType": "range"
          },
          {
            "fieldName": "bedrooms",
            "displayLabel": "Bedrooms",
            "filterType": "range"
          },
          {
            "fieldName": "listing_date",
            "displayLabel": "Listed",
            "filterType": "date"
          }
        ]
      }
    ]
  }
}
```

### Accessibility

The Filter Panel includes:

- Proper ARIA labels on all interactive elements
- Keyboard navigation support (Tab, Enter, Space, Arrow keys)
- Screen reader compatibility
- Focus management when panel opens/closes
- Collapsible sections with keyboard support
- Clear visual indicators for filter states

### Performance Considerations

- **Large Datasets:** Range filters use debounced updates to avoid excessive map redraws
- **Value Loading:** Unique values for select/multiselect filters are loaded asynchronously
- **Auto-Apply:** When enabled, filters apply immediately which may cause frequent map updates with large datasets
- **Multiple Layers:** Each layer's filters are managed independently

### Error Handling

The panel gracefully handles:

- **Invalid Field Names:** Displays error message if field is not found in layer schema
- **Missing Layer:** Shows warning if layer path does not exist
- **No Values:** Displays "No values available" for empty select/multiselect fields
- **Invalid Dates:** Date filters validate date ranges
- **Type Mismatches:** Range filters validate that fields contain numeric data

**See Also:**

- [Configuration Reference](app/config/configuration-reference.md) - Package configuration options

---

## Package Development

### Creating a Custom Package

To create a custom GeoView package:

1. **Create Package Structure:**

```bash
packages/
+-- geoview-my-package/
    +-- package.json
    +-- tsconfig.json
    +-- README.md
    +-- src/
    │   +-- index.tsx
    │   +-- my-package-panel.tsx
    │   +-- my-package-style.ts
    │   +-- my-package-types.ts
    +-- default-config-my-package.json
```

> **Note:** Controllers live in `geoview-core/src/core/controllers/`, not inside the plugin package. If your package needs a controller, create it at `packages/geoview-core/src/core/controllers/my-package-controller.ts` and register it in the `ControllerRegistry`.

2. **package.json:**

```json
{
  "name": "geoview-my-package",
  "version": "1.0.0",
  "description": "My custom GeoView package",
  "main": "src/index.tsx",
  "peerDependencies": {
    "geoview-core": "workspace:^2.0.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "~5.0.0"
  },
  "devDependencies": {
    "geoview-core": "workspace:^2.0.0",
    "typescript": "^5.6.3"
  }
}
```

3. **Create UI Component:**

Create a React component for your package panel:

```typescript
// my-package-panel.tsx
import { useEffect } from 'react';

export function MyPackagePanel({ mapId }: { mapId: string }): JSX.Element {
  useEffect(() => {
    console.log('Package initialized for map:', mapId);
  }, [mapId]);

  return (
    <div className="my-package-panel">
      <h2>My Package</h2>
      {/* Package UI */}
    </div>
  );
}
```

4. **Create Plugin Entry Point:**

For app bar packages, extend `AppBarPlugin`. For nav bar packages, extend `NavBarPlugin`:

```typescript
// index.tsx
import { AppBarPlugin } from 'geoview-core/api/plugin/appbar-plugin';
import { MyPackagePanel } from './my-package-panel';
import schema from '../schema.json';
import defaultConfig from '../default-config-my-package.json';

class MyPackagePlugin extends AppBarPlugin {
  override schema(): unknown {
    return schema;
  }

  override defaultConfig(): unknown {
    return defaultConfig;
  }

  override defaultTranslations(): Record<string, unknown> {
    return {
      en: { MyPackage: { title: 'My Package' } },
      fr: { MyPackage: { title: 'Mon Paquet' } },
    };
  }
}

export default MyPackagePlugin;
```

5. **Register in webpack and configuration:**

See [Core Packages Guide](./core-packages.md) for the full steps to register in `webpack.common.js`, `rush.json`, `schema.json`, and `map-schema-types.ts`.

### Package Best Practices

1. **Use Controllers:** State management should go through controllers
2. **Type Safety:** Leverage TypeScript for all interfaces and types
3. **Accessibility:** Ensure package UI is accessible (WCAG 2.1 AA)
4. **Internationalization:** Support both English and French
5. **Error Handling:** Gracefully handle errors and provide user feedback
6. **Documentation:** Document all public APIs and configuration options
7. **Testing:** Write tests for controllers and integration tests for UI

---

## Package Management

### Building Packages

```bash
# Build all packages
rush build

# Build specific package
cd packages/geoview-time-slider
npm run build
```

### Installing Dependencies

```bash
# Install all dependencies
rush install

# Update dependencies
rush update
```

### Adding Dependencies

```bash
# Add to specific package
cd packages/geoview-my-package
rush add -p lodash --caret
```

---

## See Also

- **[Controllers API](app/events/controllers.md)** - Controllers for performing actions
- **[Configuration Reference](app/config/configuration-reference.md)** - Package configuration options
- **[API Reference](app/api/api.md)** - Core API methods
- **[Core Package Development](./core-packages.md)** - Creating custom packages (detailed guide)
- **[State Management](programming/using-store.md)** - Zustand store architecture
