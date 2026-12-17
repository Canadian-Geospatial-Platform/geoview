# geoview-drawer

## Overview

The Drawer package adds drawing tools to the map. Users can draw, edit, style, measure, save and reload their own geometries.

Features:

- Draw points, text, lines, polygons, rectangles, circles and stars
- Edit existing drawings: move vertices, move, scale, stretch and rotate a drawing, edit text, or delete a drawing
- Snap to existing drawings
- Show or hide geodesic measurements: length for lines, perimeter and area for polygons, rectangles, circles and stars
- Change the fill color, stroke color, stroke width, icon size and text style of new drawings
- Undo and redo up to 50 actions
- Download the drawings as a GeoJSON file and upload them again
- Keyboard shortcuts and drawing with the keyboard crosshair

The drawer tools appear as a group of buttons: Draw, geometry picker, Style, Edit, keyboard shortcuts, Snapping, Measurements, Undo, Redo, Download, Upload and Clear.

## Loading

The package id is `drawer`. See [Loading Packages](../../docs/guide/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "drawer": { ... } }]` in the map configuration.
2. **File fallback:** Without a `drawer` entry, a map loaded with `data-config-url` checks for `<map-config-name>-drawer.json` beside the map configuration (for example, `my-map-drawer.json` beside `my-map.json`).
3. The default configuration, [default-config-drawer.json](./default-config-drawer.json).

The selected object replaces the default configuration; it is not merged with it. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console. See [Package Configuration](../../docs/guide/config/configuration-reference.md#package-configuration) for general details.

Use the `corePackagesConfig` entry to configure the drawer. The drawing tools read their initial geometry type, style and measurement visibility from that entry only; options 2 and 3 only set the list of geometries in the geometry picker (see [Notes](#notes)). The `style` object of the entry is merged with the built-in style, so you can set only the style values you want to change.

## Properties

None of the properties are required.

| Property            | Type             | Default                                                | Description                                                                                                                                |
| ------------------- | ---------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `style`             | object           | —                                                      | Initial style of new drawings. Users can change it from the Style panel.                                                                   |
| `style.fillColor`   | string           | `"rgba(252, 241, 0, 0.3)"`                             | CSS fill color of points, polygons, rectangles, circles and stars. Use an `rgba()` color to keep the map visible under the drawings.       |
| `style.strokeColor` | string           | `"#000000"`                                            | CSS outline color of points, lines, polygons, rectangles, circles and stars.                                                               |
| `style.strokeWidth` | number           | `1.3`                                                  | Outline width, in pixels.                                                                                                                  |
| `activeGeom`        | string           | First value of `geomTypes`, or `"Point"`               | Geometry type selected when the map loads. One of `"Point"`, `"Text"`, `"LineString"`, `"Polygon"`, `"Rectangle"`, `"Circle"` or `"Star"`. |
| `geomTypes`         | array of strings | `["Point", "Text", "LineString", "Polygon", "Circle"]` | Geometry types users can choose from, in display order. Same values as `activeGeom`.                                                       |
| `hideMeasurements`  | boolean          | `true`                                                 | When `true`, measurements are hidden until the user turns them on with the Measurements button.                                            |
| `version`           | string           | —                                                      | Version of the configuration schema. The only accepted value is `"1.0"`.                                                                   |

The drawer also reads these `style` values, which the schema does not describe: `iconSize` (point icon size in pixels, default `24`), `text` (default `"Default Text"` or `"Texte par défaut"`), `textSize` (default `14`), `textFont` (default `"Arial"`), `textColor` (default `"#000000"`), `textHaloColor` (default `"rgba(255,255,255,0.7)"`), `textHaloWidth` (default `3`), `textBold` and `textItalic` (default `false`).

## Examples

### Minimal

Lines and polygons only, with measurements visible:

```json
{
  "corePackagesConfig": [
    {
      "drawer": {
        "geomTypes": ["LineString", "Polygon"],
        "hideMeasurements": false
      }
    }
  ]
}
```

### Complete

All geometry types with a custom style. Lines are selected when the map loads:

```json
{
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
        "hideMeasurements": false,
        "version": "1.0"
      }
    }
  ]
}
```

## API

The plugin object (`mapViewer.plugins['drawer']`) has no drawer-specific methods. The drawing tools are managed by the core `DrawerController`, available as `mapViewer.controllers.drawerController` when the package is loaded:

```typescript
const mapViewer = cgpv.api.getMapViewer('map1');
const drawer = mapViewer.controllers.drawerController;

