import { tool } from "ai";
import { z } from "zod";

// Allowlisted Advocado client tools. These execute in the visitor's browser,
// so they deliberately have no `execute` here. Arguments are enums only: the
// model never supplies JS, selectors, or URLs. Keep these enums in sync with
// frontend/docs/.vitepress/theme/components/advocado-actions.ts; a contract
// test on the frontend enforces that they cannot drift.

export const ADVOCADO_PAGE_KEYS = [
  "home",
  "resume",
  "projects",
  "services",
  "milestones",
  "recommendations",
  "bookshelf",
  "ama",
  "setup/stack",
  "setup/gear",
  "adventures/loops",
  "adventures/skyline",
] as const;

export const ADVOCADO_HIGHLIGHT_KEYS = [
  "company-strip",
  "flight-map",
  "bookshelf",
  "projects",
] as const;

export const ADVOCADO_TERMINAL_COMMANDS = [
  "help",
  "whoami",
  "skills",
  "contact",
] as const;

export const ADVOCADO_FEATURE_KEYS = [
  "terminal",
  "glitch",
  "flight-map",
  "bookshelf",
] as const;

export const clientTools = {
  navigate: tool({
    description:
      "Take the visitor to a page on Steve's site. For explicit movement asks (take me, go to, open the page) and 'show me' asks for a page with no registered highlight section. Call this with no accompanying text; after the tool result returns, summarise in chat for a 'show me' ask or give a short confirmation for pure movement.",
    parameters: z.object({ page: z.enum(ADVOCADO_PAGE_KEYS) }),
  }),
  highlight: tool({
    description:
      "Scroll to and highlight a registered section of the site, navigating there first if needed. For 'show me' asks and explicitly named sections, such as the flight map, bookshelf, or projects grid. Call this with no accompanying text; after the tool result returns, summarise or answer in chat.",
    parameters: z.object({ target: z.enum(ADVOCADO_HIGHLIGHT_KEYS) }),
  }),
  open_terminal: tool({
    description:
      "Open the site's hidden terminal, optionally running one safe starter command. " +
      "Never use this for glitch mode; suggest it instead so the visitor chooses. Call this with no accompanying text; confirm after the tool result returns.",
    // Nullable, not optional: OpenAI strict tool schemas require every
    // property in `required`; an optional field rejects the whole request.
    parameters: z.object({
      command: z.enum(ADVOCADO_TERMINAL_COMMANDS).nullable(),
    }),
  }),
  suggest_discovery: tool({
    description:
      "Show one tappable discovery card for a hidden feature. This does not execute " +
      "anything; the visitor tapping the card is the consent. At most one per turn.",
    parameters: z.object({ feature: z.enum(ADVOCADO_FEATURE_KEYS) }),
  }),
};
