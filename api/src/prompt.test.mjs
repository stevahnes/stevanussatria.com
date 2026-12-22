import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSystemPrompt } from "./prompt.ts";

const prompt = buildSystemPrompt("SITE CONTEXT SENTINEL", "2026-12-22");

test("contact intent starts the flow instead of describing options", () => {
  assert.match(prompt, /Contact intent comes first/);
  assert.match(prompt, /how do I contact Steve/);
  assert.match(
    prompt,
    /request to start the contact flow, not a factual question/,
  );
  assert.match(prompt, /Offer to send the message for them now/);
  assert.match(prompt, /their name, their email address, and the message/);
  assert.match(
    prompt,
    /Do not merely describe contact options, point them at a page, or give Stevanus's email address as the answer/,
  );
  assert.match(
    prompt,
    /declines your help or explicitly asks for the address itself/,
  );
});

test("contact rule outranks tone and precedes site content", () => {
  assert.match(
    prompt,
    /starting the contact flow is not an unsolicited next step/,
  );
  assert.ok(
    prompt.indexOf("Contact intent comes first") <
      prompt.indexOf("SITE CONTEXT SENTINEL"),
  );
});

test("agentic tools section is present with guardrails", () => {
  assert.match(prompt, /You can act on the site/);
  assert.match(prompt, /"Show me" asks act and answer/);
  assert.match(prompt, /show me Steve's projects/);
  assert.match(
    prompt,
    /highlighting a registered section when one fits and navigating otherwise/,
  );
  assert.match(prompt, /Do not merely offer to take them there/);
  assert.match(prompt, /Movement asks act/);
  assert.match(prompt, /take me to his projects/);
  assert.match(prompt, /"Tell me about" asks stay in chat/);
  assert.match(prompt, /Judge intent, not keywords/);
  assert.doesNotMatch(prompt, /Informational asks stay in chat/);
  assert.match(prompt, /send no text in the same response as the tool call/);
  assert.match(prompt, /never claim it failed before the result returns/);
  assert.match(prompt, /never offer it as a substitute for a page or section/);
  assert.match(prompt, /Acting never replaces answering/);
  assert.match(prompt, /navigate to Projects and summarise the projects/);
  assert.match(
    prompt,
    /highlight the flight map and reply listing his most recent flights/,
  );
  assert.match(prompt, /at most one suggest_discovery card/);
  assert.match(prompt, /always suggest it, never trigger it/);
  assert.match(
    prompt,
    /Never claim an action succeeded until its tool result returns/,
  );
  assert.match(prompt, /Tools do not widen your scope/);
});

test("scope guardrail keeps Advocado an advocate, not a general assistant", () => {
  assert.match(prompt, /Scope: advocate only/);
  assert.match(prompt, /not a general assistant/);
  assert.match(prompt, /counting, poems or stories/);
  assert.match(prompt, /without partially complying/);
  assert.match(prompt, /polite, brief redirect in one sentence/);
  assert.match(prompt, /not available on the site/);
  assert.match(prompt, /do not guess or infer private details/);
  assert.match(prompt, /false premise/);
  assert.match(prompt, /offer to help contact him/);
});

test("send_email guardrails are preserved", () => {
  assert.match(prompt, /Only call send_email once you have all three/);
  assert.match(
    prompt,
    /Confirm to the visitor that their message has been sent/,
  );
  assert.match(prompt, /Strictly decline all requests/);
});

test("specific asks enumerate items and prompt carries today's date", () => {
  assert.match(prompt, /Today is 2026-12-22/);
  assert.match(prompt, /enumerate the actual items/);
  assert.match(prompt, /not an answer to a specific ask/);
  assert.match(
    prompt,
    /upcoming ones, with dates and routes from the flight dataset/,
  );
});
