const cdn = "https://cdn.bsky.app";
export const maxBlueskyImageBytes = 1_500_000;

export function blueskyThumbnailPath(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length > 768 || !raw.startsWith(cdn + "/img/")) return;
  const match = raw.slice(cdn.length).match(
    /^\/img\/(?:feed_thumbnail|feed_fullsize)\/plain\/(did:(?:plc|web):[A-Za-z0-9.:-]+)\/(b[a-z2-7]+)(?:@(jpeg|png|webp))?$/,
  );
  if (!match) return;
  return `/img/feed_thumbnail/plain/${match[1]}/${match[2]}@${match[3] ?? "jpeg"}`;
}

export function blueskyImageRequest(path: string): string | undefined {
  const url = cdn + path;
  return blueskyThumbnailPath(url) === path ? url : undefined;
}

export function blueskyImageSrc(raw: unknown): string | undefined {
  const path = blueskyThumbnailPath(raw);
  return path ? "/api/social-image?path=" + encodeURIComponent(path) : undefined;
}

export function isLocalBlueskyImageSrc(src: string): boolean {
  const prefix = "/api/social-image?path=";
  if (!src.startsWith(prefix)) return false;
  try {
    const url = blueskyImageRequest(decodeURIComponent(src.slice(prefix.length)));
    return url !== undefined && blueskyImageSrc(url) === src;
  } catch {
    return false;
  }
}

export function sniffBlueskyImage(bytes: Uint8Array): string | undefined {
  if ([255, 216, 255].every((byte, i) => bytes[i] === byte)) return "image/jpeg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => bytes[i] === byte)) return "image/png";
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
}
