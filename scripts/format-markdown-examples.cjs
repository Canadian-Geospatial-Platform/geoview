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

/**
 * Walks a parser tree and yields each node with its parent.
 *
 * @param node - Current parser node
 * @param parent - Optional parent of the current node
 * @yields Each parser node and its parent
 */
function* nodes(node, parent) {
  yield [node, parent];
  for (const value of Object.values(node)) {
    for (const child of Array.isArray(value) ? value : [value]) {
      if (typeof child?.type === 'string') yield* nodes(child, node);
    }
  }
}

/**
 * Gets Prettier's preferred raw representation for a string literal without formatting its whole example.
 *
 * @param raw - String literal exactly as written in the example
 * @returns A promise that resolves to the parsed normalized literal
 */
async function normalizeLiteral(raw) {
  // An initializer gives Prettier ordinary string context without formatting the fence.
  const printed = await prettier.format(`const value = ${raw};`, { ...config, parser: 'babel' });
  return babel.parse(printed, {}).program.body[0].declarations[0].init;
}

/**
 * Parses Markdown fences and builds safe quote-only edits for supported JavaScript and TypeScript examples.
 *
 * @param text - Markdown source to inspect
 * @returns A promise that resolves to the formatted text and its checked, skipped, and error results
 */
async function formatExamples(text) {
  // Keep the original lines and the character offset where each line starts, so edits can be written back
  // into the Markdown text without reformatting anything else.
  const sourceLines = text.split(/\r\n|\n|\r/);
  const offsets = [0, ...Array.from(text.matchAll(/\r\n|\n|\r/g), ({ index, 0: eol }) => index + eol.length)];
  const ast = await markdown.markdown.parse(text);
  const edits = []; // Quote replacements to apply, as { start offset, length, replacement }.
  const violations = []; // Opening line of each fence that needs at least one quote fix.
  const skipped = []; // Fences not checked: unlabelled or not parseable as JS/TS.
  const errors = []; // Fences that could not be fixed safely; the command fails on these.
  let checked = 0; // Number of JS/TS fences actually checked.

  for (const [fence] of nodes(ast)) {
    // Only code blocks matter; headings, tables, prose and inline code are never touched.
    if (fence.type !== 'code') continue;
    const { start, end } = fence.position;

    // Read the opening ``` or ~~~ marker. Indented code blocks have no marker and are out of scope.
    const openingLine = sourceLines[start.line - 1];
    const marker = openingLine
      .replace(/^\uFEFF/, '')
      .slice(start.column - 1)
      .match(/^(?:`{3,}|~{3,})/)?.[0];
    if (!marker) continue; // Indented code block.

    // Report fences without a language label, and ignore languages other than JS/TS (JSON, HTML, bash...).
    const label = fence.lang?.toLowerCase();
    if (!label) {
      skipped.push({ line: start.line, reason: 'unlabelled fence' });
      continue;
    }
    if (!Object.hasOwn(languages, label)) continue;

    // Make sure the fence is closed by a matching marker and that the parsed content has one line per source
    // line; otherwise the string positions computed below would not map back to the right Markdown lines.
    const exampleLines = fence.value.split(/\r\n|\n|\r/);
    const lastLine = sourceLines[end.line - 1];
    const closed = new RegExp(`^[\\t >]*${marker[0]}{${marker.length},}[ \\t]*$`).test(lastLine);
    if (!closed || end.line === start.line || (fence.value && end.line - start.line !== exampleLines.length + 1)) {
      errors.push({ line: start.line, reason: `unclosed ${label} fence` });
      continue;
    }

    // Parse the example as JS or TS. Snippets that are not valid code on their own (class members, pseudocode)
    // are reported as skipped and left unchanged.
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
      // Only string literals are candidates. JSX attribute quotes (title="x") follow HTML rules and are kept.
      const isString =
        node.type === 'StringLiteral' || node.type === 'DirectiveLiteral' || (node.type === 'Literal' && typeof node.value === 'string');
      if (!isString || parent?.type === 'JSXAttribute') continue;

      // Take the literal exactly as written in the fence, including its quotes and escapes.
      const [from, to] = node.range ?? [node.start, node.end];
      const raw = fence.value.slice(from, to);

      // Leave multiline string continuations and escaped directives ('use strict' with backslashes) alone.
      const directive = node.type === 'DirectiveLiteral' || parent?.directive !== undefined;
      if (/[\r\n]/.test(raw) || (directive && raw.includes('\\'))) continue;

      // Ask Prettier for the preferred quoting; nothing to do when it keeps the same quote character.
      const normalized = await normalizeLiteral(raw);
      const replacement = normalized.extra.raw;
      if (replacement[0] === raw[0]) continue;

      // Safety check: changing quotes must never change the string's value. Stop editing this fence if it would.
      if (normalized.value !== node.value) {
        errors.push({ line: start.line, reason: `${label} quote fix would change a string value` });
        break;
      }

      // Map the parsed line back to its source, leaving Markdown list and blockquote prefixes intact.
      // The fence content starts on the line after the opening marker; any extra characters at the start of the
      // source line ("  ", "> ") are the Markdown prefix, so the column is shifted by that prefix length.
      const { line, column } = node.loc.start;
      const exampleLine = exampleLines[line - 1];
      const sourceIndex = start.line + line - 1;
      const sourceLine = sourceLines[sourceIndex];
      const sourceColumn = sourceLine.length - exampleLine.length + column;
      // Only edit when the source text at that position is exactly the literal; otherwise report instead of guessing.
      if (!sourceLine.endsWith(exampleLine) || sourceLine.slice(sourceColumn, sourceColumn + raw.length) !== raw) {
        errors.push({ line: start.line, reason: `cannot locate ${label} string safely in Markdown` });
        break;
      }
      fenceEdits.push({ start: offsets[sourceIndex] + sourceColumn, length: raw.length, replacement });
    }

    // Record the fence as needing fixes; edits are applied together after all fences are scanned.
    if (fenceEdits.length) {
      violations.push(start.line);
      edits.push(...fenceEdits);
    }
  }

  // Apply edits from the end of the document backward so earlier source offsets remain valid.
  let formatted = text;
  for (const { start, length, replacement } of edits.sort((a, b) => b.start - a.start)) {
    formatted = formatted.slice(0, start) + replacement + formatted.slice(start + length);
  }
  return { formatted, violations, skipped, errors, checked };
}

/**
 * Scans the documented Markdown scope and either reports quote differences or writes safe fixes.
 *
 * @param args - Command-line arguments; must contain exactly --check or --write
 * @returns A promise that resolves when all in-scope files have been processed
 */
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
