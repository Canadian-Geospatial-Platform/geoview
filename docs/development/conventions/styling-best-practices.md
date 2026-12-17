# Styling & CSS Best Practices

This document collects GeoView-specific conventions for styling, CSS, and theming. See [best-practices.md](development/conventions/best-practices.md) for general coding conventions.

## Contents

- [1- Organizing component styles](#_1-organizing-component-styles)
- [2- Theme tokens and external-theme safety](#_2-theme-tokens-and-external-theme-safety)
  - [Colour roles and state styling](#colour-roles-and-state-styling)
  - [Palette extension getters](#palette-extension-getters)
  - [Intentional colour exceptions](#intentional-colour-exceptions)
  - [Typography](#typography)
- [3- UI wrappers and translated labels](#_3-ui-wrappers-and-translated-labels)
- [4- Registering display themes](#_4-registering-display-themes)
- [5- Spacing in style modules](#_5-spacing-themespacing-in-style-modules-no-sx-shorthand)
- [6- Converting legacy spacing](#_6-handling-legacy-values-that-don39t-land-on-the-8px-grid)
- [7- Border-radius tokens](#_7-border-radius-named-tokens-on-themeshape)
- [8- Keyboard focus indicators](#_8-keyboard-focus-indicators)

## 1- Organizing component styles

Keep non-trivial component styles in a companion `*-style.ts` module. This separates the component's
rendering and interaction logic from its visual presentation and makes theme-dependent styles reusable.

Export `getSxClasses(theme): SxStyles` from the style module, with JSDoc describing the `theme`
parameter and returned styles. Import `SxStyles` from `@/ui/style/types`. In the component, use:

```ts
const memoSxClasses = useMemo((): SxStyles => getSxClasses(theme), [theme]);
```

This standardized style memo needs neither JSDoc nor trace logging. Combine conditional styles with
the MUI array syntax, for example `[memoSxClasses.base, condition && memoSxClasses.extra] as SxProps`.
When sources are typed as `SxProps` (including entries in `SxStyles`), use `composeSxProps` from
`@/ui/style/types` instead: a source may already be an array, and nested `sx` arrays are not supported.
For example, `composeSxProps(memoSxClasses.base, { opacity: selected ? 1 : 0 })` flattens the sources
without requiring a type assertion.

## 2- Theme tokens and external-theme safety

For application UI, use semantic MUI palette roles such as `primary`, `text`, `background`, and
`error` for controls, text, surfaces, and status. Use `surface.low` and `surface.high` for depth,
`inverseContent` for deliberately contrast-reversed surfaces, and `layerVisibility` for legend
visibility markers. Avoid reading GeoView colour ramps directly in component styles; they are used
for map rendering and to generate the semantic palette.

Reusable `@/ui` and `core/components/ui` components may receive a standard external MUI theme,
which does not contain GeoView's custom extensions. Access those extensions with optional chaining,
for example `theme.palette.geoViewColor?.primary.main`. For extensions with a shared resolver, use
that resolver so its external-theme fallback is applied. Apply optional access or a fallback to
other non-standard extensions rather than assuming every caller supplies a GeoView theme.

Scrollbar colours are inherited from each viewer's uniquely identified shell, using `primary.main`
for the thumb and `surface.low` for the track. Keep these declarations map-scoped: shared shell
classes and unqualified MUI portal selectors can leak one viewer's palette into another viewer or
the host application. GeoView must not set scrollbar colours on `html` or `body`. Portals outside
the shell do not inherit its scrollbar colours and require a separate map-ownership strategy.

### Colour roles and state styling

What each palette role means (including `surface`, `inverseContent`, and `layerVisibility`) is owned by
[Accessing GeoViewColors](development/conventions/theming.md#accessing-geoviewcolors-in-the-application); this section
covers the authoring rules for using them.

Keep semantic roles purpose-specific: informational content is not success, and search matches or
map artwork are not warnings. Use `getSeverityGraphic(theme)` for custom severity icons and
graphics in `sx`; it falls back to the corresponding MUI severity main colour for external themes:

```ts
import { getSeverityGraphic } from '@/ui/style/palette-extensions';

color: getSeverityGraphic(theme).error,
```

The theme's `MuiSvgIcon` override already applies these graphic colours to
`<ErrorIcon color="error" />`, `<WarningIcon color="warning" />`, `<InfoIcon color="info" />`, and
`<CheckIcon color="success" />`. Do not add a per-component colour override for those icons.

See [the severity and status palette](development/conventions/theming.md#semantic-severity-colours) for layer-status colour roles and behavior.

Do not add one-off UI or component colour literals to `themeOptionsGenerator.ts`; compose styling
from palette roles and tokens. The canonical MUI `common.black` and `common.white` values are the
deliberate exception. For artwork and image backings in components, use
`theme.palette.common.white`. Map-info controls keep neutral text and use MUI's normal hover tint;
avoid suppressing the hover background or replacing it with a custom colour.

### Palette extension getters

[`palette-extensions.ts`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/ui/style/palette-extensions.ts) is the
shared home for palette-extension getters and their external plain-MUI-theme fallbacks. Use
`getSeverityGraphic(theme)`, `getTableRowColors(theme)`, `getMapArtwork(theme)`, and
`getSearchHighlight(theme)` rather than reading the corresponding custom palette properties
directly. Add a resolver there when introducing another extension.

The table-row getter supplies the shared base, stripe, and hover colours for Details and Data Table.
MRT owns Data Table's hover and pinned-cell shading; the style module supplies only the stripe
underneath those overlays. The map-artwork getter resolves `geoViewColor.mapArtwork`, including its
defaults when a GeoView palette is unavailable. Guide uses the search-highlight match/current
background-text pairs; Data Table passes the match background to MRT. Do not borrow `warning` for
search.

### Intentional colour exceptions

Keep these narrow exceptions tied to their owner; they are not general UI palette guidance:

- `theme.palette.common.white` for map artwork and image backings keeps canvases and thumbnails neutral.
- Error-boundary red remains fixed because the boundary must render outside the theme provider.
- Skeleton grey is a neutral loading placeholder, not a severity state.
- Lightbox backdrops retain a fixed translucent scrim; control surfaces and keyboard focus use the active theme and shared focus-indicator styles.
- Attribution and map-info/scale neutrals stay legible over variable map backgrounds; controls still
  use the standard MUI hover tint.
- The slider rail remains a neutral track rather than a semantic status colour.
- Geo.ca logo colours are fixed brand artwork.
- Measurement and drawing overlays are owned by OpenLayers or static CSS; their theme migration is
  tracked separately.

### Typography

The public typography API (variants, weight tokens, `scaleOverrides` keys, and the deprecation schedule)
is owned by [theme typography](development/conventions/theming.md#typography). This section holds the component
authoring rules.

Read the owning map's theme with `useTheme()`; never import a global default theme for component sizes.
For theme-aware non-React DOM text, including portaled colour-picker headers,
pass that map's theme values to the owning DOM setup and refresh existing text when its theme changes.
Keep calibrated font-size strings unchanged; append `px` only to numeric font sizes.
Drawer measurement labels use fixed bold 14px sans-serif text, white on a 70%-black backing with 4px/8px
padding, matching Measure total labels in both static and dynamic maps. Both use a 4px corner radius,
a 6px downward pointer and 1.5 line-height; label anchor positions remain tool-specific.
Map rotation does not rotate either label: text and backing stay upright, and line-label offsets stay
above their screen-space anchors. Measure totals retain canvas rendering for map exports; Drawer labels remain HTML overlays.
Measure segment labels and each tool's existing area-unit formatting remain distinct.
Theme migration and browser-default-font-size scaling remain deferred; ordinary page zoom still scales the labels.

- **Typography and its slots:** select the appropriate variant, for example `<Typography variant="body2">Details</Typography>`. Implicit MUI defaults are allowed.
- **Other elements or size-only overrides:** use `fontSize: theme.typography.body2.fontSize`. Do not spread a variant onto non-Typography elements: that also changes weight and line-height.
- **Font weights:** use only `theme.typography.fontWeightLight`, `fontWeightRegular`, `fontWeightMedium`, or `fontWeightBold`. All headings h1–h6 are bold. Prefer a Typography variant over overriding its size or weight; when changing a variant, keep the existing HTML element with the `component` prop.
- **Buttons:** standard buttons use the button typography size (16px). Use `size="small"` for compact buttons and let MUI set its own small size; never set a Button's font size locally. MUI owns sizes inside its components, including small Button text and icons in Buttons.
- **Icons:** use MUI named sizes, for example `<InfoIcon fontSize="small" />`. `fontSize: 'inherit'` is also allowed.
- **Display-theme overrides:** select scale keys, for example `scaleOverrides: { h3: 'xxl' }`. The generator converts them with the owning theme's calibrated `pxToRem`; components do not choose literal px/rem/em/% sizes.

The shared ESLint `no-restricted-syntax` checks flag literal sizes and weights, legacy palette
reads/generated multiplier keys, and the deprecated `control` variant in core/plugin source. Literal
weight checks include style/sx values, JSX props, conditional values, DOM `style.fontWeight`
assignments, and static `font-weight` declarations in styled templates. Theme weight tokens,
`'inherit'`, and configuration-driven values are allowed. The rule does not require an explicit
Typography variant; components can rely on the owning theme's typography defaults. GeoView's theme
overrides tooltip font sizes with `caption` for non-touch input and `body2` for touch input.
Theme definitions, type declarations, export PDF/canvas layout, console formatting, and
numeric legend compatibility are exceptions; OpenLayers measurement text and the user's map-text
formatting toggle have narrow line-level exemptions.
See the [lint maintenance notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#typography-lint-maintenance).

| Deprecated API                                              | Replacement                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| `palette.geoViewFontSize`                                   | `theme.typography.<variant>.fontSize`                                     |
| Generated multiplier keys such as `geoViewFontSize['1.2x']` | A typography variant; display themes customize it through scale keys      |
| `control` typography variant                                | An appropriate standard MUI variant or GeoView `label`                    |
| Custom-legend numeric `fontSize`                            | Named `fontSizeStep`, for example `"lg"` instead of `20`                  |
| Static `geoViewFontSizes` export                            | The owning map's `theme.typography.<variant>.fontSize`                    |
| Static `cgpvTheme` export                                   | The owning map's theme via `useTheme()`, or `getTheme(mode)` to build one |

The table above mirrors the public deprecation table for quick reference while authoring; the removal
schedule is maintained in [theme typography](development/conventions/theming.md#typography), so update both together.
Numeric legend sizes remain exact during this transition. See [host-page font-size timing](guide/config/create-map.md#host-page-font-size).

## 3- UI wrappers and translated labels

Inside `geoview-core`, import UI components and icons from their defining `@/ui/...` module (for example
`@/ui/button/button`, `@/ui/layout`, `@/ui/icons`, `@/ui/mui-reexports/mui-reexports`), never from the `@/ui`
barrel or directly from MUI. Only MUI hooks, utilities, and types are imported directly from MUI. Plugins keep
using the public `geoview-core/ui` entry. See [Best Practices §7](development/conventions/best-practices.md#_7-how-we-order-the-import-statements)
for the direct-import rule. GeoView wrappers provide additional behavior: for example, IconButton
requires `aria-label`, uses it as the fallback tooltip, and exposes additional tooltip, ref, and
visibility props. Inspect the wrapper rather than assuming it has the same interface as MUI.

All user-visible text and labels use `t('domain.key')`; add each key to both en/fr translation files.
Namespaces are case-sensitive (for example `appbar`, `mapctrl`, `dataTable`) and interpolation uses
i18next `{{name}}`. Reuse existing keys before adding new ones, and verify meaningful French text.
For interaction semantics and focus behavior, see the [accessibility conventions](development/conventions/accessibility.md) and the [accessibility overview](overview/accessibility.md).

## 4- Registering display themes

A display theme is more than a palette: configuration validation, UI selectors, and documentation
must all recognize the same theme name. When adding or renaming a theme:

1. Update `TypeDisplayTheme`, `VALID_DISPLAY_THEME`, the schema enum, and `getThemeOptions`.
2. Keep MapViewer JSDoc, public theme documentation, sandbox help, and navigator selectors consistent.
3. Spread `geoViewColors` (exported from `ui/style/default.ts`; theme files import it as
   `defaultGeoViewColors`) before palette overrides. If the theme has a custom font, pass it
   to `generateThemeOptions` so base typography and heading fonts agree.
4. Add a release-testing scenario in `rt-18-global-settings.html` instead of replacing an existing
   one. Renumber each following map's ID, heading, and snippet target together, and update the
   corresponding map numbers in the release-testing plan.

## 5- Spacing: `theme.spacing()` in style modules, no `sx` shorthand

GeoView uses MUI's default 8px spacing scale: `theme.spacing(n) = n × 8px`. There is no custom spacing scale override today; if this ever changes, update the conversion guidance in [Section 6](#_6-handling-legacy-values-that-don39t-land-on-the-8px-grid) accordingly, since its tie-break rules are derived from the 8px assumption.

**In-scope properties:** `padding`/`margin` and all directional variants (`paddingTop`, `mx`, etc.), `gap`, `rowGap`, `columnGap`.

The shared ESLint config warns on spacing literals that bypass the theme, using `no-restricted-syntax` like the border-radius and typography checks. Plain numbers are allowed only in inline JSX `sx` props, where MUI scales them through the theme; everywhere else they mean pixels. Strings (`'16px'`, `'1rem'`, `'0'`) bypass the theme in any context. For an intentional exception, use an ESLint directive with a reason:

```ts
// eslint-disable-next-line no-restricted-syntax -- preserve the accessible visually-hidden offset
margin: '-1px',
```

The warning also checks MUI spacing shorthands (`p`, `mt`, `px`, etc.). It does not prescribe whole or half-step factors; quarter steps such as `theme.spacing(1.25)` remain valid.
The check matches property names, so a non-CSS option named `padding` (for example a map or Popper option) may need the same reasoned exception.

**Rule:**

- **Inside `*-style.ts` files** (`getSxClasses(theme)`, MUI `styleOverrides`, `styled()`): always use explicit `theme.spacing()` with the full CSS property name. Never use `sx` shorthand aliases (`p`, `m`, `gap`, `pt`, `mx`, etc.) in these files.

```ts
// ✅ Good
padding: theme.spacing(2),
gap: theme.spacing(1),
margin: theme.spacing(0.5, 1, 0.25, 0.75),
```

```ts
// ❌ Bad — shorthand inside a *-style.ts file
p: 2,
gap: 1,
```

**No bare-zero exception.** Even a zero value must go through `theme.spacing(0)` rather than a bare `0`/`'0px'`. The rendered result is identical either way, but this keeps `theme.spacing(` a complete, unambiguous grep target for every spacing declaration in the codebase — no exceptions to remember.

```ts
// ✅ Good
margin: theme.spacing(0),

// ❌ Bad — bare zero breaks the "always theme.spacing()" invariant
margin: 0,
margin: '0px',
```

**Unitless zero for other CSS lengths.** For CSS length values outside the spacing properties covered above, prefer `0` over a zero with a unit (such as `'0px'`) when CSS permits it. This convention does not replace `theme.spacing(0)` for in-scope spacing declarations. Preserve units where they affect meaning or are required, such as `%` in `0%`.

- **Exception — inline `sx` props in JSX:** shorthand is acceptable there, but per [best-practices.md](development/conventions/best-practices.md) inline styles should generally be minimized — prefer moving styles into a `*-style.ts` module using explicit `theme.spacing()` instead of reaching for inline `sx`.

**Why:**

- **Searchability:** `theme.spacing(` is a single, unambiguous grep target for every spacing value in the codebase. Shorthand aliases require matching against a fixed list of MUI spacing-aware keys (`p`, `m`, `px`, `py`, `pt`, `pr`, `pb`, `pl`, `mx`, `my`, `mt`, `mr`, `mb`, `ml`, `gap`, `rowGap`, `columnGap`), which is easy to get wrong and harder to mass find/replace later.
- **Multi-value declarations:** the `sx` shorthand has no way to express a single declaration with distinct top/right/bottom/left values (CSS's 2/3/4-value shorthand). Only the full property name with `theme.spacing(t, r, b, l)` supports this — e.g. `padding: theme.spacing(0.5, 1, 0.25, 0.75)`.

**Out of scope for spacing-scale conversion:** `border-radius` (follow [§7](#_7-border-radius-named-tokens-on-themeshape) for radius values), `border-width`, fixed control `width`/`height`, icon/graphic sizing, focus-indicator metrics, map-canvas/OpenLayers overlay position offsets (`top`/`left`/`right`/`bottom` used for absolute positioning).

**`rem`/`em`-based spacing should be converted too.** Treat an existing `rem`/`em` value on an in-scope property (`padding`, `margin`, `gap`, etc.) as a legacy inconsistency, not an intentional exception — convert it to `theme.spacing()` like any other value, using the px-equivalent at the default root font size (16px) to pick the nearest factor. Only keep a value in `rem`/`em` when it's deliberately coupled to font-size (e.g. spacing meant to scale with adjacent text for WCAG text-resize behavior), and mark that case with a one-line comment explaining why it's exempt.

## 6- Handling legacy values that don't land on the 8px grid

**Always prefer a standard scale factor.** New and edited code should use values that land exactly on the 8px grid — `0.25`(2px), `0.5`(4px), `0.75`(6px), `1`(8px), `1.25`(10px), `1.5`(12px), `1.75`(14px), `2`(16px), `2.25`(18px), `2.5`(20px), `2.75`(22px), `3`(24px), `3.75`(30px), `4`(32px), etc. Any value expressible in exact 2px increments (a `0.25` factor step) converts exactly and requires no judgment call (e.g. `10px` → `theme.spacing(1.25)`, `20px` → `theme.spacing(2.5)`).

**Whole, half, and quarter factors:** factors that are multiples of `1` or `0.5` (e.g. `1`, `1.5`, `2`, `3`) are called "whole" or "half" factors; factors that only land on a multiple of `0.25` (e.g. `1.25`, `1.75`, `3.25`) are called "quarter" factors. This distinction matters for the tie-break rule below.

**Off-scale values are the exception, not the default.** They should only occur when converting a pre-existing legacy value that doesn't divide evenly by 2px — never introduce a new off-scale value by choice. When snapping a legacy off-scale value (e.g. `5px`, `15px`, `25px`) onto the scale:

- Snap to the **nearest** standard factor.
- On an exact tie between two neighboring factors, **prefer the whole or half factor over a quarter factor** — e.g. `15px` is equidistant between `theme.spacing(1.75)` (14px) and `theme.spacing(2)` (16px); snap to `theme.spacing(2)`. Similarly `25px` → `theme.spacing(3)` (24px), not `theme.spacing(3.25)` (26px).
- Mark every snapped value with an inline comment noting the original value, for traceability and easy reversal:

```ts
// ✅ Good — snapped value documented
marginTop: theme.spacing(2), // snapped from 15px
```

**Do not silently guess on a tie.** If a snap decision affects a value used in more than one place (a recurring rhythm — for example, the same `15px` legacy value appearing in both a card header and a panel header), confirm the direction once and apply it consistently across the affected files rather than deciding file-by-file.

## 7- Border radius: named tokens on `theme.shape`

Use one of the five border-radius tokens. Never use a literal px/% value or a bare number.

The examples below are guidance rather than fixed mappings; choose a token based on the visual context and consistency with surrounding components.

| Token              | Value    | Example uses                                                                                   |
| ------------------ | -------- | ---------------------------------------------------------------------------------------------- |
| `borderRadiusNone` | `0`      | Squared-off corners, e.g. where a surface attaches to another (tabs on panels)                 |
| `borderRadiusSm`   | `4px`    | Smaller elements, e.g. map controls, chips, thumbnails, icons, scrollbar thumbs, inline `code` |
| `borderRadiusMd`   | `6px`    | Common surfaces, e.g. cards, panels, popovers, tooltips, inputs (same as the MUI base)         |
| `borderRadiusLg`   | `8px`    | Larger grouped containers, e.g. settings sections                                              |
| `borderRadiusFull` | `9999px` | Circles (square elements) and pills (rectangular elements)                                     |

Where each kind of file gets the token:

- **Core and plugin style modules (`getSxClasses(theme)`), plus inline `sx` with a `theme`:** use `theme.shape.borderRadiusMd`.
- **`@/ui` components, `theme.components` overrides and `cssText` strings:** use `GEOVIEW_SHAPE.borderRadiusMd` from `@/ui/style/default`. `@/ui` components can run under an external theme without the GeoView tokens. Plugins import it from `geoview-core/ui/style/default`.
- **Plain CSS files:** CSS can't read the theme, so write the literal value with a `/* = borderRadiusSm */` comment.
- **Mixed corners:** compose tokens, e.g. `` `${theme.shape.borderRadiusMd} ${theme.shape.borderRadiusMd} ${theme.shape.borderRadiusNone} ${theme.shape.borderRadiusNone}` ``.

```ts
// ❌ Bad
borderRadius: '5px',
borderRadius: 1, // in sx this is multiplied by the base: 1 → 6px, 2 → 12px
borderRadius: theme.shape.borderRadius, // a number, so in sx it renders 6 × 6 = 36px

// ✅ Good
borderRadius: theme.shape.borderRadiusMd,
```

**Prefer central defaults.** MUI's own components (Button, Paper, Dialog, Menu, inputs, Tooltip and others) already read the numeric base `theme.shape.borderRadius` (6), so don't re-declare a radius on them. When a whole component family needs a different radius, change it once in `theme.components` (`themeOptionsGenerator.ts`) instead of at each call site.

**Off-scale legacy values** move to the nearest token: `5px` goes to `borderRadiusMd`, and anything else is decided case by case. Keep `theme.shape.borderRadius` (the base) as a **number** — MUI components such as Skeleton do math on it.

## 8- Keyboard focus indicators

Use the focus selector that matches the element receiving focus:

- MUI `ButtonBase`-derived controls (for example, `Button`, `IconButton`, and `ListItemButton`): use `&.Mui-focusVisible`.
- Native or custom focusable elements: use `&:focus-visible`.
- A wrapper that indicates focus on a child: use `&:has(.Mui-focusVisible)` for a MUI child or `&:has(:focus-visible)` for a native/custom child.

Let the theme provide the standard indicator for MUI controls. For custom controls or composite wrappers that need to draw an indicator, use `getFocusIndicatorStyles()` from `themeOptionsGenerator.ts`. Keep local overrides limited to layout needs such as inset placement or suppressing a redundant halo; do not restate the standard ring's color, width, or halo locally.

When an inset offset equals the outline width, use the existing `FOCUS_OUTLINE_WIDTH` constant (for example, ``outlineOffset: `-${FOCUS_OUTLINE_WIDTH}` ``) rather than repeating its pixel value. Keep distinct one-off offsets literal; do not add tokens for them. Use `boxShadow: 'none'` directly when the halo must be suppressed.

Form controls show their focus outline in keyboard navigation mode. Keep indicators visible when controls are clipped or inset, and preserve fallback indicators for external themes. See the [accessibility guide](overview/accessibility.md#keyboard-focus-indicators) for user-facing focus behavior.
