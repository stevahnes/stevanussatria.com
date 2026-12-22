import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isContinuationRequest } from "./chat";
import { clientTools } from "./tools";

describe("clientTools", () => {
  it("exposes only the allowlisted client tools, none with execute", () => {
    assert.deepEqual(Object.keys(clientTools).sort(), [
      "highlight",
      "navigate",
      "open_terminal",
      "suggest_discovery",
    ]);
    for (const toolDef of Object.values(clientTools)) {
      assert.equal("execute" in toolDef && toolDef.execute !== undefined, false);
    }
  });

  it("describes show-me as action plus answer", () => {
    assert.match(clientTools.navigate.description ?? "", /'show me' asks/);
    assert.match(clientTools.navigate.description ?? "", /summarise in chat/);
    assert.match(clientTools.highlight.description ?? "", /'show me' asks/);
    assert.match(clientTools.highlight.description ?? "", /summarise or answer in chat/);
  });

  it("rejects off-enum arguments", () => {
    const navigate = clientTools.navigate.parameters;
    assert.equal(navigate.safeParse({ page: "projects" }).success, true);
    assert.equal(navigate.safeParse({ page: "https://evil.example" }).success, false);
    const terminal = clientTools.open_terminal.parameters;
    assert.equal(terminal.safeParse({ command: "help" }).success, true);
    assert.equal(terminal.safeParse({ command: "glitch" }).success, false);
    // Strict tool schemas: command is required-but-nullable, never optional.
    assert.equal(terminal.safeParse({ command: null }).success, true);
    assert.equal(terminal.safeParse({}).success, false);
  });
});

describe("isContinuationRequest", () => {
  it("only true for explicit continuation flag", () => {
    assert.equal(isContinuationRequest({ continuation: true }), true);
    assert.equal(isContinuationRequest({ continuation: false }), false);
    assert.equal(isContinuationRequest({}), false);
    assert.equal(isContinuationRequest(null), false);
    assert.equal(isContinuationRequest("continuation"), false);
  });
});
