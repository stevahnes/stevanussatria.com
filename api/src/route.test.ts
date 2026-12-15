import assert from "node:assert/strict";
import test, { before } from "node:test";

process.env.RESEND_API_KEY = process.env.RESEND_API_KEY || "re_test_key";

let POST: (req: never) => Promise<Response>;

before(async () => {
  ({ POST } = await import("../app/chat/route"));
});

function request(ip: string, body: unknown): never {
  return new Request("https://example.com/chat", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  }) as never;
}

test("POST rejects an empty message list", async () => {
  const response = await POST(request("198.51.100.1", { messages: [] }));
  assert.equal(response.status, 400);
  assert.equal(await response.text(), "Invalid request.");
});

test("POST rejects a missing message list", async () => {
  const response = await POST(request("198.51.100.2", {}));
  assert.equal(response.status, 400);
});

test("POST rejects an oversized message list", async () => {
  const response = await POST(
    request("198.51.100.3", {
      messages: [{ role: "user", content: "x".repeat(9000) }],
    }),
  );
  assert.equal(response.status, 400);
});

test("POST rate limits repeated requests from one IP", async () => {
  let response: Response | undefined;
  for (let i = 0; i < 21; i += 1) {
    response = await POST(request("198.51.100.4", { messages: [] }));
  }
  assert.equal(response?.status, 429);
  assert.equal(response?.headers.get("Retry-After"), "600");
  assert.equal(
    await response?.text(),
    "Too many requests. Please try again later.",
  );
});
