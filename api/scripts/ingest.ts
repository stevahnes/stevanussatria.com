// scripts/ingest.ts
//
// Deterministic site-context ingestion. No AI summarisation: the same source
// files always produce byte-identical context.ts, so CI can fail when the
// committed context is stale (see context-freshness.test.ts) and anyone can
// regenerate it with `npm run ingest` — no API key needed. Structured data
// embedded in pages (flights, milestones, bookshelf, recommendations, loops)
// is extracted into compact factual lines instead of being summarised away;
// that is how the Jan 2027 flight rows previously vanished from Advocado.
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { glob } from "glob";

// Pages whose content is mostly structured data inside a <script> block.
// They get a dedicated extractor below; everything else is ingested as prose.
export const STRUCTURED_FILES = [
  "adventures/loops.md",
  "adventures/skyline.md",
  "milestones.md",
  "recommendations.md",
  "bookshelf.md",
] as const;

export function stripNoise(content: string): string {
  // Remove fenced code blocks
  let cleaned = content
    .replace(/```[\s\S]*?```/g, "")
    // Remove image markdown
    .replace(/!\[.*?\]\(.*?\)/g, "")
    // Remove linkified URLs but keep link text
    .replace(/\[.*?\]\(https?:\/\/.*?\)/g, "");

  // Aggressively remove <script> blocks. Apply repeatedly to avoid
  // incomplete multi-character sanitization where new "<script"
  // sequences could be formed after a single replacement.
  const scriptBlockPattern = /<script\b[\s\S]*?<\/\s*script\b[^>]*>/gi;
  let previous: string;
  do {
    previous = cleaned;
    cleaned = cleaned.replace(scriptBlockPattern, "");
  } while (cleaned !== previous);

  // As a final safeguard, strip any remaining opening/closing script tags,
  // including malformed ones without a closing </script>. Apply repeatedly
  // to avoid incomplete multi-character sanitization.
  const scriptTagPattern = /<\s*\/?\s*script\b[^>]*>/gi;
  do {
    previous = cleaned;
    cleaned = cleaned.replace(scriptTagPattern, "");
  } while (cleaned !== previous);

  // Normalize excessive blank lines and trim whitespace
  return cleaned.replace(/\n{3,}/g, "\n\n").trim();
}

export function stripFrontmatter(content: string): string {
  return content.replace(/^---\n[\s\S]*?\n---\n/, "");
}

function frontmatterField(content: string, field: string): string | null {
  const match = content.match(
    new RegExp(`^${field}:\\s*"?([^"\\n]+)"?\\s*$`, "m"),
  );
  return match ? match[1].trim() : null;
}

export interface FlightRow {
  date: string;
  timeUtc: string;
  origin: string;
  destination: string;
  flightNumber: string;
  airline: string;
}

