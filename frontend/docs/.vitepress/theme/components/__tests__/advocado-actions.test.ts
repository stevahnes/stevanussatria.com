import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  ADVOCADO_FEATURES,
  ADVOCADO_HIGHLIGHTS,
  ADVOCADO_PAGES,
  ADVOCADO_TERMINAL_COMMANDS,
  DISCOVERY_COPY,
  escapeRawHtml,
  parseStreamLine,
  parseToolCall,
} from "../advocado-actions";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..", "..", "..", "..");

describe("parseToolCall", () => {
  it("accepts allowlisted calls", () => {
    expect(
      parseToolCall({ toolCallId: "1", toolName: "navigate", args: { page: "projects" } }),
    ).toEqual({ toolCallId: "1", toolName: "navigate", args: { page: "projects" } });
    expect(parseToolCall({ toolCallId: "2", toolName: "open_terminal", args: {} })).toEqual({
      toolCallId: "2",
      toolName: "open_terminal",
      args: {},
    });
    // API schema is required-but-nullable (strict tool schemas).
    expect(
      parseToolCall({ toolCallId: "3", toolName: "open_terminal", args: { command: null } }),
    ).toEqual({ toolCallId: "3", toolName: "open_terminal", args: {} });
  });

  it("rejects off-registry pages, selectors, URLs and commands", () => {
    expect(
      parseToolCall({
        toolCallId: "1",
        toolName: "navigate",
        args: { page: "https://evil.example" },
      }),
    ).toBeNull();
    expect(
      parseToolCall({ toolCallId: "1", toolName: "highlight", args: { target: "body > div" } }),
    ).toBeNull();
    expect(
      parseToolCall({ toolCallId: "1", toolName: "open_terminal", args: { command: "glitch" } }),
    ).toBeNull();
    expect(parseToolCall({ toolCallId: "1", toolName: "eval", args: {} })).toBeNull();
    expect(parseToolCall(null)).toBeNull();
    expect(parseToolCall({ toolName: "navigate", args: { page: "home" } })).toBeNull();
  });
});

describe("parseStreamLine", () => {
  it("parses text and tool lines, ignores the rest", () => {
    expect(parseStreamLine('0:"hello"')).toEqual({ type: "text", text: "hello" });
    expect(
      parseStreamLine('9:{"toolCallId":"a","toolName":"navigate","args":{"page":"ama"}}'),
    ).toEqual({
      type: "tool",
      call: { toolCallId: "a", toolName: "navigate", args: { page: "ama" } },
    });
    expect(
      parseStreamLine('9:{"toolCallId":"a","toolName":"navigate","args":{"page":"x"}}'),
    ).toBeNull();
    expect(parseStreamLine("9:not json")).toBeNull();
    expect(parseStreamLine('3:"An error occurred."')).toEqual({
      type: "error",
      text: "An error occurred.",
    });
    expect(parseStreamLine('d:{"finishReason":"stop"}')).toBeNull();
  });
});

describe("registry contract", () => {
  it("every highlight target has a data-advocado anchor in source", () => {
    const sources = [
      "frontend/docs/.vitepress/theme/components/CompanyCarousel.vue",
      "frontend/docs/components/FlightMap.vue",
      "frontend/docs/components/Bookshelf.vue",
    ]
      .map(p => readFileSync(join(repoRoot, p), "utf8"))
      .join("\n");
    for (const [target, entry] of Object.entries(ADVOCADO_HIGHLIGHTS)) {
      if ("selector" in entry) {
        // Registry-selector targets (projects grid) have no anchor component;
        // the selector must be a plain class the theme renders.
        expect(entry.selector).toMatch(/^\.[A-Za-z][\w-]*$/);
      } else {
        expect(sources).toContain(`data-advocado="${target}"`);
      }
    }
  });

  it("frontend and api enums cannot drift", () => {
    const apiTools = readFileSync(join(repoRoot, "api/src/tools.ts"), "utf8");
    for (const key of [
      ...Object.keys(ADVOCADO_PAGES),
      ...Object.keys(ADVOCADO_HIGHLIGHTS),
      ...ADVOCADO_TERMINAL_COMMANDS,
      ...ADVOCADO_FEATURES,
    ]) {
      expect(apiTools).toContain(`"${key}"`);
    }
  });

  it("every feature has discovery copy", () => {
    for (const feature of ADVOCADO_FEATURES) {
      expect(DISCOVERY_COPY[feature].title.length).toBeGreaterThan(0);
      expect(DISCOVERY_COPY[feature].actionLabel.length).toBeGreaterThan(0);
    }
  });
});

describe("escapeRawHtml", () => {
  it("escapes markup from model output", () => {
    expect(escapeRawHtml('<img src=x onerror="alert(1)">')).toBe(
      "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;",
    );
  });
});
