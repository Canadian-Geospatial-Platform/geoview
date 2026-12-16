# Controller Architecture

> **Audience:** Core developers contributing to GeoView
>
> **Note:** The controller pattern supersedes the former event processor architecture as the primary state coordination layer.

This document explains the internal architecture of Controllers, how they integrate with Domains and the Zustand store, and how to create custom controllers.

## Architecture Overview

### The Controller Paradigm

GeoView uses a layered architecture where **Controllers** coordinate UI actions, domain operations, domain/map events, and Zustand store updates:

```text
UI --calls--> Controller --operates on--> Domain
                  |
                  +--subscribes to--> Domain / MapViewer events
                  |                        |
                  |                 handlers run on emission
                  |                        |
                  +<-----------------------+
                  |
                  +--updates--> Store --read via hooks/getters by--> UI
```

The subscription arrow describes wiring performed by the controller, not a call from the domain to the controller. Domains emit events without knowing their subscribers; controller-owned handlers react to those events and update the store. Domains never call controllers or access the Zustand store.

### Three-Layer System

```text
┌─────────────────────────────────┐
│         UI Components           │  React — reads store via hooks, calls controllers for actions
├─────────────────────────────────┤
│          Controllers            │  Coordination — listens to domain/map events, updates store
├─────────────────────────────────┤
│       Domains / MapViewer       │  Business logic — layer management, UI domain, map events
├─────────────────────────────────┤
│         Zustand Store           │  State — single source of truth for UI rendering
└─────────────────────────────────┘
```

### Design Principles

1. **UI components** should:
   - Read state values directly from store hooks (`useStoreMapZoom()`, `useStoreLayerSelectedLayerPath()`)
   - Access controllers via `useControllers()` hook to trigger actions
   - Never import Domains or store setter functions directly

2. **Controllers** should:
   - Subscribe to Domain events and MapViewer events in `onHook()`
   - Perform actions on the domain
   - Update the store via store helper functions (e.g., `setStoreUIActiveFooterBarTab()`) (at the moment the controllers also act as a store state adaptor)
   - Delegate to other controllers via `getControllersRegistry()`
   - Clean up subscriptions in `onUnhook()`

3. **Domains** should:
   - Own the business logic (layer registration, language management, etc.)
   - Emit events when state changes (e.g., `onLayerEntryConfigRegistered`, `onLayerOpacityChanged`)
   - Have no knowledge of the store or controllers

4. **Store state files** should:
   - Define the state interface (`IMapState`, `ILayerState`, etc.)
   - Export React hooks for component consumption (`useStoreMapRotation()`)
   - Export store getter functions for non-component code (`getStoreMapRotation(mapId)`)
   - Define store adaptor functions to update the store via store actions
   - Define `actions` (setter functions that update state via `set()`)

### Why This Pattern?

**Compared to the old Event Processor pattern:**

```typescript
// ❌ Old: Event Processor (removed — static singleton, store reference in base class)
// MapEventProcessor.setZoom("mapId", 10);

// ✅ New: Controller (instance with injected dependencies)
controllers.mapController.zoomMap(10);

// ✅ New: Direct store update from within a controller
setStoreUIActiveFooterBarTab(this.getMapId(), tab);
```

## Base Classes

### AbstractController

The minimal base class providing the hook/unhook lifecycle:

```typescript
export class AbstractController {
  hook(): void {
    this.onHook();
  }

  unhook(): void {
    this.onUnhook();
  }

  protected onHook(): void {
    // Override in subclasses to attach subscriptions
  }

  protected onUnhook(): void {
    // Override in subclasses to clean up subscriptions
  }
}
```

### AbstractMapViewerController

Extends `AbstractController` with MapViewer access — the base class for all framework controllers:

```typescript
export class AbstractMapViewerController extends AbstractController {
  #mapViewer: MapViewer;
  #controllerRegistry: ControllerRegistry;

  constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super();
    this.#mapViewer = mapViewer;
    this.#controllerRegistry = controllerRegistry;
  }

  getMapViewer(): MapViewer {
    return this.#mapViewer;
  }

  getMapId(): string {
    return this.getMapViewer().mapId;
  }

  getControllersRegistry(): ControllerRegistry {
    return this.#controllerRegistry;
  }
}
```

**Key helpers (public):**

- `getMapViewer()` — access the map, emit events
- `getMapId()` — get the map identifier for store access
- `getControllersRegistry()` — access sibling controllers for cross-controller coordination
- `getBasemapApi()` / `getGeometryApi()` — shortcuts to the map viewer's basemap and geometry APIs
- `performMapClickAction(coordinates, abortSignal?, clickOrigin?)` — sets the click coordinates through `MapController` and queries layers through `LayerSetController.queryAtLonLat()`

**Static helpers:** `AbstractMapViewerController.generateOrderedLayerPaths(geoviewLayerConfig)` (public) builds the ordered layer paths of a layer config, and `isToolButtonFocusable(mapId)` (protected) checks whether focus can return from the map to a tool button.

## Controller Registry

The `ControllerRegistry` instantiates, owns, and manages all controllers for a map instance:

