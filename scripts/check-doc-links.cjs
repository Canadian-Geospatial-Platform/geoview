// Reports broken Markdown links, heading anchors, repository URLs and issue template URLs. Read-only; exits 1 on failure.
// Usage: npm run docs:check (from packages/). See CONTRIBUTING.md#repository-scripts.
const fs = require('node:fs');
const path = require('node:path');

const repo = 'https://github.com/Canadian-Geospatial-Platform/geoview';
const published = 'https://canadian-geospatial-platform.github.io/geoview/public/docs/';
const templateDir = '.github/ISSUE_TEMPLATE/';
const scope = ['docs/**/*.md', 'packages/*/README.md', '.github/**/*.md', '.github/ISSUE_TEMPLATE/*.{yml,yaml}', '*.md'];
const root = path.resolve(__dirname, '..');
const posix = path.posix;

/**
 * Removes fenced code blocks so example links are not checked as documentation references.
 *
 * @param text - Markdown source
 * @returns Markdown with fenced code lines removed
 */
function withoutCode(text) {
  let fence; // The opening marker (``` or ~~~) while inside a fence, otherwise undefined.
  return text
    .split(/\r?\n/)
    .map((line) => {
      // A fence marker may follow blockquote (">") or list ("-", "1.") prefixes.
      const marker = line.match(/^[\t >]*(?:(?:[-+*]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/);
      if (fence) {
        // A fence closes with the same character, at least as many times, and nothing after it.
        if (marker?.[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
        return '';
      }
      // A backtick fence cannot have backticks in its info string; such a line is inline code, not a fence.
      if (marker && !(marker[1][0] === '`' && marker[2].includes('`'))) {
        fence = marker[1];
        return '';
      }
      return line;
    })
    .join('\n');
}

/**
 * Masks inline code and HTML comments while preserving newlines for accurate line numbers.
 *
 * @param text - Markdown source
 * @returns Source with inline code and comments replaced by spaces
 */
function maskInline(text) {
  return text.replace(/(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)|<!--[\s\S]*?-->/g, (code) => code.replace(/[^\n]/g, ' '));
}

/**
 * Removes HTML-like tags repeatedly, including nested or malformed tag text.
 *
 * @param text - Heading text to clean
 * @returns Text with tag-like content removed
 */
function withoutTags(text) {
  // Repeat until stable so removing one tag cannot leave another behind (CodeQL js/incomplete-multi-character-sanitization).
  let previous;
  let result = text;
  do {
    previous = result;
    result = result.replace(/<[^>]+>/g, '');
  } while (result !== previous);
  return result;
}

/**
 * Creates the heading anchor used by GitHub or Docsify.
 *
 * @param heading - Markdown heading source
 * @param docsify - Whether to use Docsify's anchor rules
 * @returns The generated heading anchor
 */
function slug(heading, docsify) {
  // Keep only the visible heading text: link labels, no HTML tags, and no code or emphasis markers.
  const text = withoutTags(heading.replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1'))
    .replace(/(`+|\*\*|__|~~)(.+?)\1/g, '$2')
    .trim();

  // GitHub: lowercase, drop punctuation, and turn spaces into hyphens.
  if (!docsify)
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\p{Pc} -]/gu, '')
      .replace(/ /g, '-');
  // Docsify v4.13.1 slugifies the rendered heading, including Marked's escaped entities.
  // It also prefixes a leading digit with "_".
  return text
    .replace(/&(?!(?:#\d+|#x[\da-f]+|\w+);)/gi, '&amp;')
    .replace(/'/g, '&#39;')
    .replace(/"/g, '&quot;')
    .replace(/[A-Z]+/g, (part) => part.toLowerCase())
    .replace(/[\u2000-\u206F\u2E00-\u2E7F\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g, '')
    .replace(/\s/g, '-')
    .replace(/-+/g, '-')
    .replace(/^(\d)/, '_$1');
}

/**
 * Collects generated heading anchors and explicit HTML anchors from a Markdown page.
 *
 * @param text - Markdown page source
 * @param docsify - Whether to use Docsify's heading anchor rules
 * @returns The page's heading and explicit anchors
 */
function headings(text, docsify) {
  const anchors = new Set();
  const counts = new Map(); // How many times each base slug has been seen, for duplicate suffixes.
  const lines = withoutCode(text).split('\n');
  for (const [index, line] of lines.entries()) {
    // ATX headings ("## Title") or Setext headings (a line underlined with === or ---).
    const heading =
      line.match(/^ {0,3}#{1,6}\s+(.+?)(?:\s+#+)?\s*$/)?.[1] ?? (/^ {0,3}(?:=+|-+)\s*$/.test(lines[index + 1] ?? '') ? line.trim() : '');
    if (heading) {
      // Repeated headings get -1, -2 suffixes. GitHub also skips a suffix already used by another heading
      // (e.g. a real "Setup 1" heading); Docsify only counts repeats.
      const base = slug(heading, docsify);
      let count = counts.get(base) ?? 0;
      if (!docsify) while (anchors.has(count ? `${base}-${count}` : base)) count++;
      counts.set(base, count + 1);
      anchors.add(count ? `${base}-${count}` : base);
    }

    // Explicit anchors such as <a id="top"></a>, ignoring ones shown inside inline code.
    for (const match of maskInline(line).matchAll(/<a\b[^>]*?\b(?:id|name)=["']([^"']+)["']/gi)) anchors.add(match[1]);
  }
  return anchors;
}

/**
 * Extracts Markdown and HTML links with their source line numbers.
 *
 * @param text - Markdown source
 * @yields Link targets with their one-based source line numbers
 */
function* links(text) {
  const source = maskInline(withoutCode(text));
  // Three alternatives: [text](target) or [text](<target>), a reference definition "[id]: target", and
  // <a href="..."> / <img src="...">. Each alternative captures the target in its own group.
  const pattern =
    /!?\[(?:[^\][\\]|\\.|\[[^\]]*\])*\]\(\s*(?:<([^>\n]*)>|((?:\\.|[^()\s\\]|\([^()\s]*\))+))(?:\s+["'][^\n]*?["'])?\s*\)|^ {0,3}\[(?!\^)[^\]\n]+\]:[ \t]*(?:<([^>\n]+)>|(\S+))|<(?:a\b[^>]*?\bhref|img\b[^>]*?\bsrc)\s*=\s*["']([^"']+)["']/gim;
  for (const match of source.matchAll(pattern)) {
    // Use whichever group matched, and count the newlines before the match to get its line number.
    const href = match.slice(1).find((value) => value !== undefined);
    if (href) yield { href, line: source.slice(0, match.index).split('\n').length };
  }
}

/**
 * Checks in-scope Markdown links against repository files and renderer-specific anchors.
 *
 * @param directory - Repository root containing the files to scan
 * @param include - Optional predicate for selecting repository-relative file paths
 * @returns The number of links checked and any unresolved links
 */
function inspect(directory, include = () => true) {
  const entries = new Map();
  const anchorCache = new Map();
  const files = fs
    .globSync(scope, { cwd: directory })
    .map((file) => file.split(path.sep).join('/'))
    .filter(include)
    .sort();

  /**
   * Reads a repository-relative file as UTF-8.
   *
   * @param file - Repository-relative path to read
   * @returns The file contents
   */
  const read = (file) => fs.readFileSync(path.join(directory, file), 'utf8');

  /**
   * Looks up whether a repository-relative path identifies an existing file or directory.
   *
   * @param file - Repository-relative path to inspect
   * @returns The path kind, or undefined when it does not exist
   */
  function type(file) {
    if (file === '.' || file === '') return 'directory';
    if (file.startsWith('../') || file === '..' || posix.isAbsolute(file)) return undefined;
    const parent = posix.dirname(file);
    if (!entries.has(parent)) {
      if (type(parent) !== 'directory') return undefined;
      entries.set(
        parent,
        new Map(
          fs
            .readdirSync(path.join(directory, parent), { withFileTypes: true })
            .map((entry) => [entry.name, entry.isDirectory() ? 'directory' : entry.isFile() ? 'file' : undefined])
        )
      );
    }
    return entries.get(parent).get(posix.basename(file));
  }

  /**
   * Resolves a link target using the selected renderer's file and directory conventions.
   *
   * @param target - Normalized repository-relative target
   * @param docsify - Whether to apply Docsify route rules
   * @param directoryRoute - Whether the link explicitly targets a directory route
   * @returns The resolved file path, or undefined when no target exists
   */
  function resolve(target, docsify, directoryRoute) {
    if (type(target) === 'file') return target;
    if (docsify && type(`${target}.md`) === 'file') return `${target}.md`;
    if (type(target) === 'directory') {
      const index = posix.join(target, 'README.md');
      if ((!docsify || directoryRoute) && type(index) === 'file') return index;
      if (!docsify) return target;
    }
    return undefined;
  }

  /**
   * Returns a target page's anchors, computing and caching them on first access.
   *
   * @param file - Repository-relative Markdown path
   * @param docsify - Whether to generate Docsify anchors
   * @returns The target page's anchors
   */
  function anchors(file, docsify) {
    const key = `${docsify}:${file}`;
    if (!anchorCache.has(key)) anchorCache.set(key, headings(read(file), docsify));
    return anchorCache.get(key);
  }

  /**
   * Finds why a link is invalid or unresolved; external URLs are intentionally not fetched.
   *
   * @param file - Repository-relative path of the Markdown page containing the link
   * @param href - Link target to validate
   * @returns A diagnostic, or undefined when the link is valid or external
   */
  function problem(file, href) {
    // Absolute links to this repository's develop branch and to the published docs site are checked like local links.
    const github =
      href.startsWith(`${repo}/`) && href.slice(repo.length).match(/^\/(?:blob|tree)\/develop\/([^?#]+)(?:\?[^#]*)?(?:#(.*))?$/);
    const route = href.startsWith(`${published}#/`) ? href.slice(published.length + 2) : undefined;
    // Issue templates are shown outside the repository tree, so relative links would not work there.
    if (file.startsWith(templateDir) && !/^[a-z][a-z\d+.-]*:\/\//i.test(href)) return 'issue template links must use absolute URLs';
    // Any other scheme (https:, mailto:, ...) or protocol-relative URL is external and not checked.
    if (!github && route === undefined && (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('//'))) return undefined;

    // Pages under docs/ (and links to the published site) are rendered by Docsify; everything else by GitHub.
    const docsify = !github && (route !== undefined || file.startsWith('docs/'));
    // Split the link into path, query and anchor. Docsify also accepts the anchor as ?id=heading.
    const [pathname, fragment] = (route ?? href).split('#', 2);
    const [urlPath, query] = pathname.split('?', 2);
    const anchor = decodeURIComponent(
      github ? (github[2] ?? '') : (fragment ?? (docsify ? (new URLSearchParams(query).get('id') ?? '') : ''))
    );
    const linkPath = decodeURIComponent(github ? github[1] : urlPath);
    if (linkPath.includes('\\') || linkPath.includes('\0')) return 'invalid repository path';
    // Docsify resolves links from the docs root, so ./ and ../ only work in pages at the docs root.
    if (docsify && route === undefined && posix.dirname(file) !== 'docs' && /^\.\.?\//.test(linkPath))
      return 'use a docs-root path, not ./ or ../';

    // Resolve the target from the right base folder: repo root (GitHub URL), docs/ (Docsify) or the current file's folder.
    // A link with only an anchor (#heading) points to the current file.
    const base = github ? '.' : docsify ? 'docs' : posix.dirname(file);
    const target =
      linkPath || route !== undefined ? posix.normalize(posix.join(base, linkPath.replace(/^\/+/, ''))).replace(/\/$/, '') : file;
    if (docsify && target !== 'docs' && !target.startsWith('docs/')) return 'target is outside published docs';
    const existing = resolve(target, docsify, !linkPath || linkPath.endsWith('/'));
    if (!existing) return `missing target ${target}`;
    // Finally, the anchor must match a heading or explicit anchor in the target Markdown page.
    if (anchor && existing.endsWith('.md') && !anchors(existing, docsify).has(anchor))
      return `missing ${docsify ? 'Docsify' : 'GitHub'} anchor #${anchor} in ${existing}`;
    return undefined;
  }

  // Check every link of every file; a malformed %-escape is reported as a broken link instead of crashing.
  const failures = [];
  let checked = 0;
  for (const file of files) {
    for (const { href, line } of links(read(file))) {
      checked++;
      let reason;
      try {
        reason = problem(file, href);
      } catch (error) {
        if (!(error instanceof URIError)) throw error;
        reason = 'invalid percent encoding';
      }
      if (reason) failures.push({ file, line, href, reason });
    }
  }
  return { checked, failures };
}

module.exports = { inspect };
if (require.main === module) {
  // Keep the command read-only and report every failure before returning a failing exit status.
  const { checked, failures } = inspect(root);
  for (const { file, line, href, reason } of failures) console.error(`${file}:${line} ${href} -> ${reason}`);
  console.log(`${checked} links checked; ${failures.length} broken.`);
  if (failures.length) process.exitCode = 1;
}
