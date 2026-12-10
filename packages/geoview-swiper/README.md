# geoview-swiper

## Overview

The Swiper package adds a draggable bar to the map that compares layers side by side. Each layer that participates in the swiper is visible on one side of the bar only, so moving the bar reveals or hides it over the rest of the map.

Features:

- Vertical bar (layers revealed on the left or right) or horizontal bar (layers revealed above or below)
- A visible side for each layer, so layers can be shown on opposite sides of the bar
- Optional interactive mode, where users choose the swiper layers and their sides from the layer settings
- Mouse and keyboard support; the bar is exposed to assistive technologies as a slider with English and French labels

The package is based on the following samples:

- https://viglino.github.io/ol-ext/examples/control/map.control.swipe.html
- https://openlayers.org/en/latest/examples/layer-swipe.html

## Loading

The package id is `swiper`. See [Loading Packages](../../docs/app/packages/README.md#loading-packages) for where to add it in the map configuration.

## Configuration

The package uses the first configuration it finds:

1. **Recommended:** Set `"corePackagesConfig": [{ "swiper": { ... } }]` in the map configuration.
2. **File fallback:** Without a `swiper` entry, a map loaded with `data-config-url` checks for `<map-config-name>-swiper.json` beside the map configuration (for example, `my-map-swiper.json` beside `my-map.json`).
3. The default configuration, [default-config-swiper.json](./default-config-swiper.json).

The selected object replaces the default configuration; it is not merged with it, so always include the required `orientation` and `layers` properties. The object is validated against [schema.json](./schema.json) and validation errors are only logged in the browser console. See [Package Configuration](../../docs/app/config/configuration-reference.md#package-configuration) for general details.

## Properties

| Property                          | Type                                    | Default      | Description                                                                                                                                                                                                       |
| --------------------------------- | --------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orientation` **required**        | `"vertical"` or `"horizontal"`          | `"vertical"` | Orientation of the swiper bar.                                                                                                                                                                                    |
| `layers` **required**             | array of objects                        | —            | Layers participating in the swiper. Use an empty array to start without any layer.                                                                                                                                |
| `layers[].layerPath` **required** | string                                  | —            | [Layer path](../../docs/programming/terminology.md) of a layer or layer group. The swiper applies to every visible layer whose path contains this value, so a group path also applies to the layers in the group. |
| `layers[].side` **required**      | `"left"`, `"right"`, `"up"` or `"down"` | `"left"`     | Side of the bar on which the layer is visible. Use `"left"` or `"right"` with a vertical bar and `"up"` or `"down"` with a horizontal bar.                                                                        |
| `interactive`                     | boolean                                 | `false`      | When `true`, users can add or remove swiper layers and choose their visible side in the layer settings panel. When `false`, the swiper stays as configured.                                                       |
| `version`                         | string                                  | —            | Version of the configuration schema. The only accepted value is `"1.1"`.                                                                                                                                          |

## Examples

Replace the layer paths below with layer paths from your own map configuration.

### Minimal

A vertical bar with one layer visible on the left side:

```json
{
  "corePackagesConfig": [
    {
      "swiper": {
        "orientation": "vertical",
        "layers": [{ "layerPath": "myLayerId/sublayer", "side": "left" }]
      }
    }
  ]
}
```

### Complete

A horizontal bar with one layer visible above the bar and another below it. Users can change the swiper layers from the layer settings:

```json
{
  "corePackagesConfig": [
    {
      "swiper": {
        "orientation": "horizontal",
        "interactive": true,
        "layers": [
          { "layerPath": "myFirstLayerId/sublayer", "side": "up" },
          { "layerPath": "mySecondLayerId", "side": "down" }
        ],
        "version": "1.1"
      }
    }
  ]
}
```

## API

### Plugin methods

Get the plugin from the map viewer with `cgpv.api.getMapViewer('<mapId>').plugins['swiper']`:

| Method                               | Description                                                                                                                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `activateForLayer(layerPath, side?)` | Adds a layer to the swiper. `side` defaults to `left` for a vertical bar and `up` for a horizontal bar. When the layer is already in the swiper, its side is updated without a duplicate. |
| `deActivateForLayer(layerPath)`      | Removes a layer from the swiper.                                                                                                                                                          |
| `setLayerSide(layerPath, side)`      | Changes the visible side of a layer already in the swiper.                                                                                                                                |
| `deActivateAll()`                    | Removes all layers from the swiper.                                                                                                                                                       |
| `setOrientation(orientation)`        | Sets the bar orientation to `vertical` or `horizontal`.                                                                                                                                   |

`activateForLayer` and `deActivateForLayer` require a layer path that exists on the map; otherwise the error is logged in the browser console.

```typescript
const swiper = cgpv.api.getMapViewer('map1').plugins['swiper'];
swiper.activateForLayer('myLayerId/sublayer', 'right');
swiper.setLayerSide('myLayerId/sublayer', 'left');
swiper.deActivateForLayer('myLayerId/sublayer');
```

### Swiper controller

For bulk or advanced operations, such as replacing all layers with `setLayers()`, turning interactive mode on or off with `setInteractive()`, or moving the bar with `setSwiperPosition()` (0 to 100), use `mapViewer.controllers.swiperController`. The controller exists only when the swiper package is configured for the map. See [Swiper Plugin](../../docs/app/events/controllers.md#swiper-plugin) for examples and the [SwiperController TypeDoc reference](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/SwiperController.html) for every method.

The package has no package-specific events.

## Notes

- The bar is displayed only when at least one layer participates in the swiper.
- `layerPath` matching uses "contains": a value such as `myLayer` also matches `myLayer2/sublayer`. Use complete layer paths to avoid matching other layers.
- A side that does not match the orientation (for example, `"up"` with a vertical bar) displays the layer on the left side of a vertical bar or above a horizontal bar.
- Feature information queries (Details and hover) skip the hidden part of a swiped layer, and hover queries are not triggered when the pointer is on the bar.
- When `interactive` is `true`, each layer's settings in the Layers panel include a **Swiper** section with a **Use with swiper bar** switch. When the switch is on, a **Visible side** select list appears; it shows Left and Right for a vertical bar and Up and Down for a horizontal bar.
- When a map configuration is created from the current map state, the `swiper` entry of `corePackagesConfig` receives the current `orientation`, `interactive` and `layers` values.
- When [keyboard navigation mode](../../docs/app/accessibility.md#keyboard-navigation-mode) is active and the bar has focus, each arrow key press moves the bar 10 pixels.
