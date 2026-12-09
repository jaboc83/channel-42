import assert from "node:assert/strict";
import test from "node:test";
import { protectPublicResponse } from "../lib/privacy-headers.ts";

test("public responses block third-party requests and drop referrers", async () => {
  const input = new Response("public news", {
    status: 202,
    headers: { "Cache-Control": "public, max-age=300", "Content-Type": "text/plain" },
  });
  const response = protectPublicResponse(input);
  assert.equal(response.status, 202);
  assert.equal(response.headers.get("Cache-Control"), "public, max-age=300");
  assert.equal(response.headers.get("Content-Type"), "text/plain");
  assert.equal(response.headers.get("Referrer-Policy"), "no-referrer");
  assert.match(response.headers.get("Content-Security-Policy") ?? "", /(?:^|; )connect-src 'self';/);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(response.headers.has("Set-Cookie"), false);
  assert.equal(await response.text(), "public news");
});
