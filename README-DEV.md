# GeoView

## Creating and Managing Map Configurations

To help you create or customize map configurations, the [GeoView demo repository](https://github.com/Canadian-Geospatial-Platform/geoview-demo) provides sample configurations, documentation and API examples.

## Solution

GeoView mapping capabilities are based on the [OpenLayers](https://openlayers.org/) open source library. The viewer is built with [React](https://react.dev/) 19 and TypeScript. Other main dependencies are:

- [MUI](https://mui.com/) for the user interface components and layout
- [i18next](https://www.i18next.com/) for English and French localization
- [Zustand](https://zustand.docs.pmnd.rs/) for application state

## Project Structure

This project is a [Rush](https://rushjs.io/) monorepo. Its packages are under the `packages` folder:

- [geoview-core](packages/geoview-core/README.md) - the starter project. It manages the APIs, layers, user interface (including the core panels such as Layers, Details, Legend and Data table) and map rendering, and bundles the other packages. It also exposes the API used by packages and by applications that embed the viewer.
- Optional packages that add features to the viewer:
  - [geoview-about-panel](packages/geoview-about-panel/README.md) - information panel with Markdown or simple content.
  - [geoview-aoi-panel](packages/geoview-aoi-panel/README.md) - list of predefined areas of interest to zoom to.
  - [geoview-custom-legend](packages/geoview-custom-legend/README.md) - legend with a configured order, headers and groups.
  - [geoview-drawer](packages/geoview-drawer/README.md) - drawing, editing and measuring tools.
  - [geoview-filter-panel](packages/geoview-filter-panel/README.md) - attribute filters for map layers.
  - [geoview-geochart](packages/geoview-geochart/README.md) - charts built from the features selected on the map.
  - [geoview-stac-browser](packages/geoview-stac-browser/README.md) - browse, search and preview STAC collections and items.
  - [geoview-swiper](packages/geoview-swiper/README.md) - draggable bar that compares layers side by side.
  - [geoview-time-slider](packages/geoview-time-slider/README.md) - filters time-aware layers by date.
- [geoview-test-suite](packages/geoview-test-suite/README.md) - in-browser automated tests (for testing only).
- `eslint-and-prettier-config` (the `packages` folder itself) - shared ESLint, Prettier and TypeScript configuration, plus the `format`, `lint`, `fix` and `check` scripts.

See [GeoView Packages](docs/guide/packages/README.md) for how to load each package in a map configuration.

## Development

Our developers use [Visual Studio Code](https://code.visualstudio.com/) with a few extensions to help with linting and formatting:

- Prettier - Code formatter
- ESLint
- Better Comments
- [React Developer Tools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) browser extension

### Documentation for GeoView

- [TypeDoc API reference](https://canadian-geospatial-platform.github.io/geoview/public/docs/typedoc/) generated from the GeoView core source.
- [GeoView documentation](docs/README.md) for configuration, best practices and how to develop with GeoView.

### Contributing to the project

See our [contributing guide](CONTRIBUTING.md). It also describes the [documentation and AI check scripts](CONTRIBUTING.md#repository-scripts) in the `scripts` folder.

## Building the project

Use **Node.js 24 LTS, version 24.22.1 or a newer patched 24.x release**, with its bundled npm. Rush installs the repository-pinned pnpm automatically; no separate pnpm installation is needed. See the [contributing guide](CONTRIBUTING.md#tools) for prerequisites and portable Windows setup without administrator rights.

### First clone this repo

```bash
$ git clone https://github.com/Canadian-Geospatial-Platform/geoview.git
```

### Go to the directory of the cloned repo

```bash
$ cd geoview
```

### Install rush globally (optional)

```bash
$ npm install -g @microsoft/rush
```

Without a global installation, replace `rush` in the commands below with `node common/scripts/install-run-rush.js` from the repository root. Both use the versions pinned in `rush.json`, not the latest Rush/pnpm releases.

- Note: you can also use the included `shell.nix` to setup your dev environment if you are on Mac/Linux/WSL.

### Install dependencies

It's always recommended to run the below command if you pull any changes.

```bash
$ rush install
```

Use `rush update` when intentionally changing dependencies or regenerating the lockfile.

#### Upgrading an existing clone

When `rush.json` changes the Node, Rush, or pnpm version (for example, the move to
Node 24, Rush 5.181.0, and pnpm 11.1.1):

1. Install the required Node 24.x release with its bundled npm.
2. If you use a global launcher, update it to avoid an old-version warning:
   `npm install -g @microsoft/rush@5.181.0`.
3. Run `rush install` (not `rush update`). The lockfile and build-script approvals
   are committed.
4. If the install fails because of files left by the previous pnpm version, run
   `rush purge`, then `rush install` again.

Changing the Node, Rush, or pnpm pins is a maintainer task; see
[Dependency Management](docs/maintainers/dependency-management.md#upgrading-the-toolchain-maintainers).

If you need to re-download the modules you can run

```bash
$ rush purge
$ rush install
```

Avoid `rush update --full` unless you intend to re-resolve every dependency to
the newest version allowed by `package.json`.

### Build the project:

```bash
$ rush build
```

The build checks formatting and lint but does not change source files; it fails if
either check fails. Fix issues from `packages/` with `npm run format` and
`npm run fix`, or run `npm run check` to verify without building.

Output build files will be placed under

```text
packages/geoview-core/dist
```

### Run/Serve the project

```bash
$ rush serve
```

GeoView will be served from http://localhost:8080/

## Deploy to gh-pages

### Build the project:

```bash
$ rush build
```

### Push the dist folder to your gh-pages

```bash
$ rush host
```

The project will now serve inside your GitHub gh-pages at

```text
https://[GITHUB-USERNAME].github.io/geoview/index.html
```

_Make sure GitHub pages are active inside your origin repository_

## Usage

We'll go through the simplest way to use the Canadian Geospatial Platform Viewer.

### Using the viewer on your own project

Load an official release from the GeoView CDN or host a release zip file on your own web server; see [Installing GeoView](docs/guide/config/create-map.md#installing-geoview). The examples below use the CDN path for release 2.3.0; replace the version with the release you want.

The bundle at `https://canadian-geospatial-platform.github.io/geoview/public/cgpv-main.js` is a development preview built from the `develop` branch. It changes with every merge, so do not use it in production.

_Development builds (local `rush serve` / `rush build-dev` and the hosted gh-pages preview) display their version with a `-dev.<shortHash>` suffix in the app bar **Version** popover (e.g. `v.2.3.0-dev.a1b2c3d`), so you can tell them apart from an official release (clean `v.2.3.0`). See [docs/maintainers/release-workflow.md](docs/maintainers/release-workflow.md#build-version-suffix-dev-vs-release) for details._

There are multiple ways to load maps. Below is a basic example; to see all supported ways, read [Creating Maps in GeoView](docs/guide/config/create-map.md#creating-maps-in-geoview).

#### Loading a map using an inline configuration

The viewer can load multiple maps on the page; give each map a **different id**. Add a **div element** with the **class** `geoview-map` for each map. _You can also load maps inside any **JS** framework such as React, Angular or Vue._

It's **recommended** to pass an **id attribute**. If an id is not passed, the viewer generates one for you, and you will need to find it before using the APIs that control this map.

_Tip: to list all maps on the page, run `console.log(cgpv.api.getMapViewerIds())`._

Below is an example of a simple map with the id **mapOne**. This map uses the LCC projection (EPSG:3978) and dynamic interaction (you can pan and zoom). It uses the shaded transport basemap with labels and displays an Esri dynamic layer with two sub-layers. The map language is English.

```html
<div
  id="mapOne"
  class="geoview-map"
  style="height: 100vh;"
  data-lang="en"
  data-config="{
      'map': {
        'interaction': 'dynamic',
        'viewSettings': {
          'projection': 3978
        },
        'basemapOptions': {
          'basemapId': 'transport',
          'shaded': true,
          'labeled': true
        },
        'listOfGeoviewLayerConfig': [
          {
            'geoviewLayerId': 'esriDynamicLYR2',
            'geoviewLayerName': 'Energy',
            'metadataAccessPath': 'https://maps-cartes.ec.gc.ca/arcgis/rest/services/CESI/MapServer',
            'geoviewLayerType': 'esriDynamic',
            'listOfLayerEntryConfig': [{ 'layerId': '0' }, { 'layerId': '6' }]
          }
        ]
      },
      'components': ['north-arrow', 'overview-map'],
      'corePackages': [],
      'theme': 'geo.ca'
    }"
></div>
```

After adding the map element, load the script once and **call** `cgpv.init()` to render the maps. `cgpv.init()` takes no arguments. To run code once a map is ready, register `cgpv.onMapInit` or `cgpv.onMapReady` before calling `cgpv.init()`; see [Initialization Events](docs/guide/config/create-map.md#initialization-events).

Full example:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My GeoView map</title>
  </head>
  <body>
    <div id="mapOne" class="geoview-map" style="height: 100vh;" data-lang="en" data-config="{... insert your configuration ...}"></div>
    <script src="https://viewer-visualiseur.services.geo.ca/apps/GeoView/2.3.0/cgpv-main.js"></script>
    <script>
      // Optional: runs when the map and its UI are ready (layers may still be loading)
      cgpv.onMapReady((mapViewer) => {
        console.log(`Map ready: ${mapViewer.mapId}`);
      });

      cgpv.init();
    </script>
  </body>
</html>
```
