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

function withoutCode(text) {
  let fence;
  return text
    .split(/\r?\n/)
    .map((line) => {
      const marker = line.match(/^[\t >]*(?:(?:[-+*]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/);
      if (fence) {
        if (marker?.[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
        return '';
      }
      if (marker && !(marker[1][0] === '`' && marker[2].includes('`'))) {
        fence = marker[1];
        return '';
      }
      return line;
    })
    .join('\n');
}

function maskInline(text) {
  return text.replace(/(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)|<!--[\s\S]*?-->/g, (code) => code.replace(/[^\n]/g, ' '));
}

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

function slug(heading, docsify) {
  const text = withoutTags(heading.replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1'))
    .replace(/(`+|\*\*|__|~~)(.+?)\1/g, '$2')
    .trim();
  if (!docsify)
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\p{Pc} -]/gu, '')
      .replace(/ /g, '-');
  // Docsify v4.13.1 slugifies the rendered heading, including Marked's escaped entities.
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

function headings(text, docsify) {
  const anchors = new Set();
  const counts = new Map();
  const lines = withoutCode(text).split('\n');
  for (const [index, line] of lines.entries()) {
    const heading =
      line.match(/^ {0,3}#{1,6}\s+(.+?)(?:\s+#+)?\s*$/)?.[1] ?? (/^ {0,3}(?:=+|-+)\s*$/.test(lines[index + 1] ?? '') ? line.trim() : '');
    if (heading) {
      const base = slug(heading, docsify);
      let count = counts.get(base) ?? 0;
      if (!docsify) while (anchors.has(count ? `${base}-${count}` : base)) count++;
      counts.set(base, count + 1);
      anchors.add(count ? `${base}-${count}` : base);
    }
    for (const match of maskInline(line).matchAll(/<a\b[^>]*?\b(?:id|name)=["']([^"']+)["']/gi)) anchors.add(match[1]);
  }
  return anchors;
}

function* links(text) {
  const source = maskInline(withoutCode(text));
  const pattern =
    /!?\[(?:[^\][\\]|\\.|\[[^\]]*\])*\]\(\s*(?:<([^>\n]*)>|((?:\\.|[^()\s\\]|\([^()\s]*\))+))(?:\s+["'][^\n]*?["'])?\s*\)|^ {0,3}\[(?!\^)[^\]\n]+\]:[ \t]*(?:<([^>\n]+)>|(\S+))|<(?:a\b[^>]*?\bhref|img\b[^>]*?\bsrc)\s*=\s*["']([^"']+)["']/gim;
  for (const match of source.matchAll(pattern)) {
    const href = match.slice(1).find((value) => value !== undefined);
    if (href) yield { href, line: source.slice(0, match.index).split('\n').length };
  }
}

function inspect(directory, include = () => true) {
  const entries = new Map();
  const anchorCache = new Map();
  const files = fs
    .globSync(scope, { cwd: directory })
    .map((file) => file.split(path.sep).join('/'))
    .filter(include)
    .sort();
  const read = (file) => fs.readFileSync(path.join(directory, file), 'utf8');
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

  function anchors(file, docsify) {
    const key = `${docsify}:${file}`;
    if (!anchorCache.has(key)) anchorCache.set(key, headings(read(file), docsify));
    return anchorCache.get(key);
  }

  function problem(file, href) {
    const github =
      href.startsWith(`${repo}/`) && href.slice(repo.length).match(/^\/(?:blob|tree)\/develop\/([^?#]+)(?:\?[^#]*)?(?:#(.*))?$/);
    const route = href.startsWith(`${published}#/`) ? href.slice(published.length + 2) : undefined;
    if (file.startsWith(templateDir) && !/^[a-z][a-z\d+.-]*:\/\//i.test(href)) return 'issue template links must use absolute URLs';
    if (!github && route === undefined && (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('//'))) return undefined;
    const docsify = !github && (route !== undefined || file.startsWith('docs/'));
    const [pathname, fragment] = (route ?? href).split('#', 2);
    const [urlPath, query] = pathname.split('?', 2);
    const anchor = decodeURIComponent(
      github ? (github[2] ?? '') : (fragment ?? (docsify ? (new URLSearchParams(query).get('id') ?? '') : ''))
    );
    const linkPath = decodeURIComponent(github ? github[1] : urlPath);
    if (linkPath.includes('\\') || linkPath.includes('\0')) return 'invalid repository path';
    if (docsify && route === undefined && posix.dirname(file) !== 'docs' && /^\.\.?\//.test(linkPath))
      return 'use a docs-root path, not ./ or ../';
    const base = github ? '.' : docsify ? 'docs' : posix.dirname(file);
    const target =
      linkPath || route !== undefined ? posix.normalize(posix.join(base, linkPath.replace(/^\/+/, ''))).replace(/\/$/, '') : file;
    if (docsify && target !== 'docs' && !target.startsWith('docs/')) return 'target is outside published docs';
    const existing = resolve(target, docsify, !linkPath || linkPath.endsWith('/'));
    if (!existing) return `missing target ${target}`;
    if (anchor && existing.endsWith('.md') && !anchors(existing, docsify).has(anchor))
      return `missing ${docsify ? 'Docsify' : 'GitHub'} anchor #${anchor} in ${existing}`;
    return undefined;
  }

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
  const { checked, failures } = inspect(root);
  for (const { file, line, href, reason } of failures) console.error(`${file}:${line} ${href} -> ${reason}`);
  console.log(`${checked} links checked; ${failures.length} broken.`);
  if (failures.length) process.exitCode = 1;
}
