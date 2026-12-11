# GeoView Event System

GeoView events let applications respond to map, layer, and query changes. Use the public event methods to subscribe; use the corresponding `off...` method to remove a subscription.

## Event Contract

Event callbacks receive `(sender, event)`: `sender` is the object emitting the event, and `event` contains its event-specific data. Events are exposed by different objects:

- `mapViewer` for map events
- `mapViewer.layer` for `LayerApi` events across layers
- A GV layer instance for changes to that layer
- A layer set for query and result-set changes

Keep the callback reference so it can be passed to the matching `off...` method during cleanup. Map lifecycle and event registration timing are described in [Map Events](./map-events.md).

## Event Catalogs

- [Map Events](./map-events.md) — map lifecycle, view, state, and component events
- [Layer Events](./layer-events.md) — layer API and individual GV layer events
- [Layer Set Events](./layerset-events.md) — layer set updates and query completion

For core event implementation and delegate conventions, see [Event Helper](programming/event-helper.md) and [event declaration best practices](programming/best-practices.md#13--event-delegate-and-payload-type-declarations).