```typescript
export class ControllerRegistry {
  // Always-present controllers
  readonly uiController: UIController;
  readonly mapController: MapController;
  readonly layerController: LayerController;
  readonly layerCreatorController: LayerCreatorController;
  readonly pluginController: PluginController;
  readonly detailsController: DetailsController;
  readonly dataTableController: DataTableController;
  readonly layerSetController: LayerSetController;

  // Plugin-conditional controllers
  readonly swiperController?: SwiperController;
  readonly drawerController?: DrawerController;
  readonly timeSliderController?: TimeSliderController;
  readonly geoChartController?: GeoChartController;
  readonly filterPanelController?: FilterPanelController;
  readonly stacBrowserController?: StacBrowserController;

  readonly allControllers: AbstractController[] = [];

  constructor(
    mapViewer: MapViewer,
    uiDomain: UIDomain,
    layerDomain: LayerDomain,
  ) {
    // Always-present controllers
    this.uiController = new UIController(mapViewer, this, uiDomain);
    this.mapController = new MapController(mapViewer, this);
    this.layerController = new LayerController(
      mapViewer,
      this,
      layerDomain,
      uiDomain,
    );
    this.layerCreatorController = new LayerCreatorController(
      mapViewer,
      this,
      uiDomain,
      layerDomain,
    );
    this.pluginController = new PluginController(mapViewer, this);
    this.detailsController = new DetailsController(mapViewer, this);
    this.dataTableController = new DataTableController(mapViewer, this);
    this.layerSetController = new LayerSetController(
      mapViewer,
      this,
      layerDomain,
    );

    // Plugin-conditional controllers
    if (hasSwiperPlugin(getGeoViewStore(mapViewer.mapId))) {
      this.swiperController = new SwiperController(mapViewer, this);
    }
    if (hasDrawerPlugin(getGeoViewStore(mapViewer.mapId))) {
      this.drawerController = new DrawerController(mapViewer, this, uiDomain);
    }
    // ... same pattern for timeSliderController, geoChartController,
    // filterPanelController and stacBrowserController

    // Register for lifecycle management
    this.allControllers.push(
      this.uiController,
      this.mapController,
      this.detailsController,
      this.dataTableController,
      this.layerController,
      this.layerCreatorController,
      this.layerSetController,
      this.pluginController,
    );
    if (this.swiperController) this.allControllers.push(this.swiperController);
    if (this.drawerController) this.allControllers.push(this.drawerController);
    // ... same pattern for the other plugin-conditional controllers

    // The registry hooks its own controllers
    this.hookControllers();
  }

  hookControllers(): void {
    this.allControllers.forEach((controller) => controller.hook());
  }

  unhookControllers(): void {
    this.allControllers.forEach((controller) => controller.unhook());
  }
}
```

### Plugin-conditional controllers

The registry creates a plugin-conditional controller only when the map configuration includes its plugin. The `has*Plugin()` checks live in `core/stores/stores-managers.ts`:

| Controller              | Created when the map configuration includes |
| ----------------------- | ------------------------------------------- |
| `swiperController`      | `'swiper'` in `corePackages`                |
| `drawerController`      | `'drawer'` in `navBar`                      |
| `timeSliderController`  | `'time-slider'` in `footerBar.tabs.core`    |
| `geoChartController`    | `'geochart'` in `footerBar.tabs.core`       |
| `filterPanelController` | `'filter-panel'` in `appBar.tabs.core`      |
| `stacBrowserController` | `'stac-browser'` in `appBar.tabs.core`      |

Code that runs without the plugin must treat these properties as optional (for example, `this.getControllersRegistry().timeSliderController?.checkInitTimeSliderLayerAndApplyFilters(...)`).

### Initialization Sequence

Controllers are created and hooked during `MapViewer` construction. `MapViewer` only creates the registry; the `ControllerRegistry` constructor calls `hookControllers()` itself:

```typescript
// In MapViewer constructor
this.#uiDomain = new UIDomain(
  i18instance,
  mapFeaturesConfig.displayLanguage ?? 'en',
  mapFeaturesConfig.theme ?? 'geo.ca',
  mapFeaturesConfig.globalSettings?.displayDateMode ?? 'long',
  'local',
);
this.#layerDomain = new LayerDomain();

// Create all controllers (the registry hooks them in its constructor)
this.controllers = new ControllerRegistry(
  this,
  this.#uiDomain,
  this.#layerDomain,
);
```

### Cleanup

On map destruction, `unhookControllers()` is called to detach all subscriptions:

```typescript
// In MapViewer cleanup
this.controllers.unhookControllers();
```

### React Access

Components access controllers through `ControllerContext` and individual hooks:

```typescript
// In controller-manager.ts
export const ControllerContext = createContext<ControllerRegistry | null>(null);

export function useControllers(): ControllerRegistry {
  const ctx = useContext(ControllerContext);
  if (!ctx)
    throw new Error(
      'useControllers must be used inside ControllerContext.Provider',
    );
  return ctx;
}
```

```typescript
// In use-controllers.ts — individual hooks for each controller
import { useControllers } from '@/core/controllers/base/controller-manager';

export function useMapController(): MapController {
  return useControllers().mapController;
}
export function useLayerController(): LayerController {
  return useControllers().layerController;
}
// ... one hook per controller
```

```typescript
import {
  useLayerController,
  useUIController,
} from '@/core/controllers/use-controllers';

// In a React component — prefer individual hooks
const layerController = useLayerController();
const uiController = useUIController();
uiController.setActiveFooterBarTab('layers');
```

