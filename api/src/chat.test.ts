import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEmailHtml,
  clientIpFromHeaders,
  createSendEmailExecutor,
  escapeHtml,
  isRateLimited,
  isValidMessages,
  MAX_MESSAGES,
} from "./chat";

test("rate limiter allows up to the limit, then blocks within the window", () => {
  const hits: number[] = [];
  assert.equal(isRateLimited(hits, 2, 1000, 100), false);
  assert.equal(isRateLimited(hits, 2, 1000, 200), false);
  assert.equal(isRateLimited(hits, 2, 1000, 300), true);
  assert.deepEqual(hits, [100, 200]);
});

test("rate limiter drops hits outside the window", () => {
  const hits = [0, 100];
  assert.equal(isRateLimited(hits, 2, 1000, 1500), false);
  assert.deepEqual(hits, [1500]);
});

test("client IP comes from the first forwarded address", () => {
  const headers = new Map([["x-forwarded-for", "203.0.113.7, 10.0.0.1"]]);
  assert.equal(
    clientIpFromHeaders({ get: (name) => headers.get(name) ?? null }),
    "203.0.113.7",
  );
});

test("client IP falls back to unknown when the header is missing or blank", () => {
  assert.equal(clientIpFromHeaders({ get: () => null }), "unknown");
  assert.equal(clientIpFromHeaders({ get: () => "  " }), "unknown");
});

test("message validation accepts a normal conversation", () => {
  assert.equal(
    isValidMessages([{ role: "user", content: "How do I contact Steve?" }]),
    true,
  );
});

test("message validation rejects non-arrays and empty arrays", () => {
  assert.equal(isValidMessages(undefined), false);
  assert.equal(isValidMessages("hello"), false);
  assert.equal(isValidMessages([]), false);
});

test("message validation rejects too many messages", () => {
  const messages = Array.from({ length: MAX_MESSAGES + 1 }, () => ({
    role: "user",
    content: "hi",
  }));
  assert.equal(isValidMessages(messages), false);
});

test("message validation rejects oversized payloads", () => {
  assert.equal(
    isValidMessages([{ role: "user", content: "x".repeat(9000) }]),
    false,
  );
});

test("escapeHtml escapes markup-significant characters", () => {
  assert.equal(
    escapeHtml(`<script>alert("x & y")</script> 'quoted'`),
    "&lt;script&gt;alert(&quot;x &amp; y&quot;)&lt;/script&gt; &#39;quoted&#39;",
  );
});

test("email HTML contains the message and escapes visitor input", () => {
  const html = buildEmailHtml(
    {
      subject: "<b>Hello</b>",
      content: "Line one\n<script>alert(1)</script>",
      senderName: "Ada <Lovelace>",
      senderEmail: "ada@example.com",
    },
    new Date("2026-12-16T01:00:00Z"),
  );
  assert.match(html, /Message from Advocado/);
  assert.match(html, /&lt;b&gt;Hello&lt;\/b&gt;/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /Ada &lt;Lovelace&gt;/);
  assert.match(html, /ada@example\.com/);
  assert.doesNotMatch(html, /<script>alert/);
});

const emailParams = {
  subject: "Hello Steve",
  content: "I would like to talk about payments.",
  senderName: "Ada Lovelace",
  senderEmail: "ada@example.com",
};

test("send email executor sends to Steve and CCs the visitor", async () => {
  const payloads: unknown[] = [];
  const execute = createSendEmailExecutor({
    hits: [],
    now: () => 1000,
    send: async (payload) => {
      payloads.push(payload);
      return { data: { id: "email_123" }, error: null };
    },
  });

  const result = await execute(emailParams);

  assert.deepEqual(result, {
    success: true,
    id: "email_123",
    message: "Email sent to Stevanus. The visitor has been CC'd.",
  });
  assert.equal(payloads.length, 1);
  const payload = payloads[0] as {
    from: string;
    to: string[];
    cc: string[];
    subject: string;
    html: string;
  };
  assert.equal(payload.from, "Advocado <advocado@stevanussatria.com>");
  assert.deepEqual(payload.to, ["me@stevanussatria.com"]);
  assert.deepEqual(payload.cc, ["ada@example.com"]);
  assert.equal(payload.subject, "Hello Steve");
  assert.match(payload.html, /I would like to talk about payments\./);
});

test("send email executor surfaces provider errors", async () => {
  const execute = createSendEmailExecutor({
    hits: [],
    send: async () => ({ data: null, error: { message: "Domain rejected" } }),
  });
  assert.deepEqual(await execute(emailParams), {
    success: false,
    error: "Domain rejected",
  });
});

test("send email executor surfaces thrown errors", async () => {
  const execute = createSendEmailExecutor({
    hits: [],
    send: async () => {
      throw new Error("Network down");
    },
  });
  assert.deepEqual(await execute(emailParams), {
    success: false,
    error: "Network down",
  });
});

test("send email executor handles non-Error throws", async () => {
  const execute = createSendEmailExecutor({
    hits: [],
    send: async () => {
      throw "boom";
    },
  });
  assert.deepEqual(await execute(emailParams), {
    success: false,
    error: "Unknown error",
  });
});

test("send email executor enforces the hourly email limit", async () => {
  let sends = 0;
  const execute = createSendEmailExecutor({
    hits: [0, 1, 2, 3, 4],
    now: () => 1000,
    send: async () => {
      sends += 1;
      return { data: { id: "email_123" }, error: null };
    },
  });
  assert.deepEqual(await execute(emailParams), {
    success: false,
    error: "Too many messages sent recently. Please try again later.",
  });
  assert.equal(sends, 0);
});
