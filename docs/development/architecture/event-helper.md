# Event Helper — Delegate Event System

> **Audience:** GeoView core developers

GeoView uses a lightweight, fully typed delegate event system built on `EventHelper` static methods. There are no external event libraries — events are simple typed callback arrays managed by each class that owns them.

## Core Concepts

### EventDelegateBase

All delegate types extend this base generic:

```ts
export type EventDelegateBase<T, U, Z> = (sender: T, event: U) => Z;
```

- `T` — Sender class (the object emitting the event)
- `U` — Event payload interface (an empty base interface such as `MapBaseEvent` or `LayerBaseEvent` for events with no data; emit `{}`)
- `Z` — Return type (typically `void`)

### EventHelper Static Methods

`EventHelper` (in `packages/geoview-core/src/api/events/event-helper.ts`) provides six static methods:

```ts
// Register a callback for an event; returns the same callback reference
EventHelper.onEvent(handlersList, callback);

// Unregister a callback (accepts undefined, which is a no-op)
EventHelper.offEvent(handlersList, callback);

// Emit an event to all registered handlers; returns the handlers' return values
EventHelper.emitEvent(sender, handlersList, event);

// Register a one-shot callback; with a filter it keeps listening until the filter returns true.
// Returns the wrapper callback, which can be passed to offEvent to cancel it before it fires.
EventHelper.onceEvent(handlersList, callback, filter);

// Resolve a promise with the next event payload (passing the optional filter).
// With a timeout (ms), the handler is removed and the promise rejects when it expires.
EventHelper.onceEventPromise(handlersList, filter, timeout);

// Wait for a delegate-style event with optional synchronous fast-paths, a payload filter
// and an optional concurrent error event that rejects the promise
EventHelper.waitForEvent({ syncResolved, syncRejected, on, off, filter, onError, offError, errorFactory });
```

