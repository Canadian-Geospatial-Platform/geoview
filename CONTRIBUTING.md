This guide is intended for JavaScript developers who are interested in contributing to the Canadian Geospatial Platform Viewer code base. You should be comfortable with the source control tool named Git, have an account on [GitHub](https://github.com), and possess some basic experience with npm, node and Rush.

## Tools

Below is a list of the software you'll need to download and install before continuing:

- A source code editor. We use [Visual Studio Code](https://code.visualstudio.com/) with these extension (Prettier, ESLint and Better Comment), but feel free to use one you're most comfortable with.
  > 1. [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
  > 2. [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
  > 3. [Better Comments](https://marketplace.visualstudio.com/items?itemName=aaron-bond.better-comments)
- [Git](https://git-scm.com/downloads)
  > A version control system (VCS) for tracking changes in computer files and coordinating work on those files among multiple people.
- [Node.js](https://nodejs.org/en/) 24 LTS, version **24.22.1 or a newer patched 24.x release**, including its bundled npm. Do not use end-of-life Node 16 or Node 20.
  > Node.js® is a JavaScript runtime built on Chrome's V8 JavaScript engine. Node.js uses an event-driven, non-blocking I/O model that makes it lightweight and efficient. Node.js' package ecosystem, npm, is the largest ecosystem of open source libraries in the world.

Rush installs everything else it needs, including pnpm; you don't need to install either globally.

#### Node.js on Windows without administrator rights

1. Download the official Node.js 24 **Windows ZIP** (`node-v24.x.x-win-x64.zip`) and extract it into a user folder, for example `C:\Users\<you>\tools\nodejs`. Keep the whole folder, not just `node.exe`: npm lives in its `node_modules\npm` subfolder.
2. Make VS Code terminals use it by adding this to your VS Code **user** settings (`Ctrl+Shift+P` → **Preferences: Open User Settings (JSON)**):

   ```json
   "terminal.integrated.env.windows": {
     "PATH": "C:\\Users\\<you>\\tools\\nodejs;${env:PATH}"
   }
   ```

   This puts your Node first. Adding the folder only to the Windows user `PATH` is often not enough: the system `PATH` is searched first, so an older Node installed by IT (for example in `C:\Program Files\nodejs`) still wins.

   Keep this in your **user** settings, not in the repository's `.vscode/settings.json`: the folder is different on each machine, and a workspace value would override every developer's own setting.

3. Close all terminals (or restart VS Code), open a new one, and check:

   ```powershell
   Get-Command node   # should point to your folder
   node --version     # v24.x
   npm --version      # must print a version, not an error
   ```

If `npm` reports `Cannot find module '@npmcli/...'`, the ZIP was not fully extracted; extract it again.

## Local Setup

Let's fork the GeoView repo and setup a working local copy.

#### Fork the project

Login to your https://github.com account and navigate to https://github.com/Canadian-Geospatial-Platform/geoview. On this page click on the "Fork" button near the top right corner and follow the on screen prompts to have your own copy of GeoView.

#### Setup forked repository

Now that you have a forked copy of the repo, it is time to set it up on your local machine. Run the following commands in terminal, git bash, or wherever Git and Node are available:

**Clone the forked repo**

```bash
git clone git@github.com:[GITHUB USERNAME]/geoview.git LOCAL/REPO/PATH
cd LOCAL/REPO/PATH
```

Replace [GITHUB USERNAME] with your github username and LOCAL/REPO/PATH to wherever you'd like to save a copy of the forked repo on your local system. Git will create this path for you if it does not exist.

**Add remotes**

```bash
git remote add upstream https://github.com/Canadian-Geospatial-Platform/geoview.git
```

To make sure you are properly setup, check if both remote are ok

```bash
git remote -v
```

You should see

```text
origin  https://github.com/[GITHUB USERNAME]/geoView (fetch)
origin  https://github.com/[GITHUB USERNAME]/geoView (push)
upstream        https://github.com/Canadian-Geospatial-Platform/geoView (fetch)
upstream        https://github.com/Canadian-Geospatial-Platform/geoView (push)
```

You'll be **pulling changes from upstream**, but **pushing to origin**.

**Fetch origin + upstream branches & tags**

```bash
git fetch --all
```

**Checkout + install**

```bash
git checkout -b BRANCH upstream/UPSTREAM-BRANCH
node common/scripts/install-run-rush.js install
```

Replace BRANCH with the name you want to create locally (i.e. **[issue#]-[DESCRIPTION]**) and UPSTREAM-BRANCH to whatever branch/tag you'd like to start working with. It will be typically develop.

If you have Rush installed globally, you can use `rush install` instead. If you already have a clone, see [Upgrading an existing clone](README-DEV.md#upgrading-an-existing-clone).

**Run locally**

To run the modifications done to the code base do the following:

```bash
node common/scripts/install-run-rush.js serve
```

Open your browser then navigate to http://localhost:8080 to see the viewer in action.

## Meta Documentation

We document the code with [JSDoc](https://jsdoc.app/) comments. See [JSDoc Best Practices](docs/development/conventions/best-practices.md#documentation-conventions) for the project rules.

A documentation block starts with `/**`, has a summary sentence ending with a period, then `@param` and `@returns` tags without types (TypeScript already provides them) or trailing periods:

```ts
/**
 * Adds the configured layers to the map once startup has finished.
 *
 * @param layerIds - Optional list of layer ids to add
 * @returns A promise that resolves with the layers that were added
 */
```

Omit `@returns` for functions that return nothing.

For Markdown documentation, follow [Where documentation lives](docs/README.md#where-documentation-lives): each topic has one owner, and other documents link to it.

## Commits

Each commit message has a header and a footer. The header includes a type, a scope and a subject:

```text
<type>(<scope>): <subject>
<footer>
```

Any line of the commit message cannot be longer 100 characters. This allows the message to be easier to read on github as well as in various git tools.

**Type**
Must be one of the following:

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)
- **refactor**: A code change that neither fixes a bug or adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests
- **chore**: Changes to the build process or auxiliary tools and libraries such as documentation generation

**Scope**
The scope could be anything specifying place of the commit change. For example UI, geoSearch, package, API, etc...

**Subject**
The subject contains succinct description of the change.

**Footer**
The footer is the place to reference GitHub issues that this commit Closes (e.g. Closes #11).

**Sample Commit**

```text
fix(ui): Repair broken input box in footer component
Closes #100
```

## Style Guide

Code style is enforced by [ESLint](https://eslint.org/) (TypeScript, React, React Hooks and accessibility rules) and [Prettier](https://prettier.io/); the configuration is in `packages/eslint.config.js` and `packages/.prettierrc`. Install the Prettier and ESLint VS Code extensions to format and see issues as you type.

Before committing, run from the `packages/` folder:

- `npm run format` to format the code
- `npm run fix` to fix ESLint issues automatically
- `npm run check` to verify both without changing files

`rush build` runs the same check and fails if formatting or lint issues remain.

Naming conventions:

- Use camelCase for variables and functions
- Use PascalCase for types, interfaces and React components
- Do not use "I" as a prefix for interface names
- Do not export types or functions unless they are shared across files

See [Best Practices](docs/development/conventions/best-practices.md) for the complete coding conventions.

### Markdown code examples

Prefer single quotes for ordinary JavaScript and TypeScript strings, including string literal types and strings inside template interpolations. Keep required JSON double quotes, HTML and JSX attribute quotes, and template literal backticks and text unchanged. Preserve string values and necessary escapes; double quotes are fine when Prettier chooses them to avoid extra escaping. Escaped directives and multiline string continuations are left alone.

The quote workflow checks `docs/**/*.md`, `packages/*/README*.md`, root-level `README*.md`, and `CONTRIBUTING.md`. No files in those paths are excluded. Generated builds and API output, vendored material and historical docs elsewhere are out of scope.

- Use `js`, `javascript`, `jsx`, `ts`, `typescript`, or `tsx` fences for standalone, parseable examples. Other languages (including JSON and HTML), inline code, and indented code blocks are not checked.
- Unlabelled fences are reported, not inferred. Label fenced blocks with their language, or use `text` for output, diagrams, and other plain-text examples.
- Unparseable fences are reported and left untouched. The initial inventory includes class members, configuration property/type fragments, pseudocode, and snippets that combine alternative statements or JSX elements. Use standalone snippets when practical; a skip is not a successful quote check for that example.

From `packages/`, run `npm run docs:format` to fix quotes and `npm run docs:format:check` to check the same scope without writing. Both use `packages/.prettierrc` and report skipped fences by file and opening line. Check mode exits nonzero for quote violations; neither command reformats prose, tables, or the layout of code examples.

### Repository scripts

The root `scripts/` folder holds Node.js maintenance scripts for documentation and AI files. They are separate from `rush build` and `npm run check`, which only cover source code. Run them from `packages/` through these npm commands:

| Command                     | Script                         | What it does                                                                                                  | When to run it                                    |
| --------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `npm run docs:format`       | `format-markdown-examples.cjs` | Fixes quotes in Markdown JS/TS examples ([rules](#markdown-code-examples))                                    | After adding or editing code examples in docs     |
| `npm run docs:format:check` | `format-markdown-examples.cjs` | Reports the same quote issues without changing files                                                          | Before a PR that changes code examples            |
| `npm run docs:check`        | `check-doc-links.cjs`          | Reports broken links, heading anchors and issue template URLs ([rules](docs/README.md#linking-rules))         | After editing links or renaming headings or files |
| `npm run ai:check`          | `ai-health-check.cjs`          | Checks AI instruction files and en/fr translation keys ([details](docs/development/using-ai.md#health-check)) | After editing AI files or translations            |

Only `docs:format` changes files. The check commands print each problem with its file and line, exit nonzero when they find one, and leave the fix to you. They need no extra install beyond `rush install` (`docs:check` needs only Node.js). The `Check documentation` pull request workflow runs the script tests, `docs:check` and `docs:format:check`; see [CI Workflows](docs/maintainers/ci-workflows.md#workflow-files).

Document script functions with JSDoc summaries and relevant parameter, return, or yield descriptions. Keep inline comments for implementation steps and non-obvious constraints; avoid duplicating the JSDoc summary in a line comment.

`check-doc-links.test.cjs` and `format-markdown-examples.test.cjs` test the scripts themselves. After changing a script, run them from `packages/`:

```bash
node --test "../scripts/*.test.cjs"
```

## How to push to upstream

We follow the fork and pull model which lets anyone fork an existing repository and push changes to their personal fork without requiring access be granted to the source repository. The changes must then be pulled into the source repository by the project maintainer.

#### Create a branch

First create a branch from upstream latest version. A best practice will be to use the issue number and description to name the branch e.g. `26-aws-amplify`

```bash
git fetch --all
git checkout -b [issue#]-[DESCRIPTION] upstream/develop
```

#### Work on the created branch

Make modification to your branch then commit your work as describe in the previous section. If you need to do new modification to the branch, unless it is something really new, **try to amend to your existing commit**.

```bash
git add *
git commit --amend
```

#### Ready to push to upstream

When your work is ready to be pushed to upstream, make sure the latest version has been push to your origin then navigate to the **Pull requests** section of the repository and click create a new pull request. Make sure left branch is `base:develop` and right branch is `compare:[BRANCH NAME]` then click create pull request button.

In the new window, make sure to **connect the issue** you are working on and **assign a reviewer**. Once this is done, you can create the pull request

#### Reviewable

On the page, after few seconds, a Reviewable button will appear. You can click on it and it will open the tool we use to review the code. On Reviewable, the reviewer may ask for modifications or information. You will have to apply the changes and push back a new version to Reviewable. Once all modifications are done, reply to all the messages in Reviewable with **Done**. If we need precision do not hesitate to add comments to the message. When you are ready to push a new version...

```bash
git add *
git commit --amend
git push -f origin [BRANCH NAME]
```

Reviewable will see a new commit has been push and will update with the new information. This process can be done in loop until everything is resolve. Then the reviewer will merge the **Pull Request** and the code will be available to all the other developers.

#### Rebase and conflicts

In Git, there are two main ways to integrate changes from one branch into another: the merge and the rebase. We use rebase instead of merge since it integrates new changes into one clean timeline.

If you were working from an outdated version of the base branch, your commit history has diverged from the upstream base branch. When you rebase, you are updating your base branch to the latest commit, and then placing your commits on top of that. If you are in this case, you will need to do this prior of your Pull Request.

```bash
git fetch --all
git rebase upstream/develop
```

You may have conflicts and this will abort the rebase. You will have to solve them before finishing it. To do so, resolve any conflicts. Make sure not to remove anything that may be needed, in doubt, ask a question. Once this is done...

```bash
git add *
git rebase --continue
```

Your branch is now clean and you can proceed with the Pull Request.

## Translations

The viewer can support multiple languages. We currently support both English and French. Use this guide to understand how to add, remove, or change language translations as well as how to use these translations in your code.

We use the [i18next](https://www.i18next.com/) localization library.

**Translations files**

The translation files are in `packages/geoview-core/public/locales/<language>/translation.json`, one per language (`en` and `fr`). Each file is a JSON object of translation keys and values.

Translation key is string identifier that we'll use later in this guide to tell the translation service to fetch this particular translation. It contains no spaces or special characters. We can create nested object to organize translations into groupings.

Here is a sample translation for en:

```json
{
  "mapnav": {
    "fullscreen": "Full Screen",
    "home": "Home",
    "zoomIn": "Zoom in",
    "zoomOut": "zoom out"
  },
  "mapctrl": {
    "mouseposition": {
      "east": "E",
      "west": "W",
      "north": "N",
      "south": "S"
    }
  }
}
```

Both files must have the same key hierarchy. When you add or change a key, update `en` and `fr` together.

**Updating a language**

Find the key in `packages/geoview-core/public/locales/<language>/translation.json` and update its value in each language.

**Using translations**

You should refer to the [i18next](https://www.i18next.com/) localization library documentation for a complete guide. Here we'll go through the most useful use cases:

- Import the hook: `import { useTranslation } from 'react-i18next';`
- Create the translation function: `const { t } = useTranslation();`
- Call it with the key, either in code or in JSX:

```tsx
const myValue = t('mapctrl.mouseposition.north');

<ButtonGroup orientation="vertical" aria-label={t('mapnav.ariaNavbar')} variant="contained">
```

`t()` returns the value for the language selected by the user. Never hard-code user-facing text.
