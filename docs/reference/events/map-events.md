# Map Events

> **Full API Reference:** [MapViewer — TypeDoc](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/classes/MapViewer.html)
>
> TypeDoc is auto-generated from source code and always reflects the current event signatures, payload types, and delegate definitions.

Map events are available on the `mapViewer` instance. Register them early, for example in the `cgpv.onMapInit()` callback, so the later lifecycle events are not missed. At init, the map exists but its layers are not processed yet; see [Lifecycle Events](#lifecycle-events).

## Usage

```typescript
cgpv.onMapInit((mapViewer) => {
  // View events
  mapViewer.onMapMoveEnd((sender, event) => {
    // event.lonlat is the view center in the map projection (for example EPSG:3978 metres), not lon/lat
    console.log('Map center:', event.lonlat);
  });

  mapViewer.onMapResolutionChanged((sender, event) => {
    console.log('Zoom level:', event.zoom);
  });

  mapViewer.onMapSingleClick((sender, event) => {
    console.log('Clicked at:', event.lonlat);
  });
});

cgpv.init();
```

## Available Events

### Lifecycle Events

| Event                  | Fires When                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `onMapInit`            | Map is initialized; its configured layers are not processed yet                              |
| `onMapReady`           | Map is ready for interaction; layers are registered but may still be processing or loading   |
| `onMapReadyZoomed`     | After layers are processed and any initial zoom (`initialView.extent` or `layerIds`) is done |
| `onMapLayersProcessed` | All initial layers have been processed                                                       |
| `onMapLayersLoaded`    | All initial layers have been loaded or errored                                               |

Map readiness does not mean the layers are loaded. Use `onMapLayersLoaded`, or `await mapViewer.layer.waitForAllLayersStatus('loaded')`, which resolves immediately if the layers are already loaded. `await mapViewer.waitForMapReady()` likewise resolves immediately if the map is already ready.

### View Events

| Event                    | Fires When                                                       |
| ------------------------ | ---------------------------------------------------------------- |
| `onMapMoveEnd`           | Map finishes moving                                              |
| `onMapResolutionChanged` | View resolution (zoom) changes, including during zoom animations |
| `onMapRotation`          | Map rotation changes                                             |
| `onMapSizeChanged`       | Map size changes                                                 |
| `onMapSingleClick`       | Map is clicked                                                   |
| `onMapPointerMove`       | Mouse pointer moves over map                                     |
| `onMapPointerStop`       | Mouse pointer stops moving (debounced)                           |
| `onMapMouseEnter`        | Mouse pointer enters the map                                     |
| `onMapMouseLeave`        | Mouse pointer leaves the map                                     |
| `onMapKeyboardEvent`     | A key is pressed while focus is inside the map viewer            |

Click, pointer, and mouse enter/leave events are emitted only while the map is dynamic.

### State Events

| Event                          | Fires When                                        |
| ------------------------------ | ------------------------------------------------- |
| `onMapProjectionChangeStarted` | Projection change starts, before the view changes |
| `onMapProjectionChanged`       | Projection is changed                             |
| `onMapLanguageChanged`         | Display language is changed                       |
| `onMapInteractionChanged`      | Map interaction is set to `dynamic` or `static`   |

### Component Events

| Event                   | Fires When               |
| ----------------------- | ------------------------ |
| `onMapComponentAdded`   | Map component is added   |
| `onMapComponentRemoved` | Map component is removed |

### Sub-Object Events

Some events live on sub-objects of `mapViewer`, not on `mapViewer` directly:

```typescript
// Basemap events — on mapViewer.basemap
mapViewer.basemap.onBasemapChanged((sender, event) => {
  console.log('Basemap changed:', event.basemap);
});

mapViewer.basemap.onBasemapError((sender, event) => {
  console.log('Basemap error:', event);
});
```

| Object              | Event              | Fires When            |
| ------------------- | ------------------ | --------------------- |
| `mapViewer.basemap` | `onBasemapChanged` | Basemap is changed    |
| `mapViewer.basemap` | `onBasemapError`   | Basemap fails to load |

> **Note:** Layer events (`onLayerCreated`, `onLayerStatusChanged`, etc.) are on `mapViewer.layer` — see [Layer Events](reference/events/layer-events.md).

## Best Practices

- **Register events early**, for example in the `cgpv.onMapInit()` callback — the `mapViewer` exists then, but its layers are not processed yet; wait for `onMapLayersLoaded` before relying on layer results
- **Performance**: Events like `onMapPointerMove` and `onMapResolutionChanged` fire frequently — keep handlers lightweight
- **Cleanup**: Use `offEventName()` to remove handlers when no longer needed (automatic on map destroy)
- **Deregistration**: Every `on*` method returns the registered callback; pass it to the matching `off*` method

## See Also

- **[Layer Events](reference/events/layer-events.md)** — Layer lifecycle and property change events
- **[Event System Overview](reference/events/event-system.md)** — How the delegate event pattern works
- **[Creating Events](development/how-to/event-creation.md)** — How to add new events