export function parseFlightRows(content: string): FlightRow[] {
  const rows: FlightRow[] = [];
  const pattern =
    /\[\s*"(\d{4}-\d{2}-\d{2})",\s*"(\d{2}:\d{2}:\d{2})",\s*"([A-Z]{3})",\s*"([A-Z]{3})",\s*"([A-Z0-9]+)",\s*"([A-Z0-9]{2})"/g;
  for (const m of content.matchAll(pattern)) {
    rows.push({
      date: m[1],
      timeUtc: m[2],
      origin: m[3],
      destination: m[4],
      flightNumber: m[5],
      airline: m[6],
    });
  }
  return rows.sort((a, b) =>
    `${a.date}T${a.timeUtc}`.localeCompare(`${b.date}T${b.timeUtc}`),
  );
}

export function buildFlightSection(content: string): string {
  const flights = parseFlightRows(content);
  if (flights.length === 0)
    throw new Error("skyline.md: no flight rows parsed");
  const routes = new Map<string, number>();
  for (const f of flights) {
    const key = `${f.origin}-${f.destination}`;
    routes.set(key, (routes.get(key) ?? 0) + 1);
  }
  const topRoutes = [...routes.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([route, count]) => `${route} x${count}`)
    .join(", ");
  const airports = new Set(flights.flatMap((f) => [f.origin, f.destination]));
  const lines = flights.map(
    (f) =>
      `- ${f.date} ${f.timeUtc} UTC ${f.origin} -> ${f.destination} ${f.flightNumber}`,
  );
  return [
    "## skyline.md (flight map)",
    "",
    `Steve's Skyline flight dataset holds ${flights.length} flights from ${flights[0].date} to ${flights[flights.length - 1].date} across ${airports.size} airports. Most frequent routes: ${topRoutes}.`,
    "Every flight in the dataset, chronological (times UTC). Rows dated after today are upcoming, not yet flown: the map hides them and excludes them from its statistics until their date arrives in Singapore, so never count or describe a future row as flown. Use the current date to tell recent from upcoming; the last rows are the latest and upcoming flights:",
    "",
    ...lines,
  ].join("\n");
}

function quotedField(block: string, field: string): string | null {
  const match = block.match(
    new RegExp(`"?${field}"?\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`),
  );
  return match ? match[1].replace(/\\"/g, '"') : null;
}

export function buildBookshelfSection(content: string): string {
  const items: string[] = [];
  for (const m of content.matchAll(
    /"title":\s*"((?:[^"\\]|\\.)*)"[\s\S]*?"authorOrHost":\s*"((?:[^"\\]|\\.)*)"/g,
  )) {
    items.push(
      `- ${m[1].replace(/\\"/g, '"')} by ${m[2].replace(/\\"/g, '"')}`,
    );
  }
  if (items.length === 0) throw new Error("bookshelf.md: no items parsed");
  return [
    "## bookshelf.md",
    "",
    "Steve's bookshelf (books, podcasts, articles):",
    "",
    ...items,
  ].join("\n");
}

export function buildMilestonesSection(content: string): string {
  const items: string[] = [];
  const pattern = /\[\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"/g;
  for (const m of content.matchAll(pattern)) {
    items.push(`- ${m[1]}: ${m[2]} — ${m[3]}`);
  }
  if (items.length === 0)
    throw new Error("milestones.md: no milestones parsed");
  return ["## milestones.md", "", ...items].join("\n");
}

export function buildRecommendationsSection(content: string): string {
  const items: string[] = [];
  const pattern =
    /"name":\s*"((?:[^"\\]|\\.)*)",\s*"title":\s*"((?:[^"\\]|\\.)*)",\s*"company":\s*"((?:[^"\\]|\\.)*)"(?:,\s*"date":\s*"((?:[^"\\]|\\.)*)")?,\s*"testimonial":\s*"((?:[^"\\]|\\.)*)"/g;
  for (const m of content.matchAll(pattern)) {
    const date = m[4] ? ` (${m[4]})` : "";
    const quote = m[5].replace(/\\"/g, '"');
    const excerpt =
      quote.length > 240 ? `${quote.slice(0, 240).trimEnd()}...` : quote;
    items.push(`- ${m[1]}, ${m[2]} at ${m[3]}${date}: "${excerpt}"`);
  }
  if (items.length === 0)
    throw new Error("recommendations.md: no recommendations parsed");
  return [
    "## recommendations.md",
    "",
    "Recommendations Steve has received:",
    "",
    ...items,
  ].join("\n");
}

export function buildLoopsSection(content: string): string {
  const items: string[] = [];
  const pattern =
    /type:\s*"([^"]+)",\s*name:\s*"((?:[^"\\]|\\.)*)",\s*distance:\s*([\d.]+),[\s\S]*?total_elevation_gain:\s*([\d.]+),[\s\S]*?start_date_local:\s*"([^"]+)"/g;
  for (const m of content.matchAll(pattern)) {
    const km = (Number(m[3]) / 1000).toFixed(1);
    items.push(
      `- ${m[5].slice(0, 10)} ${m[1]}: ${m[2]} — ${km} km, ${Math.round(Number(m[4]))} m elevation gain`,
    );
  }
  if (items.length === 0) throw new Error("loops.md: no activities parsed");
  items.sort().reverse();
  return [
    "## loops.md",
    "",
    "Steve's curated Strava ride/activity highlights (Loops page), latest first:",
    "",
    ...items,
  ].join("\n");
}