if (drawer) {
  drawer.startDrawing('Polygon');
  drawer.stopDrawing();
  drawer.downloadDrawings();
}
```

| Methods                                                                                                                 | Description                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `startDrawing(geomType?, style?)`, `stopDrawing()`, `toggleDrawing()`                                                   | Start or stop drawing. Without arguments, `startDrawing` uses the selected geometry type and style.                                                            |
| `startEditing()`, `stopEditing()`, `toggleEditing()`                                                                    | Start or stop editing existing drawings. When there are no drawings, `startEditing` starts drawing instead.                                                    |
| `startSnapping()`, `stopSnapping()`, `toggleSnapping()`                                                                 | Turn snapping on or off.                                                                                                                                       |
| `setActiveGeom(geomType)`, `cycleGeometryType(forward?)`                                                                | Select a geometry type, or move to the next or previous type of the configured list.                                                                           |
| `setFillColor(color)`, `setStrokeColor(color)`, `setStrokeWidth(width)`, `setDrawerIconSize(size)`, `setText...(value)` | Change the style of new drawings (and of the drawing being edited). The text setters cover the text value, size, font, color, halo, bold, italic and rotation. |
| `toggleHideMeasurements()`                                                                                              | Show or hide the measurements.                                                                                                                                 |
| `undo()`, `redo()`                                                                                                      | Undo or redo the last action. Return `false` when there is nothing to undo or redo.                                                                            |
| `deleteSingleDrawing(featureId)`, `clearDrawings()`                                                                     | Delete one drawing, or all drawings. Clearing can be undone.                                                                                                   |
| `downloadDrawings()`, `uploadDrawings(file)`, `triggerUploadDialog()`                                                   | Save the drawings to `drawings.geojson`, load drawings from a GeoJSON `File`, or open the file picker.                                                         |
| `setShortcutsEnabled(enabled)`, `isKeyboardShortcutsEnabled()`                                                          | Turn the single-key shortcuts on or off, or read their state.                                                                                                  |

`mapViewer.controllers` is a legacy accessor and the controller is `undefined` when the drawer package is not loaded. See [DrawerController](../../docs/development/architecture/controller-architecture.md#drawercontroller) in the controller architecture guide. The package has no package-specific events.

## Notes

### Drawing behavior

- Drawing or editing and the map's measurement tool are mutually exclusive: starting one stops the other, without removing completed drawings. While drawing or editing, map clicks act on the drawings instead of querying layer details. See [DrawerController](../../docs/development/architecture/controller-architecture.md#drawercontroller).
- Measurements are geodesic lengths, perimeters and areas computed in the current map projection with [GeoUtilities](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/GeoUtilities.html). They are updated when the display language changes.
- Drawings are reprojected when the map projection changes.
- Undo and redo history keeps the last 50 actions (add, delete, modify and clear). Restored drawings keep their style and follow the current measurement visibility. While drawing, undo first removes the last vertex of the sketch.
- Circles are converted to polygons when they are finished, so downloaded files contain them as polygons.
- Downloaded files are GeoJSON `FeatureCollection`s in `EPSG:4326`. Each feature stores its style in its properties, so styles are restored on upload. The upload dialog accepts `.geojson` files. Nothing is downloaded when there are no drawings.
- New text drawings are always horizontal, whatever the current text rotation.
- Implementation notes for maintainers: [Drawer runtime](../../.github/ai/packages.md#drawer-runtime).

### Keyboard shortcuts

Keyboard shortcuts work when the focus is inside the map viewer, no dialog is open and no text field has focus. The single-key shortcuts are off by default. Turn them on or off with the keyboard shortcuts button, the backtick key (`` ` ``) or `setShortcutsEnabled()`. Undo, redo, Escape, Backspace and the backtick key are always active.

