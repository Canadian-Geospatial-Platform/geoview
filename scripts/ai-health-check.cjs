/* eslint-disable no-console */
// Checks AI-instruction health: size budgets, agent/skill/instruction metadata, broken relative links and
// heading anchors, encoding, en/fr key parity.
// Usage: npm run ai:check (from packages/). See CONTRIBUTING.md#repository-scripts.
const fs = require('fs');
const path = require('path');
const { inspect } = require('./check-doc-links.cjs');

const root = path.resolve(__dirname, '..');

// Failures make the command exit with code 1; warnings are printed but do not fail the check.
let failures = 0;

/**
 * Records a failed check and prints its diagnostic.
 *
 * @param msg - Failure description
 */
const fail = (msg) => {
  failures += 1;
  console.error(`FAIL: ${msg}`);
};

/**
 * Prints a non-fatal diagnostic.
 *
 * @param msg - Warning description
 */
const warn = (msg) => console.warn(`WARN: ${msg}`);

/**
 * Reads the YAML frontmatter block from a file.
 *
 * @param file - File whose frontmatter to read
 * @returns The frontmatter text, or undefined when no block is found
 */
const readFrontmatter = (file) => (fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1];

/**
 * Reads a simple scalar field from a frontmatter block.
 *
 * @param front - Frontmatter text
 * @param key - Field name to find
 * @returns The field value without surrounding quotes, or undefined when absent
 */
const frontField = (front, key) => {
  const m = front.match(new RegExp(`^${key}:\\s*(['"]?)(.*?)\\1\\s*$`, 'm'));
  return m ? m[2] : undefined;
};

/**
 * Converts an absolute path to a repository-relative path with "/" separators.
 *
 * @param p - Absolute path inside the repository
 * @returns Repository-relative path
 */
const rel = (p) => path.relative(root, p).split(path.sep).join('/');

/**
 * Recursively collects files below a directory when they pass a filter.
 *
 * @param dir - Directory to search
 * @param filter - Predicate that selects files
 * @param out - Optional accumulator for recursive results
 * @returns The accumulated matching file paths
 */
const walk = (dir, filter, out = []) => {
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, filter, out);
    else if (filter(full)) out.push(full);
  });
  return out;
};

// Size budgets: these files are loaded into every AI request, so they must stay short. Detailed rules belong
// in .github/ai/*.md, which agents read only when needed.
const budgets = [
  { file: '.github/copilot-instructions.md', maxLines: 250 },
  { file: 'AGENTS.md', maxLines: 80 },
];
budgets.forEach(({ file, maxLines }) => {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return fail(`${file} missing`);
  const n = fs.readFileSync(p, 'utf8').split('\n').length;
  if (n > maxLines) fail(`${file} has ${n} lines (budget ${maxLines})`);
  return undefined;
});

// Scoped instruction files load automatically for matching files, so each one has its own budget.
walk(path.join(root, '.github/instructions'), (f) => f.endsWith('.md')).forEach((f) => {
  const n = fs.readFileSync(f, 'utf8').split('\n').length;
  if (n > 400) fail(`${rel(f)} has ${n} lines (budget 400)`);
});

