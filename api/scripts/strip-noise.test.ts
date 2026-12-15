import assert from "node:assert/strict";
import test from "node:test";
import { buildSummaryPrompt, stripNoise } from "./ingest";

test("stripNoise removes fenced code blocks", () => {
  assert.equal(
    stripNoise("Before\n\n```ts\nconst secret = 1;\n```\n\nAfter"),
    "Before\n\nAfter",
  );
});

test("stripNoise removes images and linkified URLs", () => {
  assert.equal(
    stripNoise(
      "![Alt text](/image.webp)\n\nSee [the site](https://example.com) for more.",
    ),
    "See  for more.",
  );
});

test("stripNoise removes script blocks and stray script tags", () => {
  assert.equal(
    stripNoise(
      "Hello <script>alert(1)</script> world <script src=\"x.js\"> again",
    ),
    "Hello  world  again",
  );
});

test("stripNoise removes nested script constructions repeatedly", () => {
  const cleaned = stripNoise("Safe <scr<script>ipt>alert(1)</script> text");
  assert.doesNotMatch(cleaned, /<script/i);
});

test("stripNoise normalises excessive blank lines and trims", () => {
  assert.equal(stripNoise("\n\nOne\n\n\n\nTwo\n\n"), "One\n\nTwo");
});

test("buildSummaryPrompt names the file and embeds the raw content", () => {
  const prompt = buildSummaryPrompt("bookshelf.md", "Steve reads widely.");
  assert.match(prompt, /"bookshelf\.md"/);
  assert.match(prompt, /third person/);
  assert.match(prompt, /Raw content:\nSteve reads widely\./);
});
