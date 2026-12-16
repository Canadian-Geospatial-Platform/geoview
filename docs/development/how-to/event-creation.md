# Adding a Layer API Event

This page is an entry point for core contributors adding an event to GeoView's `LayerApi`. Event implementation details—including delegate and payload types, handler registration, emission, cleanup, and naming—are maintained in the [Event Helper guide](development/architecture/event-helper.md).

Follow the [event delegate and payload type conventions](development/conventions/best-practices.md#_13-event-delegate-and-payload-type-declarations) when declaring a new event. For the existing public event surface, see [Layer Events](reference/events/layer-events.md).

Adding a `LayerApi` event is a core code change; it is not a mechanism for applications or plugins to add arbitrary events to GeoView.
