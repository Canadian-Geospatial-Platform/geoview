# Core Package Development

This guide explains how to create a TypeScript core package in the GeoView Rush monorepo: register it with Rush and webpack, write its plugin class, add its id to the core configuration, and document it. The list of existing packages and how a map loads them are in the [Packages Overview](guide/packages/README.md).

## Creating a Core package

Geoview is implemented in a monorepo using rush. In a project using Rush (a monorepo manager), adding a new package requires updating the rush.json file to inform Rush of the existence and location of this new package. Here is an explanation of why you add these specific lines:

## Modifying rush.json

1. Package Declaration:

```json
{
  "packageName": "geoview-aoi-panel",
  "projectFolder": "packages/geoview-aoi-panel"
}
```

This section must be added to declare a new package in your monorepo. Rush uses this information to manage this package within the context of your monorepo.

2. packageName:

- Definition: This is the name of the package you are adding. This name must match the one defined in the package's package.json file.
- Role: It allows Rush to identify and reference the package correctly during various operations, such as dependency installation, building, and publishing.

3. projectFolder:

- Definition: This is the path relative to the root directory of the monorepo where the package is located.
- Role: It tells Rush where to find the package in the monorepo structure. This enables Rush to locate the package for operations like dependency installation, building, and updates.

### Process of Adding a New Package

1. Create the Package Directory:

Create a new directory for your package under packages/, for example packages/geoview-aoi-panel.

2. Create a package.json:

In the new package directory, create a package.json file with the necessary information about the package (name, version, dependencies, etc.).

3. Update rush.json:

Add the new package in the projects section of rush.json as you did:

```json
{
  "packageName": "geoview-aoi-panel",
  "projectFolder": "packages/geoview-aoi-panel"
}
```

### rush.json modification summary

In summary, by adding these lines in rush.json, you inform Rush of the existence of your new package and its location, allowing Rush to efficiently manage this package within the context of your monorepo.

## Modifying webpack.common.js

When working with a monorepo using Webpack, adding a new package requires updating the Webpack configuration to ensure the new package is properly bundled and its dependencies are managed. Here's an explanation of why you had to add that specific line to webpack.common.js:

### Add Information in webpack.common.js

1. Package Configuration:

```js
'geoview-aoi-panel': {
  import: '../geoview-aoi-panel/src/index.tsx',
  dependOn: 'cgpv-main',
  filename: 'corePackages/[name].js',
},
```

This configuration tells Webpack how to handle the new package geoview-aoi-panel during the bundling process.

2. import:

- Definition: This specifies the entry point file for the package.
- Role: It tells Webpack where to start bundling the package. In this case, ../geoview-aoi-panel/src/index.tsx is the entry point for the geoview-aoi-panel package.

3. dependOn:

- Definition: This specifies that the package depends on another package, in this case, cgpv-main.
- Role: It helps Webpack understand the dependency graph, ensuring that cgpv-main is loaded before geoview-aoi-panel. This can help in optimizing the build by sharing dependencies between bundles.

4. filename:

- Definition: This specifies the output filename pattern for the bundled file.
- Role: It tells Webpack where to place the output file and what naming convention to use. Here, corePackages/[name].js means the bundled file will be placed in the corePackages directory, and the [name] placeholder will be replaced by the package name (geoview-aoi-panel).

5. Entry name:

- The entry key must be `geoview-` followed by the package id (`geoview-aoi-panel` for the `aoi-panel` id). The viewer loads a package from `corePackages/geoview-<id>.js`, so a bundle with another name is never found.

### Process of Adding a New Package in Webpack

1. Create the Entry Point:

- Ensure you have an entry point file (e.g., index.tsx) in the new package directory (e.g., packages/geoview-aoi-panel/src/).

2. Update webpack.common.js:

- Add a new entry for the package in the Webpack configuration to define how Webpack should handle the package. This includes specifying the entry point, dependencies, and output filename pattern:

