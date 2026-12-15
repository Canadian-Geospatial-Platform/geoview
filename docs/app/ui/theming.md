# HOW TO USE THEMING TO STYLE A COMPONENT

GeoView display themes seed the MUI palette from
[`IGeoViewColors`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/ui/style/types.ts).
`default.ts` provides the defaults; each display theme inherits or overrides them.

| Colour name    | Type                    | Description                                                                                  |
| -------------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| white          | `string`                | White constant (`#FFFFFF`)                                                                   |
| bgColor        | `GeoViewColorClass`     | Source for generated backgrounds and surface roles                                           |
| textColor      | `GeoViewColorClass`     | Source for the semantic MUI text palette                                                     |
| primary        | `GeoViewColorClass`     | Source for the semantic MUI primary palette                                                  |
| secondary      | `GeoViewColorClass`     | Source for the semantic MUI secondary palette                                                |
| success        | `GeoViewColorClass`     | Source for the semantic MUI success palette                                                  |
| error          | `GeoViewColorClass`     | Source for the semantic MUI error palette                                                    |
| warning        | `GeoViewColorClass`     | Source for the semantic MUI warning palette                                                  |
| info           | `GeoViewColorClass`     | Source for the semantic MUI info palette                                                     |
| grey           | `GeoViewColorClass`     | GeoView grey ramp for map rendering and palette generation                                   |
| mapArtwork?    | `IGeoViewMapArtwork`    | Role-named viewer map-artwork colours; defaults preserve existing output                     |
| focusIndicator | `IGeoViewFocusIndicator` | Keyboard focus outline and halo colours                                                     |

## Semantic severity colours

GeoView uses one AA-safe main colour for each semantic severity. These values are shared by
`geo.ca`, `canada.ca`, `light`, and `dark`; mode-specific `light` and `dark` shades are derived by
MUI from `main` using `tonalOffset: 0.2`. All four roles use white `contrastText` (badges, contained
buttons), and MUI's default filled Alerts, including snackbars, also choose white text on these colours.

| Severity | Main colour                     | White contrast | Purpose and rationale                                                     |
| -------- | ------------------------------- | -------------- | -------------------------------------------------------------------------- |
| error    | `#d32f2f`                       | 4.98:1         | MUI default red                                                            |
| success  | `#2e7d32`                       | 5.13:1         | MUI default green                                                          |
| info     | `lightBlue[800]` (`#0277bd`)    | 4.80:1         | Informational blue, distinct from success green                            |
| warning  | `#b45309`                       | 5.02:1         | Tailwind amber-700; AA contrast without making the warning hue read as red |

The warning colour replaces the brighter MUI orange, which does not provide AA contrast with white
text. Keep these roles distinct: informational messages use blue, while success messages remain
green.

### What is GeoViewColorClass?

`GeoViewColorClass` takes a source colour and provides shades and manipulation methods for map
rendering and palette generation. Ordinary UI components should use semantic MUI palette roles
instead of selecting a ramp shade directly.

For example, a map renderer can use the background source colour 20% darker:
`theme.palette.geoViewColor.bgColor.dark[200]`

To get a map-rendering shade 70% lighter:
`theme.palette.geoViewColor.bgColor.light[700]`

For a 55% lighter colour with 0.3 opacity, use `lighten`:
`theme.palette.geoViewColor.bgColor.lighten(0.55, 0.3)`
The class also has `.darken(coefficient, opacity)` for darker map-rendering colours.

## Accessing GeoViewColors in the application

- GeoView source colours are part of the theme palette at `theme.palette.geoViewColor`. Use them
  for map rendering and palette generation; ordinary UI styles use semantic MUI roles such as
  `theme.palette.primary.main`, `theme.palette.text.primary`, and `theme.palette.background.paper`.
- Map renderers can access a source colour with `.main`, or a ramp shade with `.dark[50...950]` or
  `.light[50...950]` (increments of 50).
- `geoViewColor.mapArtwork` groups the click marker, crosshair, north arrow, overview map, and
  swiper colours by role. Its defaults preserve the existing artwork, and the map-export path uses
  those defaults when no GeoView palette extension is present.

