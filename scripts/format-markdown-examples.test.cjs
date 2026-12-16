const assert = require('node:assert/strict');
const { test } = require('node:test');
const { formatExamples } = require('./format-markdown-examples.cjs');

test('only normalizes eligible string tokens and keeps Markdown, JSON, HTML, and JSX intact', async () => {
  // Ensure quote edits stay within eligible code tokens and preserve Markdown layout and string values.
  const original = [
    '\uFEFF# A "heading"',
    '',
    '| Column | "cell" |',
    '| --- | --- |',
    '',
    '> ~~~~TSX example',
    '> type Mode = "light" | "dark";',
    '> const view = <Box title="attribute" value={"expression"} />;',
    '> const plain = "value", readable = "it\'s readable";',
    '> const escaped = \'it\\\'s readable\', quote = "say \\"hello\\"";',
    '> const template = `"literal" ${"interpolation"}`;',
    '> ~~~~',
    '',
    '```json',
    '{"name":"example"}',
    '```',
    '',
    '```html',
    '<div title="attribute"></div>',
    '```',
    '',
    '```markdown',
    '~~~js',
    'const nested = "not a JS fence";',
    '~~~',
    '```',
    '',
    '1. List item',
    '',
    '   ```javascript',
    '   const pattern = /"/, name="🚀"; // "comment"',
    '   ```',
    '',
  ].join('\r\n');
  const expected = original
    .replace('"light" | "dark"', "'light' | 'dark'")
    .replace('{"expression"}', "{'expression'}")
    .replace('"value"', "'value'")
    .replace("'it\\'s readable'", '"it\'s readable"')
    .replace('"say \\"hello\\""', '\'say "hello"\'')
    .replace('${"interpolation"}', "${'interpolation'}")
    .replace('"🚀"', "'🚀'");

  const result = await formatExamples(original);
  assert.equal(result.formatted, expected);
  assert.deepEqual(result.violations, [6, 30]);
  assert.deepEqual(result.errors, []);
  assert.equal(JSON.parse(result.formatted.split('\r\n')[14]).name, 'example');

  const second = await formatExamples(expected);
  assert.equal(second.formatted, expected);
  assert.deepEqual(second.violations, []);
});

test('reports unlabelled, invalid, and unclosed fences without changing them', async () => {
  // Unsafe or incomplete examples must be reported or skipped rather than partially rewritten.
  const markdown = [
    '```',
    'const unknown = "a";',
    '```',
    '',
    '```ts',
    'const invalid = ;',
    '```',
    '',
    '```js',
    'const unclosed = "b";',
  ].join('\n');
  const result = await formatExamples(markdown);
  assert.equal(result.formatted, markdown);
  assert.deepEqual(result.violations, []);
  assert.deepEqual(
    result.skipped.map(({ line }) => line),
    [1, 5]
  );
  assert.match(result.skipped[1].reason, /unparseable ts/);
  assert.deepEqual(result.errors, [{ line: 9, reason: 'unclosed js fence' }]);
});
