# Accessibility Conventions

Coding and review conventions for accessible GeoView UI: semantic controls, focus management, Escape dismissal, tooltips, image alternatives, ARIA names, states and live announcements, and a code-review checklist. For what GeoView does for its users, the interaction patterns and the known limitations, see the [Accessibility](overview/accessibility.md) overview. Release checks are in [WCAG Accessibility](testing/release/21-wcag-accessibility.md), and review findings are in the [A11Y Review Notes](testing/accessibility-review.md).

## Best Practices

These sections explain shared developer conventions. Source-specific maintenance notes cover
[keyboard/panel focus](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#keyboard-mode-and-panel-focus),
[focus indicators](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#focus-indicator-maintenance), and
[wrapper diagnostics](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#wrapper-naming-and-diagnostics).

**Guidance for code review:**

These guidelines help catch common accessibility issues during branch review. They are **advisory, not blocking** — the goal is to assist developers in writing accessible code, not to prevent work-in-progress from merging.

**Priority levels:**

- 🔴 **HIGH PRIORITY** — Accessibility issue, should be addressed before release
- 🟡 **MEDIUM PRIORITY** — Accessibility gap, worth fixing when feasible
- 🔵 **ENHANCEMENT** — Best practice, improves user experience

---

<a id="unique-element-ids"></a>

### 1. Use unique and valid element IDs (🔴 HIGH PRIORITY)

Every element id in the DOM must be unique. Duplicate IDs break label-input associations (htmlFor), invalidate ARIA relationships (aria-labelledby, aria-describedby), and cause screen readers to behave unpredictably.

- Ensure IDs are unique across the whole page, including multiple viewer instances
- Use kebab-case (as much as possible)
- IDs must be non-empty and contain no ASCII whitespace. `/` and `.` are valid in HTML IDs, but require escaping when used in CSS selectors

**ID naming patterns** (from least specific to most specific):

```typescript
// Pattern 1: Element in a container
`${mapId}-${containerType}-${elementName}`
// Example: "mapA-footer-zoom-button"

// Pattern 2: Element in a panel within a container
`${mapId}-${containerType}-${panelId}-${elementName}`
// Example: "mapA-footer-layers-panel-close-button"

// Pattern 3: When a truly unique ID is required
// Prefer React's useId() for stable label/control associations
`${mapId}-${containerType}-${elementName}-${uniqueId}`;
// Example: "mapA-footer-layer-item-k8j3n2m9"
```

**Layer paths and generated IDs:**

Replacing punctuation can create duplicate IDs: `group/a.b` and `group/a/b` both become `group-a-b`. Use map and component-instance identifiers to keep IDs unique, and use the same ID in the associated label and ARIA references. If an ID contains special characters, escape it before using it in a CSS selector.

<a id="semantic-controls"></a>

### 2. Use Semantic Elements for Interactions (🔴 HIGH PRIORITY)

Clickable `<div>` and `<span>` elements do not provide button semantics, keyboard focus, or Enter/Space activation by default. Native `<button>` and `<a href>` elements come with built-in keyboard support, appropriate semantics, and browser-managed focus behaviour. Use Button, IconButton, and Link from `@/ui` over attaching onClick handlers to arbitrary elements.

Pick the primitive by what the element does:

| Need                                      | Use                        | Notes                                                                                                                                  |
| ----------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Action with a text label                  | `Button`                   | Default MUI button styling                                                                                                             |
| Icon-only action                          | `IconButton` (from `@/ui`) | `aria-label` is required and is the fallback tooltip text when no `tooltip` prop is given                                              |
| Card, tile or row that triggers an action | `ButtonBase`               | No padding/typography; keeps the existing card layout. Render children as `component="span"` (button content must be phrasing content) |
| Clickable row in a `List`                 | `ListItemButton`           | Put other controls in `ListItem secondaryAction` so they are not nested in the button                                                  |
| Navigation to a URL                       | `Link` / `<a href>`        | Prefer a real link over a button that calls `window.open` (some existing download buttons still do; migrate when touched)              |

**Do not** hand-roll `role="button"` + `tabIndex={0}` + `onKeyDown` on a `Box`/`div`/`Card` — `ButtonBase` provides focus, Enter/Space activation, disabled semantics and the theme focus-visible indicator.

```typescript
<ButtonBase onClick={handleClick} disableRipple sx={sxClasses.card}>
  <Typography component="span">{title}</Typography>
</ButtonBase>
```

Preserve the keyboard focus indicator when adapting the control's appearance to an existing layout.

**Delegated listeners** — An `onClick` on a container that reacts to clicks bubbling from real child controls (e.g. scrolling the viewer into view) does not make the container a control. Clicking its empty space must remain harmless.

App-bar, map-info and data-table zoom-to-feature activation reveals the complete map section, including map-info, when it fits
in the viewport, leaving a small gap above it (reduced when needed to fit the section). Sections already
visible with that gap do not move. Taller sections use stable alignment with the same gap.
About/Version and Notifications buttons and their popover contents do not trigger this page scrolling.
Scrolling does not itself change focus. Footer-bar clicks,
shortcuts that open a footer tab, and selections from a footer list align the footer bottom with the
same gap below it when it fits; taller footers align at the top. Map-info buttons (expand, attribution, position, scale) stop
propagation, so only clicks on the bar itself trigger this scroll. See the [shell scrolling implementation notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#shell-scrolling) for maintenance details.

<a id="icon-buttons"></a>

### 3. Use IconButton for buttons without labels (🔴 HIGH PRIORITY)

The IconButton component in GeoView has built-in accessibility support. Use IconButton instead of Button when a button does not have a text label.

Its `aria-label` prop is required by TypeScript. The compiler catches a missing prop, but reviewers
should still check that the value is non-empty, translated, and describes the action and target.

```typescript
<IconButton aria-label={t('general.close')} onClick={handleClose}>
  <CloseIcon />
</IconButton>
```

<a id="wcag-checks"></a>

### 4. Ensure WCAG 2.1 Level AA Compliance (🟡 MEDIUM PRIORITY)

**Critical checks during code review:**

- ✅ All interactive elements have accessible names (via `aria-label`, `aria-labelledby`, or visible text)
- ✅ Form inputs are associated with labels (via `<label>` or `aria-labelledby`)
- ✅ Color is not the only means of conveying information
- ✅ Focus indicators are visible and meet 3:1 contrast ratio
- ✅ Aim for at least 44×44 CSS pixel touch targets (SC 2.5.5, WCAG 2.1 AAA; an enhanced GeoView design goal rather than an AA requirement)

Measure the clickable area, not just the icon. Small targets are difficult for users with motor
impairments or touch screen users.

**Testing tools (post-implementation):**

- [W3C Markup Validator](https://validator.w3.org/)
- [axe DevTools](https://www.deque.com/axe/devtools/) browser extension
- Lighthouse accessibility audit in Chrome DevTools

<a id="disabled-states"></a>

### 5. Focus management: Use aria-disabled instead of disabled on UI elements that toggle between enabled/disabled states (🟡 MEDIUM PRIORITY)

When a focused button becomes natively disabled, focus behavior can vary by browser and the button is removed from sequential keyboard navigation. For transient states where users need to retain their position, consider `aria-disabled` instead.

- Native `disabled` remains appropriate when a control should not be operable or in the Tab sequence
- `aria-disabled` communicates unavailability but does not prevent focus or activation
- Style the unavailable state
- Add an early return in each activation handler to prevent the action while `aria-disabled` is true. The attribute communicates unavailability but does not block activation itself

```typescript
const handleClick = (e) => {
  if (isDisabled) return;
  // real logic
};

<button
  aria-disabled={isDisabled}
  onClick={handleClick}
>
  Submit
</button>
```

<a id="removed-controls"></a>

### 6. Focus management: Avoid removing buttons from the DOM (🟡 MEDIUM PRIORITY)

- After a button is pressed, if it is removed from the DOM it causes focus management issues.
- From a UI perspective, often the most predictable thing to do is to leave the element in the DOM and keep focus on it after it's been pressed. See section 5 above
- If removing elements from the DOM, ensure that focus is placed somewhere that is logical to keyboard users.

<a id="escape-dismissal"></a>

### 7. Handle Esc key for dismissible UI elements (🔴 HIGH PRIORITY)

Dismissible modal dialogs, panels, and popups should respond to Esc. MUI Dialog provides Escape handling through `onClose`; custom components may need their own handler. Nested content handles Escape first, and the time slider can defer closing as described above.

**Pattern 1: GeoView Popper component (simplest)**

The GeoView `Popper` component from `@/ui` accepts `handleEscapeKey` directly:

```typescript
import { handleEscapeKey } from '@/core/utils/utilities';

<Popper
  open={isOpen}
  anchorEl={anchorEl}
  onClose={handleClose}
  handleKeyDown={handleEscapeKey}  // ← Pass directly
>
  {/* content */}
</Popper>
```

**Pattern 2: MUI Dialog dismissal**

MUI Dialog handles Escape and calls `onClose` with the `escapeKeyDown` reason unless Escape dismissal is disabled. GeoView's fullscreen dialog uses this behavior; an explicit `onKeyDown` is not required:

```typescript
<Dialog open={isOpen} onClose={handleClose}>
  {/* content */}
</Dialog>
```

**Pattern 3: Custom keyboard dismissal**

For custom content that owns dismissal and must keep a parent panel open, handle propagation at the event boundary:

```typescript
import { handleEscapeKey } from '@/core/utils/utilities';

<Box
  onKeyDown={(event) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    handleEscapeKey(event.key, handleClose);
  }}
>
  {/* content */}
</Box>
```

**Critical detail:** `handleEscapeKey` expects a **key string** (`event.key`), not the event object itself. It does not stop propagation. If closing nested content must leave its parent open, call `event.stopPropagation()` in the nested handler.

**What to check in code review:**

- ❌ **ISSUE**: Dismissible content with no effective keyboard dismissal path
- ❌ **ISSUE**: A single Escape unintentionally closes both nested content and its parent
- ❌ **VIOLATION**: Passing entire event object to `handleEscapeKey` instead of `event.key`
- ✅ **CORRECT**: Built-in or custom Escape handling closes the intended content and restores focus

### 8. Announce loading states and progress updates using ARIA live regions (🟡 MEDIUM PRIORITY)

Avoid "loader fatigue" by not announcing every incremental progress update. Keep the named ProgressBar available to assistive technology and use a separate status message for meaningful milestones, completion, or errors when needed.

See [aria-live](#aria-live) for announcement rules, atomic messages, and the shared implementation example.

<a id="keyboard-tooltips"></a>

### 9. Avoid Tooltips on Non-Interactive Elements (🟡 MEDIUM PRIORITY)

Tooltips on non-focusable elements like ListItem are not available through keyboard focus. For an action, attach the tooltip to an interactive control such as ListItemButton. For static content, provide essential information as visible text rather than a hover-only tooltip.

```typescript
// Bad
<Tooltip title="Select layer xyz on the map">
  <ListItem>Layer xyz</ListItem>
</Tooltip>

// Good
<Tooltip title="Select layer xyz on the map">
  <ListItemButton>layer xyz</ListItemButton>
</Tooltip>
```

### 10. Provide Text Alternatives for Images (🟡 MEDIUM PRIORITY)

Informative images need a meaningful text alternative. Decorative images, or images whose
information is already conveyed by adjacent text, use `alt=""` so screen readers can ignore them.
Use translated descriptions for images authored by the application.

```typescript
// Decorative or redundant with adjacent text
<img src={imageUrl} alt="" />

// Informative
<img src={imageUrl} alt={imageDescription} />
```

Some legend and map imagery lacks descriptive source metadata; see the
[non-text content limitations](overview/accessibility.md#sc-111-non-text-content).

---

## ARIA Best Practices

### aria-current

Indicates that this element represents the current item within a container or set of related elements. This is a good choice for buttons that select layers.

### aria-label

ARIA labels should clearly describe an element's purpose, not just its type or location.

- Generic labels like "button" or "link" are redundant since screen readers already announce the element's role.
- Each label should pass the out-of-context test — it should make sense when read in isolation, as screen reader users often navigate by tabbing through interactive elements without surrounding context.
- Avoid repeating the same label across multiple elements. Several "Learn more" buttons, for example, leave keyboard and screen reader users with no way to distinguish between them.

```typescript
// Bad — role is repeated in the label, and label lacks context
<Button aria-label="Toggle visibility button" />

// Good — role is omitted, action and target are clear
<Button aria-label="Toggle visibility - Confederation to 1914" />
```

```typescript
// Bad — identical labels across multiple elements
<Button aria-label="Learn more" />
<Button aria-label="Learn more" />
<Button aria-label="Learn more" />

// Good — each label is distinguishable
<Button aria-label="Learn more about the Confederation era" />
<Button aria-label="Learn more about WWI" />
<Button aria-label="Learn more about Industrialisation" />
```

#### Select Naming

GeoView's `Select` wrapper requires exactly one naming prop: a non-empty visible `label` or
`aria-label`. Use translated text, or the configured attribute display label for filter controls.
The wrapper connects visible labels automatically; provide `labelId` only when an integration
needs a specific label ID.

```typescript
<Select label={fieldLabel} value={value} onChange={handleChange} menuItems={menuItems} />

<Select aria-label={fieldLabel} value={value} onChange={handleChange} menuItems={menuItems} />
```

### aria-live

Announce loading states and progress updates using ARIA live regions

**When to use aria-live**

Use aria-live to announce state changes that a screen reader user might otherwise miss — such as a background process completing, an error appearing off-screen, or an asynchronous result arriving.
Avoid duplicate or excessively frequent announcements:

- When focus moves to updated content or a control already announces its changed state/value, an extra live announcement may be unnecessary. A user action can still need a status announcement, such as the number of search results
- When content updates frequently (e.g. a progress bar advancing during a layer load), announce meaningful milestones or the final outcome rather than every update. Users can also inspect the named progress bar
- Repeated discrete actions that require feedback must produce a live-region content change. Setting the same React state string again does not create a new announcement; include a meaningful changing result, such as the current vertex count, and verify consecutive actions with a screen reader.

**aria-atomic**

- aria-atomic="true": the entire region is read as a single unit when any part of it changes. Use this for self-contained messages like "3 of 10 layers loaded" or "Search complete — 5 results found".
- aria-atomic="false": only the changed node is announced. Use this when the region contains multiple independent pieces of information that update separately.
- `role="status"` already implies `aria-live="polite"` and `aria-atomic="true"`, so these attributes do not need to be repeated.

**Pattern**

The aria-live region and progress bar serve separate concerns — the live region handles screen reader announcements, while the progress bar provides visual feedback. Keep them decoupled:

```typescript
// Visually hidden live region — announces final outcome to screen readers.
// Not updated during incremental progress, only on completion or error.
<Box sx={sxClasses.visuallyHidden} role="status" aria-live="polite" aria-atomic="true">
  {statusMessage}
</Box>

// Progress bar provides visual feedback during loading.
// Not announced via aria-live — user can discover via navigation.
{isLoading && (
  <Box sx={sxClasses.progressBar}>
    <ProgressBar aria-label={t('geolocator.loadingResults')} />
  </Box>
)}
```

### aria-pressed

See the Legend panel for an implementation example.

The aria-pressed attribute is only relevant for toggle buttons. Use aria-pressed to communicate toggle state rather than changing the button label dynamically.

- When a label changes on toggle, screen readers announce the entire new label on every state change — users hear "Hide Layer Name button" / "Show Layer Name button" instead of a clean state update.
- aria-pressed provides a dedicated semantic state (pressed / not pressed) that is announced separately from the label, which is more predictable and easier to maintain.

GeoView uses stable labels with `aria-pressed` for button toggles. A changing action label without `aria-pressed` is a different valid pattern, but is not the convention used here. Checkbox controls use checked state instead. See the [WAI-ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/).

```typescript
// Bad — label changes on toggle, causing verbose and repetitive announcements
<IconButton
  aria-label={isPressed ? 'Hide Layer Name' : 'Show Layer Name'}
/>

// Good — label stays stable, aria-pressed communicates state change
<IconButton
  aria-label="Toggle visibility, Layer Name"
  aria-pressed={isPressed}
/>
```

**Note:** The comma in "Toggle visibility, Layer Name" creates a natural spoken pause between the action and the target, improving clarity for screen reader users.

## Code Review Checklist

This section helps branch reviewers spot common accessibility issues. Some checks are supported by TypeScript or ESLint; others require human judgment and runtime testing. See the related [best practices](development/conventions/best-practices.md#accessibility).

**Purpose:** Assist developers during branch review by flagging patterns that commonly lead to accessibility issues. These are **not merge blockers** — they help catch mistakes early, but WIP and incremental improvements are welcome.

The explanations and examples are maintained once in [Best Practices](#best-practices) and
[ARIA Best Practices](#aria-best-practices). Use this checklist as a review aid:

| Check              | What to verify                                                                               | Guidance                                                              |
| ------------------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Icon buttons       | The required label is non-empty, translated, and meaningful                                  | [Use IconButton](#icon-buttons)                                       |
| Semantic controls  | Actions use buttons and navigation uses links; no hand-rolled buttons                        | [Semantic controls](#semantic-controls)                               |
| Toggle state       | Button toggles have stable labels and `aria-pressed`; checkboxes use checked state           | [aria-pressed](#aria-pressed)                                         |
| Disabled states    | Temporary unavailability preserves focus where appropriate; activation handlers return early | [Disabled states](#disabled-states)                                   |
| Removed controls   | Focus moves to a logical target when an element is removed                                   | [Removed controls](#removed-controls)                                 |
| Escape dismissal   | Built-in or custom handlers close the intended content and restore focus                     | [Escape dismissal](#escape-dismissal)                                 |
| Image alternatives | Informative images have descriptions; decorative images use empty alt text                   | [Non-text content](overview/accessibility.md#sc-111-non-text-content) |
| Tooltips           | Essential information is available to keyboard users                                         | [Keyboard-accessible tooltips](#keyboard-tooltips)                    |
| Live announcements | Necessary results are announced without duplicating focus or control feedback                | [aria-live](#aria-live)                                               |
| IDs                | IDs and label references remain unique across loops and viewer instances                     | [Unique element IDs](#unique-element-ids)                             |
| Contextual names   | Labels distinguish the action and its target                                                 | [aria-label](#aria-label)                                             |
| Atomic messages    | Announcements include enough context; account for the implicit behavior of `role="status"`   | [aria-live](#aria-live)                                               |
| Touch targets      | Measure the clickable area against the 44×44 CSS pixel design goal                           | [WCAG checks](#wcag-checks)                                           |

### Collapse controls and slider names

Give the button that opens a Collapse an `aria-expanded` value driven by the same boolean as the
Collapse's `in` prop. Set the button's `aria-controls` to the ID of the controlled content. Generate
the ID per instance so two viewers on one page can expand independently. If `unmountOnExit` removes
the content, put the ID on a wrapper that stays mounted around the Collapse.

For a single-thumb Slider, point `aria-labelledby` at its visible label, or supply a translated
`aria-label` when there is no visible label. For a range, use `getAriaLabel(index)` to distinguish
the lower and upper bounds. A shared `aria-labelledby` overrides those individual names. When the
number alone would be ambiguous, use `onValueDisplayAriaLabel` to provide localized value text
with context, such as a date or a depth in metres.

To check, activate the disclosure with the keyboard and inspect its expanded state and control
target in both positions. Tab to each slider thumb and use an arrow key. In the accessibility
tree, verify that each thumb keeps its name while its value changes.

For source-search patterns and enforcement details, see the
[accessibility review procedure](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#accessibility-review-procedure).
