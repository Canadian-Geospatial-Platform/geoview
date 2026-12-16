# GeoView Events

## Event System Overview

- **[Event System](app/events/event-system.md)** — Shared subscription contract and links to the event catalogs
- **[Controllers](app/events/controllers.md)** — Choosing a public API for actions; internal controller architecture is linked separately
- **[Event Creation](development/how-to/event-creation.md)** — Core contributor entry point for adding a `LayerApi` event

## Event Types

- **[Map Events](app/events/map-events.md)** — Map lifecycle, view, state, and component events
- **[Layer Events](app/events/layer-events.md)** — Layer API and individual GV layer events
- **[Layer Set Events](app/events/layerset-events.md)** — Layer registration, legend and feature query events

## Related Documentation

- [API Reference](app/api/api.md) — Main API entry points
- [Controller Architecture](development/architecture/controller-architecture.md) — Developer guide for controller patterns
- [Event Helper](development/architecture/event-helper.md) — Delegate event system implementation
