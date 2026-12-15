// scripts/ingest.ts
import "dotenv/config";
import fs from "fs";
import path from "path";
import { glob } from "glob";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

// Files to summarize via AI instead of ingesting raw
const SUMMARIZE_FILES = [
  "/adventures/loops.md",
  "/adventures/skyline.md",
  "/milestones.md",
  "/recommendations.md",
  "/bookshelf.md",
];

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

export function buildSummaryPrompt(filename: string, content: string): string {
  return `You are helping build context for a personal portfolio chatbot about Stevanus Satria (Steve).

Below is the raw content of the file "${filename}" from his portfolio site.

Summarize this into clean, natural prose that a chatbot could use to answer visitor questions about Steve.
- Focus on facts, themes, and what a visitor would reasonably ask about
- Write in third person ("Steve has...", "He is...")
- Omit technical scaffolding, IDs, dates unless meaningful, and boilerplate
- Keep it concise — a few short paragraphs at most

Raw content:
${content}`;
}

async function summarizeFile(
  filename: string,
  content: string,
): Promise<string> {
  const { text } = await generateText({
    model: openai(process.env.OPENAI_INGEST_MODEL || "gpt-5.4-mini"),
    prompt: buildSummaryPrompt(filename, content),
  });

  return `## ${filename}\n\n${text}`;
}

export function sectionHeading(docsDir: string, file: string): string {
  // Use the docs-relative path so nested index pages stay distinct,
  // e.g. "case-studies/index" instead of a second bare "index".
  return path.relative(docsDir, file).replace(/\.md$/, "");
}

export async function collectRegularSections(
  docsDir: string,
): Promise<string[]> {
  const regularFiles = await glob("**/*.md", {
    cwd: docsDir,
    absolute: true,
    ignore: [
      "**/node_modules/**",
      "**/.vitepress/**",
      "**/components/**",
      "**/public/**",
      "ama.md",
      ...SUMMARIZE_FILES.map((f) => `**/${f}`),
    ],
  });

  return regularFiles.sort().map((f) => {
    // Strip YAML frontmatter before noise removal so nested pages
    // do not leak title/description metadata into the context.
    const content = stripNoise(
      fs.readFileSync(f, "utf-8").replace(/^---\n[\s\S]*?\n---\n/, ""),
    );
    return `## ${sectionHeading(docsDir, f)}\n\n${content}`;
  });
}

export async function runIngest(
  docsDir: string,
  outputPath: string,
  summarize: (filename: string, content: string) => Promise<string> =
    summarizeFile,
): Promise<void> {
  // --- 1. Ingest regular files ---
  // The glob covers every docs page by pattern, including
  // case-studies/index.md and future case-studies/*.md breakdowns.
  const ingestedSections = await collectRegularSections(docsDir);

  console.log(`Ingested ${ingestedSections.length} regular files.`);

  // --- 2. Summarize special files ---
  const summarizeTargets = await glob(
    SUMMARIZE_FILES.map((f) => `**/${f}`),
    { cwd: docsDir, absolute: true },
  );

  console.log(`Summarizing ${summarizeTargets.length} files via OpenAI...`);

  const summarizedSections: string[] = [];
  for (const f of summarizeTargets) {
    const filename = path.basename(f);
    const raw = fs.readFileSync(f, "utf-8");

    if (raw.length < 50) {
      console.log(`  Skipping ${filename} (too short after stripping)`);
      continue;
    }

    console.log(`  Summarizing ${filename}...`);
    const summary = await summarize(filename, raw);
    summarizedSections.push(summary);
  }

  // --- 3. Combine and write ---
  const allSections = [...ingestedSections, ...summarizedSections];
  const context = allSections.join("\n\n---\n\n");

  fs.writeFileSync(
    outputPath,
    `export const SITE_CONTEXT = ${JSON.stringify(context)};\n`,
  );

  console.log(
    `\nDone. ${ingestedSections.length} ingested + ${summarizedSections.length} summarized → context.ts`,
  );
}

if (process.argv[1]?.endsWith("ingest.ts")) {
  runIngest(
    path.join(__dirname, "../../frontend/docs"),
    path.join(__dirname, "../src/context.ts"),
  );
}
