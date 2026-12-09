import assert from "node:assert/strict";
import test from "node:test";
import { combineSocial, parseBluesky } from "../lib/bluesky.ts";

const now = new Date("2026-12-09T20:00:00Z");
function post(key: string, text: string, overrides: Record<string, unknown> = {}) {
  return {
    uri: `at://did:plc:example/app.bsky.feed.post/${key}`,
    author: { handle: "news.example.com", displayName: "Example News" },
    record: { text, createdAt: "2026-12-09T19:00:00Z" },
    ...overrides,
  };
}
test("Bluesky verifies an exact tag and excludes replies, flagged posts and old content", () => {
  const results = parseBluesky({ posts: [
    post("one", "A Minnesota headline #Minnesota"),
    post("wrong", "Partial tag #MinnesotaNews"),
    post("reply", "", { record: { text: "Reply #Minnesota", reply: { parent: "p" }, createdAt: "2026-12-09T19:00:00Z" } }),
    post("hidden", "#Minnesota", { labels: [{ val: "!hide" }] }),
    post("adult-author", "#Minnesota", { author: { handle: "some.example.com", labels: [{ val: "sexual" }] } }),
    post("old", "", { record: { text: "Old #Minnesota", createdAt: "2025-12-09T19:00:00Z" } }),
    post("facet", "", { record: { text: "Minnesota with an explicit hashtag facet", createdAt: "2026-12-09T19:00:00Z", facets: [{ features: [{ $type: "app.bsky.richtext.facet#tag", tag: "Minnesota" }] }] } }),
  ] }, "Minnesota", now);
  assert.deepEqual(results.map((item) => item.href), [
    "https://bsky.app/profile/news.example.com/post/one",
    "https://bsky.app/profile/news.example.com/post/facet",
  ]);
  assert.equal(combineSocial([results, results], 1).length, 2);
  assert.equal(combineSocial([results, results]).length, 2);
  assert.throws(() => parseBluesky({ message: "error" }, "Minnesota", now));
});
test("Dakota County posts need evidence they refer to Minnesota", () => {
  const results = parseBluesky({ posts: [
    post("local", "Weekend events in Lakeville #DakotaCounty"),
    post("notlocal", "South Sioux City news #DakotaCounty"),
    post("tagged", "Weekend events #DakotaCounty #Minnesota"),
  ] }, "DakotaCounty", now);
  assert.equal(results.length, 2);
});

test("Bluesky keeps attached photo thumbnails local and preserves alt text", () => {
  const base = "https://cdn.bsky.app/img/";
  const mime = "/plain/did:plc:example/bafyreia";
  const thumbnail = base + "feed_thumbnail" + mime + "@jpeg";
  const embed = { $type: "app.bsky.embed.images#view", images: [
    { thumb: thumbnail, alt: "Snow over Lakeville" },
    { thumb: "https://other.example/image.png", fullsize: base + "feed_fullsize" + mime + "b@png" },
    { thumb: thumbnail, alt: "Duplicate" },
    { thumb: thumbnail + "?query=1" },
    { thumb: base + "feed_thumbnail" + mime + "c@jpeg" },
  ] };
  const result = parseBluesky({ posts: [
    post("photos", "#Minnesota", { embed }),
    post("media", "#Minnesota", { embed: { $type: "app.bsky.embed.recordWithMedia#view", media: embed } }),
    post("external", "#Minnesota", { embed: { $type: "app.bsky.embed.external#view", external: { thumb: thumbnail } } }),
    post("sensitive", "", {
      record: { text: "#Minnesota", createdAt: "2026-12-09T19:00:00Z", labels: { values: [{ val: "porn" }] } }, embed,
    }),
  ] }, "Minnesota", now);
  assert.equal(result.length, 3);
  assert.deepEqual(result[0].images, [
    { src: "/api/social-image?path=" + encodeURIComponent("/img/feed_thumbnail" + mime + "@jpeg"), alt: "Snow over Lakeville" },
    { src: "/api/social-image?path=" + encodeURIComponent("/img/feed_thumbnail" + mime + "b@png"), alt: "Photo attached to Bluesky post" },
  ]);
  assert.deepEqual(result[1].images, result[0].images);
  assert.equal(result[2].images, undefined);
});
