# GeoView AI Coding Agent Instructions

## Project Overview

GeoView is a lightweight React+TypeScript geospatial viewer built on OpenLayers for the Canadian Geospatial Platform. This is a **Rush monorepo** with multiple packages under `packages/`:

- **geoview-core**: Main package - the webpack starter/loader that provides APIs, layers, UI, and map rendering
- **geoview-{about-panel,aoi-panel,custom-legend,drawer,filter-panel,geochart,stac-browser,swiper,time-slider}**: Plugin packages that consume geoview-core APIs. Package index and where each id is added: [Loading Packages](../docs/guide/packages/README.md#loading-packages)
- **geoview-test-suite**: Test engine package for creating and running tests

**Key Architecture**: Plugins import and use geoview-core APIs. Core is the foundation; plugins extend functionality.

**NEVER reference files from `packages/geoview-core/public/builds/`** — this folder contains old bundled build artifacts (`cgpv-main-*.js`) with stale, outdated code. Always use the actual source files under `packages/geoview-core/src/` as the source of truth.

## Build & Dev Workflow

Use Rush, not npm/pnpm directly: `rush install` (committed lockfile), `rush update` (after changing a `package.json`), `rush build`, `rush serve` (http://localhost:8080). From `packages/`: `npm run format`, `npm run lint`, `npm run fix`, `npm run check` (non-mutating; `rush build` runs it and does not auto-fix).

- **NEVER** run `npm install` or `npm audit fix`: this Rush/pnpm workspace has no `package-lock.json`, and `npm audit fix` would corrupt the dependency tree.
- Formatting and lint rules live in `packages/.prettierrc` (140-char width, single quotes, ES5 trailing commas, LF) and `packages/eslint.config.js`.
- `packages/tsconfig.base.json` enables `strict` plus `noUnusedLocals`, `noImplicitReturns`, `noImplicitOverride` and `isolatedModules`: unused imports, missing returns and a missing `override` are compile errors.

Details: [Local Setup](../CONTRIBUTING.md#local-setup) and [Style Guide](../CONTRIBUTING.md#style-guide); for dependency work, [Update Commands](../docs/maintainers/dependency-management.md#update-commands) and [pnpm vs npm audit](../docs/maintainers/dependency-management.md#pnpm-vs-npm-audit).

## Specialist Reference (read on demand, not always loaded)

For documentation edits, read [documentation.md](ai/documentation.md) for audience ownership and optional summary synchronization.

Read only the doc(s) relevant to the task, and only the linked **section** of each: search for the heading, read to the next heading of the same level, and expand only if that is insufficient (see `AGENTS.md` → Reading linked docs). Short scoped rules auto-load from `.github/instructions/`.

> **DOCUMENTATION OWNERSHIP:** Keep user guides brief and public developer docs conceptual. Each public topic has one owner listed in [Where documentation lives](../docs/README.md#where-documentation-lives); link to it instead of copying. Internal maintenance details and AI procedures belong in AI references; cross-link them with public behavioral contracts and synchronize both. Follow [documentation.md](ai/documentation.md) for ownership and summary rules.

| Topic                                                                   | Doc                                                       | Specialist agent           |
| ----------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------- |
| Shared GeoView terminology                                              | [terminology.md](../docs/overview/terminology.md)      | All agents                 |
| Cross-package architecture, design decisions, API design                | [code-map.md](ai/code-map.md) and relevant subsystem docs | GeoViewArchitect           |
| Controllers, domains, store, events                                     | [controllers-store.md](ai/controllers-store.md)           | ControllerStoreExpert      |
| Map/geo runtime: viewer, projections, rotation, OL interactions, swiper | [map-architecture.md](ai/map-architecture.md)             | MapGeoExpert               |
| Package schema, lifecycle, translations, and specific runtime           | [packages.md](ai/packages.md)                             | Relevant domain specialist |
| Layers, proxy, opacity, visibility, filters, time                       | [layers.md](ai/layers.md)                                 | LayerExpert                |
| Config, schema defaults, GeoCore                                        | [config-schema.md](ai/config-schema.md)                   | LayerExpert                |
| TypeScript / React conventions                                          | [typescript-react.md](ai/typescript-react.md)             | BranchReview               |
| JSDoc, comments, logging                                                | [jsdoc-logging.md](ai/jsdoc-logging.md)                   | BranchReview               |
| Styling, UI library, a11y, i18n                                         | [ui-style-a11y-i18n.md](ai/ui-style-a11y-i18n.md)         | UIA11yReviewer             |
| Test suite authoring                                                    | [test-suite.md](ai/test-suite.md)                         | TestCreator                |
| Manual release-testing plan                                             | [release-testing.md](ai/release-testing.md)               | TestCreator                |
| Build, gh-pages, dependency audit                                       | [build-deploy.md](ai/build-deploy.md)                     | DepUpdate                  |

Also: `AGENTS.md` (delegation policy), `.github/memories/repo/` (gotchas), `docs/development/` (deep docs).

**Knowledge upkeep**: public docs own concepts/behavior; AI references own linked internal maintenance details and workflows; memory holds short gotchas — see `AGENTS.md` → Knowledge upkeep.

**Non-negotiables**: components go through controllers (never `MapViewer`); no `any`, explicit return types, `undefined` over `null`; `Fetch`, `delay()`, dom-helper wrappers, `logger`; UI and icons from direct `@/ui/...` modules (no internal barrel imports); strings via `t()` in `en` and `fr`; never delete TODO/NOTE/FIXME/WCAG comments.

## Key Files to Reference

- [layerset-architecture.md](../docs/development/architecture/layerset-architecture.md) — Layer data synchronization
- [adding-layer-types.md](../docs/development/how-to/adding-layer-types.md) — Extending layer support
- [best-practices.md](../docs/development/conventions/best-practices.md) — Code style and architecture patterns
- [styling-best-practices.md](../docs/development/conventions/styling-best-practices.md) — Styling, spacing, and theming
- [using-store.md](../docs/development/architecture/using-store.md) — Zustand usage
- [event-helper.md](../docs/development/architecture/event-helper.md) — Delegate event system
- [controller-architecture.md](../docs/development/architecture/controller-architecture.md) — Controller and domain design
- [time-dimension.md](../docs/development/architecture/time-dimension.md) — Time dimension parsing and time slider
- [layer-filters.md](../docs/development/architecture/layer-filters.md) — Layer filter architecture
- [troubleshooting.md](../docs/development/troubleshooting.md) — Service-specific fixes and known issues

## Where Code Lives

The [AI code map](ai/code-map.md) lists `geoview-core/src` folder responsibilities, path aliases, plugin locations and typical entry points.

## TypeDoc-First API Documentation

Pages in `docs/reference/api/` and `docs/reference/events/` explain concepts, access patterns and examples, and link to the [TypeDoc reference](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/) for method signatures instead of listing them (see [Where documentation lives](../docs/README.md#where-documentation-lives)).
