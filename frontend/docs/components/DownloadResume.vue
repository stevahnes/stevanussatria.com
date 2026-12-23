<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import type jsPDF from "jspdf";
import { Resume } from "./resume_builder/models";
import { useData } from "vitepress";

// --- Enhanced Types ---
interface Props {
  filename?: string;
  buttonText?: string;
  openInNewTab?: boolean;
}

interface HTMLTagProcessor {
  [key: string]: (el: HTMLElement, processChildren: () => string) => string;
}

// --- Constants ---
const DEFAULT_FILENAME = "Stevanus SATRIA.pdf";
const DEFAULT_BUTTON_TEXT = "Download Resume";
const URL_REVOKE_DELAY = 1000;

const PDF_CONFIG = {
  orientation: "portrait" as const,
  unit: "mm" as const,
  format: "a4" as const,
} as const;

// --- Props ---
const props = withDefaults(defineProps<Props>(), {
  filename: DEFAULT_FILENAME,
  buttonText: DEFAULT_BUTTON_TEXT,
  openInNewTab: false,
});

// --- State ---
const isClient = ref(false);
const isGenerating = ref(false);
const resumeMarkdown = ref<string>("");

// --- Theme ---
const { isDark } = useData();

const buttonStyle = computed(() => ({
  display: "inline-block",
  padding: "10px 24px",
  borderRadius: "999px",
  border: isDark.value
    ? "1px solid rgba(255, 255, 255, 0.18)"
    : "1px solid rgba(0, 102, 178, 0.20)",
  // Solid glass-style bg — no backdropFilter since <button> can't blur behind itself
  background: isDark.value ? "rgba(255, 255, 255, 0.10)" : "rgba(255, 255, 255, 0.70)",
  boxShadow: isDark.value
    ? "0 2px 12px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,0.12)"
    : "0 2px 12px rgba(0,102,178,0.08), inset 0 1px 0 rgba(255,255,255,0.70)",
  color: isDark.value ? "rgba(255,255,255,0.90)" : "var(--vp-c-text-1)",
  fontSize: "14px",
  fontWeight: "500",
  fontFamily: "inherit",
  letterSpacing: "0.01em",
  cursor: "pointer",
  transition: "background 0.25s, border-color 0.25s, box-shadow 0.25s, transform 0.15s",
  textDecoration: "none",
  margin: "4px",
  minWidth: "180px",
  height: "42px",
  boxSizing: "border-box" as const,
  lineHeight: "20px",
}));

const loadingButtonStyle = computed(() => ({
  ...buttonStyle.value,
  cursor: "wait",
  opacity: "0.75",
}));

// --- HTML to Markdown Processing ---
const htmlTagProcessors: HTMLTagProcessor = {
  h1: (_, processChildren) => `# ${processChildren()}\n\n`,
  h2: (_, processChildren) => `## ${processChildren()}\n\n`,
  h3: (_, processChildren) => `### ${processChildren()}\n\n`,
  p: (_, processChildren) => `${processChildren()}\n\n`,
  ul: el => {
    let listItems = "";
    el.querySelectorAll("li").forEach(li => {
      listItems += `- ${processNode(li)}\n`;
    });
    return listItems + "\n";
  },
  li: (_, processChildren) => processChildren(),
  a: el => `[${el.textContent}](${el.getAttribute("href")})`,
  strong: (_, processChildren) => `**${processChildren()}**`,
  b: (_, processChildren) => `**${processChildren()}**`,
  br: () => "\n",
};

// --- Utility Functions ---
const processNode = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || "";
  }

  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as HTMLElement;
    const tagName = el.tagName.toLowerCase();

    const processChildren = (): string => {
      let content = "";
      el.childNodes.forEach(child => {
        content += processNode(child);
      });
      return content;
    };

    const processor = htmlTagProcessors[tagName];
    return processor ? processor(el, processChildren) : processChildren();
  }

  return "";
};

const getMarkdownFromHTML = (element: HTMLElement): string => {
  let markdown = "";
  element.childNodes.forEach(child => {
    markdown += processNode(child);
  });
  return markdown;
};

