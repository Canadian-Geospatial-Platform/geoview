# GeoView Event System

GeoView events let applications respond to map, layer, and query changes. Use the public event methods to subscribe; use the corresponding `off...` method to remove a subscription.

## Event Contract

Event callbacks receive `(sender, event)`: `sender` is the object emitting the event, and `event` contains its event-specific data. Events are exposed by different objects:

- `mapViewer` for map events
- `mapViewer.layer` for `LayerApi` events across layers
- A GV layer instance for changes to that layer
- A layer set (`mapViewer.controllers.layerSetController.*LayerSet`) for layer registration and query events

Keep the callback reference so it can be passed to the matching `off...` method during cleanup. Map lifecycle and event registration timing are described in [Map Events](reference/events/map-events.md).

## Event Catalogs

- [Map Events](reference/events/map-events.md) — map lifecycle, view, state, and component events
- [Layer Events](reference/events/layer-events.md) — layer API and individual GV layer events
- [Layer Set Events](reference/events/layerset-events.md) — layer registration, legend and feature query events

For core event implementation and delegate conventions, see [Event Helper](development/architecture/event-helper.md) and [event declaration best practices](development/conventions/best-practices.md#_13-event-delegate-and-payload-type-declarations).
