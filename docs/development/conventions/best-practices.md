# Best Practices

In the VS Code development environment, many of the coding rules are imposed by the prettier and eslint code checkers. However, the
configuration of some rules is not easily done for these checkers. We must therefore, for these particular cases, rely on the
goodwill of our programmers. Here are some additional rules that you must follow.

## 1- Clearly identify the types of data you are using.

The decision to use typescript to code the GeoView application implies that we define the type of everything we declare in our
code. Otherwise, we would not have imposed this constraint on ourselves. Declaring types allows us to detect inconsistencies
in the code at the time of writing, which saves us from difficult debugging sessions when switching to runtime mode.

Never use `any` if you can define the type of the data used. The use of the `any` type is only allowed if it is impossible
to do otherwise. If you must use it, disable eslint detection on the previous line and insert a comment above the disable line
to explain why. It is strongly discouraged to disable the `any` type detection for the whole file because programmers who edit
the file in the future will not be warned if they use the type `any` without realizing it. Believe me, it can happen.

When using react hooks, define the data type they use, even if it's trivial. This way of doing things allows the correct data
type to be associated with the hook so that typescript features can perform code validation. Type definition is done using the
brackets '<' and '>' as follows:

```ts
const [basemapList, setBasemapList] = useState<TypeBasemapProps[]>([]);
```

Every function and method must declare its return type explicitly — do not rely on type inference. Use `: void` for functions that do not return a value. This applies to standalone functions, class methods, arrow functions in `useCallback`/`useMemo`, and component functions:

```ts
// ❌ Bad: missing return type
function processLayer(layerPath: string) {
export function MyComponent() {

// ✅ Good: explicit return type
function processLayer(layerPath: string): void {
export function MyComponent(): JSX.Element {
override onHook(): void {
async fetchMetadata(id: string): Promise<void> {
const handleClick = useCallback((): void => { ... }, []);
```

Prefer optional property syntax (`?:`) for class attributes and type/interface properties that may be absent. In most cases, this is clearer than using an explicit `| undefined` union.

```ts
// Preferred in most cases
class LayerInfo {
  layerName?: string;
}

type TypeLayerConfig = {
  sourceUrl?: string;
};

// Use only when presence-vs-absence must be distinguished
class LayerState {
  // Property is always present, but value can be undefined
  sourceUrl: string | undefined;
}
```

Use `property: Type | undefined` only when that distinction is intentional and required by behavior (for example: serialization differences, merge semantics, or APIs that depend on checking whether a key exists).

Do not annotate inferrable literals (`const count = 0`, not `const count: number = 0`).
Prefer `undefined` for internal absent values; convert external OpenLayers `null` returns at the API boundary.
Keep `null` for React node returns, React-managed DOM refs, external APIs that require it, or explicit JSON clearing.
React 19 refs require an initial value: `useRef<T>(null)` for DOM refs and
`useRef<T | undefined>(undefined)` for mutable data. Props accepting DOM refs must accept `React.RefObject<T | null>`.
Use named component exports and template literals rather than `+` for string concatenation.

## 2- Avoid using variable names that are too short.

It is difficult to know what a variable with the name `e` refers to. Is it an `element`, an `event` or anything else whose name starts
with 'e'. In some cases, the name of the referred element does not even begin with 'e'. Don't hesitate to use long names like
`elementOfTheList`. This way, we know that the variable contains an element that comes from a list and if we know the type of the
list, we can even deduce the type of the `elementOfTheList` variable. The use of long variable names contributes to the
self-documentation of our code. This rule may seem to require more time to write our code, but the gain in clarity makes it much
faster to understand what the code does. Moreover, with the cut and paste and auto-completion features provided by the editor,
it doesn't take much longer to enter the code.

## 3- Avoid using existing names in third party libraries to declare elements of the GeoView code.

The OpenLayers library has a base class named Layer. If we use the identifier Layer to define a class in our code and at the same
time we use the Layer class of OpenLayers (`import { Layer } from 'ol/layer';`), it will be difficult to know at first sight the
type of a variable named `layer`. On the other hand, if we define our class as `GVlayer` and we use the OpenLayers `Layer` class
at the same time by associating the `layer` variable with the `Layer` type and `gvLayer` with the `GVlayer` type, the confusion
is thus cleared up.

## 4- Use inheritance whenever possible.

### Inheritance and narrowing

