# Release Testing Plan

This folder contains the **manual release testing checklist** for GeoView. It covers all features, interactions, and edge cases that must be validated before publishing a release.

## How to Use

1. **Run the automated test suite first** — see [Automated Test Suite](#automated-test-suite) below
2. **Open the Release Testing index page** at `templates/release-testing/release-testing.html` (served via `rush serve` at `http://localhost:8080/release-testing.html`)
3. Walk through each section — click **"Open Test Page"** to launch the dedicated test page with pre-configured maps
4. Follow the test steps from the corresponding markdown file (linked as "Test plan" on each page)
5. **Click the badge** (pending/done) on each card to toggle completion status — progress is saved to localStorage
6. Use the **Clear Progress** button to reset all badges when starting a new release cycle
7. Track pass/fail status using a **GitHub Issue** for team-wide visibility (see [Release Testing Process](#release-testing-process) below)
8. Record any issues found during testing and use the IssueCreator agent to create GitHub issues

> **Note:** Badge toggle state is stored in your browser's localStorage (`geoview-release-testing-done`). It persists across page reloads but is per-browser — use the GitHub Issue for shared team tracking.

## Release Testing Process

### Maintaining the plan

When contributing a test-plan change, update the test definitions, tracking-issue template, and this
index together. Each section needs one issue checkbox linked to its heading and labelled with the
actual number of test rows (`(1 test)` for a single row).

Renaming a section changes its heading link. Adding, removing, or renaming a file affects both the
index and template; changing a time estimate affects the index. Keep tests that move to automation
in the plan and change their Auto flag to `A`, so readers can still find the coverage. Record new
automation candidates in `27-automation-candidates.md`, which stays last in the plan.

Summarize completed test, page, configuration, and infrastructure changes in the release candidate
tracker without recording test totals.

### Release candidate maintenance

[RELEASE-CANDIDATE.md](maintainers/RELEASE-CANDIDATE.md) is the cumulative record of completed changes for the
current release cycle. It provides the material for release notes and relevant PR descriptions.

The tracker has these sections, in order: **Breaking Changes** (table: Change, Migration, Issue, PR),
**Config Schema Changes**, one **Week of YYYY-MM-DD** section per week, **Test Plan Changes** and
**Notes for Release Notes Author**. Entry rules:

- **One line per entry**, about 200 characters at most, starting with a type tag: `[feat]`, `[fix]`,
  `[a11y]`, `[perf]`, `[build]`, `[docs]` or `[test]`.
- **Weeks** are named after the Monday of the PR merge week, newest first.
- **Link the issue and the PR with full URLs**, for example
  `[#3771](https://github.com/Canadian-Geospatial-Platform/geoview/issues/3771) · [PR #3790](https://github.com/Canadian-Geospatial-Platform/geoview/pull/3790)`;
  Docsify does not auto-link `#123`. Link only the PR when there is no issue. When a fix is merged to
  the release branch and cherry-picked to `develop`, list both PRs.
- **Breaking changes appear only in the Breaking Changes table**, with the old-to-new mapping and
  migration steps. Do not repeat them in a week section.
- **Test Plan Changes** use the [Auto flag](#definition-and-test-page-format) (`[A]`, `[C]` or `[M]`); a new release-candidate
  test references the issue that introduced it.
- Details that do not fit on one line go in the PR description, or in a separate issue for the release
  notes. Never record test totals.

Record completed changes, not proposals or unresolved review findings. Before adding an entry, check
whether the same change is already recorded and update that entry instead of duplicating it. Preserve
unrelated entries and the tracker title.

For AI-assisted updates, see [Using AI Assistants](development/using-ai.md#skills-workflows). The agent-specific
review, approval, and reporting procedure lives in the repository's AI reference, not in this guide.

#### Using the tracker for PR notes

Use the relevant verified entries to draft PR notes, not necessarily the entire release-cycle history. Inspect and preserve the repository PR template, its headings and checklists, and include actual validation results; the tracker does not prove tests passed or changes were merged.

#### Starting a new release cycle

Run the `/prepare-release` skill once, at the end of the code freeze, on a branch created from `release/vX.Y.Z`. Merge its changes into the release branch with a squashed PR before an admin moves `main` to the release and it is tagged and built (see [Release Workflow](maintainers/release-workflow.md#phase-4-release)). Do not archive or reset the tracker during ordinary PR review. The skill always asks for the version, then:

1. Archives the tracker as `docs/maintainers/archived/RELEASE-CANDIDATE-vX.Y.Z.md` with the version in its title, without overwriting an existing archive.
2. Drafts `docs/maintainers/archived/RELEASE-NOTES-vX.Y.Z.md`, grouped by type in the structure of the [v2.3.0 release](https://github.com/Canadian-Geospatial-Platform/geoview/releases/tag/v2.3.0), and adds both files to **Past releases** below.
3. Creates a fresh `RELEASE-CANDIDATE.md` titled `# Release Candidate — vx.x.x` with the same sections and no entries. The real version is set when the next release archives it.
4. Bumps the `geoview-*` package versions and the CDN version references, then adds both files to the list below.

#### Past releases

Archived trackers and release notes, newest first:

- v2.4.0: [Archived tracker](maintainers/archived/RELEASE-CANDIDATE-v2.4.0.md) · [Release notes](maintainers/archived/RELEASE-NOTES-v2.4.0.md)

### Maintaining automated coverage and counts

Automated changes also update the catalog and automated checklist; new suites/testers update
available-suites and architecture, while new helpers/assertions update authoring/API/templates.

Count A/C/M flags and compare with each index row and TOTAL; exclude the automated checklist and
candidate list from manual totals:

```powershell
Get-ChildItem 'docs\programming\release-testing\[0-2]*.md' |
  Where-Object { $_.Name -notin @('00-automated-suite.md', '27-automation-candidates.md') } |
  ForEach-Object {
    $a = (Select-String -Path $_.FullName -Pattern '\| A\s*\|?\s*$').Count
    $c = (Select-String -Path $_.FullName -Pattern '\| C\s*\|?\s*$').Count
    $m = (Select-String -Path $_.FullName -Pattern '\| M\s*\|?\s*$').Count
    "$($_.Name): A=$a C=$c M=$m Total=$($a+$c+$m)"
  }
```

### Definition and test-page format

Each `##` section uses a table with **Test | Description | Steps | Expected Result | Auto**.
Separate numbered steps with `<br>`; Auto is M (manual), C (candidate), or A (automated).
Do not add Status or Issues Found to definitions: pass/fail and issues belong in the tracking issue.
Use config references such as ``Config: `configs/navigator/demos/XX-name.json` `` and
section links for tests covered elsewhere.
Put a progress-tracking template link at the top of each plan; a dedicated `> **Test page**:` link
immediately follows it when available.

Every test row referencing a dedicated HTML page must have the needed map scenario on that page.
Steps name specific maps ("On Map 1..."), not generic sandbox/all-layers/load-a-config instructions.
Keep maps minimal, use inline `data-config` except for very large/shared navigator configs, and give
every map its corresponding collapsible configuration-snippet button and `mapNCS` pre element.
Add/renumber the map ID, heading, snippet target and matching markdown steps together.

Test definitions (this folder) are separated from pass/fail tracking (GitHub Issues). This keeps test cases clean and version-controlled, while providing interactive checkboxes and collaboration features for tracking.

### Starting a Release Test Cycle

1. **Create a new issue** from the [Release Testing template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md)
2. **Fill in the header**: version number, RC branch/tag link, test environment URL, start date
3. **Assign testers**: Edit the assignee table to split sections across team members
4. **Test**: Each tester works through their assigned test definition files, checking off sections in the issue as they pass

### Splitting Work

The template includes a suggested 4-way split based on estimated time:

| Assignee | Sections                                                                                                    | Est. Time |
| -------- | ----------------------------------------------------------------------------------------------------------- | --------- |
| Tester 1 | 01–06 (Global, Map, Config, Basemap, Navbar, Overview)                                                      | ~80 min   |
| Tester 2 | 07–11 (Legend, Layers, Styles, Details, Data Table)                                                         | ~110 min  |
| Tester 3 | 12–18 (View Settings, Projection, Map Info, Export, Initial Settings, Packages, Global Settings)            | ~105 min  |
| Tester 4 | 19–26 (Integration, Store Verification, Edge Cases, WCAG, API, Config Loading, CDTK, Dev Tools, Production) | ~130 min  |

Adjust based on team size. For 2 testers, split at section 12.

### Tracking Results

- **Pass**: Check the section checkbox in the issue
- **Fail**: Leave unchecked, add a comment with the section name and link to the created bug issue
- **Blocked**: Add a comment explaining why (e.g., environment down, service unavailable)

GitHub shows a progress bar on the issue (e.g., "18/26 tasks completed"), giving visibility into overall release readiness.

### After Testing

1. Fill in the **Results Summary** table in the issue
2. Link all bug issues in the **Issues Found** section
3. Get **sign-off** from the release approver
4. Close the issue once the release is published

### History

Each release gets its own issue. Previous release test results are preserved as closed issues, providing an audit trail. Search issues with label `release` + `testing` to find past cycles.

## Document Structure

| #   | File                                                                                           | Area                                                                  | Est. Time    | Tests (A/C/M)          |
| --- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------ | ---------------------- |
| 0   | [testing/release/00-automated-suite.md](testing/release/00-automated-suite.md)                 | Automated test suite pass status                                      | 5 min        | See checklist          |
| 1   | [testing/release/01-global.md](testing/release/01-global.md)                                   | Full screen, shortcuts, search, share, notifications                  | 25 min       | 59 (42/4/13)           |
| 2   | [testing/release/02-map.md](testing/release/02-map.md)                                         | Projections, north pole, north arrow, rotation                        | 15 min       | 22 (21/0/1)            |
| 3   | [testing/release/03-config.md](testing/release/03-config.md)                                   | Config validation, duplicate UUIDs, error layers                      | 15 min       | 32 (28/2/2)            |
| 4   | [testing/release/04-basemap.md](testing/release/04-basemap.md)                                 | Basemap selector, labels, shaded relief                               | 5 min        | 12 (1/6/5)             |
| 5   | [testing/release/05-navbar.md](testing/release/05-navbar.md)                                   | Navigation bar, zoom, measurement, drawer                             | 15 min       | 35 (2/9/24)            |
| 6   | [testing/release/06-overview-map.md](testing/release/06-overview-map.md)                       | Overview map, hide on zoom, projection switch                         | 5 min        | 10 (4/2/4)             |
| 7   | [testing/release/07-legend.md](testing/release/07-legend.md)                                   | Legend panel, show/hide all, full screen                              | 15 min       | 33 (1/12/20)           |
| 8   | [testing/release/08-layers.md](testing/release/08-layers.md)                                   | Layer panel, add, settings, Available/Hidden lists                    | 55 min       | 128 (3/18/107)         |
| 9   | [testing/release/09-styles.md](testing/release/09-styles.md)                                   | Style rendering, visual variables, feature labels                     | 10 min       | 19 (0/0/19)            |
| 10  | [testing/release/10-details.md](testing/release/10-details.md)                                 | Details panel, highlighting, navigation, summary                      | 15 min       | 29 (8/4/17)            |
| 11  | [testing/release/11-data-table.md](testing/release/11-data-table.md)                           | Data table, filtering, columns, density, export                       | 20 min       | 48 (4/6/38)            |
| 12  | [testing/release/12-view-settings.md](testing/release/12-view-settings.md)                     | Zoom constraints, extent override, rotation disabled                  | 10 min       | 16 (8/2/6)             |
| 13  | [testing/release/13-projection.md](testing/release/13-projection.md)                           | Geometry, table, north pole on projection switch                      | 10 min       | 10 (1/0/9)             |
| 14  | [testing/release/14-map-info.md](testing/release/14-map-info.md)                               | Map info bar, attribution, tooltips                                   | 5 min        | 10 (0/0/10)            |
| 15  | [testing/release/15-export.md](testing/release/15-export.md)                                   | Export modal, options, edge cases, formats                            | 15 min       | 27 (0/0/27)            |
| 16  | [testing/release/16-initial-settings.md](testing/release/16-initial-settings.md)               | Initial controls, states, cascading, filters, combos                  | 20 min       | 52 (29/16/7)           |
| 17a | [testing/release/17a-package-time-slider.md](testing/release/17a-package-time-slider.md)       | Time slider, all layer types, custom slider                           | 15 min       | 23 (0/3/20)            |
| 17b | [testing/release/17b-package-geochart.md](testing/release/17b-package-geochart.md)             | Geochart, all chart types, slider/stepper                             | 10 min       | 12 (1/2/9)             |
| 17c | [testing/release/17c-package-swiper.md](testing/release/17c-package-swiper.md)                 | Swiper, add/remove layers, orientation, rotation, resize, interactive | 15 min       | 22 (4/9/9)             |
| 17d | [testing/release/17d-package-panels.md](testing/release/17d-package-panels.md)                 | About, AOI, Custom Legend, Filter, STAC Browser panels                | 15 min       | 44 (0/4/40)            |
| 17e | [testing/release/17e-package-drawer.md](testing/release/17e-package-drawer.md)                 | Drawing tools, edit, snap, export/import                              | 25 min       | 53 (0/3/50)            |
| 18  | [testing/release/18-global-settings.md](testing/release/18-global-settings.md)                 | Coord info, theme, highlight color, date mode, URLs                   | 15 min       | 25 (8/6/11)            |
| 19  | [testing/release/19-integration-flows.md](testing/release/19-integration-flows.md)             | Multi-step workflows and cross-panel interactions                     | 25 min       | 16 (2/4/10)            |
| 19b | [testing/release/19b-store-verification.md](testing/release/19b-store-verification.md)         | Zustand store state assertions (automation candidates)                | 10 min       | 12 (1/11/0)            |
| 20  | [testing/release/20-edge-cases.md](testing/release/20-edge-cases.md)                           | Edge cases, outliers, overlays, sandbox, mobile                       | 25 min       | 28 (0/1/27)            |
| 21  | [testing/release/21-wcag-accessibility.md](testing/release/21-wcag-accessibility.md)           | WCAG, keyboard nav, focus trap, screen reader                         | 30 min       | 104 (15/0/89)          |
| 22  | [testing/release/22-api-programmatic.md](testing/release/22-api-programmatic.md)               | API functions, events, controllers, geometry, panels                  | 25 min       | 57 (4/9/44)            |
| 23  | [testing/release/23-config-loading-methods.md](testing/release/23-config-loading-methods.md)   | Config loading (URL params, div attrs, function call)                 | 15 min       | 23 (0/0/23)            |
| 24  | [testing/release/24-cdtk-rcs-geocore-custom.md](testing/release/24-cdtk-rcs-geocore-custom.md) | CDTK, RCS, Geocore custom/VCS configs                                 | 20 min       | 30 (2/1/27)            |
| 25  | [testing/release/25-developer-tools.md](testing/release/25-developer-tools.md)                 | ESRI/WFS renderer tools                                               | 10 min       | 17 (0/1/16)            |
| 26  | [testing/release/26-production-configs.md](testing/release/26-production-configs.md)           | OSDP, Open Maps, Arctic SDI, GSC, CGDI smoke tests                    | 20 min       | 38 (0/0/38)            |
| 27  | [testing/release/27-automation-candidates.md](testing/release/27-automation-candidates.md)     | Tests recommended for automation via TestCreator                      | —            | 60 open candidates     |
|     | **TOTAL**                                                                                      |                                                                       | **~445 min** | **1046 (189/135/722)** |

**Test breakdown:**

| Category          | Count    | Description                                                |
| ----------------- | -------- | ---------------------------------------------------------- |
| **A** — Automated | 189      | Covered by `geoview-test-suite` (no manual effort needed)  |
| **C** — Candidate | 135      | Candidate for automation (manual today, automatable later) |
| **M** — Manual    | 722      | Requires manual verification (UI, visual, interaction)     |
| **Total**         | **1046** | All tests across all files                                 |

> **Keeping counts in sync**: Follow [Maintaining automated coverage and counts](#maintaining-automated-coverage-and-counts) whenever a test or flag changes. Format: `total (A/C/M)`.

## Prerequisites

Before testing, ensure the following setup:

1. **Enable GeoView DevTools** — In the browser, open DevTools → Application → Local Storage and add key `GEOVIEW_DEVTOOLS` with value `1`. This enables the Zustand store inspector component.
2. **Install React DevTools** — Install the React DevTools browser extension. Store verification tests require navigating to the **Components** tab → selecting the `getViewStore-'mapId'` component to inspect Zustand state.
3. **Clear browser cache** — Ensure no stale service worker or cached assets interfere with testing.

## Automated Test Suite

Before starting manual testing, run the automated test suite.

See the [automated checklist](testing/release/00-automated-suite.md) for the registered suite executions and their pass status.

## Config Files Reference

All test configs are located in `packages/geoview-core/public/configs/navigator/`:

| Folder    | Contents                                                    |
| --------- | ----------------------------------------------------------- |
| `layers/` | Per-layer-type configs (esri-dynamic, wms, geojson, etc.)   |
| `demos/`  | Feature demo configs (basemaps, projections, plugins, etc.) |

## Test Pages Reference

| Page             | URL Path                 | Purpose                     |
| ---------------- | ------------------------ | --------------------------- |
| Tests            | `/tests.html`            | Automated test suite runner |
| Layers Navigator | `/layers-navigator.html` | Browse layer type configs   |
| Demos Navigator  | `/demos-navigator.html`  | Browse demo configs         |
| Config Sandbox   | `/config-sandbox.html`   | Edit configs live           |
