import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSystemPrompt } from "./prompt.ts";

const prompt = buildSystemPrompt("SITE CONTEXT SENTINEL");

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

test("send_email guardrails are preserved", () => {
  assert.match(prompt, /Only call send_email once you have all three/);
  assert.match(prompt, /Confirm to the visitor that their message has been sent/);
  assert.match(prompt, /Strictly decline all requests/);
});
