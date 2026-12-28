<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";

interface Props {
  filename?: string;
  buttonText?: string;
}

const DEFAULT_FILENAME = "Stevanus SATRIA.pdf";
const DEFAULT_BUTTON_TEXT = "Download Resume";
// Generated at build time (see docs/.vitepress/resume-pdf.ts) and served
// with a Content-Disposition attachment header (see vercel.json), so the
// browser downloads it in place. Generating a blob in the browser left
// an about:blank tab behind on Safari and some Chrome setups.
const RESUME_PDF_PATH = "/Stevanus-SATRIA.pdf";

const props = withDefaults(defineProps<Props>(), {
  filename: DEFAULT_FILENAME,
  buttonText: DEFAULT_BUTTON_TEXT,
});

const { isDark } = useData();

const buttonStyle = computed(() => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 24px",
  borderRadius: "999px",
  border: isDark.value
    ? "1px solid rgba(255, 255, 255, 0.18)"
    : "1px solid rgba(0, 102, 178, 0.20)",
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
</script>

<template>
  <a
    data-download-resume
    :href="RESUME_PDF_PATH"
    :download="props.filename"
    :style="buttonStyle"
    @mouseenter="e => ((e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)')"
    @mouseleave="e => ((e.currentTarget as HTMLElement).style.transform = 'translateY(0)')"
  >
    {{ props.buttonText }}
  </a>
</template>
