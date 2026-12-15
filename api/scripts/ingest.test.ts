import assert from "node:assert/strict";
import path from "path";
import test from "node:test";
import { collectRegularSections, sectionHeading, stripNoise } from "./ingest";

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

test("stripNoise removes frontmatter and scripts", () => {
  const cleaned = stripNoise(
    "---\ntitle: Test\n---\n\nHello<script>alert(1)</script> world",
  );
  assert.equal(cleaned, "Hello world");
});
