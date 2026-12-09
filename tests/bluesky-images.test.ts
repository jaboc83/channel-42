import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../app/api/social-image/route.ts";
import { blueskyImageSrc, isLocalBlueskyImageSrc, maxBlueskyImageBytes } from "../lib/bluesky-images.ts";

const prefix = "/img/feed_thumbnail/plain/did:plc:fixtures/";
const path = prefix + "bafya@jpeg";
const request = (value: string) => new Request("https://news.moening.org/api/social-image?path=" + encodeURIComponent(value), {
  headers: { Cookie: "private=1", Referer: "https://news.moening.org/private", Authorization: "Bearer test" },
});

test("image URLs must use the same-origin route and a canonical Bluesky rendition", () => {
  const src = blueskyImageSrc("https://cdn.bsky.app" + path);
  assert.ok(src && isLocalBlueskyImageSrc(src));
  for (const value of [src + "&other=1", "/api/social-image?path=%", "https://cdn.bsky.app" + path]) {
    assert.equal(isLocalBlueskyImageSrc(value), false);
  }
  assert.equal(blueskyImageSrc("https://cdn.bsky.app" + path + "#other"), undefined);
});

test("image proxy only sends a fresh request to the fixed CDN without visitor headers", async (t) => {
  const bytes = Uint8Array.of(255, 216, 255, 224, 0, 16);
  const upstream = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://cdn.bsky.app" + path);
    assert.equal(init.credentials, "omit");
    assert.equal(init.referrerPolicy, "no-referrer");
    assert.equal(init.redirect, "manual");
    assert.deepEqual(init.headers, { Accept: "image/jpeg,image/png,image/webp" });
    return new Response(bytes, { headers: { "Content-Type": "image/jpeg", "Set-Cookie": "third=party" } });
  });
  const result = await GET(request(path));
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("Content-Type"), "image/jpeg");
  assert.equal(result.headers.get("Set-Cookie"), null);
  assert.deepEqual(new Uint8Array(await result.arrayBuffer()), bytes);
  assert.equal((await GET(request(path))).status, 200);
  assert.equal(upstream.mock.callCount(), 1);
});

test("image proxy rejects non-canonical paths and non-image or oversized responses", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch", async (url: string) => {
    const bytes = url.endsWith("bafyb@jpeg") ? new TextEncoder().encode("<html>not an image</html>") : new Uint8Array(maxBlueskyImageBytes + 1);
    return new Response(new ReadableStream({ start(controller) { controller.enqueue(bytes); controller.close(); } }),
      { headers: { "Content-Type": "image/jpeg" } });
  });
  for (const bad of ["https://example.com" + path, "//example.com", path.replace("feed_thumbnail", "feed_fullsize"), path + "?v=1"]) {
    assert.equal((await GET(request(bad))).status, 400);
  }
  assert.equal(upstream.mock.callCount(), 0);
  assert.equal((await GET(request(prefix + "bafyb@jpeg"))).status, 502);
  assert.equal((await GET(request(prefix + "bafyc@jpeg"))).status, 502);
});


test("image proxy follows only bounded redirects to verified Bluesky image paths", async (t) => {
  let calls = 0;
  const permitted = prefix + "bafyd@jpeg";
  const restricted = prefix + "bafye@jpeg";
  t.mock.method(globalThis, "fetch", async (url: string) => {
    calls++;
    if (url.endsWith(permitted)) return new Response(null, { status: 302, headers: { Location: prefix + "bafyf@jpeg" } });
    if (url.endsWith(restricted)) return new Response(null, { status: 302, headers: { Location: "https://example.com/image" } });
    assert.equal(url, "https://cdn.bsky.app" + prefix + "bafyf@jpeg");
    return new Response(Uint8Array.of(255, 216, 255), { headers: { "Content-Type": "application/octet-stream" } });
  });
  assert.equal((await GET(request(permitted))).headers.get("Content-Type"), "image/jpeg");
  assert.equal(calls, 2);
  assert.equal((await GET(request(restricted))).status, 502);
  assert.equal(calls, 3);
});
