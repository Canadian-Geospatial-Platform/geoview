# geoview-about-panel

## Overview

The About Panel package adds an app-bar panel that tells users about the map or application: documentation, data sources, credits, project details or terms of use. The content comes from a Markdown document, from Markdown strings in the configuration, or from a simple layout with a title, logo, description and link.

Features:

- Markdown rendering with [markdown-to-jsx](https://github.com/quantizor/markdown-to-jsx), from a document or from strings in the configuration
- A simple layout with a title, logo, description and link
- A custom panel title and a custom icon for the app-bar button
- Links that open in a new tab and announce it to screen readers

### Content options

The panel displays one content option, chosen in this order:

1. **Markdown document** (`mdPath`): the document is fetched and rendered. The other content properties are ignored.
2. **Markdown strings** (`mdContent`): each string is rendered as a separate section. Used when `mdPath` is not set and the array is not empty.
3. **Simple content** (`title`, `logoPath`, `description`, `link`): each property that is set is displayed, in that order. When none is set, the panel is empty.

## Loading

The package id is `about-panel`. See [Loading Packages](../../docs/guide/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "about-panel": { ... } }]` in the map configuration.
2. **File fallback:** Without an `about-panel` entry, a map loaded with `data-config-url` checks for `<map-config-name>-about-panel.json` beside the map configuration (for example, `my-map-about-panel.json` beside `my-map.json`).
3. The default configuration, [default-config-about-panel.json](./default-config-about-panel.json).

The selected object replaces the default configuration; it is not merged with it. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console. See [Package Configuration](../../docs/guide/config/configuration-reference.md#package-configuration) for general details.

The default configuration opens the panel when the map loads and only displays the placeholder text "A description about the page.", so always provide your own configuration.

## Properties

All properties are optional.

| Property      | Type             | Default | Description                                                                                                                                                      |
| ------------- | ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isOpen`      | boolean          | `false` | Opens the panel when the map loads.                                                                                                                              |
| `aboutTitle`  | string           | —       | Panel title, also used as the accessible name of the app-bar button. When omitted, the panel uses the translated title "About" (English) or "À propos" (French). |
| `iconPath`    | string           | —       | Path or URL of an image used as the icon of the app-bar button and panel header, displayed at 24 × 24 pixels. When omitted, the default globe icon is used.      |
| `mdPath`      | string           | —       | Path or URL of a Markdown document to display. Takes precedence over all other content properties.                                                               |
| `mdContent`   | array of strings | —       | Markdown strings, each rendered as a separate section. Used when `mdPath` is not set.                                                                            |
| `title`       | string           | —       | Title of the simple content. Also used as the alternative text of the logo.                                                                                      |
| `logoPath`    | string           | —       | Path or URL of a logo image displayed under the title. The image is scaled down to the panel width.                                                              |
| `description` | string           | —       | Description text of the simple content.                                                                                                                          |
| `link`        | string           | —       | URL displayed as a link under the description, with the URL as link text. The link opens in a new tab.                                                           |
| `version`     | string           | `"1.0"` | Version of the configuration schema. The only accepted value is `"1.0"`.                                                                                         |

Relative paths in `iconPath`, `mdPath`, `logoPath` and in Markdown images or links are resolved by the browser from the HTML page that hosts the map, not from the map configuration or the Markdown document.

## Examples

The paths below are relative to the GeoView demo pages, which are served from [packages/geoview-core/public](../geoview-core/public/). Replace them with paths from your own site.

### Minimal

Simple content with only a title:

```json
{
  "corePackagesConfig": [
    {
      "about-panel": {
        "title": "About This Map"
      }
    }
  ]
}
```

### Complete

An open panel with a custom title and icon, and every simple content property:

```json
{
  "corePackagesConfig": [
    {
      "about-panel": {
        "isOpen": true,
        "aboutTitle": "About Atlas of Canada",
        "iconPath": "./img/canada-icon.png",
        "title": "Atlas of Canada",
        "logoPath": "./img/atlas_banner.png",
        "description": "The Atlas of Canada provides interactive and static maps of Canada, from past to present. Find, explore and download a variety of maps and discover other sources of Canadian geographic information.",
        "link": "https://natural-resources.canada.ca/maps-tools-publications/maps/atlas-canada",
        "version": "1.0"
      }
    }
  ]
}
```

### Markdown document

Displays [about-sample.md](../geoview-core/public/configs/md/about-sample.md):

```json
{
  "corePackagesConfig": [
    {
      "about-panel": {
        "isOpen": true,
        "aboutTitle": "About Atlas of Canada",
        "iconPath": "./img/canada-icon.png",
        "mdPath": "./configs/md/about-sample.md"
      }
    }
  ]
}
```

### Markdown strings

Each string becomes a section. In JSON strings, use `\n` for line breaks:

```json
{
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

## Notes

- Markdown content supports standard syntax, including headings (`# H1`, `## H2`), emphasis (`**bold**`, `*italic*`), links (`[text](url)`), images (`![alt](path)`), lists (`- item`, `1. item`), inline code and code blocks. Markdown links open in a new tab, and images are scaled down to the panel width.
- The Markdown document is requested once, when the map creates the panel, not each time the panel opens. The panel shows "Loading..." until the document arrives, and "Failed to load content:" followed by the error when the request fails or the document is empty. A document on another domain must allow cross-origin requests (CORS).
- The configured text and Markdown are displayed as written, whatever the map language. Only the default panel title and the package messages are translated.
- The panel uses the standard app-bar panel, including its keyboard and focus handling. The accessibility of the configured content, such as alternative text for Markdown images, is the responsibility of the map author. Known accessibility review findings are listed under "016 - About Panel" in the [WCAG review explanations](../../docs/testing/accessibility-review.md).
- The package has no package-specific API or events. To remove the package from a map, use the core plugin API: `cgpv.api.plugin.removePlugin('about-panel', 'mapId')`.
- Try the package in the demos navigator with the [simple content](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html?config=./configs/navigator/demos/18-package-about-panel.json), [Markdown document](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html?config=./configs/navigator/demos/18-package-about-panel-md.json) and [Markdown strings](https://canadian-geospatial-platform.github.io/geoview/public/demos-navigator.html?config=./configs/navigator/demos/18-package-about-panel-md-strings.json) configurations.