const extractResumeContent = (): void => {
  if (!isClient.value) return;

  const contentElement = document.querySelector(".vp-doc");
  if (!contentElement) {
    console.error("Could not find VitePress markdown content");
    return;
  }

  const contentClone = contentElement.cloneNode(true) as HTMLElement;

  // Remove all button elements (including loading and download buttons)
  contentClone.querySelectorAll("button").forEach(btn => btn.remove());

  // Remove chat components that might be embedded in the page
  const chatComponents = contentClone.querySelectorAll(
    '[class*="chat"], [id*="chat"], [class*="Chat"]',
  );
  chatComponents.forEach(component => component.remove());

  // Remove any fixed positioned elements (like mini chat)
  const fixedElements = contentClone.querySelectorAll('[class*="fixed"], [style*="fixed"]');
  fixedElements.forEach(element => element.remove());

  resumeMarkdown.value = getMarkdownFromHTML(contentClone);
};

const createPDFBlob = (doc: jsPDF): Blob => doc.output("blob");

const openPDFInNewTab = (doc: jsPDF): void => {
  const pdfBlob = createPDFBlob(doc);
  const pdfUrl = URL.createObjectURL(pdfBlob);

  const link = document.createElement("a");
  Object.assign(link, {
    href: pdfUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    download: props.filename,
  });

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up the URL object after a delay
  setTimeout(() => URL.revokeObjectURL(pdfUrl), URL_REVOKE_DELAY);
};

const savePDFDirectly = (doc: jsPDF): void => {
  doc.save(props.filename);
};

// --- Main Functions ---
// jsPDF (~336KB) and the builder load lazily so the button renders and
// hydrates immediately; preload on idle/hover/focus, cache the promise.
let pdfModulesPromise: Promise<{
  jsPDF: typeof import("jspdf").default;
  Cursor: typeof import("./resume_builder/class").Cursor;
  parseResumeMarkdown: typeof import("./resume_builder/mapper").parseResumeMarkdown;
  OnePageStandard: typeof import("./resume_builder/templates/one-page-standard/constants").OnePageStandard;
  generateOnePageStandardPDF: typeof import("./resume_builder/templates/one-page-standard/logic").generateOnePageStandardPDF;
}> | null = null;

const loadPdfModules = () => {
  pdfModulesPromise ??= Promise.all([
    import("jspdf"),
    import("./resume_builder/class"),
    import("./resume_builder/mapper"),
    import("./resume_builder/templates/one-page-standard/constants"),
    import("./resume_builder/templates/one-page-standard/logic"),
  ]).then(([jspdf, cursor, mapper, constants, logic]) => ({
    jsPDF: jspdf.default,
    Cursor: cursor.Cursor,
    parseResumeMarkdown: mapper.parseResumeMarkdown,
    OnePageStandard: constants.OnePageStandard,
    generateOnePageStandardPDF: logic.generateOnePageStandardPDF,
  }));
  return pdfModulesPromise;
};

const preload = (): void => {
  void loadPdfModules().catch(() => {
    pdfModulesPromise = null;
  });
};

const downloadResume = async (): Promise<void> => {
  if (isGenerating.value) return;
  isGenerating.value = true;
  try {
    if (!resumeMarkdown.value) extractResumeContent();
    if (!resumeMarkdown.value) {
      console.error("Resume markdown content not found");
      return;
    }
    const { jsPDF, Cursor, parseResumeMarkdown, OnePageStandard, generateOnePageStandardPDF } =
      await loadPdfModules();
    const resume: Resume = parseResumeMarkdown(resumeMarkdown.value);
    const doc = new jsPDF(PDF_CONFIG);
    const cursor = new Cursor(0, 0, OnePageStandard.HEADER_FONT_SIZE);
    generateOnePageStandardPDF(resume, doc, cursor);
    if (props.openInNewTab) {
      openPDFInNewTab(doc);
    } else {
      savePDFDirectly(doc);
    }
  } catch (error) {
    pdfModulesPromise = null;
    console.error("Error generating PDF:", error);
  } finally {
    isGenerating.value = false;
  }
};

// --- Lifecycle ---
onMounted(() => {
  isClient.value = true;
  extractResumeContent();
  const idle = window.requestIdleCallback?.bind(window);
  if (idle) idle(preload);
  else setTimeout(preload, 300);
});
</script>

<template>
  <button
    data-download-resume
    type="button"
    :style="isGenerating ? loadingButtonStyle : buttonStyle"
    :aria-busy="isGenerating"
    @click="downloadResume"
    @mouseenter="
      e => {
        preload();
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
      }
    "
    @focus="preload"
    @mouseleave="e => ((e.currentTarget as HTMLElement).style.transform = 'translateY(0)')"
  >
    {{ isGenerating ? "Preparing..." : props.buttonText }}
  </button>
</template>

<style scoped>
/* No additional styles needed as we're using Tailwind with !important flags */
</style>
