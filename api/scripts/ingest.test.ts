import assert from "node:assert/strict";
import path from "path";
import test from "node:test";
import { collectRegularSections, sectionHeading } from "./ingest";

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
