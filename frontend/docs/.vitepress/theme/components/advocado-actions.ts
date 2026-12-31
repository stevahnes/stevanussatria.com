// Allowlisted Advocado client actions. The model may only call these named
// tools with enum arguments; it never supplies JS, selectors, or URLs.
// Keep the enums in sync with api/src/tools.ts — a contract test enforces it.

export const ADVOCADO_PAGES = {
  home: "/",
  resume: "/resume",
  projects: "/projects",
  services: "/services",
  milestones: "/milestones",
  recommendations: "/recommendations",
  bookshelf: "/bookshelf",
  ama: "/ama",
  "setup/stack": "/setup/stack",
  "setup/gear": "/setup/gear",
  "adventures/loops": "/adventures/loops",
  "adventures/skyline": "/adventures/skyline",
} as const;
export type AdvocadoPage = keyof typeof ADVOCADO_PAGES;

export const ADVOCADO_HIGHLIGHTS = {
  "company-strip": { page: "home", label: "Where Steve has contributed" },
  "flight-map": { page: "adventures/skyline", label: "Flight map" },
  bookshelf: { page: "bookshelf", label: "Bookshelf" },
  // VitePress renders the projects grid as .VPFeatures; there is no
  // component to hang a data-advocado anchor on, so the registry carries
  // the selector. The model still only ever names the enum target.
  projects: { page: "projects", label: "Projects", selector: ".VPFeatures" },
} as const;
export type AdvocadoHighlight = keyof typeof ADVOCADO_HIGHLIGHTS;

export const ADVOCADO_TERMINAL_COMMANDS = ["help", "whoami", "skills", "contact"] as const;
export type AdvocadoTerminalCommand = (typeof ADVOCADO_TERMINAL_COMMANDS)[number];

export const ADVOCADO_FEATURES = ["terminal", "glitch", "flight-map", "bookshelf"] as const;
export type AdvocadoFeature = (typeof ADVOCADO_FEATURES)[number];

export type AdvocadoToolCall =
  | { toolCallId: string; toolName: "navigate"; args: { page: AdvocadoPage } }
  | { toolCallId: string; toolName: "highlight"; args: { target: AdvocadoHighlight } }
  | {
      toolCallId: string;
      toolName: "open_terminal";
      args: { command?: AdvocadoTerminalCommand };
    }
  | { toolCallId: string; toolName: "suggest_discovery"; args: { feature: AdvocadoFeature } };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const hasOwn = (obj: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(obj, key);

/** Validate an untrusted tool-call payload against the registry. */
export function parseToolCall(value: unknown): AdvocadoToolCall | null {
  if (!isRecord(value)) return null;
  const { toolCallId, toolName, args } = value;
  if (typeof toolCallId !== "string" || !toolCallId) return null;
  if (!isRecord(args)) return null;

  switch (toolName) {
    case "navigate":
      return typeof args.page === "string" && hasOwn(ADVOCADO_PAGES, args.page)
        ? { toolCallId, toolName, args: { page: args.page as AdvocadoPage } }
        : null;
    case "highlight":
      return typeof args.target === "string" && hasOwn(ADVOCADO_HIGHLIGHTS, args.target)
        ? { toolCallId, toolName, args: { target: args.target as AdvocadoHighlight } }
        : null;
    case "open_terminal": {
      if (args.command === undefined || args.command === null)
        return { toolCallId, toolName, args: {} };
      return typeof args.command === "string" &&
        (ADVOCADO_TERMINAL_COMMANDS as readonly string[]).includes(args.command)
        ? { toolCallId, toolName, args: { command: args.command as AdvocadoTerminalCommand } }
        : null;
    }
    case "suggest_discovery":
      return typeof args.feature === "string" &&
        (ADVOCADO_FEATURES as readonly string[]).includes(args.feature)
        ? { toolCallId, toolName, args: { feature: args.feature as AdvocadoFeature } }
        : null;
    default:
      return null;
  }
}

/**
 * Parse one AI SDK data-stream line. Returns text for `0:` lines, a validated
 * tool call for `9:` lines, and null for everything else (including malformed
 * or off-registry tool calls, which must never execute).
 */
export function parseStreamLine(
  line: string,
):
  | { type: "text"; text: string }
  | { type: "tool"; call: AdvocadoToolCall }
  | { type: "error"; text: string }
  | null {
  if (line.startsWith("3:")) {
    try {
      const text = JSON.parse(line.slice(2)) as unknown;
      return { type: "error", text: typeof text === "string" ? text : "An error occurred." };
    } catch {
      return { type: "error", text: "An error occurred." };
    }
  }
  if (line.startsWith("0:")) {
    try {
      const text = JSON.parse(line.slice(2)) as unknown;
      return typeof text === "string" ? { type: "text", text } : null;
    } catch {
      return null;
    }
  }
  if (line.startsWith("9:")) {
    try {
      const call = parseToolCall(JSON.parse(line.slice(2)) as unknown);
      return call ? { type: "tool", call } : null;
    } catch {
      return null;
    }
  }
  return null;
}

export interface DiscoveryCopy {
  title: string;
  body: string;
  actionLabel: string;
}

export const DISCOVERY_COPY: Record<AdvocadoFeature, DiscoveryCopy> = {
  terminal: {
    title: "Psst, this site has a terminal",
    body: "Type /terminal anywhere on this site. Or I can open it for you.",
    actionLabel: "Open it",
  },
  glitch: {
    title: "There is a glitch mode hiding here",
    body: "Open the terminal and type glitch. Chaos for 15 seconds, then it restores itself.",
    actionLabel: "Open the terminal",
  },
  "flight-map": {
    title: "Steve has a flight map",
    body: "Every route he has flown, mapped. Jakarta is the frequent one.",
    actionLabel: "Show me",
  },
  bookshelf: {
    title: "Steve keeps a bookshelf here",
    body: "Books, podcasts and articles that shaped how he builds products.",
    actionLabel: "Show me",
  },
};

/** Escape raw HTML from model output before it reaches v-html. */
export function escapeRawHtml(html: string): string {
  return html
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
