# Using Zustand Store

> **Audience:** GeoView core developers

We use [Zustand](https://github.com/pmndrs/zustand) store for our state management. The store is split into slices (map, layer, UI, etc.) with three access patterns: **selector hooks** for React components, **getter/setter functions** for controllers, and **controller methods** for mutations.

## Dev tools

For access to store values from within the browser you should use React Developer Tools to inspect React components.
The Zustand DevTools are mounted on the store when (1) running on `localhost` or (2) the local storage `GEOVIEW_DEVTOOLS` key is set to a non-zero number (see `core/stores/store-lifecycle.ts`).

## Characteristics to know when using the React and Zustand store

useStore hook for variable linked to UI and can be updated from another component.

useState hook for variable linked to UI and only referenced in your component.

useEffect hook

- Put all const that use new keyword or do something in your component in useEffect with empty bracket dependencies useEffect(..., []). This will allow to run the code only once when component is mounted.
- Put store subscribe in useEffect with empty bracket and unsubscribe on return when component is unmount.

## Three Function Types per Store Slice

When a `useStore*` hook has no getter but non-React code needs it, create a dedicated `getStore*`
getter in the same slice, with the hook's return type and `mapId` first. Do not work around it with
`getStoreMapStateJson(mapId).property`. Getters are also valid point-in-time reads in React.
Keep matched getter/hook pairs together, getter first, in `STATE GETTERS & HOOKS`.
The `STATE GETTERS & HOOKS - OTHERS (no match between getter-hook)` region contains hook-only orphans;
move the hook out of OTHERS when adding its getter.

Each store state file in `src/core/stores/states/` exports three types of functions. The core slices are `app`, `data-table`, `feature-info`, `layer`, `map` and `ui`. The `drawer`, `filter-panel`, `geochart`, `swiper` and `time-slider` slices are plugin states, and each exports an `isStore*Initialized(mapId)` check (for example `isStoreTimeSliderInitialized`).

### Selector Hooks (`useStore*`) — React components only

Fine-grained hooks that trigger re-renders when the selected state changes.

```ts
// Pattern: useStore[SliceName][PropertyName]
export const useStoreMapZoom = (): number => useStore(useGeoViewStore(), (state) => state.mapState.zoom);

export const useStoreMapClickMarker = (): TypeClickMarker | undefined => useStore(useGeoViewStore(), (state) => state.mapState.clickMarker);
```

### Getter Functions (`getStore*`) — controllers and non-React code

Point-in-time snapshots. Takes `mapId` as first parameter.

```ts
export const getStoreMapRotation = (mapId: string): number => {
  return getStoreMapState(mapId).rotation;
};

export const getStoreMapClickMarker = (mapId: string): TypeClickMarker | undefined => getStoreMapState(mapId).clickMarker;
```

`getStoreMapState(mapId)` is a private helper of the slice; it is not exported.

### Setter Functions (`setStore*`) — controllers only

Mutate state via internal actions. Takes `mapId` as first parameter. **Never call these from React components.**

```ts
export const setStoreMapZoom = (mapId: string, zoom: number): void => {
  getStoreMapState(mapId).actions.setZoom(zoom);
};

export const setStoreMapClickMarker = (mapId: string, projectedCoords: number[] | undefined): void => {
  getStoreMapState(mapId).actions.setClickMarker(projectedCoords);
};
```

Slices also export `addStore*` / `removeStore*` adaptors for collections (for example `addStoreTimeSliderLayer`, `removeStoreDetailsCheckedFeature`). They follow the same rules as setters and sit with them in the `STATE ADAPTORS` region. `isStore*` functions (for example `isStoreMapConfigInitialized`) are read checks and follow the getter rules.

## DOM Elements and Store State

Do not store live DOM elements in Zustand. The map root is resolved by `mapId` through `DomHelper.getGVRootElement(mapId)` when UI code needs it; the shell element is created by `Shell` and exposed to its descendants through `useShellContainer()`. Store lifecycle code may read the host to initialize reactive values such as map height, but should not retain the element in a state slice. Prefer an existing ref or context, and use `DomHelper` for required map-scoped lookups at the UI/browser-integration boundary. See [Best Practices §18 — Map-scoped DOM access](development/conventions/best-practices.md#dom-access) for the root-versus-descendant guidance.

## Store Access Patterns

### React Components — read via hooks, mutate via controllers

Components read state through `useStore*` selector hooks and mutate through controller methods. **Never call `setStore*` functions directly from components.**

```ts
import { useStoreMapZoom, useStoreMapClickMarker } from '@/core/stores/states/map-state';
import { useMapController } from '@/core/controllers/use-controllers';

export function MyComponent(): JSX.Element {
  // Read state — re-renders when values change
  const zoom = useStoreMapZoom();
  const clickMarker = useStoreMapClickMarker();

  // Get controller for mutations
  const mapController = useMapController();

  const handleZoom = useCallback((): void => {
    mapController.zoomToExtent(extent);
  }, [mapController]);

  return <Box onClick={handleZoom}>Zoom: {zoom}</Box>;
}
```

### Controllers — read via getters, mutate via setters

Batch operations that suppress domain handlers must explicitly synchronize the store afterward,
including derived class/time/table filters. Re-enable handlers in `finally`; do not rely on suppressed
events to refresh feature counts or "Active Filters".
For legend toggle-all (#3447), update each item's visibility and its layer's class filter via
`setStoreLayerItemVisibility` after `Promise.all`. Add narrow batch setters when appropriate
(`setStoreLayerClassFilter`, `setStoreDataTableFilter`) rather than duplicating business logic in the store.

Controllers import `getStore*` and `setStore*` functions directly. They contain the validation and business logic.

```ts
import { getStoreMapRotation, setStoreMapRotation } from '@/core/stores/states/map-state';

export class MapController extends AbstractMapViewerController {
  rotateTo(rotation: number): void {
    const mapId = this.getMapId();
    const currentRotation = getStoreMapRotation(mapId);

    // Business logic / validation
    if (rotation !== currentRotation) {
      setStoreMapRotation(mapId, rotation);
    }
  }
}
```

This example is simplified: the real `MapController` changes the OpenLayers view, and its map event handlers save the result in the store.

### Cross-controller communication — via registry

Inside a controller, access other controllers through `this.getControllersRegistry()`:

```ts
// Inside a controller method
this.getControllersRegistry().layerSetController.triggerResetFeatureInfo(layerPath);
this.getControllersRegistry().uiController.setCircularProgress(true);
```

### Plugins and non-React classes — via `mapViewer.controllers`

```ts
// In a plugin
const layerPaths = this.mapViewer.controllers.layerController.getLayerEntryLayerPaths();
this.mapViewer.controllers.timeSliderController?.checkInitTimeSliderLayerAndApplyFilters(layer, config);
```

## Summary Table

| Context                      | Read State                        | Mutate State                                      |
| ---------------------------- | --------------------------------- | ------------------------------------------------- |
| **React component**          | `useStore*` hooks                 | Controller methods via `useMapController()`, etc. |
| **Inside controller**        | `getStore*` getters               | `setStore*` setters                               |
| **Plugin / non-React class** | `this.mapViewer.controllers.*`    | `this.mapViewer.controllers.*` methods            |
| **Test suite**               | `this.getControllersRegistry().*` | Controller methods                                |

**Key rule:** Components never call `setStore*` directly — mutations always go through controller methods.

**Key rule:** Components never receive a `MapViewer` prop. Core and plugin components take a `mapId` (or a `ControllerRegistry` when rendered outside the `MapViewer` React context) and call controller methods. If the controller lacks a method you need, add it — don't reach into `mapViewer.map`. See [Controller Architecture — Best Practices](development/architecture/controller-architecture.md#best-practices).

**Key rule:** Store state files never log business flow. `setStore*` / `addStore*` / `removeStore*` adaptors are thin setters — put `logger.logInfo` (and `logWarning` / `logError`) in the calling controller, which owns the intent behind the change. See [Logging — Where to log](development/architecture/logging.md#where-to-log-controllers-not-store-state-files).

## Store Module Layout and Import Direction

The store files are split so that imports only flow one way and the store never pulls in the React component tree (#3711):

| Module                                    | Owns                                                                  | May be imported by                   |
| ----------------------------------------- | --------------------------------------------------------------------- | ------------------------------------ |
| `core/stores/store-context.ts`            | `StoreContext` (map id of the store used by the components below it)  | Everything (no internal imports)     |
| `core/stores/stores-managers.ts`          | Store registry (`getGeoViewStore`, `useGeoViewStore`), batch helpers  | State slices, controllers, hooks     |
| `core/stores/geoview-store.ts`            | `IGeoviewState`, store types, `useStoreGeoView*`, `useStableSelector` | State slices, components             |
| `core/stores/states/*-state.ts`           | One slice: hooks, getters, setters, initializer                       | Components, controllers              |
| `core/stores/geoview-store-definition.ts` | Store definition composing every slice initializer                    | `store-lifecycle.ts` only            |
| `core/stores/store-lifecycle.ts`          | `addGeoViewStore` / `removeGeoviewStore`                              | App bootstrap (`map-mount.tsx`, API) |

- State slices must never import `geoview-store-definition.ts` or `store-lifecycle.ts`; both import every slice.
- Store modules must never import React components, `app-start.tsx` or containers. A single such import (the former `StoreContext` import from `app-start.tsx`) put the whole component tree and every slice in one import cycle.
- Modules evaluated at load time by the logger (`core/utils/runtime-utilities.ts`) stay free of internal imports.

## See Also

- **[Best Practices](development/conventions/best-practices.md)** - Coding standards
- **[Logging](development/architecture/logging.md)** - Logger levels and where logging belongs
- **[Best Practices §18 — Map-scoped DOM access](development/conventions/best-practices.md#dom-access)** - When to use React refs/context vs. `DomHelper` for map-scoped DOM access, and the ban on direct `document.*`
- **[Event Helper](development/architecture/event-helper.md)** - Delegate event system
