# Accessibility

Accessibility is a priority in GeoView's development. The application follows WCAG 2.1 Level AA guidelines whenever possible, and this section highlights the key features implemented for visual, keyboard, and screen reader users.

For viewer users, start with the [features overview](#_001-accessibility-features-overview), [interaction patterns](#_002-intentional-interaction-patterns), and [known limitations](#_004-constraints-and-limitations). Developers and reviewers: the coding conventions, ARIA guidance and review checklist are in [Accessibility Conventions](development/conventions/accessibility.md); the checks testers run are in [Quick Testing Tips](#_003-quick-testing-tips-and-notes).

## 001. Accessibility Features Overview

### 1. For Keyboard Users

#### Keyboard Navigation Mode

Dynamic maps support keyboard focus and crosshair-based map interaction. Static maps do not offer
these interactions or the layer, legend, details, table, and navigation controls, but retain
about/notification controls and attribution/scale.

**Turning it on**

On first tab into the viewer, users are prompted to enable keyboard navigation mode or skip the viewer.
Enabling the mode activates a focus trap and, for dynamic maps, focuses the top "Skip to main content - Map" link.
Activating that link focuses the map and activates crosshair-based interaction.
For static maps, Enable focuses the viewer shell so Tab moves through its available controls without activating the crosshair.

Dynamic maps also include a permanent **Settings** button below Notifications. Its **Keyboard navigation** switch
controls the same mode as the entry prompt; Settings stays open and focused when the switch changes.

**Shortcuts**

- Press Ctrl+M (or Cmd+M on macOS) with focus inside a dynamic viewer to focus the map and activate the crosshair.
- Press Ctrl+Q to exit keyboard navigation mode.

**Ctrl+M in detail**

- Focuses the map element, scrolls it into view if needed, and **activates** (does not toggle) the crosshair.
- First closes open app-bar panels (including both levels of Details) and map popovers, without returning focus to their buttons. Footer panels are unaffected.
- Is ignored while focus is in the Share dialog, which renders outside the viewer.
- Always cancels the browser's default action while focus is inside the viewer, even when it is ignored or the map is static, so macOS cannot turn Ctrl+M into Return and activate the focused control.

**Leaving the crosshair**

- Ctrl+Q exits keyboard navigation mode and deactivates the crosshair.
- Tabbing to another control within the viewer also deactivates it.
- Escape is not a general crosshair-exit shortcut; drawer editing can use it to cancel a grabbed transform.

**Using the mouse in keyboard navigation mode**

- The mode remains enabled during mouse movement. Normal panels and Settings retain their Tab/Shift+Tab boundaries, but a deliberate pointer click may move focus outside them without turning the mode off. Keyboard input then continues from the clicked control.
- Hovering over the map does not focus it, so the mouse wheel scrolls the page. Click the map or Tab to focus it before using the wheel to zoom; drag-panning works without focus.
- Settings temporarily takes focus-trap ownership from another panel. Escape or its Close button returns focus to Settings; clicking elsewhere closes it without pulling focus away from the clicked target. Genuine modal dialogs keep strict focus containment.

**While a modal dialog is open**

- The keyboard-entry prompt and viewer shortcuts (including Ctrl+M, Ctrl+Q, and drawing and measurement shortcuts) are suspended, and the viewer does not forward map keyboard events.
- Tab and Shift+Tab stay in the dialog, and Escape still dismisses it.
- Close the dialog before pressing Ctrl+Q to exit keyboard navigation mode.

**Crosshair position and panning**

- Arrow keys pan by 128 px by default. Shift+ArrowUp increases the step by 10 px; Shift+ArrowDown decreases it by 10 px (minimum 10 px).
- Enter/Space map actions (including drawing) use the coordinate under the visible crosshair at the full map viewport center, not the logical view center shifted by map-info-bar padding. This remains true after panning, rotating, or expanding/collapsing the map info bar.
- Activating the keyboard crosshair replaces any stale mouse pointer position.

**Drawing and measuring**

- Drawing hints show mouse wording by default. With keyboard navigation on or the crosshair active, they show keyboard wording, preceded by "Press Ctrl+M to focus the map." until the map is focused.
- While measuring or drawing, Enter/Space and Shift+Enter/Space also act at the mouse pointer. This is documented in the guide, not in the hints.
- While measuring, drawing or editing with the crosshair, Escape cancels an in-progress sketch, pending coordinate, grab or selection. Pressing it again with nothing left to cancel returns focus to the tool's navbar button (Measure, Toggle Drawing or Toggle editing). This applies only when the map itself has focus, and not in fullscreen, where Escape exits fullscreen.

#### Keyboard Focus Indicators

Keyboard focus is shown with a contrasting outline, usually with an additional halo. Placement
varies by control so the indicator fits its shape and available space. Form inputs use an
outline without the halo in keyboard navigation mode.

Some app-bar/nav-bar controls still suppress the standard ring; this remains an accessibility/design
review item. See the [contrast and visual-indicator release tests](testing/release/21-wcag-accessibility.md#contrast-amp-visual-indicators)
for verification, and [styling best practices](development/conventions/styling-best-practices.md#_8-keyboard-focus-indicators)
for developer guidance.

#### Focus Traps for Enhanced Navigation

In keyboard navigation mode, Tab and Shift+Tab wrap within an open app-bar panel (e.g., Layers) while focus is inside it. Settings works the same way while it is open; Esc closes it and returns focus to its button. Clicking a control outside a panel can move focus there without turning keyboard navigation off. An app-bar panel opened by configuration when the map loads gains this boundary when focus enters it.

- This speeds up navigation by preventing focus from cycling through the entire map
- Close the innermost panel or selection containing focus by pressing **Esc** — focus normally returns to the associated button
- A **Close** or **Exit** button is provided within each trapped panel for explicit closure

**When Details is in the app bar** (it stays there if configured in both bars), pressing Enter with
the crosshair active opens Details with its feature sub-panel showing (or its guide when there are
no features). Focus lands on the **main panel's Close button**, not the sub-panel's, and remains
there as results load. One **Esc** closes Details, focuses the map, and reactivates the crosshair
for another query.

If focus moves into the feature sub-panel, the first Esc closes only that sub-panel and focuses its
layer item in the Details layer list. A second Esc closes Details and returns to the crosshair.
Tabbing, arrow-key navigation, switching results, and mouse movement preserve this return.
Focus leaving Details, a mouse click (even inside Details), or the viewer window losing focus cancels it.
Only Esc uses this return: the **Close** button and mouse-opened Details retain their usual behavior.
Closing and reopening Details remembers its feature sub-panel and selection unless the sub-panel itself was closed.
If Details is configured only in the footer, Enter switches the footer to Details and focus stays on
the map; the Close-button focus and Esc returns above don't apply.

Sub-panels provide similar functionality.
Scrollable right-panel content is also a keyboard stop; focus it and use the arrow keys to scroll
the panel independently of the page. Scrolling stays within the panel at its top and bottom edges.

#### Context-Aware Esc Key

The Esc key intelligently handles different scenarios:

- Closes the innermost active panel and restores focus to its associated control, with the crosshair-query exception above, or
- Closes modal dialogs (lightbox, export, etc.) and restores focus to the triggering button

Nested content, time-slider deferred closing, and browser fullscreen can affect which action happens first. See [intentional interaction patterns](#_002-intentional-interaction-patterns) and [fullscreen constraints](#fullscreen-api-and-esc-key-priority).

Explicitly closing a floating control panel returns focus to its opening button. Clicking away or moving to another panel leaves focus at its new destination.

### 2. For Screen Reader Users

#### Semantic Landmarks

Semantic landmarks and named regions, including the map region, support quick navigation with a screen reader.

#### ARIA Live Regions

Real-time announcements for events such as:

- Map loading status ("Loading map" → "Map loaded")
- Processing completion ("Processing" → "Processing complete")
- Measurement results (distance/area values)

#### Descriptive Labels

Interactive elements use context-specific accessible names through visible text, `aria-labelledby`, or `aria-label`:

- Icon buttons: "Zoom in", "Toggle visibility, Layer Name", "Close panel"
- Panels: "Layers panel", "Legend panel", "Details panel"
- Button toggle states: Communicated via `aria-pressed` with stable labels; checkbox controls use checkbox semantics

### 3. Reduced Motion

Reduced-motion preferences currently affect viewer scrolling and disable the notification bell's shake animation; MUI transitions do not yet honor this preference.

---

## 002. Intentional Interaction Patterns

### 1. Time Slider

**Esc key behaviour in normal mode:**

When the time slider panel is open and either animation is playing OR layers are loading, pressing Esc initiates a deferred close:

1. Animation stops immediately (if playing)
2. The same Esc press does not also close an enclosing panel
3. The panel remains open until both conditions clear (animation stopped AND layers finished loading)
4. During this period, tabbing through the right panel remains possible
5. Once conditions stabilize, the panel auto-closes and focus returns to the layer button in the left panel

**Esc key behaviour in fullscreen mode:**

When the time slider is in a panel fullscreen view, Esc stops any active animation and closes the fullscreen dialog. Focus returns to the surrounding panel after closing. This differs from [browser fullscreen](#fullscreen-api-and-esc-key-priority), which can consume Escape first.

**Rationale:**

Waiting for playback and loading to finish keeps keyboard focus stable while the panel closes.

### 2. Multi-Panel Auto-Open and Focus Priority

**Focus trap mutual exclusion when multiple panels open:**

When a map interaction (such as clicking a feature) triggers multiple panels to auto-open simultaneously (e.g., Details panel in the app-bar and Chart panel in the footer-bar), only one panel can receive the focus trap at a time.

Close buttons depend on the layout and content, not just the active focus trap. App-bar toggle layouts and mobile layouts can show a close button even when the panel is not focus-trapped.

**Behavior:**

1. **Focus priority** — One panel receives the focus trap, while other auto-opened panels remain open without it
2. **Other panels** — An active trap restricts Tab navigation to its own content. Other open panels are not necessarily reachable by Tab until that trap is exited
3. **Changing panels** — Use the current panel's Close or Exit control to return to its associated control, then navigate to another panel. Activating a layer entry can move focus into that panel's content

**Rationale:**

This mutual exclusion pattern supports multi-panel workflows:

- Prevents multiple simultaneous traps (which are disorienting for keyboard users)
- Provides exit controls so users can return to the surrounding viewer navigation
- Supports explicit activation (Enter/Space on a layer) to enter panel content

### 3. Alternating Mouse and Keyboard Input

**Behavior:**

Moving the mouse does not exit keyboard navigation mode. Users can alternate between pointer and keyboard input without losing the setting. Pointer interaction may move focus to the control being used; focus is not pulled back into the viewer when the user clicks outside a non-modal panel.

The active panel's Tab/Shift+Tab boundary remains available while keyboard navigation is enabled. Use its Close or Exit control, or press Ctrl+Q, to leave the corresponding keyboard-navigation context. Static maps do not expose the Settings switch.

Genuine modal dialogs continue to contain focus until they are dismissed.

---

## 003. Quick Testing Tips and Notes

These are quick checks for human testers. The [accessibility release tests](testing/release/21-wcag-accessibility.md)
cover keyboard navigation, focus traps, screen-reader behavior, and visual indicators.

### SC 1.4.4 - Resize text

- Set browser zoom to 200%. Verify that text remains readable and that no content or functionality is lost.

### SC 1.4.5 - Images of Text

- This does not include text that is part of a picture that contains significant other visual content such as graphs, screenshots, and diagrams which visually convey important information through more than just text.
- [W3C - Understanding Success Criterion 1.4.5](https://www.w3.org/TR/UNDERSTANDING-WCAG20/visual-audio-contrast-text-presentation.html#:~:text=1.4.5%20Images%20of%20Text,to%20the%20information%20being%20conveyed.)

### SC 1.4.10 - Reflow

- Set the browser's content area to 1280 CSS pixels wide, then zoom to 400%. Verify that content fits the resulting 320 CSS pixel width without loss of content or functionality
- The map itself can require two-dimensional scrolling; surrounding controls, text, and panels should still reflow

### SC 1.4.12 - Text Spacing

- [Text spacing bookmarklet](https://www.html5accessibility.com/tests/tsbookmarklet.html)
- Verify no loss of content or functionality with line height at 1.5 times font size, paragraph spacing at 2 times font size, letter spacing at 0.12 times font size, and word spacing at 0.16 times font size

---

## 004. Constraints and Limitations

GeoView is built to meet WCAG 2.1 Level AA. Some requirements are limited by the nature of map content, missing descriptions from external data providers, or browser behavior. This section explains those limitations, their impact, and how the relevant WCAG criteria have been interpreted. Where a limitation remains an accessibility gap rather than a permitted exception, it is identified below.

### Fullscreen API and ESC Key Priority

When the Fullscreen API is active, browsers commonly use Esc to exit fullscreen before the application receives the key. GeoView cannot override the browser's exit mechanism.

**Implication for UI design:** If browser fullscreen and a panel are both open, users may need two Esc presses: one to exit browser fullscreen and another to close the panel. The exact behavior depends on the browser and operating system.

When browser fullscreen ends, an active keyboard drawing or measurement keeps map focus. Otherwise, focus stays on a connected, visible control. If focus is lost, for example when Resize and its button disappear, focus returns to the navBar fullscreen button.

In browser fullscreen, Tab can move from the viewer into the browser's own controls, which are hidden in fullscreen; keep pressing Tab to return to the page, or press Esc to exit fullscreen.

**Note:** This constraint applies only to browser fullscreen via the Fullscreen API, not panel "fullscreen views". Where the Fullscreen API is unavailable (for example on iPhone), GeoView fills the browser viewport instead. Esc does not exit that mode. Use the fullscreen button to exit; if the footer is expanded to 100%, first reduce or close it to reveal the button.

### SC 1.1.1 Non-text Content

Providing meaningful alternative text is not always possible for all image types within GeoView:

- **Decorative imagery:** Images that convey no information, or whose information is already provided in adjacent text, use empty alternative text (`alt=""`) so assistive technology can ignore them. This follows [technique H67](https://www.w3.org/WAI/WCAG22/Techniques/html/H67)
- **Dynamic or generated content:** Map tiles and rendered layers may contain complex visual information that GeoView cannot reliably describe at runtime
- **Provider-supplied imagery:** Images uploaded or linked by external data providers may arrive without descriptive metadata. In these cases, the missing description is a source-data limitation, not information GeoView has discarded. A meaningful alternative may require additional information from the provider

Empty alt text does not describe informative imagery. Where information is unavailable in text, this remains an accessibility limitation rather than an H67 exception.

#### Examples:

- Some legend-item and layer-detail symbol images use `alt=""` because no visual description is available. Adjacent names identify the items, but do not describe their colour, shape, or other visual properties
- WMS legend images and their lightboxes use a translated legend label and the title when available. This identifies the image, but does not describe the symbols within it

#### References:

- [WCAG - Understanding Success Criterion 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)

### SC 1.3.1 Info and Relationships

#### Symbology Images

This limitation is related to the **missing symbol descriptions discussed under SC 1.1.1 above.** Where a legend relies on colour, size, or shape to connect a symbol to a map feature, users of assistive technology may not have an equivalent text description of that relationship.

**Impact** for users: Users can show and hide map elements by name, but may be unable to independently interpret the associated symbols. Named controls preserve access to visibility actions; they do not resolve the missing descriptions.

##### Examples:

- Layers panel
- Legend panel

#### Select Components

Non-native MUI Select controls use ARIA labelling rather than a native `<label for>` association. GeoView's wrapper connects a visible label through `labelId`, or accepts an `aria-label` when no visible label is provided.

If an automated validator reports an orphaned label, check the rendered control's accessible name and label references. A warning can be documented as a false positive when the association works correctly, including with a screen reader; do not suppress it solely because the control uses MUI.

#### References:

- [Understanding Success Criterion 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)

### SC 3.1.2 Language of Parts

Some content within the GeoView app may not include a lang attribute to identify passages in a language other than the page default. This is a known limitation with the following rationale:

- Third-party content: External providers may not supply language metadata for their content, so GeoView cannot reliably tag it without additional information. Untagged natural-language passages remain a limitation
- Technical data without a defined language: Coordinates, codes, and identifiers may not belong to a natural language. SC 3.1.2 allows exceptions for proper names, technical terms, words of indeterminate language, and words or phrases that have become part of the surrounding vernacular

#### Examples:

- Geolocator place names can fall under the proper-name exception
- Layer names and descriptions may contain passages in another language without provider-supplied language metadata

#### References:

- [WCAG - Understanding Success Criterion 3.1.2: Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html)
- [GC - Accessible Canada Regulations](https://laws.justice.gc.ca/eng/regulations/SOR-2021-241/nifnev.html)

---

## 005. Tools and Resources

### Resources

- [Web Content Accessibility Guidelines (WCAG) 2.1](https://www.w3.org/TR/WCAG21/)
- [How to Meet WCAG (Quick Reference)](https://www.w3.org/WAI/WCAG22/quickref/?currentsidebar=%23col_overview&versions=2.1&levels=aaa#consistent-navigation)
- [Accessibility – React (no longer updated)](https://legacy.reactjs.org/docs/accessibility.html)
- [React Focus Trap component - MUI Base](https://mui.com/base-ui/react-focus-trap)
- [Map Accessibility / Minnesota IT Services](https://mn.gov/mnit/about-mnit/accessibility/maps/)

### Tools and Browser Extensions:

- [Accessibility Insights Downloads](https://accessibilityinsights.io/downloads/)
- [axe DevTools](https://chromewebstore.google.com/detail/lhdoppojpmngadmnindnejefpokejbdd)
- [axe Core](https://github.com/dequelabs/axe-core)
- [Stark Accessibility Checker](https://chromewebstore.google.com/detail/stark-accessibility-check/fkfaapnmfippddbeemjjbclenphooipm)
- [taba11y - Tab order accessibility testing](https://chromewebstore.google.com/detail/taba11y-tab-order-accessi/aocppmckdocdjkphmofnklcjhdidgmga)
- [Text spacing bookmarklet](https://www.html5accessibility.com/tests/tsbookmarklet.html)
- [WAVE Evaluation Tool](https://chromewebstore.google.com/detail/wave-evaluation-tool/jbbplnpkjmmeebjpijfedlgcdilocofh)
- [WCAG Color contrast checker](https://chromewebstore.google.com/detail/wcag-color-contrast-check/plnahcmalebffmaghcpcmpaciebdhgdf)