// Agents: explicit name matching the file, and a description starting with the role tag so the picker shows the purpose.
walk(path.join(root, '.github/agents'), (f) => f.endsWith('.agent.md')).forEach((f) => {
  const front = (fs.readFileSync(f, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1];
  if (!front) return fail(`${rel(f)}: missing frontmatter`);

  // The name field must equal the file name, e.g. BranchReview.agent.md -> name: BranchReview.
  const name = (front.match(/^name:\s*["']?([^"'\r\n]+)/m) || [])[1];
  const expected = path.basename(f, '.agent.md');
  if (name !== expected) fail(`${rel(f)}: name must be "${expected}" (found "${name ?? ''}")`);
  const desc = (front.match(/^description:\s*["']?(.*)$/m) || [])[1] ?? '';
  if (!/^\[(Workflow|Specialist)\] Use when: /.test(desc)) {
    fail(`${rel(f)}: description must start with "[Workflow] Use when: " or "[Specialist] Use when: "`);
  }

  // Known name suffixes imply a role (e.g. *Expert is a Specialist, *Review is a Workflow); the tag must agree.
  const suffixRole = /(?:Expert|Explorer|Reviewer|Architect)$/.test(name)
    ? 'Specialist'
    : /(?:Creator|Review|Update)$/.test(name)
      ? 'Workflow'
      : undefined;
  if (suffixRole && !desc.startsWith(`[${suffixRole}]`)) {
    fail(`${rel(f)}: name suffix indicates ${suffixRole}, but description has a different role`);
  }
  const text = fs.readFileSync(f, 'utf8');
  // Every agent must point to the shared Knowledge upkeep rules so lessons learned get recorded.
  if (!/Knowledge upkeep/.test(text)) fail(`${rel(f)}: missing "Knowledge upkeep" line (see AGENTS.md)`);
  // Agents hold the workflow only; reference material belongs in .github/ai/*.md (read on demand).
  const lines = text.split('\n').length;
  if (lines > 300) fail(`${rel(f)} has ${lines} lines (budget 300) — move reference material to .github/ai/`);
  return undefined;
});

// AI files: the entry points, the developer guide and every Markdown file under .github (issue templates are
// excluded because they are GitHub forms, not AI guidance).
const aiFiles = [
  path.join(root, 'AGENTS.md'),
  path.join(root, '.github/copilot-instructions.md'),
  path.join(root, 'docs/programming/using-ai.md'),
  ...walk(path.join(root, '.github'), (f) => f.endsWith('.md') && !f.includes(`${path.sep}ISSUE_TEMPLATE`)),
];
aiFiles.forEach((f) => {
  const text = fs.readFileSync(f, 'utf8');
  // Double-encoded UTF-8 (e.g. "â€”" instead of "—") from a wrong-codepage save.
  if (/â€|â†|Ã©|Ã¨/.test(text)) fail(`${rel(f)}: mojibake detected (file re-saved with the wrong encoding)`);
});

// Links: reuse the documentation link checker on the AI files only, so broken relative paths and heading
// anchors follow the same rules as npm run docs:check.
const aiLinkFiles = new Set(aiFiles.map(rel));
for (const { file, line, href, reason } of inspect(root, (file) => aiLinkFiles.has(file)).failures) {
  fail(`${file}:${line} ${href} -> ${reason}`);
}

// Skills: discovery depends on the name matching the folder and a "Use when" description; registration keeps
// the entry points and developer guide in sync.
const agentsText = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
const usingAiPath = path.join(root, 'docs/programming/using-ai.md');
const usingAiText = fs.existsSync(usingAiPath) ? fs.readFileSync(usingAiPath, 'utf8') : '';
walk(path.join(root, '.github/skills'), (f) => path.basename(f) === 'SKILL.md').forEach((f) => {
  const folder = path.basename(path.dirname(f));
  const front = readFrontmatter(f);
  if (!front) return fail(`${rel(f)}: missing frontmatter`);

  // Name and folder must match and follow the skill naming rules (lowercase-hyphenated, 64 characters max).
  const name = frontField(front, 'name');
  if (name !== folder) fail(`${rel(f)}: name must be "${folder}" (found "${name ?? ''}")`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(folder) || folder.length > 64) {
    fail(`${rel(f)}: skill folder must be lowercase-hyphenated and at most 64 characters`);
  }

  // The description is what the agent uses to pick the skill, so it must start with "Use when" and stay short.
  const desc = frontField(front, 'description') ?? '';
  if (!/^Use when\b/.test(desc)) fail(`${rel(f)}: description must start with "Use when"`);
  if (desc.length > 1024) fail(`${rel(f)}: description has ${desc.length} characters (max 1024)`);

  // Each skill must be registered in AGENTS.md and documented as /name in the developer guide.
  if (!new RegExp(`\\b${folder}\\b`).test(agentsText)) fail(`${rel(f)}: skill "${folder}" is not listed in AGENTS.md`);
  if (!usingAiText.includes(`\`/${folder}\``)) fail(`${rel(f)}: skill "/${folder}" is not listed in docs/programming/using-ai.md`);
  return undefined;
});

// Scoped instructions: applyTo decides when they load. "**" loads them on every request (defeats targeted
// context); a glob that matches nothing means the instruction never loads.
// Folders never searched when testing applyTo globs (dependencies, build output, stale bundles).
const skipDirs = new Set(['node_modules', '.git', 'dist']);
const skipPaths = new Set(['common/temp', 'packages/geoview-core/public/builds']);
// The repository file list is built once, on first use, because walking the whole tree is slow.
let repoFiles;

/**
 * Lists repository files while excluding dependency and generated-output directories.
 *
 * @param dir - Directory to list
 * @param out - Optional accumulator for recursive results
 * @returns Repository-relative paths for the discovered files
 */
const listRepoFiles = (dir = root, out = []) => {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!skipDirs.has(e.name) && !skipPaths.has(rel(full))) listRepoFiles(full, out);
    } else out.push(rel(full));
  });
  return out;
};

/**
 * Splits comma-separated glob patterns without splitting alternatives inside braces.
 *
 * @param value - Comma-separated glob patterns
 * @returns The trimmed top-level glob patterns
 */
const splitTopLevel = (value) => {
  const parts = [];
  let depth = 0;
  let current = '';
  [...value].forEach((c) => {
    if (c === '{') depth += 1;
    if (c === '}') depth -= 1;
    if (c === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += c;
  });
  if (current.trim()) parts.push(current.trim());
  return parts;
};

/**
 * Converts the supported glob syntax to a regular expression.
 *
 * @param glob - Glob pattern to convert
 * @returns A regular expression that matches the glob
 */
const globToRegExp = (glob) => {
  let re = '';
  let depth = 0;
  for (let i = 0; i < glob.length; i += 1) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      if (glob[i + 2] === '/') {
        re += '(?:.*/)?';
        i += 2;
      } else {
        re += '.*';
        i += 1;
      }
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else if (c === '{') {
      depth += 1;
      re += '(?:';
    } else if (c === '}') {
      depth -= 1;
      re += ')';
    } else if (c === ',' && depth > 0) re += '|';
    else re += c.replace(/[.+^$()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
};
walk(path.join(root, '.github/instructions'), (f) => f.endsWith('.instructions.md')).forEach((f) => {
  const front = readFrontmatter(f);
  if (!front) return fail(`${rel(f)}: missing frontmatter`);
  if (!frontField(front, 'description')) fail(`${rel(f)}: missing description`);
  const applyTo = frontField(front, 'applyTo');
  if (!applyTo) return fail(`${rel(f)}: missing applyTo`);

  // Test each comma-separated glob: catch-all globs fail, globs that match no repository file only warn.
  splitTopLevel(applyTo).forEach((glob) => {
    if (glob === '**' || glob === '**/*') {
      fail(`${rel(f)}: applyTo "${glob}" loads on every request; use a specific glob`);
      return;
    }
    repoFiles ??= listRepoFiles();
    const re = globToRegExp(glob);
    if (!repoFiles.some((file) => re.test(file))) warn(`${rel(f)}: applyTo glob "${glob}" matches no files`);
  });
  return undefined;
});

/**
 * Flattens nested object keys into dotted paths for translation parity checks.
 *
 * @param obj - Object whose leaf keys to collect
 * @param prefix - Optional key prefix for recursive calls
 * @param out - Optional accumulator for flattened keys
 * @returns The accumulated dotted keys
 */
const flatten = (obj, prefix = '', out = []) => {
  Object.entries(obj).forEach(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') flatten(v, key, out);
    else out.push(key);
  });
  return out;
};
const localesDir = path.join(root, 'packages/geoview-core/public/locales');
const enFile = path.join(localesDir, 'en/translation.json');
const frFile = path.join(localesDir, 'fr/translation.json');
if (fs.existsSync(enFile) && fs.existsSync(frFile)) {
  const en = new Set(flatten(JSON.parse(fs.readFileSync(enFile, 'utf8'))));
  const fr = new Set(flatten(JSON.parse(fs.readFileSync(frFile, 'utf8'))));
  [...en].filter((k) => !fr.has(k)).forEach((k) => fail(`i18n key missing in fr: ${k}`));
  [...fr].filter((k) => !en.has(k)).forEach((k) => fail(`i18n key missing in en: ${k}`));
}

// Print the total and exit with code 1 so npm run ai:check and CI fail when any check failed.
if (failures) {
  console.error(`${failures} problem(s) found`);
  process.exit(1);
}
console.log('AI health check passed');
