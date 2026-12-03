=1!loadingStatus=

# Map Interaction & Loading Status

These visual cues and navigation behaviors help ensure a smooth and intuitive map experience.

## First Load

When the map viewer is first initialized, a loading spinner will appear over the map area. This indicates that the minimum required components are being loaded. Once these components are successfully initialized, the spinner will disappear, revealing the map.

While the map layers are loading for the first time, a progress bar will be displayed at the bottom of the map. During this initial loading phase, some map functionalities —such as exporting the map— may not behave as expected until all layers have fully loaded. We recommend avoiding intensive actions until the loading is complete.

In the **Legend** or **Layers** panel, each layer displays a spinner icon on the left (in place of the standard layer icon) while it is loading. Once a layer is fully processed and rendered for the first time, the spinner will be replaced with the layer’s corresponding icon.

- Every registered layer in the **layers** tab will turn grey when Geoview attempts to retrieve the metadata. The layer status will change to processing when the metadata has been read, and the box will turn green. When layer is ready, the box will turn white. A delete option will be added if the layer loads slowly.

## Layers reloading

Any time the map is **panned** or **zoomed**, certain layers may re-enter a loading state. When this occurs:

- In the **Layers** tab, each loading layer's box in the layer list (left section) will turn green with a progress bar at the bottom.
- In the **Legend** tab, a progress bar will appear below the layer's group name and controls.
- An additional progress bar will also be shown at the bottom of the map area, just above the Map Information Bar, as long as at least one layer is still loading.

## User Notifications and Map Status Feedback

At any time, the viewer provides feedback about ongoing activity by:

- Displaying a message at the bottom of the map, always accompanied by a notification
- Adding a notification accessible through the Notification panel in the sidebar. When a new notification is added, a red counter appears and increments to indicate an update.

## Switching Focus

You can switch focus between the map and footer sections:

- **To focus the map**: Click the Side Bar or the Map Information Bar.
- **To focus the footer**: If your map includes a Footer Bar, click on it to display its content.

=1!navigationControls=

# Navigation Controls

Navigation controls provide adjustments to the viewing extent, projection, rotation, or basemap of the map.

Depending on the viewer configuration, the map's bottom right corner contains the following navigation controls:

