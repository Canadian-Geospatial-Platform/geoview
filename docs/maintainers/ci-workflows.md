# CI workflows

## Tooling

CI uses **Node 24.22.1**, the Rush/pnpm versions pinned in `rush.json`, and the
committed lockfile. Rush installs pnpm automatically; no global installation is
needed. `rush build` checks formatting and lint without changing source files.
Formatting differences and ESLint errors fail the build; ESLint warnings are printed
but do not fail it (the `lint` script in `packages/package.json` sets no `--max-warnings`).

Actions are SHA-pinned. Dependabot proposes weekly Actions updates; maintainers
must review Node patch updates separately. `.github/dependabot.yml` configures no
npm updates, but Dependabot security updates (a repository setting) can still open
npm PRs: one targeted a stray `packages/geoview-core/package-lock.json`, removed in #3727.
Rush uses only `common/config/rush/pnpm-lock.yaml`, so apply npm security fixes as
described in [Security Auditing](maintainers/dependency-management.md#security-auditing).

## Workflow files

- **`main.yml`** — builds and publishes the `develop` preview. Manual runs from other refs build only.
- **`build.yml`** — reusable production build; uploads the selected commit's output.
- **`build-check.yml`** — builds a PR **only when a maintainer locks it or applies the `abuild: Activate PR build` label**; does not publish. Re-apply the label (or lock again) to rebuild after new commits.
- **`deploy.yml`** — publishes verified output to `gh-pages/public`.
- **`codeql-analysis.yml`** — scans JavaScript/TypeScript on pushes to `develop` and `main`, PRs to `develop`, and weekly on Thursdays at 03:32 UTC; no build required.
- **`type-build.yml`** — generates declarations every Friday at 21:42 UTC or manually; default-branch runs update `new-types` → `types` (see [Type publication](#type-publication)).
- **`docs-links.yml`** (`Check documentation`) — on PRs that change `docs/`, root or `.github/` Markdown, issue templates, package READMEs (`packages/*/README*.md`), `scripts/`, `packages/package.json`, `packages/.prettierrc` or the workflow itself (other Markdown, such as the viewer guides `packages/geoview-core/public/locales/*/guide.md`, does not trigger it), tests the [repository scripts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/CONTRIBUTING.md#repository-scripts) and runs `docs:check`, then installs only the `eslint-and-prettier-config` Rush project for `docs:format:check`. Read-only; no build.

## Publishing

- Deployment uses the build's immutable artifact, verifies its digest and revision,
  and skips superseded commits. Missing or invalid output fails before publishing.
- Publishing is serialized and not canceled mid-run. Builds from untrusted PRs
  have no write permissions or repository secrets.
- Artifacts expire after **seven days**. If a deployment retry cannot find its
  artifact, rerun the complete workflow.
- The preview uses the production webpack config with a development version suffix;
  see [build versioning](maintainers/release-workflow.md#build-version-suffix-dev-vs-release).

## Type publication

`type-build.yml` maintains the `types` branch that [Accessing Types](reference/api/accessing-types.md)
installs from. `rush build` also writes declarations to `packages/geoview-core/types/`
locally, but it never publishes them.

- It runs every Friday at 21:42 UTC and on manual dispatch. It installs the locked
  dependencies and runs the `geoview-core` `generate.d.ts` script; it does not build the viewer.
- Only default-branch (`develop`) runs publish; runs from other refs validate the
  declarations and stop. A run whose commit is no longer the branch head is skipped.
- Publication opens or updates the `new-types` → `types` pull request with bot
  attribution; the `types` branch changes when that PR is merged. Unchanged declarations
  are a successful no-op; obsolete declarations are removed, the `src/` layout
  (`src/app.d.ts`) is kept, and branch metadata such as `package.json` is preserved.

## Repository settings

- Allow the pinned actions and use current runners with a patched Node 24 action
  runtime (Node 24 actions require runner 2.327.1 or later).
- Allow Actions to create PRs (**Settings → Actions → General → Workflow permissions →
  Allow GitHub Actions to create and approve pull requests**; the workflows create PRs
  but never approve them), push `new-types`, and publish to `gh-pages`. Branch rules must
  allow those pushes.
- Keep fork approval restrictions, Pages serving the `gh-pages` branch, advanced CodeQL
  setup, and the existing required checks.
- Put the Dependabot configuration on the default branch. Bot-created type PRs do
  not trigger further workflows with `GITHUB_TOKEN`; required checks may need a
  maintainer action or an approved GitHub App.

## Toolchain pins and maintenance notes

`rush.json` pins Rush **5.181.0** and pnpm **11.1.1** and requires Node **24.22.1
or later in the 24.x line** (`nodeSupportedVersionRange`). pnpm 11 runs dependency build
scripts only for approved packages (`@swc/core`, listed in `globalAllowBuilds` in
`common/config/rush/pnpm-config.json`).

The [maintenance reference](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ai/build-deploy.md#ci-workflow-maintenance)
contains the detailed action audit, implementation notes, migration and rollout
evidence, and pending live-validation checklist.
