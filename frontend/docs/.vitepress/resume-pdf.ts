import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsPDF } from "jspdf";
import { Cursor } from "../components/resume_builder/class";
import { parseResumeMarkdown } from "../components/resume_builder/mapper";
import { OnePageStandard } from "../components/resume_builder/templates/one-page-standard/constants";
import { generateOnePageStandardPDF } from "../components/resume_builder/templates/one-page-standard/logic";

/**
 * The resume PDF is generated at build time and served as a real
 * same-origin file. Browsers handle blob URL downloads inconsistently
 * (Safari and some Chrome setups leave an about:blank tab behind), while
 * a static file with a Content-Disposition attachment header (see
 * vercel.json) downloads in place with the exact filename.
 */
export const RESUME_PDF_FILENAME = "Stevanus SATRIA.pdf";
export const RESUME_PDF_PATH = "/Stevanus-SATRIA.pdf";

/** Strip VitePress frontmatter, the page script, and the button markup. */
export function extractResumeMarkdown(source: string): string {
  return source
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<script[\s\S]*?<\/script>/, "")
    .replace(/<div[\s\S]*?<\/div>/, "")
    .trim();
}

export function generateResumePdf(markdown: string): Uint8Array {
  const resume = parseResumeMarkdown(markdown);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const cursor = new Cursor(0, 0, OnePageStandard.HEADER_FONT_SIZE);
  generateOnePageStandardPDF(resume, doc, cursor);
  return new Uint8Array(doc.output("arraybuffer"));
}

/** Called from the VitePress buildEnd hook so the PDF stays current. */
export function writeResumePdf(srcDir: string, outDir: string): string {
  const source = readFileSync(join(srcDir, "resume.md"), "utf8");
  const pdf = generateResumePdf(extractResumeMarkdown(source));
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, RESUME_PDF_PATH.slice(1));
  writeFileSync(target, pdf);
  return target;
}
