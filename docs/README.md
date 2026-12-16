# GeoView Documentation

Welcome to the GeoView documentation! The pages are grouped by what you want to do: understand GeoView, embed and configure it, call its API, extend it, change its code, test it, or maintain the project.

> **🔍 Something not working?** See the **[Troubleshooting Guide](guide/troubleshooting.md)** for how GeoView reports errors and what to do when things go wrong. Looking for a page that moved? See [Where did this page go?](overview/moved-pages.md)

## Choose Your Path

| I want to...                                   | Go to                       | Folder         |
| ---------------------------------------------- | --------------------------- | -------------- |
| Understand what GeoView is and what it can do  | [Overview](#overview)       | `overview/`    |
| Embed, configure, or use GeoView on a web page | [Guide](#guide)             | `guide/`       |
| Call the API or listen to events               | [Reference](#reference)     | `reference/`   |
| Build a package that extends GeoView           | [Extending](#extending)     | `extending/`   |
| Change GeoView itself                          | [Development](#development) | `development/` |
| Run or understand the tests                    | [Testing](#testing)         | `testing/`     |
| Release or maintain the project                | [Maintainers](#maintainers) | `maintainers/` |

## Overview

**Location:** `overview/`

What GeoView is, for everyone:

- **[Where GeoView fits](overview/geoview-comparison.md)** - Four geospatial product categories and their trade-offs, with links to representative examples, to help you choose a standalone viewer, portal integration, or another approach
- **[GeoView Capabilities](overview/geoview-capabilities.md)** - Supported data, exploration tools, optional packages, HTML/API customization, accessibility support, and deployment considerations
- **[Accessibility](overview/accessibility.md)** - Accessibility features, interaction patterns, and documented limitations
- **[GeoView Terminology](overview/terminology.md)** - Glossary of terms used in the docs and source code

## Guide

**Location:** `guide/`

How to embed, configure, and use GeoView:

- **[Creating Maps](guide/config/create-map.md)** - Declarative (HTML) and programmatic approaches
- **[Configuration Reference](guide/config/configuration-reference.md)** - Complete configuration schema and options
- **[Layers Overview](guide/layers/layers.md)** - Layer types, configuration, and concepts
- **[OGC Raster and Vector Interoperability](guide/layers/ogc-raster-vector-interoperability.md)** - Associate WMS layers with WFS or OGC API Features records and styles
- **[Layer Sets](guide/layers/layersets.md)** - Layer set concepts and management
- **[Packages Overview](guide/packages/README.md)** - Package list, loading, and links to each package README
- **[Troubleshooting](guide/troubleshooting.md)** - Error messages, notifications, and what to do when something goes wrong

## Reference

**Location:** `reference/`

Programmatic access for integrators. Start with the [CGPV Global Object](reference/api/cgpv.md) to learn how GeoView initializes maps, then use [`cgpv.api`](reference/api/api.md) to interact with them.

### API Reference

- **[API Reference Index](reference/api/README.md)** - Entry points and [how to choose a public API](reference/api/README.md#choose-a-public-api)
- **[Accessing a Map Viewer](reference/api/api.md#accessing-a-map-viewer)** - Find a map by ID, wait for it to be registered, or list available map IDs
- **[MapViewer API](reference/api/map-viewer-api.md)** - MapViewer instance methods
- **[Layer API](reference/api/layer-api.md)** - Layer management (add, remove, configure)
- **[Geometry API](reference/api/geometry-api.md)** - Drawing and managing geometries
- **[API Utilities](reference/api/utilities.md)** - Utility functions (core, geo, projection, date)
- **[Accessing Types](reference/api/accessing-types.md)** - TypeScript type definitions

### Events

- **[Events Index](reference/events/README.md)** - Event catalogs
- **[Event System](reference/events/event-system.md)** - Core event concepts and architecture
- **[Map Events](reference/events/map-events.md)** - Map-specific events
- **[Layer Events](reference/events/layer-events.md)** - Layer-specific events
- **[Layer Set Events](reference/events/layerset-events.md)** - Layer set events

### TypeScript API Reference (TypeDoc)

> **📚 Complete API Reference:** For detailed TypeScript interfaces, types, classes, and functions, see our auto-generated [TypeDoc API Documentation](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/)

**What's in TypeDoc:**

- ✓ All exported classes, interfaces, and types
- ✓ Complete function signatures with parameter details
- ✓ JSDoc comments and usage examples
- ✓ Cross-referenced type definitions
- ✓ Event payload types and validation functions

**Use TypeDoc for:**

- Looking up exact type definitions
- Finding all available methods on a class
- Understanding event payload structures
- Exploring internal class hierarchies
- TypeScript type checking in your IDE

## Extending

**Location:** `extending/`

Guides for package authors:

- **[Core Package Development](extending/core-packages.md)** - Creating TypeScript packages (Rush.js)
- **[JavaScript Package Development](extending/javascript-packages.md)** - Creating vanilla JS packages (legacy)
- **[Packages Overview](guide/packages/README.md)** - Package list, loading, and links to each package README

## Development

**Location:** [`development/`](development/)

How core works and how to change it. Start with the [Development index](development/README.md).

- **[Best Practices](development/conventions/best-practices.md)** - Coding standards and conventions
- **[Styling Best Practices](development/conventions/styling-best-practices.md)** - Styling, CSS, and theming conventions
- **[Theming](development/conventions/theming.md)** - UI themes and colors
- **[Object-Oriented Patterns](development/conventions/object-oriented.md)** - OOP patterns in GeoView
- **[Controller Architecture](development/architecture/controller-architecture.md)** - Controller and domain design
- **[Event Helper](development/architecture/event-helper.md)** - Delegate event system
- **[Using Zustand Store](development/architecture/using-store.md)** - State management internals
- **[Layer Set Architecture](development/architecture/layerset-architecture.md)** - Layer Set system internals
- **[Layer Filters](development/architecture/layer-filters.md)** - How layer filter sources combine for the map, data table, and queries
- **[Time Dimension](development/architecture/time-dimension.md)** - Temporal data from OGC and ESRI services and the time slider
- **[Logging](development/architecture/logging.md)** - Logging standards and practices
- **[Notifications](development/architecture/notifications.md)** - Snackbar messages and the notifications panel
- **[Adding Layer Types](development/how-to/adding-layer-types.md)** - Implementing new layer types
- **[Event Creation](development/how-to/event-creation.md)** - Adding `LayerApi` events
- **[Developer Troubleshooting](development/troubleshooting.md)** - Service-specific fixes and known issues
- **[Using AI Assistants](development/using-ai.md)** - Copilot agents, skills, instructions and CLI for this repo

## Testing

**Location:** [`testing/`](testing/)

How GeoView is tested. Start with the [Testing index](testing/README.md) to choose between the automated suite and the manual release plan.

- **[Test Suite Guide](testing/automated/README.md)** - Overview, available suites, architecture
- **[Using the Test Suite](testing/automated/using-test-suite.md)** - Configuration, running tests, interpreting results
- **[Test Catalog](testing/automated/test-catalog.md)** - Every test by group, suite, and tester
- **[Test Architecture](testing/automated/test-architecture.md)** - Framework design and execution model
- **[Creating Custom Tests](testing/automated/creating-tests.md)** - Adding new suites and testers
- **[Test Templates](testing/automated/test-templates.md)** - Copy-paste templates for every test category
- **[API Reference](testing/automated/api-reference.md)** - Assertion methods and helpers
- **[Release Testing Plan](testing/release/README.md)** - Manual release-testing checklist
- **[A11Y Review Notes](testing/accessibility-review.md)** - Notes from the GeoView accessibility review

## Maintainers

**Location:** `maintainers/`

How the project is released and maintained:

- **[Dependency Management](maintainers/dependency-management.md)** - Toolchain, dependency updates and security audits
- **[CI Workflows](maintainers/ci-workflows.md)** - GitHub Actions builds, deployment and type publication
- **[Release Workflow](maintainers/release-workflow.md)** - Preparing, testing, publishing, and syncing a release
- **[Release Candidate Tracker](maintainers/RELEASE-CANDIDATE.md)** - Verified changes recorded for the next release notes

## 🗺️ Documentation Quick Navigation

### Common Tasks

| Task             | Documentation                                                         |
| ---------------- | --------------------------------------------------------------------- |
| Create a map     | [Creating Maps](guide/config/create-map.md)                           |
| Access a map     | [Accessing a Map Viewer](reference/api/api.md#accessing-a-map-viewer) |
| Add a layer      | [Layer API](reference/api/layer-api.md#adding-a-layer)                |
| Create a package | [Core Package Development](extending/core-packages.md)                |
| Handle events    | [Event System](reference/events/event-system.md)                      |
| Use utilities    | [API Utilities](reference/api/utilities.md)                           |
| Draw geometry    | [Geometry API](reference/api/geometry-api.md)                         |
| Run tests        | [Test Suite Guide](testing/automated/using-test-suite.md)             |
| Troubleshooting  | [Troubleshooting](guide/troubleshooting.md)                           |
| Contribute code  | [Best Practices](development/conventions/best-practices.md)           |

## 📁 Documentation Structure

```text
docs/
+-- README.md (this file), sidebar.md, index.html
+-- overview/             # What GeoView is (everyone)
+-- guide/                # Embed and configure GeoView (integrators)
    +-- config/           # Map configuration and creation
    +-- layers/           # Layer types and configuration
    +-- packages/         # Package list and loading
    +-- troubleshooting.md
+-- reference/            # Programmatic access (integrators)
    +-- api/              # API reference documentation
    +-- events/           # Event system documentation
+-- extending/            # Write a package (package authors)
+-- development/          # Change GeoView itself (core contributors)
    +-- architecture/     # How core works
    +-- conventions/      # Coding, styling and theming conventions
    +-- how-to/           # Step-by-step guides
+-- testing/              # Quality assurance
    +-- automated/        # In-browser test suite
    +-- release/          # Manual release testing plan
+-- maintainers/          # Project operations (release, CI, dependencies)

TypeDoc (Auto-generated):
+-- docs/typedoc/         # Complete TypeScript API reference
    +-- modules.html      # All exported modules
    +-- classes/          # Class documentation
    +-- interfaces/       # Interface definitions
    +-- types/            # Type definitions
    +-- functions/        # Function signatures
```

### Where a new page goes

- Explains the product to anyone: `overview/`.
- Shows how to embed, configure, or use GeoView: `guide/`.
- Documents the public API or events: `reference/`.
- Shows how to build a package: `extending/`.
- Explains how core works or how to change it: `development/`.
- Describes how GeoView is tested: `testing/`.
- Describes how the project is released or maintained: `maintainers/`.

### Documentation Types Explained

| Type                  | Location                       | Purpose                              | When to Use                             |
| --------------------- | ------------------------------ | ------------------------------------ | --------------------------------------- |
| **API Reference**     | `docs/reference/api/`          | Complete API function reference      | Looking up API methods and parameters   |
| **Configuration**     | `docs/guide/config/`           | Map creation and configuration       | Setting up maps and configuring GeoView |
| **TypeDoc Reference** | `docs/typedoc/`                | Complete TypeScript API definitions  | Looking up exact types and signatures   |
| **Developer Guides**  | `docs/development/`            | Internal architecture and patterns   | Contributing to GeoView core            |
| **Extension Guides**  | `docs/extending/`              | Creating packages                    | Building GeoView extensions             |
| **Package READMEs**   | `packages/<package>/README.md` | Configuration and API of one package | Configuring or using a specific package |

## 💡 Key Concepts

### Events vs Actions

GeoView uses a clear separation between **listening to events** and **performing actions**:

- **Events (Listening):** Use MapViewer/Layer event handlers
  - Example: `cgpv.api.getMapViewer('map1').onMapMoveEnd((payload) => { ... })`
- **Actions (Modifying State):** Use controller methods
  - Example: `mapController.zoomToExtent(extent)`

See [Using Zustand Store](development/architecture/using-store.md) for details on the architecture.

### Package Development

Package development uses TypeScript and the monorepo structure. See the [Core Package Development Guide](extending/core-packages.md) for complete instructions.

## ✍️ Contributing to Documentation

### Where documentation lives

Each topic has one owner. Write the content in its owner and link to it from other documents instead of copying it: copies drift, and every change then has to be repeated in several files.

| Topic                                                                          | Owner                                                                                                                                              | Other documents                                                                                                                                                               |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One package: purpose, configuration, properties, examples, and API             | The package README, `packages/<package>/README.md`, written from the [package README template](extending/core-packages.md#package-readme-template) | Link to the README; do not repeat its properties or examples                                                                                                                  |
| Package system: overview, package index, and how each package is loaded        | [Packages Overview](guide/packages/README.md), including [Loading Packages](guide/packages/README.md#loading-packages)                             | Notes on `appBar`, `footerBar`, `navBar`, and `corePackages` link to Loading Packages                                                                                         |
| Creating a package                                                             | [Core Package Development](extending/core-packages.md)                                                                                             | Link to the guide instead of summarizing its steps                                                                                                                            |
| Map configuration schema, including the generic `corePackagesConfig` mechanism | [Configuration Reference](guide/config/configuration-reference.md)                                                                                 | Package-specific properties stay in the package README                                                                                                                        |
| Layer types and layer behaviour                                                | [Layers](guide/layers/)                                                                                                                            | Configuration docs give the settings and link to the concept                                                                                                                  |
| Time dimension behaviour                                                       | [Time Dimension](development/architecture/time-dimension.md)                                                                                       | Layer and time-slider docs give their settings and link to it                                                                                                                 |
| Events and controllers                                                         | [Events](reference/events/)                                                                                                                        | Link to the relevant event page                                                                                                                                               |
| API methods, parameters, and types                                             | [TypeDoc](#typescript-api-reference-typedoc)                                                                                                       | [API Reference](reference/api/) pages keep concepts, concise summary tables, and usage examples; link to TypeDoc instead of copying code definitions or exhaustive signatures |
| Internal architecture and development practices                                | Guides in `development/`                                                                                                                           | Link to the guide section                                                                                                                                                     |
| Project operations: releases, CI, and dependencies                             | Guides in `maintainers/`                                                                                                                           | Link to the guide section                                                                                                                                                     |

### Linking Rules

- **Within published docs (`docs/`)**, use docs-root paths for links to another page, such as `guide/config/create-map.md` or `README.md`; use `#heading` for a heading on the same page. Do not use `./`, `../` or a bare sibling file name such as `cgpv.md` (from a page in a sub-folder) for cross-page links. Docsify resolves every link from the docs root (`relativePath` is not set in `docs/index.html`), so these become invalid routes such as `#/./create-map` or `#/cgpv`, and `./README.md` in a sub-folder silently opens the documentation home page instead of the folder README. GitHub resolves the same links from the file, so they look correct in a GitHub preview and break only on the site.
- **Heading anchors** must match the IDs of the site where the link is read. Docsify collapses repeated hyphens and adds `_` before a leading digit, so `## 13- Event delegate and payload type declarations` is `#_13-event-delegate-and-payload-type-declarations` in `docs/`, but `#13--event-delegate-and-payload-type-declarations` on GitHub, which package READMEs use. For the same reason, `Layers — Styles` is `#layers-styles` in `docs/` and `#layers--styles` on GitHub. Docsify also turns `&` into `amp` and `'` into `39`, as in `#layers-amp-styles`.
- **When you write a heading that other pages link to**, prefer one whose GitHub and Docsify IDs are identical: letters, digits and single hyphens, no leading digit, and no `—`, `&` or `'`. A numbered heading such as `### 3.2.7 Initial Settings` has two different IDs, so every link to it is right on one site and broken on the other.
- **In `.github/ISSUE_TEMPLATE/` files**, use absolute URLs (a GitHub URL on `develop` or the published docs site). The template is copied into an issue, so the relative paths of the template file no longer apply.
- **From `docs/` to repository files outside `docs/`**, use a GitHub URL on `develop`, for example `https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-swiper/README.md`. The documentation site publishes only the `docs/` folder, so relative links to `packages/` or `.github/` work on GitHub but break on the site. Use the public URL for deployed demos and generated TypeDoc.
- **From a package README to `docs/`**, use a relative link such as `../../docs/guide/packages/README.md#loading-packages`. Package READMEs are read on GitHub.
- When you move content, keep any information that exists only in the old location, remove the old copy, and update the links that pointed to it.
- When you add a document, add it to [`sidebar.md`](sidebar.md) and to this README, and cross-reference related documents.
- From `packages/`, run `npm run docs:check` to validate local links, heading IDs, issue template URLs, and links to repository files on `develop`. The same check runs on pull requests. It does not fetch external sites.
