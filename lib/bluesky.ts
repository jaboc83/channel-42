import { blueskyImageSrc } from "./bluesky-images.ts";

export const minnesotaTags = ["Minnesota", "TwinCities", "DakotaCounty", "MNwx"] as const;
export type MinnesotaTag = (typeof minnesotaTags)[number];
export const featuredArtist = {
  did: "did:plc:hkxtqxfvk4xh2roqbkebmoiq",
  handle: "pantspants.bsky.social",
  name: "Mr. Joshua",
  href: "https://bsky.app/profile/pantspants.bsky.social",
} as const;

export type SocialImage = { src: string; alt: string };
export type SocialPost = {
  id: string; handle: string; displayName: string; href: string; text: string;
  published: string; tag: MinnesotaTag | "Pants"; images?: SocialImage[];
};
export type SocialFeedState = "live" | "cached" | "unavailable";
export type SocialFeedData = {
  checkedAt: string; posts: SocialPost[];
  tags: { tag: MinnesotaTag; state: SocialFeedState }[];
  artist?: { state: SocialFeedState; posts: SocialPost[] };
};

const isRecord = (x: unknown): x is Record<string, unknown> => Boolean(x && typeof x === "object" && !Array.isArray(x));
const noPublicDisplay = new Set(["!hide", "!warn", "!no-unauthenticated", "porn", "sexual", "nudity", "graphic-media", "gore", "spam"]);
function hidden(labels: unknown) {
  return Array.isArray(labels) && labels.some((label) => isRecord(label) && label.neg !== true &&
    typeof label.val === "string" && noPublicDisplay.has(label.val.toLowerCase()));
}
function explicitTags(record: Record<string, unknown>, body: string) {
  const plain = [...body.matchAll(/(?:^|[^\p{L}\p{N}_])#([\p{L}\p{N}_]+)/gu)].map(([, name]) => name);
  const extra = Array.isArray(record.tags) ? record.tags.filter((name): name is string => typeof name === "string") : [];
  const facets = Array.isArray(record.facets) ? record.facets.flatMap((facet) =>
    isRecord(facet) && Array.isArray(facet.features) ? facet.features.flatMap((feature) =>
      isRecord(feature) && feature.$type === "app.bsky.richtext.facet#tag" && typeof feature.tag === "string" ? [feature.tag] : []) : []) : [];
  return new Set([...plain, ...extra, ...facets].map(name => name.toLowerCase()));
}

function attachedImages(value: unknown): SocialImage[] {
  if (!isRecord(value)) return [];
  const embed = value.$type === "app.bsky.embed.recordWithMedia#view" ? value.media : value;
  if (!isRecord(embed) || embed.$type !== "app.bsky.embed.images#view" || !Array.isArray(embed.images)) return [];
  const seen = new Set<string>();
  return embed.images.slice(0, 4).flatMap((image) => {
    if (!isRecord(image)) return [];
    const src = blueskyImageSrc(image.thumb) ?? blueskyImageSrc(image.fullsize);
    if (!src || seen.has(src)) return [];
    seen.add(src);
    const alt = typeof image.alt === "string" ? image.alt.trim().slice(0, 1000) : "";
    return [{ src, alt: alt || "Photo attached to Bluesky post" }];
  });
}

const localContext = /\b(?:minnesota|mn|twin cities|lakeville|apple valley|burnsville|eagan|hastings|inver grove heights|rosemount|farmington|mendota heights|south st\. paul|west st\. paul|lebanon hills)\b/i;
export function parseBluesky(payload: unknown, tag: MinnesotaTag, now: Date): SocialPost[] {
  if (!isRecord(payload) || !Array.isArray(payload.posts)) throw Error("Invalid Bluesky response");
  return parsePosts(payload.posts, tag, now);
}

export function parseFeaturedArtist(payload: unknown, now: Date): SocialPost[] {
  if (!isRecord(payload) || !Array.isArray(payload.feed)) throw Error("Invalid Bluesky author feed");
  return parsePosts(payload.feed.flatMap(entry =>
    isRecord(entry) && !entry.reason && !entry.reply ? [entry.post] : []), "Pants", now);
}

function parsePosts(items: unknown[], tag: SocialPost["tag"], now: Date): SocialPost[] {
  const isArtist = tag === "Pants";
  return items.flatMap((item): SocialPost[] => {
    if (!isRecord(item) || !isRecord(item.record) || !isRecord(item.author) ||
      hidden(item.labels) || hidden(item.author.labels) || (isRecord(item.record.labels) && hidden(item.record.labels.values))) return [];
    const { record, author, uri } = item;
    const rkey = typeof uri === "string" ? uri.match(/^at:\/\/did:[a-z]+:[^/]+\/app\.bsky\.feed\.post\/([A-Za-z0-9._~-]+)$/)?.[1] : undefined;
    const handle = typeof author.handle === "string" ? author.handle : "";
    const text = typeof record.text === "string" ? record.text.trim() : "";
    const createdAt = typeof record.createdAt === "string" ? Date.parse(record.createdAt) : NaN;
    const images = attachedImages(item.embed);
    if (!rkey || !/^[a-z0-9][a-z0-9.-]*\.[a-z0-9-]+$/i.test(handle) || handle.length > 160 ||
      (!isArtist && !text) || text.length > 1200 || record.reply || !Number.isFinite(createdAt) ||
      createdAt < +now - (isArtist ? 45 : 10) * 86400000 || createdAt > +now + 3600000 ||
      (isArtist
        ? author.did !== featuredArtist.did || !String(uri).startsWith(`at://${featuredArtist.did}/`) || !images.length
        : !explicitTags(record, text).has(tag.toLowerCase())) ||
      (tag === "DakotaCounty" && !localContext.test(text) && !explicitTags(record, text).has("minnesota"))) return [];
    const displayName = typeof author.displayName === "string" ? author.displayName.trim().slice(0, 80) : "";
    return [{ id: String(uri), handle, displayName: displayName || handle, href: `https://bsky.app/profile/${handle}/post/${rkey}`,
      text, tag, published: new Date(createdAt).toISOString(), ...(images.length ? { images } : {}) }];
  }).sort((a,b) => b.published.localeCompare(a.published));
}

export function combineSocial(groups: SocialPost[][], perTag = 4) {
  const seen = new Set<string>();
  const posts: SocialPost[] = [];
  for (const group of groups) {
    let accepted = 0;
    for (const post of group) {
      if (accepted >= perTag) break;
      if (seen.has(post.id)) continue;
      seen.add(post.id);
      posts.push(post);
      accepted++;
    }
  }
  return posts.sort((a,b) => b.published.localeCompare(a.published));
}