MUI semantic palette roles are generated from the selected GeoView colours and adapt to the theme's
light or dark mode. Use `primary.contrastText` for content on a primary-coloured surface. GeoView
also defines `surface.low` and `surface.high` for depth levels, `inverseContent` for deliberately
contrast-reversed surfaces, and `layerVisibility` for legend visibility markers.

Layer status rows use `lighten(palette[severity].light, 0.9)` in light themes and the gentler
`darken(palette[severity].light, 0.6)` in dark mode to avoid near-black rows. Status text stays
neutral; registered rows share the info busy tint.

GeoView also adds these palette extensions:

| Extension | Contents and purpose |
| --------- | -------------------- |
| `severityGraphic` | Contrast-adjusted severity graphics, especially on dark surfaces |
| `tableRows` | Shared base, stripe, and hover colours for Details and Data Table |
| `searchHighlight` | Match/current-match background and text pairs, independent of warning |

These specialized roles are optional for reusable components that may receive a plain external MUI
theme; shared resolvers provide fallbacks. See the
[styling rules](../../programming/styling-best-practices.md#palette-extension-getters) for how
components consume the extensions.

## Typography

Use the owning map's typography variants for text sizes: `<Typography variant="body2">` for text,
or `theme.typography.body2.fontSize` for size-only styling. Icons use named MUI sizes such as
`fontSize="small"`, not literal sizes.

Use the theme's `fontWeightLight`, `fontWeightRegular`, `fontWeightMedium`, and `fontWeightBold`
tokens for component weights. All headings from h1 through h6 are bold. Integrators should note
that h6 changed from regular to bold.

Display themes can override a variant with a scale key, for example
`scaleOverrides: { h3: 'xxl' }`. Available keys are `xs`, `sm`, `default`, `md`, `lg`, `xl`, `xxl`
and `display`; the theme generator converts them with calibrated `pxToRem`.

| Deprecated API                                              | Replacement                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| `palette.geoViewFontSize`                                   | `theme.typography.<variant>.fontSize`                                     |
| Generated multiplier keys such as `geoViewFontSize['1.2x']` | A typography variant; display themes customize it through scale keys      |
| `control` typography variant                                | An appropriate standard MUI variant or GeoView `label`                    |
| Custom-legend numeric `fontSize`                            | Named `fontSizeStep`, for example `"lg"` instead of `20`                  |
| Static `geoViewFontSizes` export                            | The owning map's `theme.typography.<variant>.fontSize`                    |
| Static `cgpvTheme` export                                   | The owning map's theme via `useTheme()`, or `getTheme(mode)` to build one |

The first four APIs are deprecated and removed in the next breaking release.
The static `geoViewFontSizes` and `cgpvTheme` exports are deprecated and removed in a future breaking release.
See the [styling rules](../../programming/styling-best-practices.md#typography)
and [host-page font-size timing](../config/create-map.md#host-page-font-size).

## Customizing An Existing Theme

The system currently has 4 themes: `dark`, `light`, `geo.ca`, and `canada.ca`. The selected theme
determines both its GeoView colors and MUI palette mode: `dark` uses dark mode; `light`, `geo.ca`,
and `canada.ca` use light mode. Theme definitions are in the
[style folder](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages/geoview-core/src/ui/style).

The `canada.ca` theme uses Government of Canada-inspired colours with `#26374a` as the main colour
and a Helvetica font stack. The default theme remains `geo.ca`.

Themes define GeoView colors, which are used to generate the semantic MUI palette. Below is an
example of the dark theme colors.

```ts
export  const  darkThemeColors:  IGeoViewColors  = {
	...defaultGeoViewColors,
	bgColor:  new  GeoViewColorClass('#3C3E42', true),
	primary:  new  GeoViewColorClass('#8ec4fa'),
	textColor:  new  GeoViewColorClass('#ffffff'),
};
```

Notice that dark theme inherits some properties from the default and overrides with darker colors.
To modify these theme we can basically add more overrides to colors until to archive the desired color combination.