Public `once*` methods wrap `onceEventPromise`, and `waitFor*` methods build on `once*` methods; see [`once*` filter parameters](development/conventions/best-practices.md#_16-once-methods-must-always-accept-an-optional-filter-parameter) and [`waitFor*` methods](development/conventions/best-practices.md#_15-prefer-waitfor-methods-for-awaiting-async-conditions).

## How to Add Events to a Class

### Step 1 — Define delegate types

Define typed delegate aliases at the bottom of your file (or in a shared types file):

```ts
export type LayerNameChangedDelegate = EventDelegateBase<AbstractBaseGVLayer, LayerNameChangedEvent, void>;
export type LayerVisibleChangedDelegate = EventDelegateBase<AbstractBaseGVLayer, LayerVisibleChangedEvent, void>;
```

### Step 2 — Define event payload types

Declare payloads with `interface` and delegates with `type` ([type declaration rules](development/conventions/best-practices.md#_13-event-delegate-and-payload-type-declarations)):

```ts
/** Base interface for layer events (no fields) */
export interface LayerBaseEvent {}

export interface LayerNameChangedEvent extends LayerBaseEvent {
  /** The new layer name. */
  layerName?: string;
}

export interface LayerVisibleChangedEvent extends LayerBaseEvent {
  /** The new visibility state. */
  visible: boolean;
}
```

### Step 3 — Add private handler arrays and emit methods

```ts
export abstract class AbstractBaseGVLayer {
  /** Callback delegates for the layer name changed event. */
  #onLayerNameChangedHandlers: LayerNameChangedDelegate[] = [];

  /** Callback delegates for the visible changed event. */
  #onLayerVisibleChangedHandlers: LayerVisibleChangedDelegate[] = [];

  /**
   * Emits a layer name changed event to all handlers.
   */
  #emitLayerNameChanged(event: LayerNameChangedEvent): void {
    EventHelper.emitEvent(this, this.#onLayerNameChangedHandlers, event);
  }

  /**
   * Emits a layer visible changed event to all handlers.
   */
  #emitLayerVisibleChanged(event: LayerVisibleChangedEvent): void {
    EventHelper.emitEvent(this, this.#onLayerVisibleChangedHandlers, event);
  }
}
```

### Step 4 — Expose public on/off methods

```ts
  /**
   * Registers a layer name changed event handler.
   *
   * @param callback - The callback to be executed whenever the event is emitted
   * @returns The registered callback, which can be used to unregister the event handler later
   */
  onLayerNameChanged(callback: LayerNameChangedDelegate): LayerNameChangedDelegate {
    return EventHelper.onEvent(this.#onLayerNameChangedHandlers, callback);
  }

  /**
   * Unregisters a layer name changed event handler.
   *
   * @param callback - The callback to stop being called whenever the event is emitted
   */
  offLayerNameChanged(callback: LayerNameChangedDelegate | undefined): void {
    EventHelper.offEvent(this.#onLayerNameChangedHandlers, callback);
  }
```

When the event is awaited, also expose a `once*` method with an optional `filter` that wraps `EventHelper.onceEventPromise` (see [MapViewer Events](#mapviewer-events)).

### Step 5 — Emit when state changes

```ts
  setLayerName(name: string | undefined): void {
    this.#layerName = name;
    this.#emitLayerNameChanged({ layerName: name });
  }
```

## Real-World Examples

### MapViewer Events

For the global `cgpv.onMapInit` / `cgpv.onMapReady` registration order and `cgpv.init()` lifecycle, see [The `cgpv` Global Object](reference/api/cgpv.md#typical-usage).

`MapViewer` defines map-level events (`packages/geoview-core/src/geo/map/map-viewer.ts`):

```ts
// Payloads (in the EVENT TYPES region)
/** Base interface for map events */
export interface MapBaseEvent {}

export interface MapMoveEndEvent extends MapBaseEvent {
  /** The view center in the current map projection (not longitude/latitude, despite the property name). */
  lonlat: Coordinate;
}

// Delegate types
export type MapInitDelegate = EventDelegateBase<MapViewer, MapBaseEvent, void>;
export type MapMoveEndDelegate = EventDelegateBase<MapViewer, MapMoveEndEvent, void>;
export type MapResolutionChangedDelegate = EventDelegateBase<MapViewer, MapResolutionChangedEvent, void>;

// Private arrays
#onMapInitHandlers: MapInitDelegate[] = [];
#onMapMoveEndHandlers: MapMoveEndDelegate[] = [];

// Private emit (an event with no data emits an empty payload)
#emitMapInit(): void {
  EventHelper.emitEvent(this, this.#onMapInitHandlers, {});
}

// Public subscribe/unsubscribe
onMapInit(callback: MapInitDelegate): MapInitDelegate {
  return EventHelper.onEvent(this.#onMapInitHandlers, callback);
}
offMapInit(callback: MapInitDelegate): void {
  EventHelper.offEvent(this.#onMapInitHandlers, callback);
}

// Public one-shot promise with an optional filter
onceMapMoveEnd(filter?: (event: MapMoveEndEvent) => boolean): Promise<MapMoveEndEvent> {
  return EventHelper.onceEventPromise(this.#onMapMoveEndHandlers, filter);
}
```

### Subscribing from a Controller

Controllers subscribe to events in their `onHook()` lifecycle method and unsubscribe in `onUnhook()`, using a callback bound once in the constructor (as `MapController` and `LayerController` do for map move end):

```ts
protected override onHook(): void {
  // Subscribe to map events
  this.getMapViewer().onMapMoveEnd(this.#boundedHandleMapMoveEnd);
}

protected override onUnhook(): void {
  // Unsubscribe to prevent memory leaks
  this.getMapViewer().offMapMoveEnd(this.#boundedHandleMapMoveEnd);
}
```

### Subscribing from a React Component

Components read state through store hooks (for example `useStoreMapCenterCoordinates()`) and call controllers instead of holding the `MapViewer` ([component rule](development/conventions/best-practices.md#no-mapviewer-in-components)). A direct subscription is limited to code that already receives the viewer, such as the core `Shell` container (`mapViewer.onMapComponentAdded`) or plugin code outside React components:

```ts
useEffect(() => {
  logger.logTraceUseEffect('COMPONENT - subscribe to map move end');

  const handleMoveEnd = (sender: MapViewer, event: MapMoveEndEvent): void => {
    setCenter(event.lonlat);
  };

  mapViewer.onMapMoveEnd(handleMoveEnd);

  return () => {
    mapViewer.offMapMoveEnd(handleMoveEnd);
  };
}, [mapViewer]);
```

## Architecture Rules

1. **Only the owning class can emit events** — emit methods are `#private`. When subclasses must emit an event declared by their base class, the base class exposes a `protected` emit method (for example `emitMessage` and `emitLayerEntryRegisterInit` in `AbstractGeoViewLayer`)
2. **on/off/once methods are public** — any consumer can subscribe/unsubscribe
3. **Handler arrays are private** — stored as `#onXxxHandlers` to prevent external manipulation
4. **Always unsubscribe** — use `off*` methods in cleanup (`onUnhook()`, `useEffect` return) to prevent memory leaks
5. **Store callback references** — keep a reference to the bound callback (or the delegate returned by `on*`) so you can pass the same reference to `off*`
6. **Type safety** — delegate types enforce correct sender, payload, and return types at compile time
7. **Handler parameters** — name them `sender` and `event`, even when unused ([parameter naming](development/conventions/best-practices.md#_12-eventhelper-handler-parameter-naming))

## Naming Conventions

| Element            | Pattern                    | Example                 |
| ------------------ | -------------------------- | ----------------------- |
| Delegate type      | `{EventName}Delegate`      | `MapMoveEndDelegate`    |
| Event payload type | `{EventName}Event`         | `MapMoveEndEvent`       |
| Handler array      | `#on{EventName}Handlers`   | `#onMapMoveEndHandlers` |
| Subscribe method   | `on{EventName}`            | `onMapMoveEnd()`        |
| Unsubscribe method | `off{EventName}`           | `offMapMoveEnd()`       |
| One-shot promise   | `once{EventName}(filter?)` | `onceMapMoveEnd()`      |
| Awaitable state    | `waitFor{Condition}`       | `waitForMoveEnd()`      |
| Emit method        | `#emit{EventName}`         | `#emitMapMoveEnd()`     |

## See Also

- **[Using Zustand Store](development/architecture/using-store.md)** — Store access patterns
- **[Layer Set Architecture](development/architecture/layerset-architecture.md)** — Layer sets use this event system
- **[Controller Architecture](development/architecture/controller-architecture.md)** — Controller event subscriptions in `onHook()` / `onUnhook()`
- **[GeoView Event System](reference/events/event-system.md)** — Public event surface for applications
- **[Best Practices](development/conventions/best-practices.md)** — Coding standards
