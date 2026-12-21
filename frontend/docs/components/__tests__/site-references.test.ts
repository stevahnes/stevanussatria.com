import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Guards against broken internal links and image references.
 *
 * Why: the bookshelf covers were hotlinked from seven external hosts and the
 * enforced CSP (img-src 'self' ...) silently blocked every one of them.
 * This test fails CI when a local image path does not exist under
 * docs/public/, when an internal page link does not resolve to a page, or
 * when content hotlinks an external image outside the allowlist below.
 */

const here = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(here, "../../..");
const docsDir = join(frontendDir, "docs");
const publicDir = join(docsDir, "public");
const repoDir = resolve(frontendDir, "..");

// External image hosts allowed by the CSP in frontend/vercel.json.
// Anything else hotlinked in content would be blocked by the browser.
const EXTERNAL_IMAGE_ALLOWLIST = [
  "basemaps.cartocdn.com", // CARTO map tiles (FlightMap / Strava maps)
  "avatars.githubusercontent.com", // Giscus avatars
  "giscus.app", // Giscus assets
];

const IMAGE_EXTENSIONS = [".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".avif"];
// Hard-coded alternation (keep in sync with IMAGE_EXTENSIONS) so no
// string escaping is needed to build the reference patterns below.
const IMAGE_EXTENSION_PATTERN = String.raw`\.(?:webp|png|jpeg|jpg|gif|svg|avif)`;
const SCAN_EXTENSIONS = [".md", ".vue", ".ts", ".mts", ".css", ".json", ".webmanifest"];

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === "node_modules" || entry === "__tests__") continue;
      out.push(...walk(full));
    } else if (SCAN_EXTENSIONS.includes(extname(entry))) {
      out.push(full);
    }
  }
  return out;
}

function scanFiles(): string[] {
  const files = [
    ...walk(docsDir).filter(f => !f.startsWith(publicDir)),
    join(publicDir, "site.webmanifest"),
    join(frontendDir, "vite.config.ts"),
    // vercel.json is excluded: its redirect sources are old paths on purpose.
    join(repoDir, "api", "src", "context.ts"),
  ];
  return files.filter(f => existsSync(f));
}

interface Reference {
  file: string;
  line: number;
  target: string;
}

function collect(pattern: RegExp): Reference[] {
  const refs: Reference[] = [];
  for (const file of scanFiles()) {
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((text, index) => {
      for (const match of text.matchAll(pattern)) {
        refs.push({
          file: relative(repoDir, file),
          line: index + 1,
          target: match[1],
        });
      }
    });
  }
  return refs;
}

function format(refs: Reference[]): string {
  return refs.map(r => `${r.file}:${r.line} -> ${r.target}`).join("\n");
}

/**
 * Existence check for a site-absolute URL path under a base directory.
 * References come from content files, so never touch the filesystem with a
 * content-derived path: walk the base once and check set membership of the
 * normalised relative path. A target like "/../secret" simply won't match.
 */
const existingCache = new Map<string, Set<string>>();

function existingUnder(baseDir: string): Set<string> {
  const cached = existingCache.get(baseDir);
  if (cached) return cached;
  const found = new Set<string>();
  const visit = (dir: string, prefix: string) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
      const rel = prefix ? `${prefix}/${entry}` : entry;
      if (statSync(join(dir, entry)).isDirectory()) visit(join(dir, entry), rel);
      else found.add(rel);
    }
  };
  visit(baseDir, "");
  existingCache.set(baseDir, found);
  return found;
}

function existsUnder(baseDir: string, urlPath: string): boolean {
  const rel = urlPath.replace(/^\/+/, "");
  if (!rel || rel.split("/").includes("..")) return false;
  return existingUnder(baseDir).has(rel);
}

describe("site references", () => {
  it("every local image reference exists under docs/public/", () => {
    const pattern = new RegExp(
      String.raw`["'(\s:](/[A-Za-z0-9_./-]+${IMAGE_EXTENSION_PATTERN})`,
      "g",
    );
    const missing = collect(pattern)
      // Absolute URLs (https://www.stevanussatria.com/me.webp) capture as
      // "//www..." here; those are covered by the external-image check.
      .filter(ref => !ref.target.startsWith("//"))
      .filter(ref => !existsUnder(publicDir, ref.target));
    expect(missing, `Missing local images:\n${format(missing)}`).toEqual([]);
  });

  it("no external hotlinked images outside the CSP allowlist", () => {
    const pattern = new RegExp(
      String.raw`(https?://[^\s"'()]+${IMAGE_EXTENSION_PATTERN})`,
      "g",
    );
    const blocked = collect(pattern).filter(ref => {
      if (ref.target.startsWith("https://www.stevanussatria.com/")) return false;
      return !EXTERNAL_IMAGE_ALLOWLIST.some(host => ref.target.includes(host));
    });
    expect(
      blocked,
      `External images the CSP would block (self-host them instead):\n${format(blocked)}`,
    ).toEqual([]);
  });

  it("every internal page link resolves to a page", () => {
    const patterns = [
      /\]\((\/[^)\s]+)\)/g, // markdown links
      /(?:link|href):\s*"(\/[^"]*)"/g, // config / data links
      /href="(\/[^"]*)"/g, // template links
    ];
    const refs = patterns.flatMap(pattern => collect(pattern));
    const broken = refs.filter(ref => {
      const path = ref.target.split("#")[0].split("?")[0];
      if (!path || path === "/") return false;
      if (path.startsWith("/assets/")) return false; // hashed build assets
      const ext = extname(path);
      if (IMAGE_EXTENSIONS.includes(ext)) return false; // covered above
      if (ext) return !existsUnder(publicDir, path); // e.g. .txt, .webmanifest
      const page = path.replace(/\.html$/, "").replace(/^\//, "");
      return !(existsUnder(docsDir, `/${page}.md`) || existsUnder(docsDir, `/${page}/index.md`));
    });
    expect(broken, `Broken internal links:\n${format(broken)}`).toEqual([]);
  });
});