// VitePress home-layout pages (projects, gear, stack) keep their content in
// frontmatter `features:` title/details pairs; without this they ingest empty.
export function extractFrontmatterFeatures(content: string): string {
  const frontmatter = content.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const items: string[] = [];
  const pattern = /^\s*title:\s*(.+?)\s*$\n\s*details:\s*(.+?)\s*$/gm;
  for (const m of frontmatter.matchAll(pattern)) {
    items.push(`- ${m[1]}: ${m[2]}`);
  }
  return items.join("\n");
}

const STRUCTURED_BUILDERS: Record<string, (content: string) => string> = {
  "adventures/skyline.md": buildFlightSection,
  "adventures/loops.md": buildLoopsSection,
  "milestones.md": buildMilestonesSection,
  "recommendations.md": buildRecommendationsSection,
  "bookshelf.md": buildBookshelfSection,
};

export interface SourceFile {
  relativePath: string;
  content: string;
}

export async function collectSourceFiles(
  docsDir: string,
): Promise<SourceFile[]> {
  const files = await glob("**/*.md", {
    cwd: docsDir,
    ignore: [
      "**/node_modules/**",
      "**/.vitepress/**",
      "**/components/**",
      "**/public/**",
      "ama.md",
    ],
  });
  return files.sort().map((relativePath) => ({
    relativePath,
    content: fs.readFileSync(path.join(docsDir, relativePath), "utf-8"),
  }));
}

export function buildContext(sources: SourceFile[]): string {
  const sections = sources.map(({ relativePath, content }) => {
    const builder = STRUCTURED_BUILDERS[relativePath];
    if (builder) return builder(content);
    const title = frontmatterField(content, "title");
    const heading = title
      ? `## ${relativePath} (${title})`
      : `## ${relativePath}`;
    const body = stripNoise(stripFrontmatter(content));
    const features = extractFrontmatterFeatures(content);
    return [heading, body, features].filter(Boolean).join("\n\n");
  });
  return sections.join("\n\n---\n\n");
}

export function sourceHash(sources: SourceFile[]): string {
  const hash = crypto.createHash("sha256");
  for (const { relativePath, content } of sources) {
    hash.update(relativePath);
    hash.update("\0");
    hash.update(content);
    hash.update("\0");
  }
  return hash.digest("hex");
}

export function renderContextFile(context: string, hash: string): string {
  return [
    "// Generated by api/scripts/ingest.ts — do not edit by hand.",
    "// Regenerate with: cd api && npm run ingest",
    `export const SITE_CONTEXT_SOURCE_HASH = ${JSON.stringify(hash)};`,
    `export const SITE_CONTEXT = ${JSON.stringify(context)};`,
    "",
  ].join("\n");
}

async function main() {
  const docsDir = path.join(__dirname, "../../frontend/docs");
  const sources = await collectSourceFiles(docsDir);
  const context = buildContext(sources);
  const hash = sourceHash(sources);
  const outPath = path.join(__dirname, "../src/context.ts");
  const rendered = renderContextFile(context, hash);

  if (process.argv.includes("--check")) {
    const current = fs.existsSync(outPath)
      ? fs.readFileSync(outPath, "utf-8")
      : "";
    if (current !== rendered) {
      console.error(
        "context.ts is stale relative to frontend/docs. Run: cd api && npm run ingest",
      );
      process.exit(1);
    }
    console.log(
      `context.ts is fresh (${sources.length} source files, hash ${hash.slice(0, 12)}).`,
    );
    return;
  }

  fs.writeFileSync(outPath, rendered);
  console.log(
    `Done. ${sources.length} files -> context.ts (${context.length} chars, hash ${hash.slice(0, 12)}).`,
  );
}

if (process.argv[1]?.endsWith("ingest.ts")) {
  main();
}
