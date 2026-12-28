import { describe, it, expect } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  RESUME_PDF_FILENAME,
  RESUME_PDF_PATH,
  extractResumeMarkdown,
  generateResumePdf,
  writeResumePdf,
} from "../../.vitepress/resume-pdf";

const SOURCE = `---
title: "Resume"
---

<script setup>
import DownloadResumeButton from './components/DownloadResume.vue'
</script>

<div style="text-align: right;">
  <DownloadResumeButton filename="Stevanus SATRIA.pdf" />
</div>

# STEVANUS SATRIA

[LinkedIn](https://www.linkedin.com/in/stevanussatria) | [stevanus.satria@gmail.com](mailto:stevanus.satria@gmail.com) | (65) 8366 8579 | [www.stevanussatria.com](https://www.stevanussatria.com)

## Personal Profile

Product Manager.

## Core Competencies

SQL • Vue

## Work Experience

### Airwallex

**Senior Product Manager** | Singapore | October 2025 – Present

- Did things.

## Education

### SUTD

**Bachelor of Engineering** | May 2013 – September 2016

Summa Cum Laude

## Awards and Certifications

- IES Gold Medal | September 2016
`;

describe("resume PDF generation", () => {
  it("strips frontmatter, script and button markup", () => {
    const markdown = extractResumeMarkdown(SOURCE);
    expect(markdown.startsWith("# STEVANUS SATRIA")).toBe(true);
    expect(markdown).not.toContain("DownloadResumeButton");
    expect(markdown).not.toContain("title:");
  });

  it("generates a real PDF from the resume markdown", () => {
    const pdf = generateResumePdf(extractResumeMarkdown(SOURCE));
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(10000);
  });

  it("writes the PDF into the build output directory", () => {
    const outDir = mkdtempSync(join(tmpdir(), "resume-pdf-"));
    try {
      const target = writeResumePdf(join(__dirname, "../.."), outDir);
      expect(target).toBe(join(outDir, "Stevanus-SATRIA.pdf"));
      const pdf = readFileSync(target);
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it("serves the PDF as an attachment with the exact filename", () => {
    const vercel = JSON.parse(readFileSync(join(__dirname, "../../../vercel.json"), "utf8")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const rule = vercel.headers.find(entry => entry.source === RESUME_PDF_PATH);
    expect(rule).toBeDefined();
    const headers = Object.fromEntries((rule?.headers ?? []).map(h => [h.key, h.value]));
    expect(headers["Content-Type"]).toBe("application/pdf");
    expect(headers["Content-Disposition"]).toBe(`attachment; filename="${RESUME_PDF_FILENAME}"`);
  });
});