```js
'geoview-aoi-panel': {
  import: '../geoview-aoi-panel/src/index.tsx',
  dependOn: 'cgpv-main',
  filename: 'corePackages/[name].js',
},
```

3. Run Webpack:

- After updating the Webpack configuration, run your build command using rush to bundle the new package along with the others in your monorepo.

### Webpack modification Summary

In summary, those modification to webpack.common.js, are instructing Webpack on how to handle the new geoview-aoi-panel package during the build process. This ensures that the package is properly bundled, its dependencies are managed, and the output file is correctly named and placed.

## Coding the core package

### Create a Folder for your package

When creating a new package in the monorepo it will involve creating necessary folders and files. You will also have to configure them appropriately.

1. Create the package Directory

   First of all you should create a folder acting as the **Package Directory** in the packages directory. Name the folder `geoview-` followed by the package id. For example, a package with the `aoi-panel` id lives in **geoview-aoi-panel**.

2. Add Top-Level Files

   Within your new package directory, create the following files:
   - README.md

     Documents the package. Write it from the [Package README template](#package-readme-template).

   - default-config-_package-id_.json

     Contains the default configuration for the package. In our case the file name is default-config-aoi-panel.json

   - package.json

     Defines the package and its dependencies. Copy the `package.json` of an existing package, such as [`geoview-aoi-panel/package.json`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-aoi-panel/package.json), and change the name, description and keywords. Keep its `peerDependencies` and `devDependencies` versions so that every package uses the same React, Zustand and TypeScript versions as `geoview-core`.

   - schema.json

     Defines the schema for the configuration. It is used for validation and auto-completion in editors. Describe the configuration at the schema root, with `properties` or a `$ref` to a definition: a schema that only has `definitions` accepts any configuration. Follow the draft-07 rules in [Schema Validation](guide/config/configuration-reference.md#schema-validation).

   - tsconfig.json

     TypeScript configuration for the package.

3. Create the src Directory

   Create a **src** directory within your package directory to hold the source files.

4. Add the Source Files

   Within the **src** directory create the following files:
   - _package-id_.tsx

     Defines the React components of the package.

   - _package-id_-style.ts

     Contains styling for the package components.

   - index.tsx

     The entry point for the plugin. It defines the plugin class, its translations, and registers the class so the viewer can find it. See [Creating the plugin entry point](#creating-the-plugin-entry-point).

> **Note:** Controllers live in `geoview-core/src/core/controllers/`, not inside the package. If your package needs a controller, create it in `packages/geoview-core/src/core/controllers/` and register it in the `ControllerRegistry`. See [Controller Architecture](development/architecture/controller-architecture.md).

### Creating the plugin entry point

The `index.tsx` file exports a class that extends one of the plugin base classes in `geoview-core/api/plugin/`. Choose the base class from where the package appears:

| Base class       | Used for                                            | Methods to override                                                       |
| ---------------- | --------------------------------------------------- | ------------------------------------------------------------------------- |
| `AppBarPlugin`   | App bar packages (`appBar.tabs.core`)               | `onCreateButtonProps()`, `onCreateContentProps()` and `onCreateContent()` |
| `FooterPlugin`   | Footer bar packages (`footerBar.tabs.core`)         | `onCreateContentProps()`                                                  |
| `NavBarPlugin`   | Nav bar packages (`navBar`)                         | `onCreateButtonConfigs()`                                                 |
| `MapPlugin`      | Map packages (`corePackages`)                       | `onCreateContent()`                                                       |
| `AbstractPlugin` | Packages without their own UI, such as `test-suite` | `onAdd()` and `onRemove()`                                                |

Every plugin class must also implement `schema()` and `defaultConfig()`, which return the package `schema.json` and default configuration. It can override `defaultTranslations()` (see [Adding translation information](#adding-translation-information-to-indextsx)), `onSelect()`, `onAdded()` and `onRemoved()`. `getConfig()` returns `unknown`, so override it to return the package configuration type. Button labels and panel titles are translation keys, such as `'AoiPanel.title'`.

After the class, the entry point adds it to `window.geoviewPlugins` under the package id. It does so only when the React it imports is the viewer's React (`window.cgpv.reactUtilities.react`), which avoids conflicts on pages that load several copies of React.

```tsx
import React from 'react';
import { AppBarPlugin } from 'geoview-core/api/plugin/appbar-plugin';
import { AoiIcon } from 'geoview-core/ui/icons';
import type { IconButtonPropsExtend } from 'geoview-core/ui/icon-button/icon-button';
import type { TypePanelProps } from 'geoview-core/ui/panel/panel-types';
import type { TypeAoiProps } from './aoi-panel';
import { AoiPanel } from './aoi-panel';
import schema from '../schema.json';
import defaultConfig from '../default-config-aoi-panel.json';

class AoiPanelPlugin extends AppBarPlugin {
  override schema(): unknown {
    return schema;
  }

  override defaultConfig(): unknown {
    return defaultConfig;
  }

  override getConfig(): TypeAoiProps {
    return super.getConfig() as TypeAoiProps;
  }

  override onCreateButtonProps(): IconButtonPropsExtend {
    return {
      id: 'aoi-panel',
      'aria-label': 'AoiPanel.title',
      tooltipPlacement: 'right',
      children: <AoiIcon />,
      visible: true,
    };
  }

  override onCreateContentProps(): TypePanelProps {
    return {
      title: 'AoiPanel.title',
      icon: <AoiIcon />,
      width: 30,
      status: this.getConfig().isOpen,
    };
  }

  override onCreateContent = (): JSX.Element => {
    return <AoiPanel config={this.getConfig()} />;
  };
}

export default AoiPanelPlugin;

if (React === window.cgpv.reactUtilities.react) {
  window.geoviewPlugins = window.geoviewPlugins || {};
  window.geoviewPlugins['aoi-panel'] = AoiPanelPlugin;
}
```

The complete example, with JSDoc and typed configuration, is [`geoview-aoi-panel/src/index.tsx`](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/packages/geoview-aoi-panel/src/index.tsx).

### Adding translation information to index.tsx

To add translation information, override the `defaultTranslations()` method in your plugin class inside `index.tsx`:

```typescript
  /**
   * Overrides the default translations for the Plugin.
   *
   * @returns The translations object for the Plugin
   */
  override defaultTranslations(): Record<string, unknown> {
    return {
      en: {
        AoiPanel: {
          title: 'Area of Interest',
        },
      },
      fr: {
        AoiPanel: {
          title: "Région d'intérêt",
        },
      },
    };
  }
```

### Adding your plugin ID to the concerned files

The map configuration schema and the TypeScript types list the valid ids for each place a package can load. Add the package id to the definitions that match where the package loads:

| Package loads from                 | Definition in `packages/geoview-core/schema.json` | Type in `packages/geoview-core/src/api/types/map-schema-types.ts` |
| ---------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| App bar (`appBar.tabs.core`)       | `TypeValidAppBarCoreProps`                        | `TypeValidAppBarCoreProps`                                        |
| Footer bar (`footerBar.tabs.core`) | `TypeValidFooterBarTabsCoreProps`                 | `TypeValidFooterBarTabsCoreProps`                                 |
| Nav bar (`navBar`)                 | `TypeValidNavBarProps`                            | `TypeValidNavBarProps`                                            |
| Map (`corePackages`)               | `TypeValidMapCorePackageProps`                    | `TypeValidMapCorePackageProps`                                    |

1. Add the id to the `enum` array of the schema definition.
2. Add the id to the union of the TypeScript type.
3. Add the package to the [Core Packages](guide/packages/README.md#core-packages) table of the Packages Overview.
4. Optionally, to try the package on the Loading Packages demo page (`packages/geoview-core/public/templates/demos/loading-packages.html`), add the id to that page's configuration, `packages/geoview-core/public/configs/loading-packages-config.json`.

### Icons definition (Optional)

If you need a new Icon that does not exist in packages/geoview-core/src/ui/icons/index.ts, you can explore [predefined material UI icons](https://mui.com/material-ui/material-icons/) and chose one from those available. You must add a line in packages/geoview-core/src/ui/icons/index.ts as follow:

```ts
CropOriginal as AoiIcon,
```

## Package Management

### Installing and updating dependencies

Run these commands from the repository root:

- `rush install` to restore dependencies from the committed lockfile, for example after cloning or pulling changes.
- `rush update` after you add the package to `rush.json` or change a dependency in its `package.json`.

To add a dependency to one package, run `rush add -p <dependency>` from that package's folder. Rush updates its manifest and the shared lockfile. Do not use `npm install` for repository dependencies. See [Dependency Management](maintainers/dependency-management.md) for dependency audits and upgrades.

### Building and testing the package

Run these commands from the repository root:

- `rush build` to build all the packages, including the new one. The `geoview-core` webpack build produces the package bundle, `corePackages/geoview-<id>.js`.
- `rush serve` to start the development server at http://localhost:8080 and try the package.

To type-check only your package, run `npm run build` (`tsc --build`) in its folder.

## Package Best Practices

1. **Use controllers:** components get data and run actions through controllers and the store, not through `MapViewer`. See [Controller Architecture](development/architecture/controller-architecture.md).
2. **Type safety:** type every interface and configuration object; do not use `any`.
3. **Accessibility:** make the package UI usable with a keyboard and a screen reader (WCAG 2.1 AA). See the [Accessibility Conventions](development/conventions/accessibility.md) and the [Accessibility overview](overview/accessibility.md).
4. **Internationalization:** provide every string in English and French.
5. **Error handling:** handle errors and tell the user when an action fails.
6. **Documentation:** document the configuration and public API in the package README.
7. **Testing:** add tests to the [test suite](testing/automated/README.md) for the package behavior.

## Package README template

The package `README.md` is the single source of truth for the package (see [Where documentation lives](README.md#where-documentation-lives)). Other documents link to it instead of repeating its configuration. Use these sections in this order and omit a section only when it does not apply, such as **API** for a package without a public API. Check every example against the package `schema.json` and default configuration file.

```markdown
# geoview-<package-name>

## Overview

<!-- What the package does and when to use it. Optional screenshot. -->

## Loading

<!-- Package id (`<package-name>`) and a link to ../../docs/guide/packages/README.md#loading-packages.
     Do not copy the loading JSON: Loading Packages owns where each package is added. -->

## Configuration

<!-- Show the recommended inline `corePackagesConfig` entry first. Describe the companion file only as a fallback
     for a URL-loaded map with no entry for this package. Link to `schema.json` and the package defaults. -->

## Properties

| Property | Type | Default | Description |
| -------- | ---- | ------- | ----------- |

## Examples

<!-- A minimal example and a complete example. -->

## API

<!-- Methods and events other code can use, with links to TypeDoc where available. -->

## Notes

<!-- Limitations, known issues, and links to related concept docs. -->
```

## How the package configuration is resolved

When the package loads, the viewer selects its configuration from the first source found:

1. **Recommended:** The inline `corePackagesConfig` entry keyed by the package id.
2. **File fallback:** If that entry is absent and the map configuration was loaded with `data-config-url`, the viewer looks for `<map-config-name>-<package-id>.json` next to it.
3. The object returned by `defaultConfig()`.

The selected object replaces the default configuration; it is not merged with it. The viewer validates it against the object returned by `schema()` and only logs validation errors to the console, then passes it to the plugin, which reads it with `getConfig()`. Describe these sources and the package properties in the **Configuration** and **Properties** sections of the package README.

## See Also

- **[Packages Overview](guide/packages/README.md)** - Package list and how packages are loaded
- **[Choose a Public API](reference/api/README.md#choose-a-public-api)** - Public entry points for performing actions
- **[Package Examples](https://github.com/Canadian-Geospatial-Platform/geoview/tree/develop/packages)** - Real package implementations