| Symbol                                                                                                                    | Name                   | Description                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="{{assetsURL}}/img/guide/navigation/fullscreen.svg" alt="An icon representing the Fullscreen function" />        | Fullscreen             | Full screen presents map content using the entire page. Full screen toggles between the entire page and the initial size of the map. On devices without browser full screen (such as iPhone), the map fills the browser window instead; use the button again to exit. |
| <img src="{{assetsURL}}/img/guide/navigation/plus.svg" alt="An icon representing the Zoom in function" />                 | Zoom in                | Zoom in one level on the map to see more detailed content - bound to Plus key (+).                                                                                                                                                                                    |
| <img src="{{assetsURL}}/img/guide/navigation/minus.svg" alt="An icon representing the Zoom out function" />               | Zoom out               | Zoom out one level on the map to see less detailed content - bound to Minus key (-).                                                                                                                                                                                  |
| <img src="{{assetsURL}}/img/guide/navigation/360.svg" alt="An icon representing the Map Rotation function" />             | Map Rotation           | Control map rotation with a slider from -180° to +180°. The panel includes a **Fix North** toggle (available for LCC projection) to keep the map oriented with north at the top, and a reset button to return to the initial orientation.                             |
| <img src="{{assetsURL}}/img/guide/navigation/geolocation.svg" alt="An icon representing the Geolocation function" />      | Geolocation            | Zoom and pan to your current geographical location.                                                                                                                                                                                                                   |
| <img src="{{assetsURL}}/img/guide/navigation/home.svg" alt="An icon representing the Initial extent function" />          | Zoom to initial extent | Zoom and pan map such that initial extent is visible.                                                                                                                                                                                                                 |
| <img src="{{assetsURL}}/img/guide/navigation/measure.svg" alt="An icon representing the Measure function" />              | Measure                | Measure distances and areas on the map. Toggle between distance (line) and area (polygon) modes. See [Measure](#measure) for mouse and keyboard instructions.                                                                                                         |
| <img src="{{assetsURL}}/img/guide/navigation/basemapSelect.svg" alt="An icon representing the Change Basemap function" /> | Change Basemap         | Change the basemap.                                                                                                                                                                                                                                                   |
| <img src="{{assetsURL}}/img/guide/navigation/projection.svg" alt="An icon representing the Change Projection function" /> | Change Projection      | Change the map projection between Web Mercator, LCC and North Pole LAEA Canada.                                                                                                                                                                                       |

You can also pan the map by using your left, right, up and down arrow keys, or by click-holding on the map and dragging. Using the mouse scroll wheel while hovering over the map will zoom the map in/out.

In keyboard navigation mode, hovering over the map does not focus it, so the mouse wheel scrolls the page. Click the map or Tab to focus it before using the wheel to zoom; drag-panning works without focus.

Press the **Shift** key while click-holding and dragging the mouse to define a map extent region. When the mouse button is released, the view will zoom to the chosen area.

Press **Shift** and **Alt** keys while click-holding and dragging the mouse to rotate the map.

_Note: The map must be focused for key binding to work._

=2!overviewMap=

## Overview Map

Depending on the viewer configuration, the map may provide an overview map, a generic representation of the main map at a reduced size. It is located in the upper-right corner of the map. The overview map is hidden when the map is small, for example on phones or in a small browser window.

<img src="{{assetsURL}}/img/guide/navigation/overview.png" alt="Overview map displayed in the upper-right corner of the main map" />

Click-hold on the box in the overview map and drag it to change the extent of the main map. Clicking on the toggle icon in the top right corner of the overview map will expand or contract it.

=2!keyboardNavigation=

## Keyboard Navigation

Keyboard functionality is provided as an alternative for users who are unable to use a mouse. Use the **Tab** key to navigate forward to links and controls on the page. Press **Shift** and **Tab** keys to go back one step. Use the **Enter** or **Spacebar** keys to activate links and controls.

When you Tab into the viewer through a skip link, the **Keyboard Navigation** prompt appears. Select **Enable** and press **Enter**. On dynamic maps, focus moves to **Skip to main content - Map**; press **Enter** again to focus the map. On static maps, focus moves to the viewer itself. On dynamic maps, use **Settings** below Notifications and its **Keyboard navigation** switch to turn the mode on or off.

When you focus the map using **Tab**, its skip link, or **Ctrl+M**, a crosshair is displayed in the center of the map:

<img src="{{assetsURL}}/img/guide/navigation/crosshair.svg" alt="Crosshair marker displayed in the center of the map for keyboard navigation" style="width: 90%; height: 100px;"/>

With focus inside a dynamic viewer, **Ctrl+M** (**Cmd+M** on macOS) focuses the map and activates the crosshair. If needed, the page scrolls to bring the map into view. It closes Side Bar panels, including Details, and navigation control panels, but leaves footer panels open. It does nothing while a dialog is open.

Use the **arrow** keys to move the map and **+** / **-** keys or **Ctrl+Up** / **Ctrl+Down** to zoom in and out. Press **Shift+Up** / **Shift+Down** to increase or decrease how far the map pans with each arrow key press. Press **Enter** to select a supported feature under the crosshair and display its associated data in the **Details** panel.

When Details is available in the Side Bar, each crosshair query opens its feature sub-panel (or its guide if there are no features), with focus on the panel's **main Close button**. Press **Esc** once to close Details and return to the crosshair. If you move into the feature sub-panel, the first **Esc** closes it and focuses its layer in the list; the second closes Details and returns to the crosshair.

Navigating within Details and moving the mouse preserve this return. Leaving Details, clicking the mouse, or switching away from the viewer window cancels it. The **Close** button and Details opened with the mouse keep their usual behavior.

## Measure

### With a mouse

1. Open **Measure**, enable the tool, and choose **Distance** or **Area**.
2. Click the map to start, then click to add points.
3. Double-click to finish a line or polygon. To close a polygon, you can also click its first point.
4. After the first click, you can also press **Enter** or **Spacebar** to add a point at the mouse pointer, and **Shift+Enter** or **Shift+Spacebar** to finish.
5. Press **Esc** to cancel the sketch in progress. The tool stays enabled so you can start again.
6. While a sketch is in progress, press **Ctrl+Z** or **Backspace** to undo the last point. Use **Clear** in the Measure panel to remove completed measurements.

### With the crosshair

Enable keyboard navigation, then open **Measure**, enable the tool, and choose **Distance** or **Area**. Press **Ctrl+M** to focus the map and display the crosshair.

- Press **Enter** or **Spacebar** to start and add a point at the crosshair.
- Press **Shift+Enter** or **Shift+Spacebar** to finish the measurement.
- While a sketch is in progress, press **Ctrl+Z** or **Backspace** to undo the last point; press **Esc** to cancel the sketch. Press **Esc** again, with nothing left to cancel, to return focus to the **Measure** button.
- Use the **arrow** keys to pan the map. **Ctrl+M** focuses the map and closes open Side Bar and navigation control panels without disabling Measure.

The measurement result and drawing actions are announced to screen readers. In fullscreen, **Esc** cancels the current sketch and also exits fullscreen because the browser reserves that key.

_Note: The map must be focused for key binding to work. The map has focus when the crosshair marker is present._

## Accessibility

This map is not fully compliant with Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. However, accessibility is a priority in GeoView's development. The application follows WCAG 2.1 Level AA guidelines whenever possible.

### Keyboard Users

- Panels provide Tab/Shift+Tab boundaries. **Esc** closes the innermost panel containing focus and normally returns to its associated control; crosshair queries use the return described above.
- In full-screen mode, the Esc key will exit full-screen rather than close any panels that have been opened. If drawing or measurement is active with keyboard navigation or the crosshair, focus returns to the map and the crosshair is activated. Otherwise, focus stays on a visible control, or returns to the full-screen button if the control that had focus disappears.
- In full screen, Tab can move into your browser's hidden controls; keep pressing Tab to return to the map, or press Esc to exit full screen.
- In a side panel, press **Tab** until its scrollable content area has focus, then use the **arrow** keys to scroll. Scrolling stays within the panel at its top and bottom edges.
- Mouse movement does not turn keyboard navigation off; normal panels keep their keyboard boundaries while allowing deliberate pointer interaction elsewhere.
- The Settings switch stays open and focused when changed. Escape or **Close** returns focus to Settings; clicking elsewhere preserves focus on the control you clicked.

### Screen Reader Users

- Semantic landmarks are provided for each major app section to enable quick navigation.
- ARIA live regions announce real-time events like map loading status, processing completion, and measurement results.
- All interactive elements have descriptive `aria-label` attributes, and toggle states use `aria-pressed` for stable, predictable labeling.

=1!drawingTools=

# Drawing Tools

When the drawer package is enabled, drawing and geometry editing tools become available in the navigation bar. These tools allow you to create, modify, and manage geometries directly on the map.

## Available Geometry Types

- **Point** - Place single point markers
- **Text** - Add text annotations with customizable styling
- **LineString** - Draw lines and paths
- **Polygon** - Create closed polygon areas
- **Rectangle** - Draw rectangular shapes
- **Circle** - Create circular areas
- **Star** - Draw star-shaped geometries

## Drawing Mode

Activate drawing mode by clicking the **Draw** button in the navigation bar or, when shortcuts are enabled, pressing **D**. Select a geometry type, then:

An on-map hint explains the steps for every geometry, including the second coordinate for circles, rectangles, and stars. With keyboard navigation enabled, the hint shows the keyboard steps, starting with **Ctrl+M** to focus the map.

- **Mouse**: Click on the map to place vertices. Double-click to finish multi-vertex geometries (lines, polygons). After the first click, you can also press **Enter** or **Spacebar** to place a vertex at the mouse pointer, and **Shift+Enter** or **Shift+Spacebar** to finish. For **Text**, click to place it, then type your text; press **Shift+Enter** to add a line. Press **Enter** to finish entering the text (you can then move or resize it), then **Esc** to finish the feature. Pressing **Esc** before **Enter** keeps the default text.
- **Crosshair** (keyboard navigation): Press **Enter** or **Spacebar** to place a vertex at the crosshair position. Press **Shift+Enter** or **Shift+Spacebar** to finish the geometry.

## Editing Mode

Activate editing mode by clicking the **Edit** button or, when shortcuts are enabled, pressing **E**. In editing mode:

An on-map hint explains how to select a geometry and use its editing handles.

- **Select a geometry** by clicking on it (mouse) or positioning the crosshair over it and pressing **Enter** or **Spacebar**
- **Move vertices** by dragging handles (mouse) or using arrow keys with a grabbed handle (crosshair)
- **Delete a geometry** by selecting it and pressing the Delete button or key
- **Deselect** by pressing **Escape**

## Drawing Tools Keyboard Shortcuts

_Note: Keyboard shortcuts (except undo/redo/escape) can be toggled on/off via the shortcuts button in the drawer toolbar or using the backtick ` key. The undo, redo, and escape shortcuts are always active._

| Shortcut                       | Action                                                                    |
| ------------------------------ | ------------------------------------------------------------------------- |
| **D**                          | Toggle Drawing mode                                                       |
| **E**                          | Toggle Editing mode                                                       |
| **G**                          | Cycle to next Geometry Type                                               |
| **Shift+G**                    | Cycle to previous Geometry Type                                           |
| **S**                          | Open Style Menu (customize colors, stroke width, text properties)         |
| **M**                          | Toggle Measurements visibility (show/hide distance and area measurements) |
| **N**                          | Toggle Snapping (snap to existing geometry vertices while drawing)        |
| **Ctrl+Z**                     | Undo last action                                                          |
| **Ctrl+Y** or **Ctrl+Shift+Z** | Redo action                                                               |
| **Shift+S**                    | Save / Download all drawings as GeoJSON                                   |
| **Shift+O**                    | Open / Upload drawings from GeoJSON file                                  |
| **Shift+C**                    | Clear all drawings from the map                                           |
| **Escape**                     | Clear current selection / Exit edit mode                                  |

## Crosshair Drawing and Editing

When the crosshair is active, the drawing tools provide enhanced keyboard control:

### Drawing with the Crosshair

1. Enable keyboard navigation, then press **Ctrl+M** to focus the map
2. Activate drawing mode (**D**)
3. Select a geometry type (**G** to cycle)
4. Position the crosshair using **arrow keys**
5. Press **Enter** or **Spacebar** to place a vertex or coordinate
6. Press **Shift+Enter** or **Shift+Spacebar** to complete multi-vertex geometries (lines and polygons)

**Geometry-specific workflows:**

- **LineString, Polygon**: Press **Enter**/**Spacebar** for each vertex, then **Shift+Enter**/**Shift+Spacebar** to finish.
- **Circle, Rectangle, Star**: Press **Enter**/**Spacebar** to set the first coordinate (center or corner). A marker appears. Press **Enter**/**Spacebar** again to set the second coordinate, completing the geometry automatically.
- **Point**: Press **Enter**/**Spacebar** once to place the feature.
- **Text**: Press **Enter**/**Spacebar** to place the text and open its editor. Type your text and press **Shift+Enter** to add a line. Press **Enter** to finish entering the text (you can then move or resize it), then **Esc** to finish the feature. Pressing **Esc** before **Enter** keeps the default text.
- **Text features**: Default to horizontal orientation when created via keyboard.

Press **Esc** to cancel a sketch or a pending first coordinate. Press **Esc** again, with nothing left to cancel, to return focus to the **Toggle Drawing** button.

### Editing with the Crosshair

1. Activate editing mode (**E**)
2. Position the crosshair over a geometry and press **Enter** or **Spacebar** to select it
3. Position the crosshair over a vertex handle
4. Press **Enter** or **Spacebar** to grab the handle
5. Use **arrow keys** to move the grabbed handle
6. Press **Enter** or **Spacebar** again to release the handle
7. Press **Escape** to cancel the grab or deselect the geometry, then **Escape** again to return focus to the **Toggle editing** button

**Text editing:** With a text feature selected, press **Shift+Enter** or **Shift+Spacebar** when the crosshair is inside the text bounds to open the text editor (keyboard double-click equivalent).

### Zoom Control with the Crosshair

While using the drawing tools with keyboard navigation:

- **Ctrl+Up Arrow** - Zoom in centered on the crosshair position
- **Ctrl+Down Arrow** - Zoom out centered on the crosshair position

This allows you to zoom to the exact location where you're drawing without losing your position.

## Measurements

Measurement overlays automatically appear on line and polygon geometries showing:

- **Lines**: Total length in meters or kilometers
- **Polygons**: Perimeter and area in square meters or square kilometers

Toggle measurement visibility using **M** or the measurements button in the drawer toolbar.

## Snapping

Enable snapping (**N**) to automatically snap to existing geometry vertices while drawing. This helps create geometries that precisely align with existing features.

## Style Customization

Press **S** or click the style button to open the style menu. Customize:

- **Stroke color and width**
- **Fill color and opacity**
- **Text properties** (font, size, color, bold, italic, rotation)
- **Icon properties** (for point markers)

## Export and Import

Drawings can be saved and shared:

- **Export** (**Shift+S**): Downloads all drawings as a GeoJSON file with embedded style properties
- **Import** (**Shift+O**): Loads geometries from a GeoJSON file

_Note: The Drawer package must be included in the map configuration to use these features. See the [Core Packages documentation](../../docs/app/packages/geoview-core-packages.md) for configuration details._

=1!mapInformationBar=

# Map Information Bar

Click the up chevron icon <img src="{{assetsURL}}/img/guide/navigation/chevron_up.svg" alt="Chevron up icon" /> on the left to expand/collapse the bar.

The following navigation details and functionalities are accessible in the Map Information Bar (expansion of the bar is required to view all options):

| Symbol                                                                                                                      | Name                    | Description                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="{{assetsURL}}/img/guide/navigation/attribute.svg" alt="An icon representing the Attributes function" />           | Attributes              | Copyright and other map attributes.                                                                                                                                                                                                                                      |
|                                                                                                                             | Positioning coordinates | Click on the positioning coordinates to toggle between degrees minutes seconds (DMS), decimal degrees or projected coordinates.                                                                                                                                          |
|                                                                                                                             | Map scale               | Click on the map scale to toggle between scale and resolution.                                                                                                                                                                                                           |
| <img src="{{assetsURL}}/img/guide/navigation/north_arrow.svg" alt="An icon representing the Rotation indicator function" /> | Rotation indicator      | Displays current map rotation angle. Hover over the north arrow icon to see a tooltip showing the map rotation and projection-based rotation component. This is an informational display; use the **Map Rotation** button in the navigation controls to adjust rotation. |

=1!sidebar=

# Side Bar

The Side Bar, located on the left side of the map, provides access to the available tools and features.

_The tools displayed may vary depending on how the map is configured._

_Note: Some tools in the Side Bar are also available as tabs in the Footer Bar, such as **Legend**, **Layers**, **Data Table** or **Details**. **Legend** and **Details** opened from the Side Bar are displayed on the map, in a condensed 'mobile' view (single column). The same tool opened from a tab in the Footer Bar is displayed below the map in a fully expanded view._

| Symbol                                                                                                                | Name          | Description                                                                               |
| --------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------- |
| <img src="{{assetsURL}}/img/guide/geosearch/geolocator.svg" alt="An icon representing the Geolocator function" />     | Geolocator    | Click the geolocator icon and an input field for search keywords will appear on the map.  |
| <img src="{{assetsURL}}/img/guide/sidebar/legend.svg" alt="An icon representing the Legend function" />               | Legend        | Legend of map icons (_see Footer Bar section for help_).                                  |
| <img src="{{assetsURL}}/img/guide/footer/layers_30.svg" alt="An icon representing the Layers function" />             | Layers        | Tools to interact with layers (_see Footer Bar section for help_).                        |
| <img src="{{assetsURL}}/img/guide/sidebar/details.svg" alt="An icon representing the Details function" />             | Details       | Details for selected features (_see Footer Bar section for help_).                        |
| <img src="{{assetsURL}}/img/guide/footer/data_table.svg" alt="An icon representing the Data function" />              | Data          | Table of all features (_see Footer Bar section for help_).                                |
| Filter Panel                                                                                                          | Filter Panel  | Filter map layers by attribute values using select, multiselect, range, and date filters. |
| <img src="{{assetsURL}}/img/guide/sidebar/guide.svg" alt="An icon representing the Guide function" />                 | Guide         | Help guide.                                                                               |
| <img src="{{assetsURL}}/img/guide/sidebar/export.svg" alt="An icon representing the Download function" />             | Download      | Download the map as PNG, JPEG, or PDF. Disabled while layers are loading.                 |
| <img src="{{assetsURL}}/img/guide/sidebar/notifications.svg" alt="An icon representing the Notifications function" /> | Notifications | Display messages and notifications for the map.                                           |
| <img src="{{assetsURL}}/img/guide/sidebar/about.svg" alt="An icon representing the About Geoview function" />         | About Geoview | Display information about Geoview viewer.                                                 |

=2!geolocator=

<a id="geolocatorSection">

## <img src="{{assetsURL}}/img/guide/geosearch/geolocator.svg" alt="Geolocator icon" /> Geolocator

The geolocator component functions to allow users to search for places in Canada. When the geolocator icon <img src="{{assetsURL}}/img/guide/geosearch/geolocator.svg" alt="Geolocator icon" /> in the Side Bar is clicked, an input field for search keywords will appear on the map.

=3!supportedSearchTypes=

### Supported Search Types

**Keyword search**: Type any keyword into geolocator search bar to display a list of results that contains the keyword (minimum 3 characters).

- each search result consists of: location name (with keyword highlighted), location province, and location category (lake, city, town, etc.)
- click on any individual result to mark its coordinates and zoom the map to center around this location

**FSA search**: A **forward sortation area (FSA)** is a way to designate a geographical area based on the first three characters in a Canadian postal code. All postal codes that start with the same three characters are considered an **FSA**.

- click to zoom and center the map on the FSA
- example: type in **M3H**

**Latitude/Longitude search**: Search using lat/long coordinates to display a list of results in the vicinity of that map point.

- similarly to FSA search, the first result will be a location of those coordinates entered, click this to zoom and center the map on the map point
- lat/long search recognizes spaces, commas, semicolons, or vertical bars (|) to separate the co-ordinates
- example: type in **54.3733,-91.7417**

**NTS search**: **National Topographic System (NTS)** is a system used for providing general topographic maps of the country, producing details on landforms, lakes/rivers, forests, roads and railways, etc.

- the NTS is split into three major zones: "Southern zone" - latitudes between 40°N and 68°N, "Arctic zone" - latitudes between 68°N and 80°N, and the "High Arctic zone" - latitudes between 80°N and 88°N
- an NTS map number consists of a string containing a number identifying a map sheet, a letter identifying a map area, and a number identifying the scale map sheet
- likewise, the first result will be a location of the NTS map number, click to center map on this area
- example: type in **030M13**

**Street address**: Search using direct street addresses should return results

=3!geosearchFiltering=

### Geosearch Filtering

When searching for a location, a results panel will appear below the search box. This results panel contains two dropdown boxes that allow you to filter the search results by their **province** and by their **category** (lake, town, river, etc.). To the right of these two boxes is a <img src="{{assetsURL}}/img/guide/geosearch/clear.svg" alt="An icon representing the Clear function" /> button, which when clicked clears the selected filter options.

=2!export=

<a id="exportSection">

## <img src="{{assetsURL}}/img/guide/sidebar/export.svg" alt="Download icon"/> Download

You can download an image of the map and its visible layers along with a legend, title, north arrow, scalebar, and a timestamp.

**Note:** The Download button is disabled while layers are loading. It becomes enabled once all layers have fully loaded.

Once the **Download** button is clicked, a dialog will appear with the following options:

**Dialog Options:**

| Option           | Location           | Description                                                                                                   |
| ---------------- | ------------------ | ------------------------------------------------------------------------------------------------------------- |
| Map Title        | Upper center       | Enter an optional title to display at the top of your map image.                                              |
| Image Format     | Lower right corner | Choose from three formats: **PNG**, **JPEG**, or **PDF**.                                                     |
| Resolution (DPI) | Lower right corner | Select the image resolution. Higher resolution produces larger, more detailed images.                         |
| Quality (JPEG)   | Lower right corner | When JPEG is selected, adjust the image quality. Higher quality produces better images but larger file sizes. |

Click the **Download** button at the bottom of the dialog to generate and download the final map image.

=1!footerPanel=

# Footer Bar

The _Footer Bar_ appears below the map. The _Footer Bar_ can be expanded or collapsed by clicking on a tab in the _Footer Bar_ menu bar. To collapse the panel, simply click again on the active tab.

**To switch between the map and the footer section, click on the Map Information Bar to bring the map into view, or click on the Footer Bar to display its content.**

_The tabs displayed may vary depending on how the map is configured._

The _Footer Bar_ menu bar has the following tabs:

- <a href="#legendSection">Legend</a>
- <a href="#layersSection">Layers</a>
- <a href="#detailsSection">Details</a>
- <a href="#dataTableSection">Data Table</a>
- <a href="#timeSliderSection">Time Slider</a>
- <a href="#chartSection">Chart</a>
- Guide

_Note: Some tabs in the Footer Bar are also available as tools in the Side Bar, such as **Legend**, **Layers**, **Data Table** or **Details**. **Legend** and **Details** opened from the Side Bar is displayed on the map, in a condensed 'mobile' view. The same tab opened in the Footer Bar is displayed below the map in a fully expanded view._

=2!legend=

## <img src="{{assetsURL}}/img/guide/sidebar/legend.svg" alt="Legend icon" /> Legend <a id="legendSection" href="#footer-bar" data-guide-nav="top">Top</a>

The **Legend** tab displays the symbology associated with the layers displayed on the map.

Each layer has some symbology associated with it. For simple feature layers a single icon <img src="{{assetsURL}}/img/guide/footer/icon_single.png" alt="An icon representing a Single layer" /> will be present next to the layer name.

For complex feature layers (i.e. those with multiple symbols used per layer) the icon will show as a stack <img src="{{assetsURL}}/img/guide/footer/icon_multiple.png" alt="An icon representing a Stack of layers" /> (hover to reveal more than one icon).

The symbology for the layer can be toggled open and closed which is expanded beneath the layer name. Some layers may optionally have a graphical legend defined, if one is present it will be displayed in the same drop down manner.

When a layer has multiple symbols, you can toggle visibility for individual items by clicking on the item's label or the gray bar to the left of it. A dark grey bar indicates the item is visible, while a light grey bar indicates it is not visible.

| Symbol                                                                                                                      | Name                   | Description                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="{{assetsURL}}/img/guide/footer/layers_30.svg" alt="An icon representing the Link to layer function" />            | Manage layer           | Navigate to the corresponding layer in the Layers panel.                                                                                      |
| <img src="{{assetsURL}}/img/guide/layers/scaleVisible.svg" alt="An icon representing the Zoom to visible scale function" /> | Zoom to visibile scale | Zoom to the visible scale of the layer, moving the map may be necessary to locate features. _Note: Only available when layer is out of zoom_. |
| <img src="{{assetsURL}}/img/guide/footer/view_25.svg" alt="An icon representing the Toggle visibility function" />          | Toggle visibiity       | Toggle the layer visibility.                                                                                                                  |
| <img src="{{assetsURL}}/img/guide/layers/highlight_60.svg" alt="An icon representing the Highlight function" />             | Highlight              | Brings layer to the top, decreases opacity of other layers and displays layer boundary.                                                       |
| <img src="{{assetsURL}}/img/guide/layers/zoom_60.svg" alt="An icon representing the Zoom to layer boundary function" />     | Zoom to layer boundary | Pans and zooms the map so that the layer boundary is in view.                                                                                 |

_Note: When the layer is hidden, functions affecting the layer on the map will be disabled, and the layer text will be grey and in italics._

=2!layers=

## <img src="{{assetsURL}}/img/guide/footer/layers_30.svg" alt="Layers icon" /> Layers <a id="layersSection" href="#footer-bar" data-guide-nav="top">Top</a>

The **Layers** tab has the following display state:

- View the layers (default)
- Add a layer (toggle by clicking the "Add a layer" button)

=3!view=

### <img src="{{assetsURL}}/img/guide/footer/view_25.svg" alt="View icon" /> View the layers

_**Note: Click on a layer to display its Layer information in the right section.**_

**Important Information**
If a layer's visibility (eye) icon is disabled (greyed out) <img src="{{assetsURL}}/img/guide/footer/eye_disabled.svg" alt="An icon representing the Eye disabled function" /> and the Zoom to Visible Scale icon <img src="{{assetsURL}}/img/guide/layers/scaleVisible.svg" alt="Zoom to visible scale icon" /> is visible, this means the layer is not visible at the current map zoom level.

- Clicking the Zoom to Visible Scale button will adjust the map to the appropriate zoom level, making the layer visible.
- However, after zooming, you may not immediately see any features if there is no data within the current view extent.
- In this case, you may need to pan the map to locate the features.

The **default view** of the **Layers** tab consists of two sections. The left section lists all the layers displayed on the map. Click on a layer and the right section lists will show the layer settings (available options for that layer).

**Layers Loading First Time**

- Every registered layer in the **layers** tab will turn **grey** when Geoview attempts to retrieve the metadata.
- The layer status will change to processing when the metadata has been read, and the box will turn **green**.
- When layer is ready, the box will turn **white**.
- A delete option will be added if the layer loads slowly.

**Layer Icons**

Each layer has some symbology associated with it. For simple feature layers a single icon <img src="{{assetsURL}}/img/guide/footer/icon_single.png" alt="An icon representing a Single layer" /> will be present next to the layer name. For complex feature layers (i.e. those with multiple symbols used per layer) the icon will show as a stack (hover to reveal more than one icon <img src="{{assetsURL}}/img/guide/footer/icon_multiple.png" alt="An icon representing a Stack of layers" />).

**Group Layers**

The group layer icon <img src="{{assetsURL}}/img/guide/layers/group.svg" alt="An icon representing the Group function" /> denotes a group of layers. Click on the group layer to expand the list of sublayers. Sublayers may also be group layers.

**Layer Visibility**

Select the eye icon, next to each layer, to toggle visibililty on <img src="{{assetsURL}}/img/guide/footer/eye.svg" alt="An icon representing the Eye visible function" /> or off <img src="{{assetsURL}}/img/guide/footer/eye_not_visible.svg" alt="An icon representing the Eye not visible function" />.

Layers that are not currently displayed on the map will be greyed out and their text will be in italics.

For layers that are always displayed, or for layers whose parent layer is hidden, the visibility (eye) icon is disabled (greyed out) <img src="{{assetsURL}}/img/guide/footer/eye_disabled.svg" alt="An icon representing the Eye disabled function" />.

**Layer Sorting**

You can easily adjust the layer order by clicking the directional arrows. Note that these icons only become visible once a specific layer is selected.

**Supported Layer Types**

Layers can either be in raster format or vector format. The following layer types are supported.

| Raster Layers      | Vector Layers         |
| ------------------ | --------------------- |
| ESRI Dynamic       | ESRI Feature          |
| ESRI Image         | GeoJSON               |
| XYZ Tile           | OGC Feature API Layer |
| WMS                | CSV                   |
| Static Image       | WFS                   |
| Vector tiles layer | KML                   |
| COG - Geotiff      | WKB                   |
| WMTS               | Shapefile             |

_Note: If a layer fails to load correctly it will be identified by an error notice in the notifications tool on the Side Bar. Instead of the standard layer actions you can select to either reload the layer (this is particularly helpful if there is a temporary network connectivity issue) or remove the layer. If a layer is removed it will be taken out of the layer selector completely._

=3!layerSettings=

#### Layer Details

Click a layer in the left section of the layers view tab, and the layer details are displayed in right section.

The right section header shows the layer name, a subtitle (e.g. number of visible classes), and the **Info** and **Settings** buttons described below.

_Note: Some buttons may not be available depending on various factors such as layer type or configuration._

| Symbol                                                                                                                | Name                     | Description                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="{{assetsURL}}/img/guide/layers/settings_60.svg" alt="An icon representing the Settings function" />         | Settings                 | Opens the settings panel for the selected layer (_see Layer Settings Panel section below_). When active, the icon changes to a back arrow to return to the details view. |
| <img src="{{assetsURL}}/img/guide/layers/info_60.svg" alt="An icon representing the Info function" />                 | Info                     | Opens the information panel for the selected layer (_see Layer Info Panel section below_). When active, the icon changes to a back arrow to return to the details view.  |
| <img src="{{assetsURL}}/img/guide/layers/table_view_60.svg" alt="An icon representing the Table details function" />  | Table details            | Opens the Data Table panel directly if available. Otherwise, opens a basic table view with simplified read-only functionality.                                           |
| <img src="{{assetsURL}}/img/guide/layers/time_slider_30.svg" alt="An icon representing the Time Slider function" />   | Access Time Slider panel | Opens the Time Slider panel for this layer, allowing you to visualize temporal data.                                                                                     |
| <img src="{{assetsURL}}/img/guide/layers/refresh_60.svg" alt="An icon representing the Reset layer function" />       | Reset layer              | Reset the layer to its initial state.                                                                                                                                    |
| <img src="{{assetsURL}}/img/guide/layers/highlight_60.svg" alt="An icon representing the Highlight layer function" /> | Highlight layer          | Brings layer to the top, decreases opacity of other layers and displays layer boundary.                                                                                  |
| <img src="{{assetsURL}}/img/guide/layers/zoom_60.svg" alt="An icon representing the Zoom to layer function" />        | Zoom to layer            | Pans and zooms the map so that the layer boundary is in view.                                                                                                            |
| <img src="{{assetsURL}}/img/guide/layers/remove_25.svg" alt="An icon representing the Remove function" />             | Remove                   | Remove the layer from the map.                                                                                                                                           |
| Slider                                                                                                                | Opacity                  | Slider to increase/decrease layer opacity.                                                                                                                               |

_Note: When the layer is hidden, functions affecting the layer on the map will be disabled._

**Layer Classes**

Classes for the layer are listed in the layer details if available. Check the checkbox next to a class to toggle visibility for that particular class.

The number of classes visible is displayed under the layer name.

**Attribution**

If attribution information is available for the layer, it will be displayed here. Attribution typically includes copyright notices, data sources, and acknowledgments required by the data provider.

#### Layer Info Panel

Click the **Info** button <img src="{{assetsURL}}/img/guide/layers/info_60.svg" alt="Info icon" /> in the layer details header to open the information panel. This panel displays read-only technical details about the layer. Click the back arrow to return to the details view.

The info panel may include the following sections:

**Service Information**

- **Type**: The layer type (e.g., ESRI Dynamic Service, GeoJSON, WMS)
- **Service projection**: The coordinate reference system used by the service (e.g., EPSG:3978, EPSG:3857)
- **Resource**: The URL or path to the data source
- **Metadata**: A link to the metadata record (when available)
- **Bounds**: The layer extent in the current map projection and in EPSG:4326

**Active Filters**

Lists all filters currently applied to the layer, which may include:

- Default layer filter
- Class filter
- Data table filter
- Time slider filter

If no filters are active, "None" is displayed.

**Temporal Settings**

If the layer has time-based data, this section shows:

- Display date format and short display format
- Temporal mode
- Timezone
- Time dimension field name
- Normalized range type
- Explicit range values for discrete dimensions, or minimum and maximum bounds for interval dimensions
- ISO 8601 duration interval, when supplied by the service, with a link to the format specification
- Whether the layer participates in a grouped time dimension

**Temporal Dimension (Time Slider)**

If the layer has a Time Slider configuration, additional temporal details specific to the slider are shown, including its
field, display settings, range values or bounds, and duration interval when available.

#### Layer Settings Panel

Click the **Settings** button <img src="{{assetsURL}}/img/guide/layers/settings_60.svg" alt="Settings icon" /> in the layer details header to open the settings panel. This panel provides interactive controls to customize how the layer is rendered. Click the back arrow to return to the details view.

_Note: The settings button only appears if the layer has at least one configurable setting or interaction toggle._

The settings panel may include the following sections (depending on layer type):

**Raster Function** _(ESRI Image layers only)_

Select a raster function to change how the imagery is rendered. Available functions are displayed as cards with preview thumbnails. The currently selected function name is shown in the section header. Click a card to apply a different raster function.

**Mosaic Rule** _(ESRI Image layers only)_

Configure how multiple rasters within a mosaic dataset are ordered and displayed. This collapsible section shows the current method and operation in the header and provides the following controls:

- **Method**: How rasters are prioritized (e.g., None, Center, Nadir, Viewpoint, Attribute, Lock Raster, Northwest, Seamline). Available methods depend on the service configuration.
- **Operation**: How overlapping pixels are resolved (e.g., First, Last, Minimum, Maximum, Mean, Blend, Sum).
- **Ascending**: Checkbox to toggle ascending sort order.

**WMS Style** _(WMS layers only)_

Select a visual style for the WMS layer. Available styles are displayed as cards with legend previews. The currently selected style name is shown in the section header. Click a card to apply a different style.

**Interaction**

Toggle switches to control layer interaction behavior:

- **Hoverable**: When enabled, hovering over a feature on the map displays a tooltip with feature information.
- **Queryable**: When enabled, clicking on the map queries features from this layer.

**Swiper** _(when the Swiper package is loaded with interactive customization enabled)_

If the map configuration enables the Swiper package, the settings panel includes a **Swiper** section. Use **Use with swiper bar** to add or remove the selected layer from the swipe comparison. When the layer is included, use **Visible side** to choose which side of the divider reveals it:

- **Vertical** swiper: **Left** or **Right**
- **Horizontal** swiper: **Up** or **Down**

If interactive customization is disabled or the Swiper package is not loaded, this section is not displayed and the Swiper remains author-configured.

=3!add=

### <img src="{{assetsURL}}/img/guide/layers/add_25.svg" alt="Add icon" /> Add a layer

Additional layers can be added to the map viewer by clicking **Add a layer** button in the **Layers** tab.

Usage:

- If you wish to add a file, you can do so by dragging the file over the import wizard, by clicking on the **Choose a File** button and selecting the file, or by providing the URL to the file.
- Accepted file types are GeoJSON files (.json or .geojson), GeoPackages (.gpkg), comma separated value files (.csv) with coordinate values, KML files (.kml), GeoTIFF files (.tif), shapefiles (.shp), or ZIP files (.zip) containing a shapefile.
- If you wish to add a service, you can do so by entering the service URL into the text box. The URL will be validated automatically to verify that the server is reachable. The **Continue** button will only be enabled once the URL has been successfully validated.
- Click the **Continue** button to proceed.
- Ensure the the correct file or service type is selected from the dropdown menu. If the wrong type is selected, an error will be displayed prompting you to try a different type.
- Click the **Continue** button to proceed. The file type (eg. CSV) may be displayed.
- Depending on the type of dataset being loaded, various parameters can be set in this final phase.
- Click the **Continue** button to insert the layer into the map.

The viewer will automatically switch to the default view.

=2!details=

## <img src="{{assetsURL}}/img/guide/sidebar/details_30.svg" alt="Details icon" /> Details <a id="detailsSection" href="#footer-bar" data-guide-nav="top">Top</a>

_**Note: A feature on the map must be selected to enable the layer in the list. Otherwise layers are disabled (greyed out).**_

The **Details** tab has two sections: a layer list on the left and feature details on the right.

**How to Use:**

1. **Click on the map** to query features at that location
2. Layers with features at the clicked location will be enabled in the left section, showing the number of features found
3. Layers without features remain disabled (greyed out)
4. **Click on a layer** in the left section to view its feature details in the right section
5. If the feature has proper geometry, it will be highlighted on the map
6. When making a new query, the previously selected layer will remain selected if features are found

_Layers that are hidden on the map stay in the list under a **Hidden layers** heading, shown greyed and in italics. Select the eye icon <img src="{{assetsURL}}/img/guide/footer/eye_not_visible.svg" alt="An icon representing the Eye not visible function" /> next to a hidden layer to make it visible again; it then moves back up to the available list._

### Clear All Highlights

The clear all higlights button <img src="{{assetsURL}}/img/guide/layers/clear_highlight_30.svg" alt="An icon representing the Clear highlights function" /> is located in the upper right corner above the layer list. Click this button to remove all feature highlights from the map.

### Feature Details Section (Right)

The feature details section displays information for the selected feature and provides the following tools:

| Symbol                                                                                                                           | Name                               | Description                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Arrows (← →)                                                                                                                     | Feature navigation                 | Browse through multiple features for the selected layer. After you use Zoom to feature, the map follows the selected feature (keeping the current zoom, zooming out only when the feature does not fit) until the next map click, layer change or Zoom to all results.                |
| <img src="{{assetsURL}}/img/guide/footer/zoom_results_extent.svg" alt="An icon representing the Zoom to all results function" /> | Zoom to all results for this layer | Zoom the map to include every feature returned by the current map click for the selected layer, without zooming in closer than 1:10,000 (shown only when there are multiple features; unavailable when no feature extent is available, or until the map view changes after its zoom). |
| <img src="{{assetsURL}}/img/guide/footer/chart_30.svg" alt="An icon representing the Access Chart panel function" />             | Access Chart panel                 | Opens the Chart panel for this feature (only available if chart data is configured).                                                                                                                                                                                                  |
| <img src="{{assetsURL}}/img/guide/layers/highlight_30.svg" alt="An icon representing the Highlight function" />                  | Keep feature highlighted           | Keep the feature highlighted on the map. When selected, the icon is filled with color.                                                                                                                                                                                                |
| <img src="{{assetsURL}}/img/guide/datatable/zoom.svg" alt="An icon representing the Zoom function" />                            | Zoom to feature                    | Zoom the map to the extent of the selected feature, without zooming in closer than 1:10,000 (e.g. for points). Unavailable until the map view changes after its zoom.                                                                                                                 |

The number of features for the selected layer is shown in the upper left of the details section.

### Show Coordinate Info

When the **Show Coordinate Info** option is enabled, clicking on the map will display location information including:

- Click location coordinates in various formats
- NTS (National Topographic System) sheet references at 50k and 250k scales
- Elevation data for the clicked location
- UTM (Universal Transverse Mercator) coordinates

When coordinate info is enabled, it will appear as the first element in the layer list, providing quick access to geographic reference information for any location on the map.

**Note:** When the Details panel is closed, all selected highlights are automatically removed from the map.

=2!dataTable=

## <img src="{{assetsURL}}/img/guide/footer/data_table.svg" alt="Data Table icon" /> Data Table <a id="dataTableSection" href="#footer-bar" data-guide-nav="top">Top</a>

_**Note: Click on a layer to display its Data Table information in the right section.**_

Click on a layer and the number of available features is displayed below the layer title.

**Important Navigation Information**

- You can request data from one table at a time. While data is being fetched, all _layers_ buttons will be disabled.
- The selected layer will be highlighted in green, and a progress message will appear at the bottom of the map section.
- Once the data fetching is complete, all _layers_ buttons will be re-enabled.
- If you switch to another tab during the process, you will need to reselect the layer when returning to the tab _Data Table_ to view the results.

The **Data Table** tab has two sections. The layers are listed on the left and the layer data on the right. Click on a layer to show the layer data in the table on the right.

_Layers that are hidden on the map stay in the list under a **Hidden layers** heading, shown greyed and in italics. Select the eye icon <img src="{{assetsURL}}/img/guide/footer/eye_not_visible.svg" alt="An icon representing the Eye not visible function" /> next to a hidden layer to make it visible again; it then moves back up to the available list._

### Data Table Controls

The **Data Table** controls are shown in the upper right section of the layer data panel.

_Note: Some options may not be available or are preselected depending on various factors._

| Symbol                                                                                                                  | Name              | Description                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| Switch                                                                                                                  | Filter map        | Apply filters to the map.                                                                                            |
| Switch                                                                                                                  | Show/Hide filters | Toggle to show or hide columns filters.                                                                              |
| <img src="{{assetsURL}}/img/guide/datatable/filter_clear.svg" alt="An icon representing the Clear Filters function" />  | Clear filters     | Clear all data table columns filters.                                                                                |
| <img src="{{assetsURL}}/img/guide/datatable/column_show.svg" alt="An icon representing the Display Columns function" /> | Show/Hide columns | Allows you to choose which columns you want visible and to pin columns to the left or right of the table.            |
| <img src="{{assetsURL}}/img/guide/datatable/density.svg" alt="An icon representing the Density function" />             | Toggle density    | Toggle the height of the rows in the data table.                                                                     |
| <img src="{{assetsURL}}/img/guide/datatable/export.svg" alt="An icon representing the Download function" />             | Download          | Download data table as CSV or GeoJSON. May not work as intended on mobile due to limitations with downloading files. |

The first three columns of the data table are **Icon**, **Zoom** and **Details**. The remaining columns vary depending on the layer selected.

In addition to scrolling data, it is possible to:

- Access the detailed modal view for a feature by clicking the details icon <img src="{{assetsURL}}/img/guide/sidebar/details_30.svg" alt="An icon representing the Details function" />
- Zoom the map view to the location of the feature corresponding to a given row (without zooming in closer than 1:10,000) by selecting the zoom icon <img src="{{assetsURL}}/img/guide/datatable/zoom.svg" alt="An icon representing the Zoom function" />

Click the action icon <img src="{{assetsURL}}/img/guide/datatable/column_action.svg" alt="An icon representing the Column action function" /> beside the column header to show the column action dropdown:

- Pin columns to the left <img src="{{assetsURL}}/img/guide/datatable/pin_left_25.svg" alt="An icon representing the Pin left function" /> or right <img src="{{assetsURL}}/img/guide/datatable/pin_right_25.svg" alt="An icon representing the Pin right function" /> of the table
- Filter the columns by numerical range, text or date (if the configuration allows it). Clear the filter with <img src="{{assetsURL}}/img/guide/datatable/filter_clear.svg" alt="An icon representing the Clear Filters function" />.
- Show and/or hide columns by clicking on the _Hide Columns_ icon <img src="{{assetsURL}}/img/guide/datatable/column_hide_25.svg" alt="An icon representing the Column hide function" />
- Navigate the table using a keyboard

=3!sortingAndReordering=

#### Sorting and Reordering

For each column in the data table, there may be a set of arrows associated with that column which represents how it can be sorted and reordered.

**Column Sort**: Click on the column title to sort the columns.

- an upward arrow <img src="{{assetsURL}}/img/guide/navigation/up_arrow_20.svg" alt="An icon representing the Up arrow function" /> next to the column title indicates that the column data is being sorted in ascending order or alphabetical order
- a downward arrow <img src="{{assetsURL}}/img/guide/navigation/down_arrow_20.svg" alt="An icon representing the Down arrow function" /> next to the column title indicates that the column data is being sorted in descending order or reverse alphabetical order
- no arrow next to the column title means that there is no sort applied to current column

Columns can be sorted in ascending/descending order (for numerical data) and alphabetical order (for text data).

=3!filterData=

#### Filter Data

Data can be filtered by column. To show filters, use the **Show/Hide filters** switch in the Data Table Controls. A column is filterable if there is an input field under the title of the header:

There are 3 types of filters:

- **Text**: Character input field.
- **Number**: Input fields that accept only numbers
  - If a minimum and a maximum are defined the filter will search for a range
  - If, for example, only a minimum is defined, it will perform the operation _greater than_
- **Date**: Similar to the numeric field but uses dates

Additional filters (varying by column data type) may be found by clicking the action icon <img src="{{assetsURL}}/img/guide/datatable/column_action.svg" alt="An icon representing the Column action function" /> beside the column heading, and clicking on **Filter by ...**

=3!keyboardNavigation=

### Keyboard Navigation

Use **Tab** to go through each of the table controls, and to navigate between the three major table groups:

- Column Headers
- Column Filters
- Table Body

Once any major group is focused on, you can use the arrow keys to navigate through the table cells for that component. Doing this will highlight the currently focused table cell.

To access the buttons and/or input fields within a cell, make sure the cell is highlighted (by using arrow keys as above) and use **Tab** to navigate between its children.

=2!timeSlider=

## <img src="{{assetsURL}}/img/guide/footer/time_slider_30.svg" alt="Time Slider icon" /> Time Slider <a id="timeSliderSection" href="#footer-bar" data-guide-nav="top">Top</a>

_**Note: Click on a layer to display its Time Slider information in the right section.**_

The **Time Slider** tab on the Footer Bar has two sections. Layers with a time dimension are listed in the left section.

_Layers that are hidden on the map stay in the list under a **Hidden layers** heading, shown greyed and in italics. Select the eye icon <img src="{{assetsURL}}/img/guide/footer/eye_not_visible.svg" alt="An icon representing the Eye not visible function" /> next to a hidden layer to make it visible again; it then moves back up to the available list._

The Time Slider section displays a slider bar with one or two draggable handles. A point in time layer will show one handle. A time period layer will show two handles, to adjust the start and end time of the period.

The **Time filtering** switch controls whether the time slider filters the data.

- When enabled, only the data matching the selected time is shown.
- When disabled, all data from all dates is displayed, regardless of the slider's position.

Click hold and drag the handle on the slider bar to set the desired filter values or select a point in time. For a time period layer, click the lock icon <img src="{{assetsURL}}/img/guide/footer/lock_30.svg" alt="An icon representing the Lock function" /> to lock the start time handle in place.

Click the play icon <img src="{{assetsURL}}/img/guide/footer/play_arrow_30.svg" alt="An icon representing the Play function" /> to animate the filter results through time. Click the change direction icon <img src="{{assetsURL}}/img/guide/footer/direction_arrow_30.svg" alt="An icon representing the Direction arrow function" /> to toggle forward or backward in time.

Click the back icon <img src="{{assetsURL}}/img/guide/footer/back_arrow_30.svg" alt="An icon representing the Back arrow function" /> or forward icon <img src="{{assetsURL}}/img/guide/footer/forward_arrow_30.svg" alt="An icon representing the Forward arrow function" /> to progress one step back or forward in time.

Click the time delay dropdown to choose the slider animation time delay. Some layers may require a longer delay time to properly display on the map.

The field being filtered on is displayed in the lower left of the Time Slider section. Custom descriptions may also be displayed in this area.

=2!chart=

## <img src="{{assetsURL}}/img/guide/footer/chart_30.svg" alt="Chart icon" /> Chart <a id="chartSection" href="#footer-bar" data-guide-nav="top">Top</a>

_**Note: A feature on the map must be selected to enable the layer in the list. Otherwise layers are disabled (greyed out).**_

The **Chart** tab on the Footer Bar has two sections. Layers with a chart are listed in the left section. Select a feature on the map to display its chart in the right section.

_Layers that are hidden on the map stay in the list under a **Hidden layers** heading, shown greyed and in italics. Select the eye icon <img src="{{assetsURL}}/img/guide/footer/eye_not_visible.svg" alt="An icon representing the Eye not visible function" /> next to a hidden layer to make it visible again; it then moves back up to the available list._

The **Feature** dropdown (upper left of the chart section), can be used to select a feature. This is useful when features are close together on the map, making it difficult to click on the desired one.

The visibility of data displayed on the chart can be toggled by clicking the checkbox <img src="{{assetsURL}}/img/guide/layers/check.png" alt="An icon representing the Checkbox function" /> next to the data name shown above the chart (only for layers with multiple data items).

Select from the **Download** dropdown (upper right of chart section) to download chart data in JSON format. Select **Download All** for all data and **Download Visible** for only data currently visible on the chart.

=3!chartTypes=

### Available Chart Types:

- Line Chart
- Bar Charts
- Pie Charts

All charts are powered by [Chart.js](https://www.chartjs.org/docs/latest/).

=3!chartControls=

### Chart Controls (when configured):

**Steps Switcher**: Points on line charts can be changed to display as steps by selecting from the **Steps** dropdown. Available step types:

- **before**: Step occurs before the data point
- **after**: Step occurs after the data point
- **middle**: Step is centered on the data point

**Scales Switcher**: The chart scale can be changed by selecting from the **Scale** dropdown. Available scale types depend on the chart data source configuration:

- **linear**: Standard linear scale
- **logarithmic**: Logarithmic scale for data spanning multiple orders of magnitude
- **category**: Categorical scale for discrete values
- **time**: Time-based scale for temporal data
- **timeseries**: Time series scale with additional time-specific features

**Lock/Unlock**: Locks the current chart settings (slider values, selected legend items) to prevent them from resetting when switching between charts. When locked, these settings persist across chart changes.

_**Note:** If the newly selected chart doesn't contain data matching the locked values, the chart may appear empty. Lock is most useful when working with multiple charts that share common legend items, value ranges, and time frames._

Click hold and drag the handles on the the line chart slider bars to change the X or Y axis values displayed for the chart.

=1!issues=

# Load Times / Unanticipated Behaviour

Load times may vary based on:

- network location
- bandwidth availability
- number of layers being loaded
- layer types and their sizes

Unanticipated behaviour may occur if any map interactions occur before data is fully loaded. Please allow the map to load completely before triggering any map functions.
