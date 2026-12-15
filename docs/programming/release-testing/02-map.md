# 02 — Map

Map rendering, projections, north pole, and north arrow.

> **Progress tracking**: Use the [Release Testing Issue Template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) to track pass/fail status per release.
>
> **Test page**: [rt-02-map.html](https://canadian-geospatial-platform.github.io/geoview/public/rt-02-map.html) — Map 1 (LCC with projection switch + rotation + layer), Map 2 (WM), Map 3 (Circumpolar EPSG:3573), Map 4 (Static).

## Projections

| Test                         | Description                          | Steps                                                                                   | Expected Result                                                                                                   | Auto |
| ---------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---- |
| 3 projections supported      | Each projection renders correctly    | 1. Check LCC, WM and LAEA views                                                         | Map renders correctly in all three projections                                                                    | A    |
| Projection switch            | Switching projections re-renders map | 1. Switch between LCC, WM and North Pole LAEA (EPSG:3573) using the projection selector | Map re-renders correctly in each projection                                                                       | A    |
| Layer rendering after switch | Layers survive projection switch     | 1. Switch projection with a layer loaded                                                | Layer re-renders correctly; see also [08 — Layers](programming/release-testing/08-layers.md#layer-type-edge-cases) for type-specific behavior | A    |

**Automation:** Map Functions runs `testProjectionRendering(3978 / 3857 / 3573)` sequentially on its
assigned viewer, selecting each destination from a different projection through the actual navbar.
It checks view/store projection and selected-button state, then verifies a known GeoJSON point's
reprojected coordinates and rendered hit detection at its expected visible pixel. Each execution
restores the incoming view/projection and selector state and removes its fixture. This covers runtime
rendering in all three projections, not three separate map initializations or visual basemap cartography.
Other layer types retain their dedicated checks in [08 — Layers](programming/release-testing/08-layers.md#layer-type-edge-cases).

## North Pole & North Arrow

| Test                            | Description                            | Steps                                                           | Expected Result                                      | Auto |
| ------------------------------- | -------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------- | ---- |
| 3978 — North pole visible       | Pole icon shown when visible           | 1. In LCC, zoom out until the pole is inside the viewport       | North pole icon is visible (not the arrow)           | A    |
| 3978 — Arrow on zoom in         | Arrow appears when pole exits viewport | 1. In LCC, zoom in until the north pole is outside the viewport | North arrow appears pointing toward the pole         | A    |
| 3978 — Pole returns on zoom out | Pole icon reappears                    | 1. Zoom back out in LCC                                         | North pole icon reappears; arrow disappears          | A    |
| 3857 — No north pole            | WM cannot display pole                 | 1. Check a Web Mercator view                                    | North pole is never shown                            | A    |
| 3857 — Arrow always up          | Arrow points up without rotation       | 1. In Web Mercator, check the north arrow without rotation      | Arrow points up (or is hidden if north is always up) | A    |
| 3573 — No north pole or arrow   | Pole is center of projection           | 1. Check a North Pole LAEA view                                 | Neither north pole icon nor arrow is displayed       | A    |

**Automation:** Map Functions runs `testNorthPoleAndArrow(3978 / 3857 / 3573)` sequentially on its
assigned viewer. It checks rendered LCC pole/arrow transitions and the arrow's screen-space direction,
then checks two views in each other projection, including the polar pole inside the canvas. It restores
the incoming projection, view and Fix North state. The non-LCC checks sample views rather than proving
visibility for every possible view or testing separate map initializations.

## Map Rotation

| Test                 | Description                  | Steps                                               | Expected Result                                                                                                     | Auto |
| -------------------- | ---------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---- |
| LCC rotation         | North arrow follows rotation | 1. Rotate the map in LCC                            | North arrow updates direction correctly                                                                             | A    |
| WM rotation          | North arrow follows rotation | 1. Rotate the map in Web Mercator                   | North arrow updates direction correctly                                                                             | A    |
| Polar rotation       | Map follows rotation         | 1. Rotate the map in North Pole LAEA                | Map rotates correctly; north arrow and pole flag remain hidden                                                      | A    |
| Rotation reset       | Reset returns to default     | 1. Rotate the map in LCC<br>2. Reset rotation to 0° | Map returns to its default orientation                                                                              | A    |
| Fix North (LCC only) | Fix North adjusts rotation   | 1. Rotate the map in LCC<br>2. Click "Fix North"    | Map adjusts rotation so north is up in the current view (not necessarily 0° — depends on map center and projection) | A    |

**Automation:** Map Functions rotates its assigned viewer in both directions in LCC and Web Mercator
and checks the rendered arrow. In EPSG:3573 it checks the view rotation and projected coordinate-to-pixel
transform in both directions while the north indicators remain hidden. In LCC it also clicks the rotation panel's Reset and Fix North controls;
Fix North is checked against the projected pole direction with a six-degree tolerance at a British
Columbia view. Tests restore the incoming view, projection, Fix North, panel visibility and focus.
These cases exercise runtime projection switching, not separate map initializations or slider dragging.

## Map Interaction

| Test                   | Description                   | Steps                                                                                                                          | Expected Result                                                                   | Auto |
| ---------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | ---- |
| Pan                    | Click-drag panning            | 1. Click and drag the map                                                                                                      | Smooth panning                                                                    | A    |
| Zoom with scroll       | Scroll wheel zoom             | 1. Use the scroll wheel to zoom in/out                                                                                         | Smooth zoom transitions                                                           | A    |
| Zoom with buttons      | Navbar zoom buttons           | 1. Use the zoom +/- buttons in the navbar                                                                                      | Map zooms in/out                                                                  | A    |
| Pinch zoom             | Touch device zoom             | 1. (Touch devices) Pinch to zoom the map                                                                                       | Correct zoom behavior                                                             | A    |
| Touch pan unfocused    | First drag pans, not the page | 1. (Phone) Scroll the page so Map 1 is visible, do not tap the map<br>2. One-finger drag on the map<br>3. Drag outside the map | Step 2 pans the map without scrolling the page; step 3 scrolls the page           | M    |
| Double-click zoom      | Double-click zooms in         | 1. Double-click the map                                                                                                        | Map zooms in one level around the click point (the point stays under the pointer) | A    |
| Click marker alignment | Marker at pointer location    | 1. Click on the map<br>2. Observe the click marker position                                                                    | Click marker icon appears exactly at the pointer click location (not offset)      | A    |

**Automation:** Map Functions dispatches synthetic pointer, wheel and focus events on its own viewer's
viewport and checks that the geographic point under the pointer stays under it: mouse drag, wheel
(focused map), off-center two-finger pinch, double-click and the click marker's tip. The navbar +/- buttons
move half a zoom level each. Touch pan unfocused only covers the first half (an unfocused map pans with a
touch drag); whether the page itself scrolls needs a real phone, so that row stays manual. Wheel and
touch-pan cases run after the page lock because they change document focus; each restores the incoming
view and focus.

## Static Map

| Test           | Description             | Steps                                       | Expected Result                   | Auto |
| -------------- | ----------------------- | ------------------------------------------- | --------------------------------- | ---- |
| No interaction | Static map blocks input | 1. On a static map, try panning and zooming | No panning or zooming is possible | A    |

**Automation:** Map Config recreates its viewer with `interaction: 'static'`, drags, wheels (focused),
double-clicks and pinches it, then checks the view is unchanged, every OpenLayers interaction is
inactive, the zoom buttons are absent and no click marker appears.
