# GeoView Documentation

Welcome to the GeoView documentation! This documentation is organized by audience and use case.

## For Evaluators and Integrators

- [Where GeoView fits](app/geoview-comparison.md) explains four geospatial product categories and their trade-offs, links to representative examples, and helps you choose a standalone viewer, portal integration, or another approach.
- [GeoView capabilities](app/geoview-capabilities.md) highlights supported data, exploration tools, optional packages, HTML/API customization, accessibility support, and deployment considerations.

## 📖 For GeoView Users (API Documentation)

> **🔍 Something not working?** See the **[Troubleshooting Guide](app/ui/troubleshooting.md)** for how GeoView reports errors and what to do when things go wrong.

### API Reference

**Location:** [`app/api/`](app/api/)

Start with the [CGPV Global Object](app/api/cgpv.md) to learn how GeoView initializes maps, then use [`cgpv.api`](app/api/api.md) to interact with them.

- **[Accessing a Map Viewer](app/api/api.md#accessing-a-map-viewer)** - Find a map by ID, wait for it to be registered, or list available map IDs
- **[MapViewer API](app/api/map-viewer-api.md)** - MapViewer instance methods
- **[Layer API](app/api/layer-api.md)** - Layer management (add, remove, configure)
- **[Geometry API](app/api/geometry-api.md)** - Drawing and managing geometries
- **[API Utilities](app/api/utilities.md)** - Utility functions (core, geo, projection, date)

### Layers

**Location:** [`app/layers/`](app/layers/)

Layer types, configuration, and management:

- **[Layers Overview](app/layers/layers.md)** - Layer types, configuration, and concepts
- **[OGC Raster and Vector Interoperability](app/layers/ogc-raster-vector-interoperability.md)** - Associate WMS layers with WFS or OGC API Features records and styles
- **[Layer Sets](app/layers/layersets.md)** - Layer set architecture and management

### Events

**Location:** [`app/events/`](app/events/)

Event system and event handling:

- **[Event System](app/events/event-system.md)** - Core event concepts and architecture
- **[Controllers API](app/events/controllers.md)** - Controllers for performing actions
- **[Event Creation](development/how-to/event-creation.md)** - Core contributor entry point for adding `LayerApi` events
- **[Map Events](app/events/map-events.md)** - Map-specific events
- **[Layer Events](app/events/layer-events.md)** - Layer-specific events
- **[Layer Set Events](app/events/layerset-events.md)** - Layer set events

### Configuration

**Location:** [`app/config/`](app/config/)

Map creation and configuration:

- **[Creating Maps](app/config/create-map.md)** - Declarative (HTML) and programmatic approaches
- **[Configuration Reference](app/config/configuration-reference.md)** - Complete configuration schema and options

### Packages

**Location:** [`app/packages/`](app/packages/)

Package system and development:

- **[Packages Overview](app/packages/)** - Package list, loading, and links to each package README

### Testing

- **[Test Suite Guide](testing/automated/README.md)** — Overview, available suites, architecture
- **[Using the Test Suite](testing/automated/using-test-suite.md)** — Configuration, running tests, interpreting results
- **[Test Catalog](testing/automated/test-catalog.md)** — Every test by group, suite, and tester
- **[Test Architecture](testing/automated/test-architecture.md)** — Framework design and execution model
- **[Creating Custom Tests](testing/automated/creating-tests.md)** — Adding new suites and testers
- **[Test Templates](testing/automated/test-templates.md)** — Copy-paste templates for every test category
- **[API Reference](testing/automated/api-reference.md)** — Assertion methods and helpers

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

## 🔧 For GeoView Developers (Internal Development)

**Location:** `programming/`

Best practices and patterns for contributing to GeoView core:

- **[Best Practices](development/conventions/best-practices.md)** - Coding standards and conventions
- **[Styling Best Practices](development/conventions/styling-best-practices.md)** - Styling, CSS, and theming conventions
- **[GeoView Terminology](programming/terminology.md)** - Glossary of terms used in the docs and source code
- **[Controller Architecture](development/architecture/controller-architecture.md)** - Controller and domain design
- **[Event Helper](development/architecture/event-helper.md)** - Delegate event system
- **[Using Zustand Store](development/architecture/using-store.md)** - State management internals
- **[Layer Set Architecture](development/architecture/layerset-architecture.md)** - Layer Set system internals
- **[Layer Filters](development/architecture/layer-filters.md)** - How layer filter sources combine for the map, data table, and queries
- **[Time Dimension](development/architecture/time-dimension.md)** - Temporal data from OGC and ESRI services and the time slider
- **[Adding Layer Types](development/how-to/adding-layer-types.md)** - Implementing new layer types
- **[Logging](development/architecture/logging.md)** - Logging standards and practices
- **[Notifications](development/architecture/notifications.md)** - Snackbar messages and the notifications panel
- **[Object-Oriented Patterns](development/conventions/object-oriented.md)** - OOP patterns in GeoView
- **[Developer Troubleshooting](development/troubleshooting.md)** - Service-specific fixes and known issues
- **[Dependency Management](maintainers/dependency-management.md)** - Toolchain, dependency updates and security audits
- **[CI Workflows](maintainers/ci-workflows.md)** - GitHub Actions builds, deployment and type publication
- **[Release Workflow](maintainers/release-workflow.md)** - Preparing, testing, publishing, and syncing a release
- **[Release Testing Plan](testing/release/README.md)** - Manual release-testing checklist and release candidate tracker
- **[Using AI Assistants](development/using-ai.md)** - Copilot agents, skills, instructions and CLI for this repo

## 🔌 For Packages & Extension Developers

**Location:** `app/`

Guides for extending GeoView functionality:

### Package Development

- **[Packages](app/packages/)** - Package list, loading, and links to each package README
- **[Core Package Development](extending/core-packages.md)** - Creating TypeScript packages (Rush.js)
- **[JavaScript Package Development](extending/javascript-packages.md)** - Creating vanilla JS packages (legacy)

### Documentation Organization

> **📂 Documentation Structure:**
>
> - **For API Users:** See [API Reference](app/api/), [Layers](app/layers/), and [Events](app/events/)
> - **For Core Developers:** See [Best Practices](development/conventions/best-practices.md)

## 📋 Additional Resources

### UI & Theming

- **[Accessibility](app/accessibility.md)** - Accessibility features, interaction patterns, and documented limitations
- **[A11Y Review Notes](testing/accessibility-review.md)** - Notes from the GeoView accessibility review
- **[Theming](development/conventions/theming.md)** - UI themes and styling
- **[Troubleshooting](app/ui/troubleshooting.md)** - Error messages, notifications, and what to do when something goes wrong

### Configuration

- **[Creating Maps](app/config/create-map.md)** - Map initialization methods
- **[Accessing Types](app/accessing-types.md)** - TypeScript type definitions

## 🗺️ Documentation Quick Navigation

### Common Tasks

| Task             | Documentation                                                   |
| ---------------- | --------------------------------------------------------------- |
| Create a map     | [Creating Maps](app/config/create-map.md)                       |
| Access a map     | [Accessing a Map Viewer](app/api/api.md#accessing-a-map-viewer) |
| Add a layer      | [Layer API](app/api/layer-api.md#adding-a-layer)                |
| Create a package | [Core Package Development](extending/core-packages.md)          |
| Handle events    | [Event System](app/events/event-system.md)                      |
| Use utilities    | [API Utilities](app/api/utilities.md)                           |
| Draw geometry    | [Geometry API](app/api/geometry-api.md)                         |
| Run tests        | [Test Suite Guide](testing/automated/using-test-suite.md)       |
| Troubleshooting  | [Troubleshooting](app/ui/troubleshooting.md)                    |
| Contribute code  | [Best Practices](development/conventions/best-practices.md)     |

## 📁 Documentation Structure

```text
docs/
+-- README.md (this file)
+-- app/
    +-- api/              # API reference documentation
    +-- config/           # Map configuration and creation
    +-- layers/           # Layer types and configuration
    +-- events/           # Event system documentation
    +-- packages/         # Packages
    +-- testing/          # Test suite documentation
    +-- ui/               # UI and theming
    +-- *.md              # Extension development guides
+-- programming/          # Internal development practices

TypeDoc (Auto-generated):
+-- docs/typedoc/         # Complete TypeScript API reference
    +-- modules.html      # All exported modules
    +-- classes/          # Class documentation
    +-- interfaces/       # Interface definitions
    +-- types/            # Type definitions
    +-- functions/        # Function signatures
```

### Documentation Types Explained

| Type                  | Location                       | Purpose                              | When to Use                             |
| --------------------- | ------------------------------ | ------------------------------------ | --------------------------------------- |
| **API Reference**     | `docs/app/api/`                | Complete API function reference      | Looking up API methods and parameters   |
| **Configuration**     | `docs/app/config/`             | Map creation and configuration       | Setting up maps and configuring GeoView |
| **TypeDoc Reference** | `docs/typedoc/`                | Complete TypeScript API definitions  | Looking up exact types and signatures   |
| **Developer Guides**  | `docs/programming/`            | Internal architecture and patterns   | Contributing to GeoView core            |
| **Extension Guides**  | `docs/app/packages/`           | Creating packages                    | Building GeoView extensions             |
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

| Topic                                                                          | Owner                                                                                                                                              | Other documents                                                                                                                                                         |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One package: purpose, configuration, properties, examples, and API             | The package README, `packages/<package>/README.md`, written from the [package README template](extending/core-packages.md#package-readme-template) | Link to the README; do not repeat its properties or examples                                                                                                            |
| Package system: overview, package index, and how each package is loaded        | [Packages Overview](app/packages/README.md), including [Loading Packages](app/packages/README.md#loading-packages)                                 | Notes on `appBar`, `footerBar`, `navBar`, and `corePackages` link to Loading Packages                                                                                   |
| Creating a package                                                             | [Core Package Development](extending/core-packages.md)                                                                                             | Link to the guide instead of summarizing its steps                                                                                                                      |
| Map configuration schema, including the generic `corePackagesConfig` mechanism | [Configuration Reference](app/config/configuration-reference.md)                                                                                   | Package-specific properties stay in the package README                                                                                                                  |
| Layer types and layer behaviour                                                | [Layers](app/layers/)                                                                                                                              | Configuration docs give the settings and link to the concept                                                                                                            |
| Time dimension behaviour                                                       | [Time Dimension](development/architecture/time-dimension.md)                                                                                       | Layer and time-slider docs give their settings and link to it                                                                                                           |
| Events and controllers                                                         | [Events](app/events/)                                                                                                                              | Link to the relevant event page                                                                                                                                         |
| API methods, parameters, and types                                             | [TypeDoc](#typescript-api-reference-typedoc)                                                                                                       | [API Reference](app/api/) pages keep concepts, concise summary tables, and usage examples; link to TypeDoc instead of copying code definitions or exhaustive signatures |
| Internal architecture and development practices                                | Guides in `programming/`                                                                                                                           | Link to the guide section                                                                                                                                               |

### Linking Rules

- **Within published docs (`docs/`)**, use docs-root paths for links to another page, such as `app/config/create-map.md` or `README.md`; use `#heading` for a heading on the same page. Do not use `./`, `../` or a bare sibling file name such as `cgpv.md` (from a page in a sub-folder) for cross-page links. Docsify resolves every link from the docs root (`relativePath` is not set in `docs/index.html`), so these become invalid routes such as `#/./create-map` or `#/cgpv`, and `./README.md` in a sub-folder silently opens the documentation home page instead of the folder README. GitHub resolves the same links from the file, so they look correct in a GitHub preview and break only on the site.
- **Heading anchors** must match the IDs of the site where the link is read. Docsify collapses repeated hyphens and adds `_` before a leading digit, so `## 13- Event delegate and payload type declarations` is `#_13-event-delegate-and-payload-type-declarations` in `docs/`, but `#13--event-delegate-and-payload-type-declarations` on GitHub, which package READMEs use. For the same reason, `Layers — Styles` is `#layers-styles` in `docs/` and `#layers--styles` on GitHub. Docsify also turns `&` into `amp` and `'` into `39`, as in `#layers-amp-styles`.
- **When you write a heading that other pages link to**, prefer one whose GitHub and Docsify IDs are identical: letters, digits and single hyphens, no leading digit, and no `—`, `&` or `'`. A numbered heading such as `### 3.2.7 Initial Settings` has two different IDs, so every link to it is right on one site and broken on the other.
- **In `.github/ISSUE_TEMPLATE/` files**, use absolute URLs (a GitHub URL on `develop` or the published docs site). The template is copied into an issue, so the relative paths of the template file no longer apply.
- **From `docs/` to repository files outside `docs/`**, use a GitHub URL on `develop`, for example `https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-swiper/README.md`. The documentation site publishes only the `docs/` folder, so relative links to `packages/` or `.github/` work on GitHub but break on the site. Use the public URL for deployed demos and generated TypeDoc.
- **From a package README to `docs/`**, use a relative link such as `../../docs/app/packages/README.md#loading-packages`. Package READMEs are read on GitHub.
- When you move content, keep any information that exists only in the old location, remove the old copy, and update the links that pointed to it.
- When you add a document, add it to [`sidebar.md`](sidebar.md) and to this README, and cross-reference related documents.
- From `packages/`, run `npm run docs:check` to validate local links, heading IDs, issue template URLs, and links to repository files on `develop`. The same check runs on pull requests. It does not fetch external sites.