| Shortcut                                          | Action                                                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Ctrl+Z** (**Cmd+Z** on macOS)                   | Undo                                                                                                                                  |
| **Ctrl+Y** or **Ctrl+Shift+Z** (**Cmd** on macOS) | Redo                                                                                                                                  |
| **Escape**                                        | Cancel the pending first coordinate, the current sketch or the selection; while drawing with nothing to cancel, focus the Draw button |
| **Backspace**                                     | Remove the last vertex while drawing                                                                                                  |
| **`** (backtick)                                  | Turn the single-key shortcuts on or off                                                                                               |
| **D**                                             | Toggle drawing                                                                                                                        |
| **E**                                             | Toggle editing                                                                                                                        |
| **G** / **Shift+G**                               | Next / previous geometry type                                                                                                         |
| **S**                                             | Open the Style panel                                                                                                                  |
| **M**                                             | Show or hide measurements                                                                                                             |
| **N**                                             | Toggle snapping                                                                                                                       |
| **Shift+S**                                       | Download the drawings (GeoJSON)                                                                                                       |
| **Shift+O**                                       | Upload drawings                                                                                                                       |
| **Shift+C**                                       | Clear all drawings                                                                                                                    |

Single-key shortcuts are ignored when **Alt** is held. Escape is ignored while the map's measurement tool is active.

### Drawing with the crosshair

In [keyboard navigation mode](../../docs/overview/accessibility.md#keyboard-navigation-mode), the crosshair can be used instead of the mouse.

Drawing:

- **Lines and polygons**: press **Enter** or **Space** to add a vertex at the crosshair. Press **Shift+Enter** or **Shift+Space** to finish the geometry.
- **Circles, rectangles and stars**: press **Enter** or **Space** to set the first coordinate (center or first corner). A marker shows the pending coordinate. Press **Enter** or **Space** again to set the second coordinate (edge or opposite corner) and finish the geometry.
- **Points**: press **Enter** or **Space** to place the point at the crosshair.
- **Text**: press **Enter** or **Space** to place the text at the crosshair and open its editor. Type the text and press **Shift+Enter** to add a line. The on-map hints for mouse and keyboard users describe the completion steps and are announced by screen readers.
  - **Keyboard**: press **Enter** to apply the text. The text stays selected, so it can be moved or resized; press **Escape** to finish. The crosshair stays active for the next drawing.
  - **Mouse**: click to place the text and type, then click on the map outside the text to apply the changes and finish. Clicking outside also applies changes when editing existing text.
  - **Escape while typing** closes the editor without applying the typing: the drawing keeps the default text, or its previous text when editing.

Editing:

- **Select a drawing**: place the crosshair over it and press **Enter** or **Space**.
- **Move a handle**: place the crosshair over a handle, press **Enter** or **Space** to grab it, move it with the arrow keys, then press **Enter** or **Space** again to release it. Press **Escape** to cancel.
- **Edit text**: with a text drawing selected and the crosshair inside the text, press **Shift+Enter** or **Shift+Space** to open the text editor.
- **Targeting**: drawings and handles are found within 20 pixels of the crosshair, compared with 5 pixels of the mouse pointer.

Zoom: while the crosshair is active, **Ctrl+Up Arrow** zooms in and **Ctrl+Down Arrow** zooms out by one level.

### Known issues

- The schema validates `style.fillColor`, `style.strokeColor` and `style.strokeWidth`. Other supported style values listed in [Properties](#properties) are not validated.
- When the `corePackagesConfig` entry has no `geomTypes`, the geometry picker shows Point, LineString, Polygon and Circle, while **G** / **Shift+G** also cycle through Text.
