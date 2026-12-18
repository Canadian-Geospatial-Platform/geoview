# Release Workflow

GeoView follows a **release branch** workflow (based on Git Flow) that allows release stabilization and feature development to happen in parallel.

## Release Checklist

The short version. Replace `vX.Y.Z` with the release version; each step links to its details below. `develop` is protected: every change reaches it through a pull request. `main` is locked: it never receives a pull request, and only an admin moves it to the release (step 4). Never remove either protection. Each pull request names its merge button; [Merge Methods](#merge-methods) explains the choice.

1. **Cut the release branch** from `upstream/develop` and push it ([Phase 1](#phase-1-feature-freeze-and-branch-cut)):

   ```bash
   git fetch upstream
   git checkout -b release/vX.Y.Z upstream/develop
   git push upstream release/vX.Y.Z
   ```

2. **Test the release branch** with the release testing issue ([Phase 2](#phase-2-release-testing-2-3-weeks)). Fix bugs with PRs into `release/vX.Y.Z` using **Squash and merge**, and cherry-pick each squash commit to `develop` with a PR, also using **Squash and merge** ([Phase 3](#phase-3-bug-fixes-with-cherry-pick-to-develop)).

3. **Prepare the release files** at the end of the code freeze: on a branch from `upstream/release/vX.Y.Z`, run `/prepare-release`, review its changes, and merge them into `release/vX.Y.Z` with a PR using **Squash and merge** ([Phase 4, step 1](#phase-4-release)).

4. **Move `main` to the release** (admin only). After the step 3 PR is merged, push the release branch tip to the locked `main` ([Phase 4, step 2](#phase-4-release)):

   ```bash
   git fetch upstream
   git push --force-with-lease upstream upstream/release/vX.Y.Z:refs/heads/main
   ```

5. **Tag `main` and push only the tag:**

   ```bash
   git fetch upstream
   git tag vX.Y.Z upstream/main
   git push upstream vX.Y.Z
   ```

6. **Build from the tag** after deleting the old build output (`rush install`, `rush build`), and check that the version shows no `-dev` suffix.

7. **Package the release assets** ([Phase 4, step 5](#phase-4-release)):
   - `Geoview-vX.Y.Z.zip`: the content of `packages/geoview-core/dist`
   - `geoview-types-vX.Y.Z.zip`: the built types, laid out like the `types` branch

8. **Host the build** (`packages/geoview-core/dist`) on the CDN, following the separate CDN instructions.

9. **Publish the GitHub Release** from the tag: paste the release notes from `docs/maintainers/archived/`, add **What's Changed** with **Generate release notes**, and attach both zips.

10. **Sync `main` into `develop`** with a PR from a sync branch, using **Squash and merge** ([Phase 5](#phase-5-post-release-sync)).

11. **Refresh the `types` branch** (optional): run the `type-build.yml` workflow and merge its `new-types` → `types` PR using **Squash and merge** ([Phase 5, step 2](#phase-5-post-release-sync)).

12. **Delete the release branch.**

## Branch Strategy

| Branch             | Purpose                                                         | Lifetime              |
| ------------------ | --------------------------------------------------------------- | --------------------- |
| `upstream/develop` | Main development branch — all feature PRs target here           | Permanent             |
| `upstream/main`    | Latest release — locked; only an admin moves it to each release | Permanent             |
| `release/vX.Y.Z`   | Release candidate stabilization and testing                     | Temporary (2-3 weeks) |

## Merge Methods

Every pull request uses **Squash and merge**, which adds one commit per PR. Do not use **Create a merge commit** or **Rebase and merge**. `main` never receives a pull request: it is locked, and an admin moves it to the release.

| Change                                 | Into                          | Method                                                  |
| -------------------------------------- | ----------------------------- | ------------------------------------------------------- |
| Feature or fix branch                  | `develop`                     | **Squash and merge**                                    |
| Release fix (`fix/...`)                | `release/vX.Y.Z`              | **Squash and merge**                                    |
| Cherry-pick branch (`cherry-pick/...`) | `develop` or `release/vX.Y.Z` | **Squash and merge**                                    |
| `prepare/vX.Y.Z` (release files)       | `release/vX.Y.Z`              | **Squash and merge**                                    |
| `sync/vX.Y.Z` (contains `main`)        | `develop`                     | **Squash and merge**                                    |
| `new-types` (opened by `type-build`)   | `types`                       | **Squash and merge**                                    |
| `release/vX.Y.Z` tip                   | `main`                        | Admin push, no PR ([Phase 4, step 2](#phase-4-release)) |

Squashing the sync is safe: the release branch was cut from `develop`, so the sync brings only the changes made on the release branch since the cut.

## Release Cycle Overview

```text
upstream/develop ──PR──PR──PR──┬───PR──PR──PR──────────────────sync main───►
                               │                                    ↑
                        cut release branch                          │
                               │                                    │
release/vX.Y.Z ────────fix──fix──fix──retest──────► push → main ───┘
                               │      │      │          tag vX.Y.Z
                               │      │      │
                          cherry-pick to develop
```

### Phase 1 — Feature Freeze and Branch Cut

When the team decides to start a release cycle:

```bash
# Ensure develop is up to date
git fetch upstream develop

# Create the release branch from develop
git checkout -b release/v1.0.0 upstream/develop
git push upstream release/v1.0.0
```

From this point:

- **No new features** merge into `release/vX.Y.Z` — only bug fixes found during testing
- **Feature PRs continue** targeting `upstream/develop` — developers are unblocked

### Phase 2 — Release Testing (2-3 Weeks)

1. Create a **Release Testing Issue** from the [issue template](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/.github/ISSUE_TEMPLATE/release-testing.md) targeting the release branch
2. Deploy the release branch to a testing environment. The `main.yml` preview publishes only `develop`, so build the release branch and publish it to your fork's GitHub Pages as described in [Deploy to gh-pages](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/README-DEV.md#deploy-to-gh-pages)
3. Testers run the [release testing checklist](testing/release/README.md) against the deployed release branch
4. Failures become bug fix PRs targeting `release/vX.Y.Z`

### Phase 3 — Bug Fixes with Cherry-Pick to Develop

When a bug is found during release testing, the fix must land on **both** the release branch and develop.

#### Option A — PR targets release branch, cherry-pick to develop (recommended)

This is the standard approach when the fix is straightforward:

```bash
# 1. Developer creates fix branch from the release branch
git fetch upstream
git checkout -b fix/issue-1234 upstream/release/v1.0.0

# 2. Make the fix, commit, push
git add .
git commit -m "fix: resolve layer visibility bug (#1234)"
git push origin fix/issue-1234

# 3. Create PR targeting upstream/release/v1.0.0
#    → PR is reviewed, approved, and merged with "Squash and merge"

# 4. Cherry-pick the squash commit to develop
git fetch upstream
git checkout -b cherry-pick/issue-1234 upstream/develop

# Find the squash commit on the release branch (its subject ends with the PR number)
git log upstream/release/v1.0.0 --oneline -5
# Example output:
# def5678 fix: resolve layer visibility bug (#1235)

git cherry-pick def5678

# If there are conflicts, resolve them
git status
# Edit conflicting files...
git add .
git cherry-pick --continue

# Push and create PR targeting develop
git push origin cherry-pick/issue-1234
# → Create PR targeting upstream/develop and merge it with "Squash and merge"
```

#### Option B — PR targets develop, cherry-pick to release (for complex fixes)

Use this when the fix involves code that has diverged between branches:

```bash
# 1. Developer creates fix branch from develop
git checkout -b fix/issue-1234 upstream/develop

# 2. Make the fix, PR to develop (standard flow, "Squash and merge")
# 3. After merge to develop, cherry-pick its squash commit to release
git checkout -b cherry-pick/issue-1234-release upstream/release/v1.0.0
git cherry-pick <squash-commit-from-develop>
git push origin cherry-pick/issue-1234-release
# → Create PR targeting upstream/release/v1.0.0 and merge it with "Squash and merge"
```

#### Cherry-Pick Tips

**Finding the right commit to cherry-pick:**

```bash
# List recent commits on the release branch
git log upstream/release/v1.0.0 --oneline -10

# Show the diff of a specific commit
git show <commit-hash>

# Cherry-pick multiple related commits
git cherry-pick abc1234 def5678

# Cherry-pick a range (oldest..newest, exclusive of oldest)
git cherry-pick abc1234..ghi9012
```

**Handling cherry-pick conflicts:**

```bash
# If cherry-pick fails with conflicts
git cherry-pick <commit-hash>
# CONFLICT (content): Merge conflict in src/file.ts

# See what's conflicting
git status

# Resolve conflicts in your editor, then
git add .
git cherry-pick --continue

# Or abort if it's too messy (use Option B instead)
git cherry-pick --abort
```

**Key rule:** Cherry-pick the PR's squash commit. If a PR was merged with a merge commit instead, cherry-pick its fix commits, not the merge commit: a merge commit includes the full branch diff, which may not apply cleanly.

### Phase 4 — Release

Once all testing passes and the release branch is stable, release from `release/vX.Y.Z`. Changes reach the release branch through pull requests; `main` is locked and only an admin moves it; the tag is pushed directly.

#### 1. Prepare the release files

At the end of the code freeze, create a branch from the release branch and run the `/prepare-release` skill on it (see [Using AI Assistants](development/using-ai.md#skills-workflows)):

```bash
git fetch upstream
git checkout -b prepare/vX.Y.Z upstream/release/vX.Y.Z
```

The skill always asks for the version, then:

- saves `RELEASE-CANDIDATE-vX.Y.Z.md` and drafts `RELEASE-NOTES-vX.Y.Z.md` in `docs/maintainers/archived/`, then links both in [Past releases](testing/release/README.md#past-releases)
- creates a fresh `RELEASE-CANDIDATE.md` titled `vx.x.x` in `docs/maintainers/`
- bumps the `geoview-*` package versions and the CDN version references
- reports the last PR it included
- never commits, tags, pushes, merges, deploys or publishes

Review and edit the changes, especially the release notes, then commit, push to your fork and open a PR into `release/vX.Y.Z`; merge it with **Squash and merge**. Anything merged into the release branch after this PR is not in the archive or the release notes; add it by hand.

#### 2. Move `main` to the release (admin)

`main` is locked: it is read-only, no pull request can merge into it, and only admins can push to it, including a force push. It always points to the latest release. Once the step 1 PR is merged, an admin moves `main` to the tip of the release branch:

```bash
git fetch upstream
git push --force-with-lease upstream upstream/release/vX.Y.Z:refs/heads/main
```

- When `main` is an ancestor of the release branch, the push is a fast-forward.
- Otherwise it is a force push. This is the usual case after a squashed Phase 5 sync, because the previous release commits are not in `develop`. The tags keep every earlier release.
- `--force-with-lease` refuses the push if `main` changed on GitHub after your `git fetch`; fetch again and check before you retry.

Do not unlock `main` or open a pull request into it.

#### 3. Tag the release

Tag the commit `main` now points to and push only the tag. The branch lock does not apply to tags, and `git push --tags` would push every local tag.

```bash
git fetch upstream
git tag vX.Y.Z upstream/main
git push upstream vX.Y.Z
```

#### 4. Build from the tag

The build does not empty `packages/geoview-core/dist` or `packages/geoview-core/types`, so files from an earlier build would end up in the release zips. Build from a fresh clone, or delete both folders first (PowerShell, from the repository root):

```powershell
git checkout vX.Y.Z
Remove-Item -Recurse -Force packages/geoview-core/dist, packages/geoview-core/types -ErrorAction SilentlyContinue
rush install
rush build
```

Leave `GEOVIEW_BUILD_IS_DEV` unset, and check that the app bar **Version** shows `vX.Y.Z` without a `-dev` suffix (see [Build Version Suffix](#build-version-suffix-dev-vs-release)). The build is in `packages/geoview-core/dist`, and the generated declarations are in `packages/geoview-core/types`.

#### 5. Package the release assets

| Asset                      | Content                                                                                                                                                                    |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Geoview-vX.Y.Z.zip`       | The content of `packages/geoview-core/dist`, at the root of the zip. Self-hosting users download it ([Installing GeoView](guide/config/create-map.md#installing-geoview)). |
| `geoview-types-vX.Y.Z.zip` | The release's type declarations, laid out like the `types` branch: its `package.json` with `version` set to `X.Y.Z`, and `src/` from `packages/geoview-core/types`.        |

The `types` branch follows `develop` and has no release versions, so the types zip is the only copy of the types that match the release. Users install it as described in [Accessing GeoView Types](reference/api/accessing-types.md#method-3-install-the-types-of-a-release).

From the repository root, in PowerShell, after the build:

```powershell
$version = 'X.Y.Z'
$out = Join-Path $env:TEMP "geoview-release-v$version"
$types = Join-Path $out 'types'
New-Item -ItemType Directory -Path $types -Force | Out-Null

# Geoview-vX.Y.Z.zip: the content of dist, at the root of the zip
tar -a -c -f "$out/Geoview-v$version.zip" -C packages/geoview-core/dist *

# geoview-types-vX.Y.Z.zip: the types branch package.json with the release version, and the built declarations
git fetch upstream types
git archive --output "$out/types.tar" upstream/types package.json
tar -xf "$out/types.tar" -C $types
$pkg = Get-Content "$types/package.json" -Raw | ConvertFrom-Json
$pkg.version = $version
$pkg | ConvertTo-Json | Set-Content "$types/package.json"
Copy-Item -Recurse packages/geoview-core/types/src $types
tar -a -c -f "$out/geoview-types-v$version.zip" -C $types package.json src
```

Both zips are written to `%TEMP%\geoview-release-vX.Y.Z`, outside the repository. Use `tar`, not `Compress-Archive`: Windows PowerShell 5.1 writes zip paths with backslashes, which break extraction on Linux and macOS.

#### 6. Host the build on the CDN

Host the content of `packages/geoview-core/dist` on the CDN as version `X.Y.Z`, following the CDN instructions, which are maintained separately. Then check that `https://viewer-visualiseur.services.geo.ca/apps/GeoView/X.Y.Z/cgpv-main.js` loads.

#### 7. Publish the GitHub Release

Draft a new release from tag `vX.Y.Z`:

1. Paste the content of `docs/maintainers/archived/RELEASE-NOTES-vX.Y.Z.md`.
2. Add **What's Changed** with GitHub's **Generate release notes** button.
3. Attach `Geoview-vX.Y.Z.zip` and `geoview-types-vX.Y.Z.zip` from step 5.
4. Publish the release.

### Phase 5 — Post-Release Sync

After the release is tagged and published, bring `main` back into `develop` and clean up.

#### 1. Merge `main` into `develop`

`develop` is protected, so merge `main` on a sync branch and open a PR. Do not open the PR directly from `main`: `main` is locked, so conflicts could not be resolved on it.

```bash
git fetch upstream
git checkout -b sync/vX.Y.Z upstream/develop
git merge upstream/main
# Resolve conflicts, then git add and git commit
git push origin sync/vX.Y.Z
```

Open a PR from `sync/vX.Y.Z` into `develop` and merge it with **Squash and merge**.

**Tracker conflict.** `RELEASE-CANDIDATE.md` usually conflicts: `develop` kept receiving entries for PRs merged after the branch cut, while `main` has the fresh tracker. Keep the fresh tracker from `main`, then re-add every `develop` entry whose PR is not in `docs/maintainers/archived/RELEASE-CANDIDATE-vX.Y.Z.md`.

**Merge, do not rebase.** Merge `main` into the sync branch; never rebase `develop` onto `main`, which would rewrite history for every contributor's local clone. Feature branches are still rebased onto `upstream/develop` before a PR, as described in [Rebase and conflicts](https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/CONTRIBUTING.md#rebase-and-conflicts).

#### 2. Refresh the `types` branch (optional)

The `types` branch follows `develop`: `type-build.yml` regenerates it every Friday. To refresh it now, in GitHub **Actions**, run the **Build types every Friday evening** workflow on `develop`, then merge the `new-types` → `types` PR it opens with **Squash and merge** (see [Type publication](maintainers/ci-workflows.md#type-publication)). The types of this release are in `geoview-types-vX.Y.Z.zip`, not on this branch.

#### 3. Delete the release branch

```bash
git push upstream --delete release/vX.Y.Z
```

If the release branch is protected, delete it from the repository **Branches** page instead. The tag keeps the released state.

## Rules Summary

| Rule                                          | Details                                                                                         |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Release branch is cut from `upstream/develop` | Never from `main` or a feature branch; only a hotfix release branch starts from the release tag |
| No features on the release branch             | Only bug fixes found during testing                                                             |
| Cherry-pick fixes immediately                 | Don't wait until release is tagged — sync to develop as you go                                  |
| Lock the release branch                       | Only release-fix PRs can merge (use GitHub branch protection)                                   |
| `develop` changes only through PRs            | Keep branch protection on                                                                       |
| `main` stays locked                           | Only an admin moves it to the release commit; push only the release tag directly                |
| Squash every PR                               | No merge commits or rebase merges ([Merge Methods](#merge-methods))                             |
| Delete release branch after tag               | It served its purpose — the tag preserves the state                                             |

## FAQ

**Q: Do I need to remove branch protection on `main` to release?**
No. `main` stays locked. Admins are allowed to push to it, including a force push, so an admin moves it to the release ([Phase 4, step 2](#phase-4-release)). Tags are not covered by the branch lock.

**Q: What if a cherry-pick conflicts badly?**
Use Option B — make the fix on develop first, then cherry-pick (or manually port) to the release branch. The release branch has diverged less from develop at this point.

**Q: What if a fix on the release branch depends on new code only in develop?**
This shouldn't happen if the release branch only has bug fixes. If it does, the fix needs to be implemented differently for each branch. Make the fix on the release branch with the available code, then make a separate (potentially different) fix for develop.

**Q: Can we hotfix main directly?**
Not with a PR: `main` is locked. For critical production issues after a release, treat the hotfix as a small release. Create `release/vX.Y.1` from the release tag:

```bash
git fetch upstream --tags
git checkout -b release/vX.Y.1 vX.Y.Z
git push upstream release/vX.Y.1
```

Merge the fixes into it with **Squash and merge** and cherry-pick them to `develop` as in [Phase 3](#phase-3-bug-fixes-with-cherry-pick-to-develop). Then follow [Phase 4](#phase-4-release) and [Phase 5](#phase-5-post-release-sync). This should be rare.

**Q: When do we cut the release branch?**
When the team agrees that `develop` has all the features intended for the release. This is a team decision, not automated.

## Build Version Suffix (dev vs release)

The app bar **Version** popover shows the build version. To make it obvious when a user is looking at a non-release (development) deployment — such as the gh-pages preview published from `develop` — development builds append a `-dev.<shortHash>` suffix to the version.

| Build                                    | Config                 | `GEOVIEW_BUILD_IS_DEV`      | Version shown | Example               |
| ---------------------------------------- | ---------------------- | --------------------------- | ------------- | --------------------- |
| `rush serve` / `npm run serve`           | `webpack.dev.js`       | `true`                      | with suffix   | `v.2.3.0-dev.a1b2c3d` |
| `npm run build-dev`                      | `webpack.dev-build.js` | `true`                      | with suffix   | `v.2.3.0-dev.a1b2c3d` |
| gh-pages develop preview (CI)            | `webpack.prod.js`      | `true` (set in `build.yml`) | with suffix   | `v.2.3.0-dev.a1b2c3d` |
| Official release / local `npm run build` | `webpack.prod.js`      | unset → `false`             | clean         | `v.2.3.0`             |

**How it works:**

- The dev configs (`webpack.dev.js`, `webpack.dev-build.js`) set `process.env.GEOVIEW_BUILD_IS_DEV = 'true'` before requiring `webpack.common.js`.
- `webpack.prod.js` respects an external value and defaults to release: `process.env.GEOVIEW_BUILD_IS_DEV = process.env.GEOVIEW_BUILD_IS_DEV ?? 'false'`. The gh-pages CI build (`.github/workflows/build.yml`) sets `GEOVIEW_BUILD_IS_DEV: 'true'` so the develop preview is tagged even though it uses the production config; an official release runs the same build without the flag and stays clean.
- In `webpack.common.js`, `versionSuffix` is `dev.<shortHash>` when the flag is dev and `''` otherwise, then injected into the `__VERSION__` object via `DefinePlugin` (as `suffix`) and included in the JS banner.
- `version.tsx` appends `-${__VERSION__.suffix}` to the displayed version only when a suffix is present.

The distinction is driven by the **build/deploy context** (the `GEOVIEW_BUILD_IS_DEV` flag), not the branch. Release builds default to clean; any development or preview build opts into the suffix.
