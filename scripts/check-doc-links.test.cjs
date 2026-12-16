const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { inspect } = require('./check-doc-links.cjs');

// Build a small temporary repository tree so each test can exercise link resolution in isolation.
function check(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'geoview-doc-links-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  return inspect(root);
}

test('uses Docsify routes and rendered slugs in published docs, and GitHub slugs elsewhere', (t) => {
  // Mix valid and invalid links to distinguish Docsify rendering rules from GitHub Markdown rules.
  const { failures } = check(t, {
    'docs/README.md': '# Docs',
    'docs/app/README.md': [
      '# 1- Layers & Styles',
      '[Same page](#_1-layers-amp-styles)',
      '[GitHub slug is wrong here](#1--layers--styles)',
      '[Silently opens docs home](./README.md)',
      '[Folder without trailing slash](app)',
      '[Escapes published docs](../../README.md)',
      '[Wrong case](App/README.md)',
    ].join('\n'),
    'docs/guide.md': '[Directory](app/)\n[Docsify query](app/README.md?id=_1-layers-amp-styles)',
    'README.md': '[GitHub](docs/app/README.md#1--layers--styles)',
    'packages/demo/README.md': '[GitHub](../../docs/app/README.md#1--layers--styles)',
  });
  assert.deepEqual(
    failures.map(({ line, href }) => [line, href]),
    [
      [3, '#1--layers--styles'],
      [4, './README.md'],
      [5, 'app'],
      [6, '../../README.md'],
      [7, 'App/README.md'],
    ]
  );
});

test('checks template URLs and references but skips Markdown examples and external sites', (t) => {
  // Issue templates require absolute links; examples, comments, and external sites are outside the checker scope.
  const github = 'https://github.com/Canadian-Geospatial-Platform/geoview/blob/develop/';
  const { checked, failures } = check(t, {
    'docs/README.md': '# Docs\n<a id="manual-anchor"></a>',
    '.github/ISSUE_TEMPLATE/release.md': [
      `[Absolute](${github}docs/README.md#manual-anchor)`,
      `[Stale](${github}docs/README.md#missing)`,
      '[Relative](../../docs/README.md)',
      '[External](https://example.invalid/docs)',
      '[Reference][guide]',
      `[guide]: ${github}docs/README.md`,
      '',
      '````markdown',
      '```js',
      '[Inside a nested example](missing.md)',
      '```',
      '````',
      '``[Inline](missing.md)``',
      '<!-- [Comment](missing.md) -->',
    ].join('\n'),
  });
  assert.equal(checked, 5);
  assert.deepEqual(
    failures.map(({ line, reason }) => [line, reason]),
    [
      [2, 'missing GitHub anchor #missing in docs/README.md'],
      [3, 'issue template links must use absolute URLs'],
    ]
  );
});