Hooks for [plugin-conditional controllers](#plugin-conditional-controllers) (`useSwiperController()`, `useDrawerController()`, `useTimeSliderController()`, `useGeoChartController()`, `useFilterPanelController()`, `useStacBrowserController()`) throw when the plugin is not configured. Use them only in components that the plugin renders. Shared components that can render without the plugin use the `use*ControllerIfExists()` variant, which returns `undefined` instead:

```typescript
const timeSliderController = useTimeSliderControllerIfExists();
timeSliderController?.updateTimeSliderValues(layerPath, values);
```

## Creating Custom Controllers

### Pattern 1: Domain-Driven Controller

For controllers that react to domain events and propagate changes to the store.

```typescript
import { AbstractMapViewerController } from '@/core/controllers/base/abstract-map-viewer-controller';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import type { MapViewer } from '@/geo/map/map-viewer';
import type {
  CustomDomain,
  DomainValueChangedDelegate,
  DomainValueChangedEvent,
} from '@/core/domains/custom-domain';

export class CustomController extends AbstractMapViewerController {
  /** The custom domain instance associated with this controller */
  #customDomain: CustomDomain;

  /** The bounded reference to the handle value changed */
  #boundedHandleValueChanged: DomainValueChangedDelegate;

  constructor(
    mapViewer: MapViewer,
    controllerRegistry: ControllerRegistry,
    customDomain: CustomDomain,
  ) {
    super(mapViewer, controllerRegistry);
    this.#customDomain = customDomain;

    // Create bounded references in constructor for proper unhooking
    this.#boundedHandleValueChanged = this.#handleValueChanged.bind(this);
  }

  // #region OVERRIDES

  protected override onHook(): void {
    // Subscribe to domain events
    this.#customDomain.onValueChanged(this.#boundedHandleValueChanged);
  }

  protected override onUnhook(): void {
    // Unsubscribe in reverse order
    this.#customDomain.offValueChanged(this.#boundedHandleValueChanged);
  }

  // #endregion OVERRIDES

  // #region PUBLIC METHODS

  /**
   * Gets the current value from the domain.
   *
   * @returns The current value
   */
  getValue(): string {
    return this.#customDomain.getValue();
  }

  // #endregion PUBLIC METHODS

  // #region DOMAIN HANDLERS

  /**
   * Handles when the domain value changes — propagates to the store.
   *
   * @param sender - The custom domain that emitted the event
   * @param event - The event containing the new value
   */
  #handleValueChanged(
    sender: CustomDomain,
    event: DomainValueChangedEvent,
  ): void {
    setStoreCustomValue(this.getMapId(), event.value);
  }

  // #endregion DOMAIN HANDLERS
}
```

**Key points:**

- Store the domain as a private field
- Create **bounded references** (`.bind(this)`) in the constructor for each event handler
- Subscribe in `onHook()`, unsubscribe in `onUnhook()` using the same bounded reference
- Handlers receive `(sender, event)` (see [Event Helper](programming/event-helper.md)) and live in a `DOMAIN HANDLERS` region, as in `UIController` and `LayerController`
- Handler methods update the store via store helper functions

### Pattern 2: MapViewer Event-Driven Controller

For controllers that react to map events (clicks, pointer moves, etc.).

```typescript
export class MapInteractionController extends AbstractMapViewerController {
  /** The bounded references used to subscribe and unsubscribe */
  #boundedHandleMapClicked: MapSingleClickDelegate;
  #boundedHandlePointerMoved: MapPointerMoveDelegate;

  constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(mapViewer, controllerRegistry);
    this.#boundedHandleMapClicked = this.#handleMapClicked.bind(this);
    this.#boundedHandlePointerMoved = this.#handlePointerMoved.bind(this);
  }

  protected override onHook(): void {
    this.getMapViewer().onMapSingleClick(this.#boundedHandleMapClicked);
    this.getMapViewer().onMapPointerMove(this.#boundedHandlePointerMoved);
  }

  protected override onUnhook(): void {
    this.getMapViewer().offMapPointerMove(this.#boundedHandlePointerMoved);
    this.getMapViewer().offMapSingleClick(this.#boundedHandleMapClicked);
  }

  #handleMapClicked(sender: MapViewer, event: MapSingleClickEvent): void {
    // Set the click coordinates and query layers (see LayerSetController)
    this.performMapClickAction(event).catch((error: unknown) => {
      logger.logPromiseFailed('performMapClickAction in #handleMapClicked', error);
    });
  }

  #handlePointerMoved(sender: MapViewer, event: MapPointerMoveEvent): void {
    // The event is a TypeMapMouseInfo ({ lonlat, pixel, projected, dragging })
    setStoreMapPointerPosition(sender.mapId, event);
  }
}
```

In the current code, `LayerSetController` handles map clicks this way and `MapController` saves the pointer position.

### Pattern 3: Method-Driven Controller (No Subscriptions)

For controllers that expose actions without subscribing to any events.

```typescript
export class TimeSliderController extends AbstractMapViewerController {
  constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
    super(mapViewer, controllerRegistry);
  }

  // The OVERRIDES region is empty: no onHook()/onUnhook() overrides needed

  /**
   * Checks if a layer has time slider values and initializes them.
   *
   * @param layer - The layer to check
   * @param timesliderConfig - Optional time slider configuration
   */
  checkInitTimeSliderLayerAndApplyFilters(
    layer: AbstractGVLayer,
    timesliderConfig?: TypeTimeSliderProps,
  ): void {
    // If there is no Time Slider, ignore
    if (!isStoreTimeSliderInitialized(this.getMapId())) return;

    // ... merge the layer time dimension with timesliderConfig.timeDimension ...
    const layerTimeDimension = layer.getTimeDimension();
    if (!layerTimeDimension || !layerTimeDimension.isValid) return;

    const timeSliderValues = TimeSliderController.#getInitialTimeSliderValues(
      layer.getLayerConfig(),
      layerTimeDimension,
      timesliderConfig,
    );
    if (timeSliderValues) {
      addStoreTimeSliderLayer(
        this.getMapId(),
        layer.getLayerPath(),
        timeSliderValues,
      );
      // ... apply the time filters, then save filtering and values in the store ...
      setStoreTimeSliderValues(
        this.getMapId(),
        layer.getLayerPath(),
        timeSliderValues.values,
      );
      this.getControllersRegistry().uiController.showTabButton('time-slider');
    }
  }

  /**
   * Updates the time slider values for a layer.
   *
   * @param layerPath - The layer path
   * @param values - The new slider values (timestamps in milliseconds)
   */
  updateTimeSliderValues(layerPath: string, values: number[]): void {
    // Read current state
    const timeSliderValues = getStoreTimeSliderLayer(
      this.getMapId(),
      layerPath,
    );
    if (!timeSliderValues) return;

    // ... re-apply the time filters on the layer ...

    // Save in the store (values only)
    setStoreTimeSliderValues(this.getMapId(), layerPath, values);
  }
}
```

### Registering a New Controller

Add the new controller to `ControllerRegistry`:

```typescript
// In controller-registry.ts
export class ControllerRegistry {
  readonly customController: CustomController; // Add typed property

  constructor(
    mapViewer: MapViewer,
    uiDomain: UIDomain,
    layerDomain: LayerDomain,
  ) {
    // ... existing controllers ...
    this.customController = new CustomController(mapViewer, this, customDomain);
    this.allControllers.push(this.customController);

    // ... hookControllers() stays the last call of the constructor ...
  }
}
```

For plugin-conditional controllers, wrap in a store check (add the `has*Plugin()` helper in `core/stores/stores-managers.ts`) and expose a throwing `use*Controller()` hook plus a `use*ControllerIfExists()` hook in `use-controllers.ts`:

```typescript
readonly customController?: CustomController;

// In constructor
if (hasCustomPlugin(getGeoViewStore(mapViewer.mapId))) {
  this.customController = new CustomController(mapViewer, this, customDomain);
  this.allControllers.push(this.customController);
}
```

## Integration with the Zustand Store

This section shows how controllers use the store. Store naming, regions, and access rules are defined in [Using Zustand Store](programming/using-store.md).

### Store Structure

Each state slice follows this pattern:

```typescript
// In states/custom-state.ts
export interface ICustomState {
  someValue: string;
  items: CustomItem[];

  actions: {
    setSomeValue: (value: string) => void;
    addItem: (item: CustomItem) => void;
  };
}
```

### Store Hooks (React Components)

Components read state through selector hooks — one per state property:

```typescript
// Naming pattern: useStore{SliceName}{PropertyName}
export const useStoreCustomSomeValue = (): string =>
  useStore(useGeoViewStore(), (state) => state.customState.someValue);

export const useStoreCustomItems = (): CustomItem[] =>
  useStore(useGeoViewStore(), (state) => state.customState.items);
```

### Store Getter Functions (Non-Component Code)

Controllers and other TypeScript code access the store through getter functions:

```typescript
// Naming pattern: getStore{SliceName}{PropertyName}
const getStoreCustomState = (mapId: string): ICustomState =>
  getGeoViewStore(mapId).getState().customState;

export const getStoreCustomSomeValue = (mapId: string): string =>
  getStoreCustomState(mapId).someValue;

export const getStoreCustomItems = (mapId: string): CustomItem[] =>
  getStoreCustomState(mapId).items;
```

### Store Setter Functions (State Updates)

Controllers update the store through exported setter functions or `actions`:

```typescript
// Naming pattern: setStore{SliceName}{PropertyName} or addStore{SliceName}{PropertyName}
export const setStoreCustomSomeValue = (mapId: string, value: string): void => {
  getStoreCustomState(mapId).actions.setSomeValue(value);
};

export const addStoreCustomItem = (mapId: string, item: CustomItem): void => {
  getStoreCustomState(mapId).actions.addItem(item);
};
```

### Data Flow Summary

```text
Controller performs an action on the domain
  ↓
Domain fires event (e.g., layer visibility changed)
  ↓
Controller handler receives event
  ↓
Controller calls store setter function (e.g., setStoreLayerVisibility(mapId, layerPath, visible))
  ↓
Store updates state via actions
  ↓
React hook (e.g., useStoreLayerVisible()) re-renders component
```

For UI-initiated actions:

```text
User clicks button in React component
  ↓
Component calls controller method (e.g., uiController.setActiveFooterBarTab('layers'))
  ↓
Controller calls store setter function
  ↓
Store updates state
  ↓
UI re-renders via store hooks
```

## Cross-Controller Communication

Controllers access each other through the shared `ControllerRegistry`:

```typescript
// Inside TimeSliderController
checkInitTimeSliderLayerAndApplyFilters(layer: AbstractGVLayer): void {
  // ... compute values ...
  if (timeSliderValues) {
    addStoreTimeSliderLayer(this.getMapId(), layer.getLayerPath(), timeSliderValues);
    // Access sibling controller
    this.getControllersRegistry().uiController.showTabButton('time-slider');
  }
}
```

```typescript
// Inside LayerSetController
#handleMapClicked(sender: MapViewer, event: MapSingleClickEvent): void {
  // Inherited helper: MapController.setClickCoordinates() + this.queryAtLonLat()
  this.performMapClickAction(event).catch((error: unknown) => {
    logger.logPromiseFailed('performMapClickAction in handleMapClicked', error);
  });
}

#handleMapPointerStopped(sender: MapViewer, event: MapPointerMoveEvent): void {
  // Plugin-conditional sibling: may be undefined
  const { swiperController } = this.getControllersRegistry();
  const mapSize = this.getMapViewer().map.getSize();
  if (swiperController && mapSize && swiperController.isPointerOverSwiper(event.pixel, mapSize)) {
    this.hoverFeatureInfoLayerSet.clearResults();
    return;
  }
  // ... query hoverable layers at event.pixel ...
}
```

## Best Practices

### DO ✅

1. **Use bounded references for domain event handlers**

   ```typescript
   // In constructor
   this.#boundedHandler = this.#handleEvent.bind(this);

   // In onHook()
   this.#domain.onEvent(this.#boundedHandler);

   // In onUnhook()
   this.#domain.offEvent(this.#boundedHandler);
   ```

   Alternatively, keep the delegate returned by `on*()` and pass it to `off*()`, as `DrawerController` does. Never pass a new `.bind(this)` to `off*()`: it is a different function and does not unsubscribe.

2. **Keep domains private — expose only what components need**

   ```typescript
   #layerDomain: LayerDomain;  // ✅ Private

   getGeoviewLayerIds(): string[] {
     return this.#layerDomain.getGeoviewLayerIds();  // ✅ Controlled access
   }
   ```

3. **Use store helper functions for state updates**

   ```typescript
   setStoreUIActiveFooterBarTab(this.getMapId(), tab); // ✅ Clear intent
   ```

4. **Access sibling controllers through the registry**

   ```typescript
   this.getControllersRegistry().uiController.showTabButton('time-slider'); // ✅
   ```

5. **Unsubscribe in reverse order of subscription**

   ```typescript
   protected override onHook(): void {
     this.#domain.onEventA(this.#boundedA);
     this.#domain.onEventB(this.#boundedB);
   }

   protected override onUnhook(): void {
     this.#domain.offEventB(this.#boundedB);  // Reverse order
     this.#domain.offEventA(this.#boundedA);
   }
   ```

6. **Log business flow here, not in the store state file**

   ```typescript
   // ✅ Good: the controller owns the intent, so it owns the log
   setLayerSide(layerPath: string, side: SwipeSide): void {
     // Save in the store
     setStoreSwiperLayerSide(this.getMapId(), layerPath, side);

     // Log
     logger.logInfo('Set Swiper visible side for layer path:', layerPath, side);
   }
   ```

   `setStore*` / `addStore*` / `removeStore*` adaptors are thin setters with no knowledge of why the change happened. See [Logging — Where to log](programming/logging.md#where-to-log-controllers-not-store-state-files).

7. **Expose a controller method instead of letting components reach into the `MapViewer`**

   When a component (core or plugin) needs a map operation that only exists on the `MapViewer` / OpenLayers map, **add the method to the controller** and call it from the component.

   ```typescript
   // ✅ Good: the controller owns the OpenLayers detail
   getMapSize(): number[] | undefined {
     return this.getMapViewer().map.getSize();
   }

   setMapPointerInteractive(active: boolean): void {
     this.getMapViewer().map.getInteractions().forEach((interaction) => {
       if (interaction instanceof DragPan) interaction.setActive(active);
     });
     const viewport = this.getMapViewer().map.getViewport();
     if (viewport) viewport.style.pointerEvents = active ? '' : 'none';
   }
   ```

   See [Components go through controllers](programming/best-practices.md#no-mapviewer-in-components).

### DON'T ❌

1. **Don't expose the domain directly**

   ```typescript
   getDomain(): CustomDomain { return this.#domain; }  // ❌ Leaks domain to UI
   ```

2. **Don't pass the `MapViewer` into a React component**

   React components — including plugin components — must never receive a `MapViewer` prop or touch `mapViewer.map` (the raw OpenLayers map). They receive a `mapId` (or a `ControllerRegistry` for plugin components rendered outside the `MapViewer` React context) and go through controllers. If the controller has no method for what you need, **add one** (DO #7). The rule, a before/after example, and the plugin-class exception are in [Components go through controllers](programming/best-practices.md#no-mapviewer-in-components).

3. **Don't import store setters in React components**

   ```typescript
   // ❌ Bad: component directly calls store setter
   import { setStoreMapZoom } from '@/core/stores/...';
   setStoreMapZoom(mapId, 10);

   // ✅ Good: component uses controller
   const mapController = useMapController();
   mapController.zoomMap(10).catch((error: unknown) => {
     logger.logPromiseFailed('zoomMap in component', error);
   });
   ```

4. **Don't create circular dependencies between controllers**

   ```typescript
   // ❌ Bad: Controller A calls B which calls A
   // ✅ Good: Use the store as the shared state, let hooks react
   ```

5. **When creating a new controller, don't forget to add the controller to `allControllers` in the registry**

   ```typescript
   // ❌ Bad: controller created but never hooked
   this.customController = new CustomController(mapViewer, this, customDomain);

   // ✅ Good: added to the list for lifecycle management
   this.customController = new CustomController(mapViewer, this, customDomain);
   this.allControllers.push(this.customController);
   ```

6. **Don't subscribe to events outside of `onHook()`**

   ```typescript
   // ❌ Bad: subscribing in constructor (no cleanup guarantee)
   constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry) {
     super(mapViewer, controllerRegistry);
     this.#domain.onEvent(this.#handler);
   }

   // ✅ Good: subscribing in onHook()
   protected override onHook(): void {
     this.#domain.onEvent(this.#boundedHandler);
   }
   ```

## Existing Controllers

The following table summarizes all controllers, their purpose, dependencies, and their `onHook()` subscriptions:

| Controller               | Purpose                                                                                         | Domain/Dependencies                          | Subscribes in `onHook()`                                     | Plugin-Conditional |
| ------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------ | ------------------ |
| `UIController`           | Language, theme, date display, panels, focus traps, notifications                               | `UIDomain`                                   | Yes (language, theme, date mode, date timezone changed)      | No                 |
| `MapController`          | Zoom, projection, click markers, basemap, feature highlight, coordinate info                    | `MapViewer` only                             | Yes (13 `MapViewer` events)                                  | No                 |
| `LayerController`        | Layer lifecycle, config/GV layer access, layer property changes, layer highlighting, layer zoom | `LayerDomain`, `UIDomain`                    | Yes (22 `LayerDomain` events, 2 `MapViewer` events)          | No                 |
| `LayerCreatorController` | Layer creation, removal, reload, GeoCore UUID resolution                                        | `UIDomain`, `LayerDomain`                    | No (subscribes to GeoViewLayer events per-layer)             | No                 |
| `LayerSetController`     | Feature info queries, legends, layer sets                                                       | `LayerDomain`                                | Yes (map click, pointer move, pointer stop)                  | No                 |
| `PluginController`       | Plugin loading, adding, removing                                                                | —                                            | No                                                           | No                 |
| `DetailsController`      | Details panel feature info state and selection                                                  | —                                            | No                                                           | No                 |
| `DataTableController`    | Data table filters, records, and selected feature                                               | —                                            | No                                                           | No                 |
| `SwiperController`       | Swiper layer sides, position, orientation, divider hit test                                     | —                                            | No                                                           | Yes (swiper)       |
| `DrawerController`       | Drawing tools, transforms, undo/redo, styles                                                    | `UIDomain` (geometry via `getGeometryApi()`) | Yes (language changed, map projection changed, map keyboard) | Yes (drawer)       |
| `TimeSliderController`   | Temporal filtering, time slider values                                                          | —                                            | No                                                           | Yes (time-slider)  |
| `GeoChartController`     | Geochart panel state and chart-related actions                                                  | —                                            | No                                                           | Yes (geochart)     |
| `FilterPanelController`  | Filter panel state, layer field filters, filtered-extent zoom                                   | —                                            | No                                                           | Yes (filter-panel) |
| `StacBrowserController`  | STAC footprints, preview overlays, map-extent capture and zoom                                  | —                                            | No (`onUnhook()` removes preview overlays)                   | Yes (stac-browser) |

### UIController

Subscribes to the `UIDomain` events `onLanguageChanged()`, `onThemeChanged()`, `onDisplayDateModeChanged()` and `onDisplayDateTimezoneChanged()`. Provides a large public API for managing UI state: panels, footer/app bar tabs (`showTabButton()`, `setActiveFooterBarTab()`), focus traps, language, theme, notifications, crosshairs, fullscreen, etc.

#### Fullscreen view preservation

- `setFullScreen(true, element)` saves the view center, resolution and rotation. Native fullscreen exits through one controller-owned `fullscreenchange` handler, scoped to the map's own shell element; fallback exits directly. UI components must not register their own exit listeners.
- On exit, if the view was not changed in fullscreen, the controller restores the saved view exactly (`setCenter`/`setResolution`, no `fit`). Otherwise it keeps the current center and resolution. Never refit the fullscreen extent: fitting a wide extent into a smaller or squarer viewer zooms out (#3674).
- With crosshair navigation and drawing or measurement active, exiting fullscreen restores focus to the map so keyboard input can continue without tabbing back.
- When native fullscreen is unavailable or rejected, the controller sets `isFullscreenFallback`; the shell owns viewport sizing and page scroll locking. The controller ignores native `fullscreenchange` events during fallback and applies the same view-restoration rules on exit. See [fullscreen controls and limitations](app/accessibility.md#fullscreen-api-and-esc-key-priority) for exit behavior, and [scroll-lock maintenance](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#shell-scrolling) for implementation notes (#3742).
- The restore can run before the viewer shrinks. Views use a `maxExtent` with OpenLayers' default size-dependent constraints, and OpenLayers re-applies those constraints on every map `change:size` before user listeners run. So a resize can change the view without any user interaction. The controller records the view after each `change:size`, and sets a sticky "changed" flag on `moveend` when the view differs from that record. `moveend` fires only after the next render, so a resize alone never sets the flag, and an earlier interaction stays recorded even if a later in-fullscreen resize (for example a footer resize) happens.

### MapController

Viewport containment and screen directions must use projected pixels rather than geographic bearings:
transform `[lon, lat]`, call `getPixelFromCoordinate`, and check both pixel axes against map size.
This is rotation-agnostic; `atan2` of pixel offsets gives the screen direction and avoids pole singularities.
`NORTH_POLE_POSITION_LONLAT` is exceptionally stored as `[90, -95]` (`[lat, lon]`): swap it before
passing to any `[lon, lat]` projection API. Passing it as EPSG:3978 meters gives a valid but wrong point.
Compute transforms even while a north arrow is `visibility: hidden`, or CSS transitions animate
from stale/default rotation when it reappears.

Fixed viewer height includes collapsed footer chrome, not just the OL canvas.
Shell measures that chrome and `useMapResize` subtracts it; only expanded footer content may exceed
the configured height. Viewer/shell/map containers require `box-sizing: border-box`.
The map info bar is separate from the footer and always shows attribution/scale; rotation is dynamic-only.

Subscribes to 13 `MapViewer` events in `onHook()` (no domain events): map ready, resolution changed, rotation, move end, pointer move, single click, mouse enter/leave, interaction changed, projection change started/changed, size changed, and marker icon showed. Its handlers save the map state in the store (for example `setStoreMapPointerPosition()` on pointer move). Provides zoom operations (`zoomMap`, `zoomToExtent`, `zoomToInitialExtent`, `zoomToMyLocation`, `zoomToGeoLocatorLocation`, etc.), feature highlighting (`addHighlightedFeature`, `highlightBBox`, `removeHighlightedFeature`, etc.), projection switching (`setProjection`), basemap management (`setBasemap`, `resetBasemap`), click markers (`setClickCoordinates`), map operations for components (`getMapSize`, `forceMapToRender`, `setMapPointerInteractive`), and coordinate info.

### SwiperController

Owns Swiper layer registration and render clipping, and provides the divider hit test used by
LayerSetController. Package UI coordinates drag lifecycle through controller APIs; MapController
provides generic map operations rather than owning Swiper-specific behavior.
See [Swiper implementation notes](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/packages.md#swiper-runtime)
for cross-controller responsibilities and runtime safeguards.

No `onHook()` subscriptions. Its public API includes `setLayerSide()`, `setSwiperPosition()`, `setOrientation()`, `setInteractive()`, `addLayerPath()` / `removeLayerPath()`, `shouldQueryAtPixel()` and `isPointerOverSwiper()`.

### LayerController

`setLayerVisibleIncludingParents` re-enables hidden ancestors without changing sibling own flags.
A group becoming visible inherently reveals other individually-visible children. The controller
synchronizes visibility and range state for UI consumers; panel grouping, selection, and focus belong
to those consumers. See [Hidden-layer panel presentation](programming/best-practices.md#hidden-layer-panel-presentation).

The most heavily-connected controller. In `onHook()`, it subscribes to 2 `MapViewer` events (`onMapMoveEnd`, `onMapLayersProcessed`) and 22 `LayerDomain` events:

- `onLayerEntryConfigRegistered` / `onLayerEntryConfigUnregistered`, `onLayerRegistered` / `onLayerUnregistered`
- `onLayerNameChanged`, `onLayerVisibleChanged`, `onLayerOpacityChanged`, `onLayerItemVisibilityChanged`
- `onLayerLoading`, `onLayerFirstLoaded`, `onLayerLoaded`, `onLayerAllLoaded`
- `onLayerMessage`, `onLayerFilterApplied`
- `onLayerHoverableChanged`, `onLayerQueryableChanged`
- `onLayerGroupLayerAdded`, `onLayerGroupLayerRemoved`
- `onLayerImageLoadRescue`, `onLayerWmsStyleChanged`, `onLayerRasterFunctionChanged`, `onLayerMosaicRuleChanged`

Exposes domain getters (config access, GV layer access) and orchestration methods (layer deletion, querying, filtering, layer highlighting via `highlightLayer`/`removeHighlightLayer`, and layer zoom via `zoomToLayerExtent`/`zoomToLayerVisibleScale`).

For scale-limited visibility, `LayerController` now uses a resolution-first model:

- Computes effective scale limits via `MapViewer.computeEffectiveLayerScales(...)` (merging config scale limits and initialSettings zoom-derived limits)
- Applies OpenLayers resolution thresholds on non-group layers (`setMinResolution` / `setMaxResolution`)
- Computes and stores `inVisibleRange` using the layer's `isInVisibleRange(currentResolution)`
- `zoomToLayerVisibleScale` targets effective visible boundaries (`maxScaleZoomAt` / `minScaleZoomAt`) and animates by resolution to avoid zoom discretization artifacts

#### Feature and result-group zoom

Feature zooms (Details/Data Table zoom to feature, Details zoom to all results, Details previous/next follow) share these rules (#3705):

- **Bounded zoom-in:** never closer than `OL_ZOOM_FEATURE_MAX_SCALE` (1:10,000) so points, coincident points and tiny lines/polygons keep context; the current resolution is kept when already closer, and the layer's effective scale range wins. Fitting a zero-size extent without this bound zooms to the map maximum.
- **Group extent availability:** group zoom uses geometry-backed extents and looks up missing extents by object ID when the layer supports it. Pure WMS click-point extents are not feature locations; results with neither a usable extent nor supported lookup leave the control unavailable.
- **Previous/next follow pans, never zooms in:** after an explicit feature zoom, navigation pans when the next feature fits and zooms out only when needed. A new click, layer switch or group zoom ends feature-follow, including when returning to the original layer.
- **Click marker marks only the click:** feature zooms hide it (they outline the extent instead) rather than moving it to the feature center.
- **No-effect clicks:** after a successful zoom, the Details zoom control remains focusable but `aria-disabled` while its target and map view are unchanged. Navigation that already reaches the feature-zoom view also makes that feature's zoom unavailable.
- **Superseded operations:** a new click or layer switch invalidates pending extent lookups. Interrupted or superseded zooms do not record successful arrival or replace the current highlights.
- **Fit padding:** `useAppBarPanelFitOptions`/`DomHelper.Map` fit padding add the measured open app-bar panel (left) and nav bar/overview map (right) widths to the fixed `OL_ZOOM_PIXEL_PADDING` (25px). A tall group extent still leaves blank left/right space; that is the extent aspect ratio, not padding.

Zoom actions follow the hosting panel's layout. Full-width app-bar Layers and Data Table panels close before
zooming to a layer, feature, or filtered extent. AOI and geolocator panels remain open and include the app-bar
panel fit padding. Details and STAC retain their panel-aware fits, while the small Legend panel keeps its
existing zoom behavior. Footer-hosted panels do not close when zooming.

Source-level lifecycle and regression notes are maintained in the [map implementation reference](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/map-architecture.md#details-zoom-implementation).

### LayerCreatorController

No domain subscriptions in `onHook()`. Instead, subscribes to individual `AbstractGeoViewLayer` events per-layer as they are created (e.g., `onLayerEntryRegisterInit`, `onLayerGVCreated`, `onLayerGroupCreated`, `onLayerMessage`). Provides the full layer lifecycle API:

- `loadListOfGeoviewLayer()` — batch-loads layers from map config
- `addGeoviewLayerByGeoCoreUUID()` — resolves a GeoCore UUID and adds the layer
- `addGeoviewLayer()` — adds a single layer from a `TypeGeoviewLayerConfig`
- `reloadGeocoreLayers()` / `reloadLayer()` — reloads GeoCore or individual layers
- `removeLayerUsingPath()` / `removeAllGeoviewLayers()` — removes layers and cleans up store entries (time slider, geochart, swiper, feature info)

Also emits its own events: `onLayerConfigAdded`, `onLayerConfigError`, `onLayerConfigRemoved`, `onLayerCreated`. Static helpers include `createLayerConfigFromType()` and `convertMapConfigsToGeoviewLayerConfig()`.

### LayerSetController

Subscribes to `MapViewer` events (`onMapSingleClick`, `onMapPointerMove`, `onMapPointerStop`) in `onHook()`. Owns four reactive layer set instances:

- `legendsLayerSet` — legend data
- `hoverFeatureInfoLayerSet` — hover queries
- `featureInfoLayerSet` — click queries
- `allFeatureInfoLayerSet` — all-features queries

Also provides `propagateLegendToStore()` to push legend results into the Zustand store.

### PluginController

No domain subscriptions. Manages plugin lifecycle: `loadConfiguredPlugins()` (loads the plugins listed in the map configuration), `loadAndAddPlugin()`, `addPlugin()`, `removePlugin()`, `removePlugins()`, and plugin lookup with `getMapViewerPlugins()` / `getMapViewerPluginIfExists()`. Also exposes a static `loadScript()` for dynamically loading plugin modules.

### DrawerController

Drawer drawing/editing and navbar measurement are mutually exclusive per map. Activating either stops
the other interaction without removing completed geometries; its controls and on-map guidance reflect
the newly active tool.
Map clicks while drawing or editing operate on geometries rather than querying layer Details.
Normal Details queries resume when the tool is stopped.

In `onHook()`, subscribes to `UIDomain.onLanguageChanged()` and to the `MapViewer` events `onMapProjectionChanged()` and `onMapKeyboardEvent()`; undo/redo shortcuts come through the map keyboard event. Uses the geometry API through `getGeometryApi()`. Provides a comprehensive drawing API (start/stop drawing, editing, style management, transforms, etc.).

### TimeSliderController

No subscriptions (its `OVERRIDES` region is empty). Called directly by other controllers or components. Provides `checkInitTimeSliderLayerAndApplyFilters()`, `updateTimeSliderValues()`, and `updateTimeSliderFiltering()`.

### FilterPanelController

No subscriptions. Called by the filter-panel package UI. Provides filter state and application methods (`setFilterState()`, `updateLayerFieldFilter()`, `applyLayerFilter()`, `applyAllFilters()`, `clearLayerFilters()`, `clearAllFilters()`, `hasActiveFilters()`) and `zoomToFilteredExtent()`.

### StacBrowserController

No `onHook()` subscriptions; `onUnhook()` removes all preview overlays. Called by the stac-browser package UI. Draws footprints (`setFootprints()`, `clearFootprints()`), manages raw OpenLayers preview overlays that are not GeoView layers (`addGeoTiffOverlay()`, `removeOverlay()`, `removeAllOverlays()`), and captures or zooms to map extents (`captureMapExtent()`, `zoomToMapExtent()`, `zoomToLonLatBbox()`).

## Domains

Domains own business logic and emit events. They have no knowledge of controllers or the Zustand store.

### UIDomain

Manages internationalization (i18n), display language, display theme, and date display settings.

- **State**: i18n instance, display language, display theme, display date mode, display date timezone
- **Events**: `onLanguageChanged`, `onThemeChanged`, `onDisplayDateModeChanged`, `onDisplayDateTimezoneChanged` (each with its `off*` counterpart)
- **Methods**: `geti18n()`, `getLanguage()` / `setLanguage()`, `addLocalizeResourceBundle()`, `getDisplayTheme()` / `setDisplayTheme()`, `getDisplayDateMode()` / `setDisplayDateMode()`, `getDisplayDateTimezone()` / `setDisplayDateTimezone()`

### LayerDomain

Manages layer registrations, lifecycle, and property change events. Owns three registries:

- `#layerEntryConfigs` — layer configurations by path
- `#gvLayers` — GeoView layer wrappers by path
- `#olLayers` — OpenLayers layers by path

When a layer is registered via `registerGVLayer()`, the domain subscribes to the layer's own events (name changed, visibility changed, opacity changed, queryable changed, etc.) and re-emits them as domain-level events. Controllers then subscribe to these domain events.

`waitForLayerRegistered()` returns a promise that rejects if the layer configuration has already
failed or fails while waiting. Callers can handle either case with the same rejection handler;
one failed layer does not need to prevent other layers from registering.

**Event flow example:**

```text
GVLayer emits onLayerVisibleChanged
  ↓
LayerDomain.#handleLayerVisibleChanged receives it
  ↓
LayerDomain.#emitLayerVisibleChanged re-emits as domain event
  ↓
LayerController.#handleDomainLayerVisibleChanged receives it
  ↓
LayerController updates the store via setStoreLayerVisibility()
  ↓
React component re-renders via useStoreLayerVisible() hook
```

## File Structure

```text
packages/geoview-core/src/
├── core/
│   ├── controllers/
│   │   ├── base/
│   │   │   ├── abstract-controller.ts          # Minimal hook/unhook lifecycle
│   │   │   ├── abstract-map-viewer-controller.ts # + MapViewer access
│   │   │   ├── controller-registry.ts          # Creates, owns, hooks all controllers
│   │   │   └── controller-manager.ts           # React context & useControllers() hook
│   │   ├── map-controller.ts                   # Zoom, projection, click markers, basemap
│   │   ├── ui-controller.ts                    # UI domain → store (language, panels, etc.)
│   │   ├── layer-controller.ts                 # Layer domain → store (22 domain events, highlighting, zoom)
│   │   ├── layer-creator-controller.ts         # Layer creation, removal, reload, GeoCore
│   │   ├── layer-set-controller.ts             # Map events → feature info queries & legends
│   │   ├── plugin-controller.ts                # Plugin loading & lifecycle
│   │   ├── details-controller.ts               # Details panel selection & feature info
│   │   ├── data-table-controller.ts            # Data table filter operations
│   │   ├── swiper-controller.ts                # Swiper layers & clipping (conditional — swiper)
│   │   ├── drawer-controller.ts                # Drawing tools (conditional — drawer plugin)
│   │   ├── time-slider-controller.ts           # Temporal filtering (conditional — time-slider plugin)
│   │   ├── geochart-controller.ts              # Geochart panel (conditional — geochart plugin)
│   │   ├── filter-panel-controller.ts          # Layer filters (conditional — filter-panel plugin)
│   │   ├── stac-browser-controller.ts          # STAC footprints & previews (conditional — stac-browser plugin)
│   │   └── use-controllers.ts                  # React hooks (useMapController, use*ControllerIfExists, etc.)
│   ├── domains/
│   │   ├── ui-domain.ts                        # Language/i18n, theme, date display & events
│   │   └── layer-domain.ts                     # Layer lifecycle, registries & events
│   └── stores/
│       ├── geoview-store.ts                    # Store types, IGeoviewState, useStoreGeoView* hooks
│       ├── geoview-store-definition.ts         # Store composition (all slice initializers)
│       ├── stores-managers.ts                  # Store registry (getGeoViewStore, useGeoViewStore, has*Plugin)
│       ├── store-lifecycle.ts                  # addGeoViewStore / removeGeoviewStore
│       ├── store-context.ts                    # StoreContext (React context with the map id)
│       └── states/                             # State slices
│           ├── app-state.ts
│           ├── map-state.ts                    # useStoreMapRotation(), getStoreMapRotation(), etc.
│           ├── layer-state.ts                  # useStoreLayerSelectedLayerPath(), etc.
│           ├── ui-state.ts                     # useStoreUIActiveFooterBarTab(), etc.
│           ├── feature-info-state.ts
│           ├── data-table-state.ts
│           ├── time-slider-state.ts            # Plugin states: drawer, filter-panel, geochart, swiper, time-slider
│           └── ...
└── geo/
    └── map/
        └── map-viewer.ts                       # Creates the domains and the ControllerRegistry (which hooks itself)
```

## See Also

- **[Using Zustand Store](programming/using-store.md)** — Store patterns and practices
- **[Layer Set Architecture](programming/layerset-architecture.md)** — Layer data synchronization via layer sets
- **[Best Practices](programming/best-practices.md)** — General coding standards
- **[Event Helper](programming/event-helper.md)** — Delegate event system
