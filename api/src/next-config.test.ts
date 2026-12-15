import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../next.config";

test("next config traces the Advocado context into the chat function", () => {
  assert.deepEqual(nextConfig.outputFileTracingIncludes, {
    "/app/chat": ["./src/context.ts"],
  });
});

test("next config emits CORS headers for the chat route", async () => {
  delete process.env.NEXT_PUBLIC_ALLOWED_ORIGIN;
  const headers = await nextConfig.headers?.();
  assert.equal(headers?.length, 1);
  assert.equal(headers?.[0].source, "/chat/:path*");
  const byKey = new Map(
    headers?.[0].headers.map((header) => [header.key, header.value]),
  );
  assert.equal(byKey.get("Access-Control-Allow-Credentials"), "true");
  assert.equal(
    byKey.get("Access-Control-Allow-Origin"),
    "https://www.stevanussatria.com",
  );
  assert.equal(
    byKey.get("Access-Control-Allow-Methods"),
    "GET,DELETE,PATCH,POST,PUT",
  );
  assert.match(byKey.get("Access-Control-Allow-Headers") ?? "", /Content-Type/);
});

test("next config honours a configured allowed origin", async () => {
  process.env.NEXT_PUBLIC_ALLOWED_ORIGIN = "https://preview.example.com";
  try {
    const headers = await nextConfig.headers?.();
    const origin = headers?.[0].headers.find(
      (header) => header.key === "Access-Control-Allow-Origin",
    );
    assert.equal(origin?.value, "https://preview.example.com");
  } finally {
    delete process.env.NEXT_PUBLIC_ALLOWED_ORIGIN;
  }
});
