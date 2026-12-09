import { combineSocial, minnesotaTags, parseBluesky, type MinnesotaTag, type SocialFeedData, type SocialPost } from "../../../lib/bluesky";

const timeout = 6500;
const refreshAfter = 5 * 60 * 1000;
const retention = 12 * 60 * 60 * 1000;
const snapshots = new Map<MinnesotaTag, { checked: number; posts: SocialPost[] }>();
let pending: Promise<SocialFeedData> | undefined;

async function fetchTag(tag: MinnesotaTag, now: Date) {
  const last = snapshots.get(tag);
  const report = (state: SocialFeedData["tags"][number]["state"], posts: SocialPost[]) => ({ tag, state, posts });
  if (last && +now - last.checked < refreshAfter) return report("live", last.posts);
  try {
    const url = new URL("https://api.bsky.app/xrpc/app.bsky.feed.searchPosts");
    url.searchParams.set("q", `#${tag}`);
    url.searchParams.set("tag", tag.toLowerCase());
    url.searchParams.set("limit", "25");
    url.searchParams.set("sort", "latest");
    const response = await fetch(url, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      headers: { Accept: "application/json" }, signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw Error("Bluesky unavailable");
    const posts = parseBluesky(await response.json(), tag, now);
    snapshots.set(tag, { checked: +now, posts });
    return report("live", posts);
  } catch {
    return last && +now - last.checked < retention ? report("cached", last.posts) : report("unavailable", []);
  }
}

async function loadSocial(): Promise<SocialFeedData> {
  const now = new Date();
  const results = await Promise.all(minnesotaTags.map((tag) => fetchTag(tag, now)));
  return {
    checkedAt: now.toISOString(),
    posts: combineSocial(results.map(({ posts }) => posts)),
    tags: results.map(({ tag, state }) => ({ tag, state })),
  };
}
export async function GET() {
  if (!pending) pending = loadSocial().finally(() => { pending = undefined; });
  const data = await pending;
  return Response.json(data, { headers: {
    "Cache-Control": data.tags.every(({ state }) => state === "live") ? "public, max-age=0, s-maxage=300" : "no-store",
  } });
}
