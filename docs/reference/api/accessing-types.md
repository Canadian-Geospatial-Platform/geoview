# Accessing GeoView Types

## Access Types in Typescript Projects

GeoView provides the types used in the project for developers to use in their own typescript projects.

**The types are available at:**

```text
https://github.com/Canadian-Geospatial-Platform/geoview/tree/types
```

### How the types branch is updated

The types are hosted in the `types` branch, separate from the viewer code. A scheduled GitHub workflow (`type-build.yml`, every Friday and on manual dispatch) regenerates the declarations from the default branch and opens or updates a `new-types` → `types` pull request; the `types` branch changes when that pull request is merged. Running `rush build` locally only writes the declarations to the git-ignored `packages/geoview-core/types/` folder; it does not publish them.

If the published types are out of sync, a maintainer can run the workflow manually. See [Type publication](maintainers/ci-workflows.md#type-publication) for the details.

### Using the types in your own typescript project

Because the types branch is a node module package, you can install it as a dev dependency in your own typescript project.

#### Method 1: Add the types like this in `package.json` under `devDependencies`

```json
"devDependencies": {
	"geoview-core-types": "github:Canadian-Geospatial-Platform/geoview#types",
	...
}
```

and run

```bash
npm install
```

#### Method 2: Install the package directly from command line

You can install the package directly like how you install any other module, simply run in the command line:

```bash
npm install -D https://github.com/Canadian-Geospatial-Platform/geoview/tree/types
```

#### Method 3: Install the types of a release

The `types` branch follows the development branch. To use the types that match a released viewer, download `geoview-types-vX.Y.Z.zip` from the [GitHub release](https://github.com/Canadian-Geospatial-Platform/geoview/releases), extract it into a folder of your project (for example `geoview-types-vX.Y.Z`), and install that folder:

```bash
npm install -D --install-links ./geoview-types-vX.Y.Z
```

`--install-links` copies the package into `node_modules` instead of linking to the folder. The package name stays `geoview-core-types`, so imports do not change.

### Importing types in your project

To import types, you simply import it from the `geoview-core-types` module.

In a typescript react project you can import types like this:

```typescript
import { TypeWindow, TypeButtonPanel } from 'geoview-core-types';
```

#### Recommendation:

It's recommended to set the type of the window object as `TypeWindow` to be able to map the correct types for the exported API from the viewer.

GeoView is exported to the window object so you should be able to do:

```typescript
const w = window as TypeWindow;
const cgpv = w['cgpv'];
```

Once the types are mapped to cgpv, you should be able to use types on mapped objects and functions like `useState`.

### Important - Updating the module in your project

Because the types are hosted in a github branch and not [npmjs.com](https://www.npmjs.com/), there is no version patching available each time a new build is pushed to the branch. Therefore, you need to uninstall and re-install the module regularly.

To do that, in the root of your project, in a command line type:

```bash
npm uninstall geoview-core-types
```

Then re-install the module by typing:

```bash
npm install -D https://github.com/Canadian-Geospatial-Platform/geoview/tree/types
```
