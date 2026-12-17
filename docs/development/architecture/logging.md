# Using Logging

There are 3 utilities to log to help debugging.

- `logger` class essentially embeds console.log by offering a cleaner and organized way to structure logging information.
- `useWhatChanged` can be used to momentarily debug why a particular `useEffect` or `useCallback` has been triggered by listing the dependencies and indicating which one has changed from one render to another.
- `usePerformanceMonitor(componentName)` (same file as `useWhatChanged`) can be used to momentarily log each render of a component and the time since its previous render.

Plugins and external code reach the first two through the `cgpv` global: `cgpv.logger` and `cgpv.ui.useWhatChanged`. `usePerformanceMonitor` is not exposed on `cgpv`.

## Characteristics to know when using `logger`

Use `logger`, not direct `console.log`. Every business component starts with
`logger.logTraceRender('components/path/file')`; subcomponents append ` > SubName`.
UI wrappers use `logTraceRenderDetailed('ui/path/file')`; plugins use package-relative paths.
The first statement inside `useEffect` / `useMemo` is `logTraceUseEffect` / `logTraceUseMemo`,
with a capitalized component description and watched dependencies.
The lightweight `memoSxClasses` style memo is exempt from hook trace logging and JSDoc.

The logger class can be found here: [https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/logger.ts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/logger.ts)

The `logger` provides functions for high-level logging abstraction following best-practices concepts and the following constants:

```ts
// The most detailed messages. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_DETAILED = 1;
// For tracing useEffect unmounting. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_USE_EFFECT_UNMOUNT = 2;
// For tracing detailed rendering. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_RENDER_DETAILED = 4;
// For tracing rendering. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_RENDER = 5;
// For tracing useMemo. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_USE_MEMO = 6;
// For tracing useEffect mounting. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_USE_EFFECT = 7;
// For tracing store subscription events. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_CORE_STORE_SUBSCRIPTION = 8;
// For tracing api events. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_CORE_API_EVENT = 9;
// For tracing core functions. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_CORE = 10;
// For tracing web worker operations. Disabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_TRACE_WORKER = 15;
// Default. For debugging and development. Enabled by default. Only shows if running in dev environment or GEOVIEW_LOG_ACTIVE key is set in local storage.
export const LOG_DEBUG = 20;
// Tracks the general flow of the app. Enabled by default. Shows all the time.
export const LOG_INFO = 30;
// For abnormal or unexpected events. Typically includes errors or conditions that don't cause the app to fail. Enabled by default. Shows all the time.
export const LOG_WARNING = 40;
// For errors and exceptions that cannot be handled. Enabled by default. Shows all the time.
export const LOG_ERROR = 50;
```