Inheritance eliminates the repetitive code needed to create disjoint classes that have basically the same characteristics. A base
class, whether abstract or not, can be used as a parent at the root of the inheritance tree to provide a starting template for child
classes. Inheritance also allows to exploit polymorphism. To do this, you just need to define a variable with a base class as type,
whether it is abstract or not. This variable can then be assigned any object of a derived class without having to negotiate the type.
Polymorphism allows to expose the common characteristics of the different classes of the inheritance tree. When we want to use child
specific fields, typescript allows us to downcast to the child type allowing us to refer to the child properties. Before downcasting,
it is recommended to verify the actual object type by either using the [_instanceof_](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#instanceof-narrowing)
keyword or a [_type guard function_](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates).

The same reuse principle applies to shared code that is not inherited: check the existing helpers below before writing another one.

### Shared helpers and error boundaries

Before adding a helper or importing another library, check the existing utilities below. This is a
curated discovery index, not an exhaustive API reference; follow the source links for current
signatures and behavior. Share constants from one source and extract repeated logic to the nearest
shared plugin service or core utility.

| Utility/module                                                                                                                                          | Use it for                                                                            | Important constraint                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [DOM helpers](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/dom-helper.ts)                  | Map-scoped IDs, element lookup, selectors, and tabbable elements                      | Keep lookups within the owning map; see the DOM-access section below            |
| [debounce](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/debounce.ts)                       | Coalescing repeated calls, with leading/trailing options                              | Call `cancel()` during owner cleanup; `flush()` immediately runs a pending call |
| [General utilities](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/utilities.ts)             | Timing, IDs, validation, deep clone/merge/equality, formatting, and shared operations | Check each helper's supported inputs; prefer events over polling                |
| [Fetch](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/fetch-helper.ts)                      | HTTP requests with timeouts, aborts, and typed errors                                 | Use the worker helper inside workers; see request guidance below                |
| [Worker fetch helper](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/fetch-worker-helper.ts) | Worker-safe requests with timeout handling                                            | Do not import the main `Fetch` class into workers                               |
| [DateMgt](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/date-mgt.ts)                        | Date parsing/formatting, time zones, durations, and OGC/ESRI time dimensions          | Preserve the intended calendar/instant mode and time-zone semantics             |
| [Constants](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/constant.ts)                      | Shared extensions, regex patterns, timeouts, and other constants                      | Reuse exported values rather than maintaining local copies                      |
| [logger](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/logger.ts)                           | Application, error, and render/hook tracing                                           | Business-flow logging belongs outside store state files                         |
| [AsyncSemaphore](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/async-semaphore.ts)          | Bounded asynchronous concurrency                                                      | Use `withLock()` when the caller needs results or propagated errors             |
| [OGC URL helpers](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/ogc-url-helper.ts)          | Service request parameters and OGC layer-name encoding                                | Reuse protocol-specific encoding rather than hand-building query strings        |
| [LocalStorage](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/core/utils/localStorage.ts)               | Shared local-storage access                                                           | Follow the existing key and serialization conventions                           |
| [GeoUtilities](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/geo/utils/utilities.ts)                   | Geographic geometry, extent, format, measurement, and service operations              | Check existing geo helpers before implementing another algorithm                |
| [Projection](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-core/src/geo/utils/projection.ts)                    | Projection lookup/registration and coordinate/extent transforms                       | Confirm input/output projection and coordinate order                            |

Existing libraries also provide reusable primitives. Prefer the repository wrapper when it adds
GeoView-specific behavior; do not introduce a new dependency merely to duplicate an existing helper.

| Library           | Existing reuse path                                                                                                    | Important constraint                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| OpenLayers (`ol`) | Geometry, extent, format, projection, and rendering primitives; GeoUtilities/Projection wrap shared GeoView operations | Map manipulation stays in controllers/runtime code, not React components        |
| Day.js (`dayjs`)  | DateMgt centralizes configured date plugins and date/time semantics                                                    | Prefer DateMgt for application dates rather than separately configuring plugins |
| proj4             | Projection integrates projection definitions with OpenLayers                                                           | Prefer Projection for shared GeoView transforms and registration                |

Core imports use `@/core/utils/...` or `@/geo/utils/...`; plugins use `geoview-core/...` instead of
core's `@/` alias. Not every utility is a class: some export functions, types, or hooks.

Use `Fetch` from `@/core/utils/fetch-helper`, never raw `fetch()`. It handles timeouts, aborts,
signal merging and typed errors. Choose `fetchJson`, `fetchJsonAsArray` (rejects a non-array response), `fetchEsriJson` (embedded ESRI errors),
`fetchText`, `fetchTextPermissive` (non-2xx probing), `fetchBlobImage`, `fetchBlob`,
`fetchArrayBuffer`, `fetchXMLToJson`, `fetchHeadWithTimeout`, or `fetchProbeUrl` as appropriate.
`fetchWithTimeout` is a legacy JSON alias. Workers instead use `fetchWithTimeout` from
`@/core/utils/fetch-worker-helper`; importing `Fetch` into a worker breaks the build.

`fetchJson`, `fetchArrayBuffer`, and helpers that delegate to them (including `fetchText` and
`fetchEsriJson`) default to no retries. Opt in using the named request option, for example
`Fetch.fetchJson(url, { retryCount: 3 })`: three retries means four attempts total.
`retryCount` must be a nonnegative safe integer. Only bodyless GET/HEAD requests are retried,
after HTTP 429, 500, 502, 503, or 504 responses or network failures.
OGC feature pages and ESRI feature chunks explicitly opt into three retries.
`fetchEsriJson` also retries embedded ESRI errors with codes 429, 500, 502, 503, or 504
within that same budget; other embedded errors fail immediately. ESRI chunk loading
does not add another retry cycle, and timeouts terminate the whole operation.
Readable `Retry-After` headers take precedence
(seconds or HTTP date); otherwise 429 waits are 5/10/20 seconds and other retry waits are
2/5/10 seconds (the last delay is reused for further retries). Network failures wait
1/2/4 seconds with exponential backoff, capped at 10 seconds. Cross-origin services must expose `Retry-After`
through CORS for it to be readable.
The existing timeout covers all attempts, waits, and body reading; caller cancellation also
interrupts retry waits. Other HTTP errors, parsing failures, and non-GET/HEAD requests are not
retried by this shared policy. This is reactive recovery, not a proactive rate limiter:
OGC pagination still follows next links sequentially, and exhausted retries still fail the load.

Use `delay(ms)`, cancellable `doTimeout(ms)` and event-driven `waitFor*` methods instead of raw `setTimeout`
or polling. React timer refs cleaned up with `clearTimeout` are the callback-style exception.
Use `whenThisThen` only when no suitable event exists.

`TIMEOUT.fadingPanelDuration` is deprecated and will be removed in a future breaking release.
Use the owning theme's `theme.transitions.duration.standard` for panel transitions instead.

Catch only the intended recoverable error: check `instanceof`, handle that type, and rethrow all others.
Broad suppression is reserved for documented best-effort boundaries such as optional legend enrichment.
`GeoViewError.throwIfAborted(error)` rethrows aborts during format fallback. Update `@throws` for errors
that now propagate; do not silently replace real failures with warnings.

For fire-and-forget promise chains, attach a terminal `.catch()` that handles rejection. Do not prefix
the chain with the `void` operator when that handler resolves normally; `void` does not handle
rejections. If the catch handler can throw or return a rejected promise, handle that resulting
rejection as well.

### Shared HTML rendering and error boundaries

For external HTML, `UseHtmlToReact` is the shared converter. A JSX call-site try/catch cannot
catch child render errors; malformed-HTML resilience needs a converter change or a real caller boundary,
not a superficial catch around JSX.

Feature values in Details and Data Table may contain sanitized HTML or URLs. A `<` that cannot start
an HTML tag is treated as text, so a value such as `<2.5 Bq/kg` remains visible. Text that resembles
a tag is ambiguous; encode a literal tag-shaped value (for example, `&lt;sample&gt;`) in the source.
Parsed text must remain React text rather than being interpreted as HTML a second time.

### Hidden-layer panel presentation

List panels (data table, details, geochart, time slider) keep visibility-hidden entries in a separate
"Hidden layers" list; the eye toggle shows them again. Out-of-scale entries remain excluded.
Hiding a selected layer returns its panel to the guide; scale changes alone do not clear selection.
The UI owns grouping and focus, while [LayerController](development/architecture/controller-architecture.md#layercontroller)
owns visibility actions. Legend/Layers remain the visibility controls, not consumers of this grouping.

Maintainers can consult the repository's
[hidden-layer implementation reference](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/ui-style-a11y-i18n.md#hidden-layer-panel-implementation)
for internal state, selection, and focus details (#3635).

## 5- Use the spreading operator only when necessary

When you spread two objects in the same object, sooner or later you run the risk of a collision. It is better to assign each
object to an attribute in order to partition their contents rather than cramming everything in the same level.

```ts
const object1 = { a: 'a', collision: 1 };
const object2 = { b: 'b', collision: 2 };

// Here, we have a collision and lose the value of object1.collision
const spreadingCollision = { ...object1, ...object2 };

// Here, value of attribute collision is preserved for both object
const noCollision = { object1, object2 };
```

In some cases, the spreading operator is used to create a duplicate that will not leak into the original property when modified. If the structure of the original object is deep, the spreading operator is not sufficient to avoid leakage. In such cases, use `deepClone` from `@/core/utils/utilities` (it keeps functions and other non-cloneable values by reference), or `structuredClone` for plain serializable data. Lodash is not a GeoView dependency.

## 6- Do not leave dead code in the source code

It is useless to comment old code segments in order to remember how the viewer used to work. This unduly pollutes the code and affects its readability. The code is kept in a github repository and it is possible to go back in time to see how the viewer was coded at a given date.

## 7- How we order the import statements

We do the import statement in the following order

- react
- react-dom
- react-i18next
- MUI (hooks/utilities only — UI components come from their `@/ui/...` module)
- OpenLayers
- other project dependencies (@/core, @/geo and @/api)

We add an empty line between each group of import from different category. Type-only imports use a separate `import type` statement (ESLint `consistent-type-imports`).

```ts
import { useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import { useTranslation } from 'react-i18next';

import { useTheme } from '@mui/material/styles';

import type { ViewOptions } from 'ol/View';
import View from 'ol/View';

import { Box } from '@/ui/layout';
import { Divider } from '@/ui/divider/divider';
import { IconButton } from '@/ui/icon-button/icon-button';
import { CloseIcon } from '@/ui/icons';
import { logger } from '@/core/utils/logger';
import type { EsriBaseRenderer } from '@/geo/utils/renderer/esri-renderer';
import { Plugin } from '@/api/plugin/plugin';
```

**Note:** MUI UI components (`Box`, `Typography`, `IconButton`, etc.) and icons must be imported from GeoView's `@/ui/...` modules, never directly from `@mui/material` or `@mui/icons-material`. MUI hooks and utilities (`useTheme`, `useMediaQuery`) are imported directly from `@mui/material` or `@mui/material/styles`.

**Note:** Inside `geoview-core`, import from the module that defines the symbol, never from an aggregate index ("barrel"): `@/ui`, `@/app`, `@/api`, `@/geo`, `@/core/components` or `@/core/stores`. Do not add new folder `index.ts` files that re-export GeoView modules. Barrels re-export modules that import back into them, creating runtime import cycles where a value can be `undefined` depending on load order. Leaf indexes that only re-export third-party code (`@/ui/icons`, `@/ui/layout`, `@/ui/grid`, `@/ui/form-group`, `@/ui/svg/svg-icon`) are allowed. MUI components without a GeoView wrapper (`FocusTrap`, `ButtonBase`, `Table*`, `Radio*`, `FormControl*`, ...) come from `@/ui/mui-reexports/mui-reexports`. The barrels remain the public surface (`app.tsx`, `core/types/external-types.ts`, `geoview-core/ui` for plugins). Plugins follow the same rule: besides the public `geoview-core` and `geoview-core/ui` entries, import from the defining module and do not add folder `index.ts` barrels. ESLint enforces this with `no-restricted-imports` and `import/no-cycle`. Known remaining cycles are listed as narrow exceptions in `packages/eslint.config.js`; when you break one, remove its files from that list, and never add a file to it to silence a new cycle.

**Note:** For import from a package outside of core use

```ts
import { logger } from 'geoview-core/core/utils/logger';
```

**Note:** Alias an import when its name is identical or too similar to a function, method or variable declared in the same file, so it is clear which one is called.

```ts
// Good: GeoviewRenderer.loadImage wraps the shared helper, which keeps a distinct name
import { loadImage as loadImageFromUtils } from '@/core/utils/utilities';

static loadImage(src: string): Promise<HTMLImageElement | null> {
  return loadImageFromUtils(src).catch(() => null);
}
```

## 8- How we order code at the beginning of a component

Use the following declaration order in **function components and custom hooks**. Keep each group together and omit groups that are not needed:

1. **Props** — destructure component props.
2. **Context** — read React context.
3. **Translation** — initialize translation helpers.
4. **Theme and style** — read the theme and build styles.
5. **Store** — read store selectors and controller hooks.
6. **Constants** — group local constants and values derived from the inputs above.
7. **State and refs** — group `useState` and `useRef` declarations, followed by values derived from that state.
8. **Functions and callbacks** — local helper functions, event handlers, and grouped `useCallback` declarations.
9. **Effects** — group `useEffect` and `useLayoutEffect` declarations after the callbacks they use.
10. **Rendering and return** — rendering helpers, then the final JSX return or the custom hook's returned value.

**Dependencies take precedence:** a derived constant must come after the state, ref, or other value it reads, but before callbacks and effects when possible. For example, `hasChanged` derived from `count` belongs immediately after the state declarations, not below an unrelated `useCallback`. Keep component-independent constants outside the component or hook.

The `const` keyword alone does not determine the group: `const [value, setValue] = useState(...)` belongs in **state**, while `const handleClick = useCallback(...)` belongs in **callbacks**. Keep the hooks shown here unconditional and preserve their call order across renders.

This custom hook illustrates the order after input setup:

```ts
function useCounter(
  initialCount: number,
  onCountChange: (count: number) => void
): { count: number; hasChanged: boolean; increment: () => void } {
  // Constants
  const startingCount = Math.max(0, initialCount);

  // State and state-derived values
  const [count, setCount] = useState(startingCount);
  const hasChanged = count !== startingCount;

  // Callbacks
  const increment = useCallback((): void => {
    setCount((previousCount): number => previousCount + 1);
  }, []);

  // Effects
  useEffect((): void => {
    onCountChange(count);
  }, [count, onCountChange]);

  // Rendering or custom hook result
  return { count, hasChanged, increment };
}
```

## 9- How we format JSDOC

### Documentation conventions

Summaries use third-person singular ("Creates", "Handles", "Checks") and end with a period.
Always leave a blank line before tags. Do not repeat TypeScript types in `@param` or `@returns`;
only `@throws` keeps `{ErrorType}`. Tag descriptions have no trailing period.
Optional parameters say "Optional"; promise returns start with "A promise that resolves...";
omit `@returns` for void methods and mention absent values when applicable.
Document all override parameters. Prefer interface references for wrapper props rather than expanding library interfaces.
Do not use redundant visibility/lifecycle tags (`@private`, `@public`, `@protected`, `@readonly`,
`@override`, `@static`, `@exports`, `@class`, `@abstract`, `@async`, `@description`, `@fires`, `@extends`);
use `@returns`, not `@return`.

- Class properties, interface/type members, module constants and simple type/interface declarations use specific
  single-line `/** ... */` comments, not `//` or unnecessarily expanded blocks.
- Components document `@param props - Properties defined in XProps interface` and a semantic `@returns`;
  mention `null` when it can be returned.
- Handlers have one-sentence JSDoc without tags and are grouped in `// #region Handlers` / `// #endregion`.
  Non-handler `useCallback` functions have full parameter/return documentation.
- `useEffect` and `useMemo` have one-sentence JSDoc. The standardized `memoSxClasses` style memo is exempt.
- When `memo()` is used, its JSDoc explains the concrete re-render saving.
- Preserve existing `TODO`, `NOTE`, `FIXME`, `WCAG`, `TO.DOCONT` and eslint-disable comments.
  Remove issue notes only when the issue is resolved; never convert `// GV` implementation notes to JSDoc.

See [logger trace conventions](development/architecture/logging.md#characteristics-to-know-when-using-logger).

Golden Rule of JSDoc in TypeScript Projects

- Explain why
- Explain behavior
- Explain side effects
- Explain non-obvious constraints

It should NOT:

- Repeat type information already in the signature
- Replace TS visibility keywords
- Duplicate what the compiler already guarantees

```ts
/**
 * Fetches layer metadata from GeoCore.
 *
 * @param geoviewLayerId - UUID of the GeoView layer
 * @param signal - Optional abort signal for request cancellation
 * @returns A promise that resolves with the parsed layer metadata object
 * @throws {LayerNotGeoJsonError} When an error to ...
 */
async function fetchMetadata(geoviewLayerId: string, signal?: AbortSignal): Promise<LayerMetadata> {}
```

Tags Worth Using

- @param
- @returns
- @throws (@throws {TheErrorType} (description)  e.g. @throws {LayerNotGeoJsonError} When...)
- @example
- @deprecated (must include a reason, e.g. `@deprecated Use \`newMethod()\` instead`)
- @see

Tags Usually Overkill in TS

- @private
- @protected
- @public
- @readonly
- @override
- @static

Advanced Best Practice
✔ Short title = one sentence
✔ Blank line
✔ Description text, behavior explanation (if applicable). Do not add the @description tag.
✔ Blank line (if explanation)
✔ Then @param list (parameter - description, Add Optional for optional parameter)
✔ Then @returns
✔ Then @throws (if applicable)

```ts
/**
 * Updates layer visibility state.
 *
 * Given the layerPath, this function retrieves a
 * layer from the domain and set its visibility.
 *
 * @param layerPath - Target layer path
 * @param visible - New visibility state
 * @throws {LayerNotFoundError} When a layer with the provided layer path cannot be found
 */
```

### Propagating `@throws` from called functions

When a function calls another function that throws and does **not** catch the error, the caller must list each specific `@throws` from the callee — not a generic `@throws {Error}`. Copy the exact error types and descriptions, appending `(propagated from \`calledFunction()\`)` to each.

```ts
// ❌ Bad: generic @throws hides the actual error types callers need to handle
/**
 * @throws {Error} When the guide file cannot be fetched (propagated from `Fetch.fetchText()`)
 */

// ✅ Good: each specific error type from the callee is listed individually
/**
 * @throws {RequestTimeoutError} When the request exceeds the timeout duration (propagated from `Fetch.fetchText()`)
 * @throws {RequestAbortedError} When the request was aborted by the caller's signal (propagated from `Fetch.fetchText()`)
 * @throws {ResponseError} When the response is not OK / non-2xx (propagated from `Fetch.fetchText()`)
 * @throws {ResponseEmptyError} When the text response is empty (propagated from `Fetch.fetchText()`)
 * @throws {NetworkError} When a network issue happened (propagated from `Fetch.fetchText()`)
 */
```

**Rules:**

- If the caller catches and handles the error (e.g., logs it, returns a fallback), do **not** add `@throws`
- If the caller wraps the error into a new error type, document the new type only
- If the callee has no `@throws` documentation, check its implementation and document what it actually throws

### Line comments

Separate a `//` comment from the code above it with a blank line, so it visibly introduces the statements that follow it.

```ts
test.addStep('Activating the map-info bar...');

// Clip the top of the section; the bar itself stays on screen below it
await positionSection(context, -40);
```

Skip the blank line when the comment:

- is the first line of a block (directly after `{` or `case x:`), or the first item of an argument list, array or object literal
- continues a comment on the previous line
- trails code on the same line

## 10- How we order functions in component

Follow the [complete component and custom-hook order in section 8](#_8-how-we-order-code-at-the-beginning-of-a-component). Within the functions and callbacks group, place core helper functions before event handlers and keep `useCallback` declarations together. Effects follow callbacks; rendering helpers and the final return come last.

## 11- How we order functions in classes

In classes, functions should be ordered in the following way:

- class name
- static readonly constants (declared at the very top of the class)
- abstracts
- overrides
- public
- private
- events emits/hooks functions
- static public
- static private
- event types

Aim to keep functions and methods within 30–50 lines. When a class method grows beyond that range, split distinct subtasks into clearly named private methods on the same class. Keep the public method focused on coordinating the workflow; do not split code solely to meet a line count.

Use **cyclomatic complexity alongside length** when reviewing functions and callbacks. The ESLint `complexity` rule is not enabled in `packages/eslint.config.js`, so treat its score as a review metric: above 15 warrants review; above 25 is a higher-priority refactoring candidate. A 60-line function with many branches may be harder to maintain than a straightforward 100-line function. Extract coherent decision-making or subtasks, reduce nesting where possible, and preserve behavior with tests. These numbers flag candidates, not automatic violations; consider readability, responsibility, and whether the code is mostly JSX, declarative configuration, or a necessary switch.

Do not split source files based on line count alone. Even files over 1,000 lines can be appropriate when a class or module has one cohesive responsibility. Review whether distinct responsibilities, difficult navigation, or poor testability justify extraction; split only when the new boundary is clear and improves maintainability without adding unnecessary coupling. Keep cohesive files together and use clear method names and regions to navigate them. Test fixtures, type declarations, styles, and configuration data can also be large without needing to be split.

> **Static `readonly` constants belong at the TOP of the class**, right after the class declaration (before the constructor), using `static readonly` — e.g. `static readonly HIGHLIGHT_OPACITY_RATIO = 4;`. Do NOT drop them at the bottom of the file. This applies to configuration/threshold constants; static **methods** still go near the end in the `STATIC METHODS` region.

Each group must be wrapped in `// #region` / `// #endregion` markers so that VS Code can collapse them. Use **UPPER CASE** labels that match the group:

```ts
export class MyController extends AbstractMapViewerController {
  // properties …

  // #region OVERRIDES
  override onHook(): void {
    /* … */
  }
  // #endregion OVERRIDES

  // #region PUBLIC METHODS
  doSomething(): void {
    /* … */
  }
  // #endregion PUBLIC METHODS

  // #region PROTECTED METHODS
  protected helperMethod(): void {
    /* … */
  }
  // #endregion PROTECTED METHODS

  // #region PRIVATE METHODS
  #internalWork(): void {
    /* … */
  }
  // #endregion PRIVATE METHODS

  // #region DOMAIN HANDLERS
  #handleLayerLoaded(sender: unknown, event: LayerLoadedEvent): void {
    /* … */
  }
  // #endregion DOMAIN HANDLERS

  // #region EVENTS
  #emitMyEvent(event: MyEvent): void {
    /* … */
  }
  onceMyEvent(filter?: (event: MyEvent) => boolean): Promise<MyEvent> {
    /* … */
  }
  onMyEvent(callback: MyDelegate): MyDelegate {
    /* … */
  }
  offMyEvent(callback: MyDelegate | undefined): void {
    /* … */
  }
  // #endregion EVENTS

  // #region STATIC METHODS
  static createConfig(): MyConfig {
    /* … */
  }
  // #endregion STATIC METHODS
}

// #region EVENT TYPES
type MyDelegate = EventDelegateBase<MyController, MyEvent, void>;
export interface MyEvent {
  /* … */
}
// #endregion EVENT TYPES
```

**Common region labels used in the codebase:**

| Region label                                                           | Contents                                                                                                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `OVERRIDES`                                                            | Abstract / override methods                                                                                              |
| `PUBLIC METHODS` or `METHODS`                                          | Public instance methods (may have sub-regions like `PUBLIC METHODS - DOMAIN SIMPLE GETTERS`)                             |
| `PROTECTED METHODS`                                                    | Protected instance methods                                                                                               |
| `PRIVATE METHODS`                                                      | Private instance methods                                                                                                 |
| `DOMAIN HANDLERS`                                                      | Private handlers subscribed to domain or `MapViewer` events in controllers                                               |
| `HANDLERS`                                                             | Private handlers for OpenLayers interaction events (for example in `geo/interaction/transform/`)                         |
| `EVENTS`                                                               | Event emit/once/on/off methods (order: `#emit`, `once`, `on`, `off` per event)                                           |
| `STATIC METHODS` or `STATIC PUBLIC METHODS` / `STATIC PRIVATE METHODS` | Static public and private methods                                                                                        |
| `EVENT TYPES` or `EVENTS & DELEGATES`                                  | Delegate types and event interfaces (outside the class body)                                                             |
| `STATE INITIALIZATION`, `STATE GETTERS & HOOKS`, `STATE ADAPTORS`      | Store state files ([store function types](development/architecture/using-store.md#three-function-types-per-store-slice)) |
| `INTERFACE DEFINITION`                                                 | Store state interfaces at the top of each store state file                                                               |

**Rules:**

- A region is only needed when the group has at least one member
- Sub-regions are allowed for large classes (e.g., `PUBLIC METHODS - UI RELATED`)
- The `// #endregion` comment should repeat the label for readability
- Delegate types and event interfaces live **outside** the class, in their own region

## 12- EventHelper handler parameter naming

When subscribing to events emitted through our `EventHelper` delegates, handler methods should use the parameter names `sender` and `event`. The [Event Helper guide](development/architecture/event-helper.md) describes the delegate event system these handlers subscribe to.

This naming is required for consistency and readability across the codebase. These names are also treated as exceptions in our no-unused-parameter ESLint rule, so they should be used even when one of the arguments is not consumed in the implementation.

```ts
// ✅ Good: EventHelper delegate naming convention
this.getMapViewer().onMapMoveEnd((sender, event): void => {
  logger.logDebug('Map moved', event.lonlat);
});

// ✅ Also good when one parameter is intentionally unused
this.getMapViewer().onMapInit((sender, event): void => {
  initializeSomething();
});
```

## 13- Event delegate and payload type declarations

When defining EventHelper delegate types and their associated event payloads in the `// #region EVENT TYPES` section:

- **Delegates** (functions using `EventDelegateBase`) must always be declared with `type`
- **Event payloads** (the data objects carried by the event) must always be declared with `interface`

```ts
// #region EVENT TYPES

// ✅ Good: Event payload is an interface
export interface LayerApiLayerVisibleChangedEvent {
  /** The GV layer whose visibility changed. */
  layer: AbstractBaseGVLayer;
  /** The new visibility state. */
  visible: boolean;
}

// ✅ Good: Delegate is a type alias of EventDelegateBase
export type LayerApiLayerVisibleChangedDelegate = EventDelegateBase<LayerApi, LayerApiLayerVisibleChangedEvent, void>;

// ❌ Bad: Delegate as interface
export interface LayerApiLayerVisibleChangedDelegate { ... }

// ❌ Bad: Event payload as type
export type LayerApiLayerVisibleChangedEvent = { ... };

// #endregion EVENT TYPES
```

**Rationale:** Delegates are type aliases by nature (they alias a function signature via `EventDelegateBase<Sender, Event, Return>`). Event payloads are plain data shapes — `interface` gives them declaration merging capability, inheritance capabilities and clearer intent. Events without data use an empty base interface (for example `MapBaseEvent`), as shown in the [Event Helper guide](development/architecture/event-helper.md#step-2-define-event-payload-types).

## 14- React Performance Patterns

Use `useCallback` for stable event handlers; derive parameters from `event.currentTarget` IDs/data attributes
rather than inline arrow closures. Keep module constants outside components.
Remove unused dependencies, state setters and ref objects from hook dependency arrays.
A value used only as a re-execution trigger is allowed with an explicit "trigger token" comment.

Use `memo()` only for a measurable benefit, commonly list items in `.map()` where only one item's selection changes.
Inline `children` and props that change on every interaction defeat shallow comparison; do not wrap those components by habit.

### useMemo Naming Convention

When using `useMemo`, prefix the variable name with `memo` followed by camelCase to clearly indicate the variable is memoized:

```typescript
// ❌ Bad: Generic variable name doesn't indicate memoization
const filteredList = useMemo(() => {
  return items.filter((item) => item.active);
}, [items]);

// ✅ Good: Prefix with 'memo' to indicate memoized value
const memoFilteredList = useMemo(() => {
  return items.filter((item) => item.active);
}, [items]);

// ✅ Good: Even for computed objects
const memoSortedUsers = useMemo(() => {
  return users.sort((a, b) => a.name.localeCompare(b.name));
}, [users]);

const memoFormattedDate = useMemo(() => {
  return new Date(timestamp).toLocaleDateString();
}, [timestamp]);
```

**Key principles for useMemo:**

- Prefix with `memo` to indicate the variable is memoized
- Use camelCase for the rest of the name
- Only memoize expensive computations (filtering, sorting, complex calculations)
- Be cautious: `useMemo` has a cost—use only when profiling shows performance issues
- Always include proper dependencies array to ensure the memoized value updates correctly

## 15- Prefer `waitFor*` methods for awaiting async conditions

When you need to await an asynchronous condition that is signaled by a `once*` event, always expose it as a `waitFor*` method. These methods check the condition synchronously first (fast-path), and if not yet satisfied, subscribe to the appropriate `once*` event to resolve a Promise.

**Naming convention:** Use the prefix `waitFor` followed by a description of the condition being awaited.

**Implementation pattern:**

```ts
// In the class that owns the event:
waitForBounds(): Promise<Extent | undefined> {
  // Fast-path: already available
  if (this.#bounds !== undefined) return Promise.resolve(this.#bounds);

  // Subscribe to the once event
  return this.onceBoundsInitialized().then((event) => event.bounds);
}

waitForMapReady(): Promise<MapBaseEvent> {
  if (this.#mapReady) return Promise.resolve({});
  return this.onceMapReady();
}
```

**Existing examples:**

| Method                           | Class                    | Resolves when...                                                                    |
| -------------------------------- | ------------------------ | ----------------------------------------------------------------------------------- |
| `waitForMapReady()`              | `MapViewer`              | The map is fully initialized                                                        |
| `waitForMoveEnd()`               | `MapViewer`              | The current animation/interaction completes                                         |
| `waitForRender()`                | `MapViewer`              | The next `rendercomplete` event fires                                               |
| `waitForBounds()`                | `AbstractBaseGVLayer`    | The layer's bounds become available                                                 |
| `waitForLoadedOnce()`            | `AbstractBaseGVLayer`    | The layer (or every leaf layer of a group) has loaded at least once                 |
| `waitForLayerToGetRegistered()`  | `AbstractLayerSet`       | Config must reach `processed`; rejects if it errors before registration             |
| `waitForLayerConfigRegistered()` | `LayerController`        | The layer entry config is registered (optional `timeout`)                           |
| `waitForLayerRegistered()`       | `LayerController`        | The GV layer is registered; rejects if its config errors first (optional `timeout`) |
| `waitForLayerQueryToFinish()`    | `AllFeatureInfoLayerSet` | The layer's query status is `processed` (optional `timeout`)                        |
| `waitForAllLayersStatus()`       | `LayerController`        | All layers reach a given status                                                     |
| `waitForLayersLoaded()`          | `LayerController`        | Map is ready + all layers are loaded                                                |
| `waitForOverviewMapVisibility()` | `MapController`          | Overview map reaches expected visibility                                            |

When a `waitFor*` method accepts a `timeout`, pass it to the `once*` method; the promise rejects when the deadline expires. `EventHelper.waitForEvent` combines a synchronous fast-path, a payload filter, and an optional error event that rejects the promise (see the [Event Helper guide](development/architecture/event-helper.md#eventhelper-static-methods)).

**Why prefer `waitFor*` over `whenThisThen` polling:**

- **Event-driven** — resolves immediately when the condition is met, no polling interval
- **Deterministic** — no risk of missing a short-lived state between poll intervals
- **Self-documenting** — the method name describes exactly what is being awaited
- **Composable** — callers can `await` or combine with `Promise.all`

Use `whenThisThen()` only as a last resort when no event exists for the condition you need to observe.

## 16- `once*` methods must always accept an optional `filter` parameter

Every `once*` method that wraps `EventHelper.onceEventPromise` must expose the optional `filter` parameter and pass it through. This allows callers to wait for a **specific** event occurrence rather than just the next one. A `once*` method may also accept an optional `timeout` (milliseconds) and pass it as the third argument; the promise then rejects when the timeout expires.

**Signature pattern:**

```ts
onceLayerQueried(filter?: (event: LayerQueriedEvent) => boolean, timeout?: number): Promise<LayerQueriedEvent> {
  return EventHelper.onceEventPromise(this.#onLayerQueriedHandlers, filter, timeout);
}
```

**Why:** Without `filter`, callers who need to wait for a specific condition (e.g., a specific layer path) would have to subscribe via `on*`, check the condition manually, and unsubscribe — defeating the purpose of the one-shot helper.

**JSDoc must include:**

```ts
/**
 * Returns a promise that resolves the next time the [event name] event fires.
 *
 * @param filter - Optional filter predicate. When provided, only events passing the filter resolve the promise
 * @param timeout - Optional maximum duration in milliseconds to wait before rejecting
 * @returns A promise that resolves with the event payload when [event name] fires (and passes the filter)
 */
```

Omit the `@param timeout` line when the method has no `timeout` parameter.

**Checklist when adding a new event:** After writing the `#emit*`, `once*`, `on*`, `off*` group, verify that `once*` has `filter?: (event: EventType) => boolean` in its signature and passes it to `onceEventPromise`.

### Testing transient state

When a test triggers an action that emits an event, create the filtered `once*` promise **before** triggering the action. The event may be emitted synchronously, so subscribing afterward can miss it. Filter by the relevant operation and, when available, a stable entity identifier. Use the event payload to identify what changed, then read the owning store to verify its current state; receiving an event alone does not prove that the state is still present.

Keep the test isolated by clearing pre-existing state and registering cleanup for state created by the test.

## <a id="accessibility"></a>17- Accessibility (WCAG 2.1 Level AA)

The [accessibility conventions](development/conventions/accessibility.md) own the shared developer guidance (the [accessibility overview](overview/accessibility.md) covers user-facing behavior and limitations):

- [Best practices and examples](development/conventions/accessibility.md#best-practices) explain semantic controls, focus management, Escape dismissal, tooltips, and image alternatives
- [ARIA guidance](development/conventions/accessibility.md#aria-best-practices) covers names, states, and live announcements
- The [code-review checklist](development/conventions/accessibility.md#code-review-checklist) provides a concise review aid

`IconButton` requires an `aria-label` prop at compile time; reviewers still need to check that its value is meaningful.

## <a id="dom-access"></a>18- Map-scoped DOM access (no direct `document.*`)

Multiple GeoView maps can live on the same HTML page. Every DOM id must therefore be **map-scoped**, and every DOM lookup must be **restricted to a single map's subtree** so it never resolves an element that belongs to a different map. To enforce this, direct `document.getElementById` / `document.querySelector` / `document.querySelectorAll` calls are **banned** in `geoview-core` and flagged by an ESLint `no-restricted-syntax` rule.

Map scoping is necessary, but it does not make DOM access appropriate in every layer. React components own the rendered UI. Keep element lookup, measurement, focus, and other DOM operations at that UI or browser-integration boundary. Controllers should request semantic UI actions or consume semantic values through APIs and events; domains should remain independent of the DOM. Moving a selector behind a helper and calling that helper from a controller only hides the dependency; it does not remove it.

### The `${mapId}-suffix` id convention

DOM ids follow the **generic → specific** format `` `${mapId}-${suffix}` `` (e.g. `map1-shell`, `map1-appBar`, `map1-footerbar-header`). Never use the reversed `` `${suffix}-${mapId}` `` form, and never create an id without a `mapId` prefix. Use the pure ID builder so the convention lives in one place:

```ts
import { DomHelper } from '@/core/utils/dom-helper';

const id = DomHelper.buildGVElementId(mapId, 'shell'); // → "map1-shell"
```

### The wrappers (`@/core/utils/dom-helper`)

DOM lookup helpers scope queries to the map's root element. Use them from UI or browser-integration code that genuinely needs an imperative DOM operation and does not already have the element through a React ref or context. `DomHelper.getGVRootElement(mapId)` throws when the root is absent; other root-scoped lookup helpers also throw in that case. When the root exists, a missing descendant returns `undefined` (or an empty array for `queryGVSelectorAll`).

`buildGVElementId` only constructs a string and can be used wherever a canonical DOM id is needed. The lookup helpers return live DOM elements and belong at the UI boundary; their map-scoped behavior is not a reason for controllers or domains to query or manipulate rendered UI.

| Helper                                       | Use for                                                    | Returns                                        |
| -------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------- |
| `DomHelper.buildGVElementId(mapId, suffix)`  | Creating a canonical `${mapId}-suffix` id                  | `string`                                       |
| `DomHelper.getGVElementById(mapId, suffix)`  | Finding a descendant by its map-relative **suffix**        | `HTMLElement \| undefined`                     |
| `DomHelper.getGVElementByFullId(mapId, id)`  | Finding a descendant when you already hold the **full** id | `HTMLElement \| undefined`                     |
| `DomHelper.getGVRootElement(mapId)`          | Getting the map's **root** element (live DOM)              | `HTMLElement` (throws when the root is absent) |
| `DomHelper.getActiveElementWithinMap(mapId)` | Getting the active element when focus is inside the map    | `Element \| undefined`                         |
| `DomHelper.queryGVSelector(mapId, selector)` | A CSS selector scoped inside the map                       | `HTMLElement \| undefined`                     |
| `DomHelper.queryGVSelectorAll(mapId, sel)`   | A CSS selector (all matches) scoped inside the map         | `HTMLElement[]`                                |

```ts
// ❌ Bad: global, collides across maps, banned by ESLint
const el = document.getElementById(`${mapId}-appBar`);
const tab = document.querySelector('[role="tab"][aria-selected="true"]');

// ✅ Good: map-scoped wrappers
import { DomHelper } from '@/core/utils/dom-helper';

const el = DomHelper.getGVElementById(mapId, 'appBar'); // suffix → builds "map1-appBar", scoped
const btn = DomHelper.getGVElementByFullId(mapId, closeButtonId); // caller already has the full id
const tab = DomHelper.queryGVSelector(mapId, '[role="tab"][aria-selected="true"]');
```

### React: refs and map-scoped lookup

Prefer a component-owned ref or an existing context when the element is already available in the React tree. The shell element is provided through `useShellContainer()`. The map root is not provided through a React context; UI or browser-integration code that needs it by map ID can use `DomHelper.getGVRootElement(mapId)`.

### Root element vs. specific descendant — which API?

This is the key decision:

| You need…                                                                 | Use                                                                                            |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **The root element itself** when the component owns it                    | The component's existing ref                                                                   |
| The root element in UI or browser-integration code, from the **live DOM** | `DomHelper.getGVRootElement(mapId)`                                                            |
| A **specific descendant by id** in UI code when no ref is available       | `DomHelper.getGVElementById(mapId, suffix)` / `DomHelper.getGVElementByFullId(mapId, fullId)`  |
| A **CSS selector** scoped to one map in UI or browser-integration code    | `DomHelper.queryGVSelector(mapId, selector)` / `DomHelper.queryGVSelectorAll(mapId, selector)` |
| The shell element as a React portal/container target                      | `useShellContainer()`                                                                          |

Do not store live map-root or shell DOM elements in Zustand. Use `useShellContainer()` for the shell element; use a component-owned ref when available, or `DomHelper.getGVRootElement(mapId)` for a required map-scoped root lookup. Controllers should not receive DOM elements or call `DomHelper` to implement UI behavior. Expose a semantic action or value instead, such as a request to open a registered panel or a measured layout inset.

**`useShellContainer()` vs. `DomHelper.getGVRootElement()`:** use the shell context for the shell container; use `DomHelper.getGVRootElement(mapId)` to resolve the live map root by ID. The helper throws if the root is absent.

### React refs/context vs. DomHelper

Prefer an existing ref or context in React. Use `DomHelper` for a map-scoped lookup only when UI or browser-integration code needs an element that is not already available:

| Moment of use                                                                                    | Use                                                                      |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| **A component-owned element** in React                                                           | **Its existing ref**                                                     |
| **The shell element** as a React portal/container target                                         | **`useShellContainer()`**                                                |
| **A map root or descendant not already available by ref/context** in UI/browser-integration code | **`DomHelper`**                                                          |
| **In a controller or domain** — request UI behavior or use layout/state information              | **A semantic API, event, or value; not `DomHelper` or an `HTMLElement`** |
| **In tests** — locate a map-owned element for an assertion or interaction                        | **`DomHelper`**                                                          |

### Legitimate exceptions (keep `document.*`, add a disable)

A few lookups are genuinely **not** a single map's descendant. Keep the raw `document.*` call and add a one-line `// eslint-disable-next-line no-restricted-syntax` with a short justification:

- **`<script>` tags** in `<head>` (plugin loading) — not inside any map.
- **The lightbox singleton overlay** (`.yarl__root`) — only one is open page-wide at a time.
- **Caller-provided external divs** (e.g. `createMapFromConfig(divId, …)`) — not necessarily a GeoView root.
- **Generic `@/ui` components** (`slider`, `popover`) that receive a `containerId` prop and have **no** `mapId`.
- **The fullscreen-portaled guide**, which is map-scoped via `[data-map-id="${mapId}"]` but must be queried globally because the portal moves it out of the map root.

> Note: `document.getElementsByClassName` / `getElementsByTagName` are **not** flagged by the rule, but still scope them to a map's root (e.g. `DomHelper.getGVRootElement(mapId).getElementsByClassName(...)`) whenever the result should be map-specific.

## <a id="where-to-log"></a>19- Where to log — controllers, not store state files

Business-flow logging (`logger.logInfo` / `logWarning` / `logError`) belongs at the **application level** — in controllers, domains, layer classes, or APIs. It does **not** belong inside a store state slice (`core/stores/states/*.ts`).

Store state adaptors (`setStore*`, `addStore*`, `removeStore*`) are thin setters. They know _what_ changed but not _why_ — the intent lives in the controller that called them, so the controller logs (for example, `SwiperController.setLayerSide()` calls `setStoreSwiperLayerSide()` and then logs). React components keep their own `logTraceRender` / `logTraceUseEffect` / `logTraceUseMemo` calls — those trace rendering, not business flow, and are unaffected by this rule.

See **[Logging — Where to log](development/architecture/logging.md#where-to-log-controllers-not-store-state-files)** for the rule and its example, and **[Using the Store](development/architecture/using-store.md)**.

## <a id="no-mapviewer-in-components"></a>20- Components go through controllers, never the `MapViewer`

React components — core components **and** plugin components — must never receive a `MapViewer` prop or touch `mapViewer.map` (the raw OpenLayers map). They take a `mapId` (or a `ControllerRegistry` for plugin components rendered outside the `MapViewer` React context) and go through controllers.

```tsx
// ❌ Bad: the component reaches into the MapViewer and OpenLayers
<Swiper viewer={this.mapViewer} controllerRegistry={this.controllerRegistry} />;
// ...inside the component:
const size = viewer.map.getSize();
viewer.map.render();

// ✅ Good: the component only knows controllers
<Swiper controllerRegistry={this.controllerRegistry} />;
// ...inside the component:
const { mapController } = controllerRegistry;
const size = mapController.getMapSize();
mapController.forceMapToRender();
```

**If the controller has no method for what you need, add one to the controller** — do not bypass it. The OpenLayers detail belongs in the controller, not in the component:

```typescript
// In MapController
getMapSize(): number[] | undefined {
  return this.getMapViewer().map.getSize();
}
```

`this.mapViewer` remains available inside the plugin class itself (e.g. `this.mapViewer.mapId`, lifecycle wiring), but it must not leak into the rendered component. All other plugins already follow this — they pass `mapId`, not the viewer.

See **[Controller Architecture — Best Practices](development/architecture/controller-architecture.md#best-practices)**.

## 21- Styling and CSS conventions

Styling, spacing, and theming conventions are collected in a dedicated document since this area is expected to keep growing: [styling-best-practices.md](development/conventions/styling-best-practices.md).
