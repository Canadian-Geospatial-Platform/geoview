# Development

How GeoView core works and how to change it. These pages are for contributors to `geoview-core` and the plugin packages. To use GeoView on a page, see the [Guide](guide/config/create-map.md); to call its API, see the [Reference](reference/api/README.md); to build a package, see [Core Package Development](extending/core-packages.md).

Shared vocabulary is in [GeoView Terminology](overview/terminology.md).

## Architecture

How core is built:

- **[Controller Architecture](development/architecture/controller-architecture.md)** - Controllers and domains
- **[Using Zustand Store](development/architecture/using-store.md)** - State management internals
- **[Event Helper](development/architecture/event-helper.md)** - Delegate event system
- **[Layer Set Architecture](development/architecture/layerset-architecture.md)** - Layer Set internals (concepts: [Layer Sets](guide/layers/layersets.md))
- **[Layer Filters](development/architecture/layer-filters.md)** - How layer filter sources combine
- **[Time Dimension](development/architecture/time-dimension.md)** - Temporal data and the time slider
- **[Logging](development/architecture/logging.md)** - Logging standards and practices
- **[Notifications](development/architecture/notifications.md)** - Snackbar messages and the notifications panel

## Conventions

How code and UI are written:

- **[Best Practices](development/conventions/best-practices.md)** - Coding standards and conventions
- **[Styling Best Practices](development/conventions/styling-best-practices.md)** - Styling, CSS and theming
- **[Theming](development/conventions/theming.md)** - UI themes and colors
- **[Accessibility Conventions](development/conventions/accessibility.md)** - Semantic controls, focus, ARIA and the code-review checklist
- **[Object-Oriented Patterns](development/conventions/object-oriented.md)** - OOP patterns in GeoView

## How-To

Step-by-step guides:

- **[Adding Layer Types](development/how-to/adding-layer-types.md)** - Implementing a new layer type
- **[Event Creation](development/how-to/event-creation.md)** - Adding `LayerApi` events

## Working on GeoView

- **[Developer Troubleshooting](development/troubleshooting.md)** - Service-specific fixes and known issues (user-facing: [Troubleshooting](guide/troubleshooting.md))
- **[Using AI Assistants](development/using-ai.md)** - Copilot agents, skills and instructions for this repo
- **[Testing](testing/README.md)** - Automated suite and release testing plan
- **[Maintainers](maintainers/release-workflow.md)** - Release, CI and dependency operations
