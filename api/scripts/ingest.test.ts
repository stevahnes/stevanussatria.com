import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";
import test from "node:test";
import {
  collectRegularSections,
  runIngest,
  sectionHeading,
} from "./ingest";

const docsDir = path.join(__dirname, "../../frontend/docs");

test("ingest includes case studies index and breakdown pages", async () => {
  const sections = await collectRegularSections(docsDir);
  const headings = sections.map((s) => s.split("\n")[0]);
  assert.ok(headings.includes("## case-studies/index"));
  assert.ok(headings.includes("## case-studies/airwallex-payments"));
  assert.equal(new Set(headings).size, headings.length);
});

test("section headings use docs-relative paths", () => {
  assert.equal(
    sectionHeading(docsDir, path.join(docsDir, "case-studies/index.md")),
    "case-studies/index",
  );
});

test("collected sections strip frontmatter and scripts", async () => {
  const sections = await collectRegularSections(docsDir);
  const breakdown = sections.find((s) =>
    s.startsWith("## case-studies/airwallex-payments"),
  );
  assert.ok(breakdown);
  assert.doesNotMatch(breakdown, /^title:/m);
  assert.doesNotMatch(breakdown, /<script/i);
});

test("runIngest writes combined context with summaries", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ingest-test-"));
  const docs = path.join(tmp, "docs");
  fs.mkdirSync(path.join(docs, "case-studies"), { recursive: true });
  fs.mkdirSync(path.join(docs, "components"), { recursive: true });
  fs.writeFileSync(
    path.join(docs, "index.md"),
    "---\ntitle: Home\n---\n\nHello<script>alert(1)</script> world",
  );
  fs.writeFileSync(
    path.join(docs, "case-studies/index.md"),
    "Case studies overview",
  );
  fs.writeFileSync(path.join(docs, "ama.md"), "ignored page");
  fs.writeFileSync(path.join(docs, "components/widget.md"), "ignored too");
  fs.writeFileSync(
    path.join(docs, "milestones.md"),
    "A long milestones page that should be summarized by the stub. ".repeat(2),
  );
  fs.writeFileSync(path.join(docs, "bookshelf.md"), "short");
  const outputPath = path.join(tmp, "context.ts");

  await runIngest(docs, outputPath, async (filename) =>
    `## ${filename}\n\nStub summary`,
  );

  const written = fs.readFileSync(outputPath, "utf-8");
  assert.match(written, /^export const SITE_CONTEXT = /);
  const context = JSON.parse(
    written.replace(/^export const SITE_CONTEXT = /, "").replace(/;\n$/, ""),
  ) as string;
  assert.match(context, /## index\n\nHello world/);
  assert.match(context, /## case-studies\/index/);
  assert.match(context, /## milestones\.md\n\nStub summary/);
  assert.doesNotMatch(context, /title: Home|ignored page|ignored too|bookshelf/);
  fs.rmSync(tmp, { recursive: true, force: true });
});
