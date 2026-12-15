import { combineSocial, featuredArtist, minnesotaTags, parseBluesky, parseFeaturedArtist, type MinnesotaTag, type SocialFeedData, type SocialFeedState, type SocialPost } from "../../../lib/bluesky";

const timeout = 6500;
const refreshAfter = 5 * 60 * 1000;
const retention = 12 * 60 * 60 * 1000;
const snapshots = new Map<MinnesotaTag, { checked: number; posts: SocialPost[] }>();
let artistSnapshot: { checked: number; posts: SocialPost[] } | undefined;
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

async function fetchArtist(now: Date): Promise<{ state: SocialFeedState; posts: SocialPost[] }> {
  const last = artistSnapshot;
  if (last && +now - last.checked < refreshAfter) return { state: "live", posts: last.posts };
  try {
    const url = new URL("https://api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed");
    url.searchParams.set("actor", featuredArtist.did);
    url.searchParams.set("filter", "posts_with_media");
    url.searchParams.set("limit", "20");
    const response = await fetch(url, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      headers: { Accept: "application/json" }, signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw Error("Bluesky artist feed unavailable");
    const posts = combineSocial([parseFeaturedArtist(await response.json(), now)], 3);
    artistSnapshot = { checked: +now, posts };
    return { state: "live", posts };
  } catch {
    return last && +now - last.checked < retention
      ? { state: "cached", posts: last.posts } : { state: "unavailable", posts: [] };
  }
}

async function loadSocial(): Promise<SocialFeedData> {
  const now = new Date();
  const [results, artist] = await Promise.all([Promise.all(minnesotaTags.map((tag) => fetchTag(tag, now))), fetchArtist(now)]);
  const featuredIds = new Set(artist.posts.map(({ id }) => id));
  return {
    checkedAt: now.toISOString(),
    posts: combineSocial(results.map(({ posts }) => posts.filter(({ id }) => !featuredIds.has(id)))),
    artist,
    tags: results.map(({ tag, state }) => ({ tag, state })),
  };
}
export async function GET() {
  if (!pending) pending = loadSocial().finally(() => { pending = undefined; });
  const data = await pending;
  return Response.json(data, { headers: {
    "Cache-Control": data.artist?.state === "live" && data.tags.every(({ state }) => state === "live") ? "public, max-age=0, s-maxage=300" : "no-store",
  } });
}