![image](https://github.com/Canadian-Geospatial-Platform/geoview/assets/3472990/0e9b93a7-c660-4768-ac8d-aa0b37f04d0b)

The `logger` is active (`LOG_ACTIVE`) when (1) running in the dev environment — the page hostname is `localhost` **and** the port is `8080` — or (2) the local storage `GEOVIEW_LOG_ACTIVE` key holds a non-zero number (e.g. `1`; a non-numeric value such as `true` does not activate it). `LOG_ACTIVE` gates the trace, debug, marker and tracker methods only; `logInfo`, `logWarning` and `logError` are not gated by it.

The `logger` singleton is created using the logging level specified by the local storage `GEOVIEW_LOG_LEVEL` value. When `GEOVIEW_LOG_LEVEL` is a number, that level and all higher levels are logged. When `GEOVIEW_LOG_LEVEL` is a comma separate value e.g.: "4, 6,10" then only those levels and all levels >= 20 are logged. **To change your logging level, edit that local storage key**. When no value can be found, the local storage is set to LOG_DEBUG level.

The `LOG_TRACE` functions are used when the developer wants to view the call stack in the console. The calls to the `logger.logTrace*` methods are meant to remain in the code forever. By default they will just be ignored, because the logger logs level LOG_DEBUG and higher. There is a extra level of granularity for tracing (`LOG_TRACE_USE_EFFECT`, `LOG_TRACE_RENDER`, etc) , due to GeoView needs.

Besides the render/hook methods named above, the trace family includes `logTraceDetailed`, `logTraceUseEffectUnmount`, `logTraceCoreStoreSubscription`, `logTraceCoreAPIEvent`, `logTraceCore` and `logTraceWorker`, one per `LOG_TRACE_*` level. `logTraceUseCallback` is deprecated (it logs at a hard-coded level 3). `logPromiseFailed(stackIndication, ...messages)` is the standard handler for unresolved promises and logs through `logError`. See the [logger source](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/logger.ts) for the full list and signatures.

`LOG_DEBUG` is the default and essentially replaces the straightforward `console.log`, but only stays active in development. The calls to `logger.logDebug()` may remain in the code and be pushed up the source tree, however, they aren't meant to remain forever. In any case, in production, those will never show up unless the GEOVIEW_LOG_ACTIVE is set.

`LOG_INFO` and higher (`LOG_WARNING`, `LOG_ERROR`) are meant to indicate core information/warnings/errors which are to be shown all the time. Those logs should remain in the code and be pushed up the source tree.

Typically, to debug an application, the developer should use `logger.logDebug()` and when they are done, they should remove the line after some time. The line can be committed and remain in the code for a while, but they aren't meant to stay forever.

A neat feature of the `logger` is the possibility to log using timing markers. Call `logMarkerStart` to start a timer using a key and then call `logMarkerCheck` and provide the same key to log the time span between 'now' and the 'start' time. Marker checks and tracker logs use the `LOG_DEBUG` level and only show when `LOG_ACTIVE` is true.

Another neat feature of the `logger` is the possibility to track an object and log when they changed or whenever we want. Call `logTrackerStart` to start an interval timer which constantly checks object value. Below is an example of how to call it.:

```ts
let toto = 1;
logger.logTrackerStart('test', () => toto);
```

Remember to call `logTrackerStop` to stop tracking.

## Where to log — controllers, not store state files

**Business-flow logging (`logInfo` / `logWarning` / `logError`) belongs at the application level — in controllers, domains, layer classes, or APIs — never inside a store state slice (`core/stores/states/*.ts`).**

Store state adaptors (`setStore*`, `addStore*`, `removeStore*`) are thin setters. They record _what_ changed but have no knowledge of _why_ it changed — that intent lives in the controller that called them. Logging in both places just duplicates noise and makes the log stream harder to read.

```ts
// ❌ Bad: logging inside the store state adaptor
export const setStoreSwiperLayerSide = (mapId: string, layerPath: string, side: SwipeSide): void => {
  const swiperState = getStoreSwiperState(mapId);
  swiperState.actions.setLayerSides({ ...swiperState.layerSides, [layerPath]: side });
  logger.logInfo('Set Swiper visible side for layer path:', layerPath, side);
};

// ✅ Good: the controller owns the intent, so it owns the log (SwiperController.setLayerSide)
setLayerSide(layerPath: string, side: SwipeSide): void {
  // Save in the store
  setStoreSwiperLayerSide(this.getMapId(), layerPath, side);

  // Log
  logger.logInfo('Set Swiper visible side for layer path:', layerPath, side);
}
```

The only logging that is expected inside a store state file is a `logger.logTrace*` call, and even that is rare. React components keep their own `logTraceRender` / `logTraceUseEffect` / `logTraceUseMemo` calls — those trace rendering, not business flow, and are unaffected by this rule.

## Characteristics to know when using `useWhatChanged`

The `useWhatChanged` function can be found here: [https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/useWhatChanged.ts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/useWhatChanged.ts)

The `useWhatChanged` function provides a way to monitor dependencies of `useEffect`by writing a call to `useWhatChanged` above the call to `useEffect` as shown in this example:

```ts
// Debug the below useEffect to help figure out which dependency triggered the useEffect
useWhatChanged('{SOME_CUSTOM_ID}', [pointerPosition, t], ['pointerPosition', 't']);

// Hook on a useEffect to do something when pointerPosition changes
useEffect(() => {
  /// useEffect implementation
}, [pointerPosition, t]);
```

In this example, the log will show a table indicating the `pointerPosition` and `t` values **before** and **after** each useEffect trigger. The first argument can be anything the developer wants. The second argument should be a copy of the dependency array of the useEffect to track. The third argument is optional and only serves to name the parameters in the console table.
