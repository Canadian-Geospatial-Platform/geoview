// Normalizes string quotes in Markdown JS/TS code examples using packages/.prettierrc (--write fixes, --check reports).
// Usage: npm run docs:format or npm run docs:format:check (from packages/). See CONTRIBUTING.md#repository-scripts.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const root = path.resolve(__dirname, '..');
const packages = path.join(root, 'packages');
const requireFromPackages = createRequire(path.join(packages, 'package.json'));
const prettier = requireFromPackages('prettier');
const { parsers: markdown } = requireFromPackages('prettier/plugins/markdown');
const {
  parsers: { babel },
} = requireFromPackages('prettier/plugins/babel');
const {
  parsers: { typescript },
} = requireFromPackages('prettier/plugins/typescript');
const config = JSON.parse(fs.readFileSync(path.join(packages, '.prettierrc'), 'utf8'));
const scope = ['docs/**/*.md', 'packages/*/README*.md', 'README*.md', 'CONTRIBUTING.md'];
const languages = { js: babel, javascript: babel, jsx: babel, ts: typescript, typescript, tsx: typescript };

function* nodes(node, parent) {
  yield [node, parent];
  for (const value of Object.values(node)) {
    for (const child of Array.isArray(value) ? value : [value]) {
      if (typeof child?.type === 'string') yield* nodes(child, node);
    }
  }
}

async function normalizeLiteral(raw) {
  // An initializer gives Prettier ordinary string context without formatting the fence.
  const printed = await prettier.format(`const value = ${raw};`, { ...config, parser: 'babel' });
  return babel.parse(printed, {}).program.body[0].declarations[0].init;
}

async function formatExamples(text) {
  const sourceLines = text.split(/\r\n|\n|\r/);
  const offsets = [0, ...Array.from(text.matchAll(/\r\n|\n|\r/g), ({ index, 0: eol }) => index + eol.length)];
  const ast = await markdown.markdown.parse(text);
  const edits = [];
  const violations = [];
  const skipped = [];
  const errors = [];
  let checked = 0;

  for (const [fence] of nodes(ast)) {
    if (fence.type !== 'code') continue;
    const { start, end } = fence.position;
    const openingLine = sourceLines[start.line - 1];
    const marker = openingLine
      .replace(/^\uFEFF/, '')
      .slice(start.column - 1)
      .match(/^(?:`{3,}|~{3,})/)?.[0];
    if (!marker) continue; // Indented code block.

    const label = fence.lang?.toLowerCase();
    if (!label) {
      skipped.push({ line: start.line, reason: 'unlabelled fence' });
      continue;
    }
    if (!Object.hasOwn(languages, label)) continue;
    const exampleLines = fence.value.split(/\r\n|\n|\r/);
    const lastLine = sourceLines[end.line - 1];
    const closed = new RegExp(`^[\\t >]*${marker[0]}{${marker.length},}[ \\t]*$`).test(lastLine);
    if (!closed || end.line === start.line || (fence.value && end.line - start.line !== exampleLines.length + 1)) {
      errors.push({ line: start.line, reason: `unclosed ${label} fence` });
      continue;
    }

    let example;
    try {
      example = languages[label].parse(fence.value, {});
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      skipped.push({ line: start.line, reason: `unparseable ${label}: ${error.message.split('\n')[0]}` });
      continue;
    }

    checked += 1;
    const fenceEdits = [];
    for (const [node, parent] of nodes(example)) {
      const isString =
        node.type === 'StringLiteral' || node.type === 'DirectiveLiteral' || (node.type === 'Literal' && typeof node.value === 'string');
      if (!isString || parent?.type === 'JSXAttribute') continue;
      const [from, to] = node.range ?? [node.start, node.end];
      const raw = fence.value.slice(from, to);
      const directive = node.type === 'DirectiveLiteral' || parent?.directive !== undefined;
      if (/[\r\n]/.test(raw) || (directive && raw.includes('\\'))) continue;
      const normalized = await normalizeLiteral(raw);
      const replacement = normalized.extra.raw;
      if (replacement[0] === raw[0]) continue;
      if (normalized.value !== node.value) {
        errors.push({ line: start.line, reason: `${label} quote fix would change a string value` });
        break;
      }

      // Map the parsed line back to its source, leaving Markdown list and blockquote prefixes intact.
      const { line, column } = node.loc.start;
      const exampleLine = exampleLines[line - 1];
      const sourceIndex = start.line + line - 1;
      const sourceLine = sourceLines[sourceIndex];
      const sourceColumn = sourceLine.length - exampleLine.length + column;
      if (!sourceLine.endsWith(exampleLine) || sourceLine.slice(sourceColumn, sourceColumn + raw.length) !== raw) {
        errors.push({ line: start.line, reason: `cannot locate ${label} string safely in Markdown` });
        break;
      }
      fenceEdits.push({ start: offsets[sourceIndex] + sourceColumn, length: raw.length, replacement });
    }

    if (fenceEdits.length) {
      violations.push(start.line);
      edits.push(...fenceEdits);
    }
  }

  let formatted = text;
  for (const { start, length, replacement } of edits.sort((a, b) => b.start - a.start)) {
    formatted = formatted.slice(0, start) + replacement + formatted.slice(start + length);
  }
  return { formatted, violations, skipped, errors, checked };
}

async function main(args) {
  if (args.length !== 1 || !['--check', '--write'].includes(args[0])) {
    throw new Error('Usage: node scripts/format-markdown-examples.cjs --check|--write');
  }
  const check = args[0] === '--check';
  const files = fs.globSync(scope, { cwd: root }).sort();
  let checked = 0;
  let skipped = 0;
  let changed = 0;
  for (const file of files) {
    const fullPath = path.join(root, file);
    const name = file.split(path.sep).join('/');
    const { formatted, violations, skipped: skips, errors, checked: examples } = await formatExamples(fs.readFileSync(fullPath, 'utf8'));
    checked += examples;
    skipped += skips.length;
    for (const { line, reason } of skips) console.warn(`${name}:${line}: skipped: ${reason}`);
    for (const { line, reason } of errors) console.error(`${name}:${line}: ${reason}`);
    if (errors.length || (check && violations.length)) process.exitCode = 1;
    for (const line of violations) {
      console.log(`${name}:${line}: ${check ? 'quote style differs' : errors.length ? 'quote fix not written' : 'fixed quotes'}`);
    }
    if (!check && !errors.length && violations.length) fs.writeFileSync(fullPath, formatted);
    changed += violations.length;
  }
  console.log(
    `Scanned ${files.length} Markdown files: ${checked} JS/TS fences checked, ${changed} needing quote fixes, ${skipped} skipped.`
  );
}

module.exports = { formatExamples };
if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
