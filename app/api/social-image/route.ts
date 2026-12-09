import { blueskyImageRequest, maxBlueskyImageBytes, sniffBlueskyImage, blueskyImageSrc } from "../../../lib/bluesky-images.ts";

const cache = new Map<string, { bytes: Uint8Array<ArrayBuffer>; mime: string; expires: number }>();
let cacheBytes = 0;

const error = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
const image = (bytes: Uint8Array<ArrayBuffer>, mime: string) => new Response(bytes, { headers: {
  "Content-Type": mime,
  "Cache-Control": "public, max-age=86400",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
} });

export async function GET(request: Request) {
  const entries = [...new URL(request.url).searchParams];
  if (entries.length !== 1 || entries[0][0] !== "path") return error(400);
  const path = entries[0][1];
  const url = blueskyImageRequest(path);
  if (!url) return error(400);
  const cached = cache.get(path);
  if (cached) {
    if (cached.expires > Date.now()) return image(cached.bytes, cached.mime);
    cache.delete(path);
    cacheBytes -= cached.bytes.length;
  }

  try {
    const signal = AbortSignal.timeout(7500);
    let current = url;
    let response: Response | undefined;
    for (let hop = 0; hop < 3; hop++) {
      response = await fetch(current, {
        credentials: "omit", referrerPolicy: "no-referrer", redirect: "manual",
        headers: { Accept: "image/jpeg,image/png,image/webp" }, signal,
      });
      if (![301, 302, 303, 307, 308].includes(response.status)) break;
      const location = response.headers.get("Location");
      await response.body?.cancel();
      if (!location) return error(502);
      const next = new URL(location, current);
      const allowed = blueskyImageSrc(next.href);
      if (!allowed) return error(502);
      current = next.href;
    }
    if (!response?.ok || !response.body || Number(response.headers.get("Content-Length")) > maxBlueskyImageBytes) {
      await response?.body?.cancel();
      console.warn("Bluesky thumbnail upstream unavailable", response?.status ?? 0);
      return error(502);
    }
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBlueskyImageBytes) {
        await reader.cancel();
        return error(502);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const mime = sniffBlueskyImage(bytes);
    if (!mime) return error(502);
    const prior = cache.get(path);
    if (prior) { cache.delete(path); cacheBytes -= prior.bytes.length; }
    while (cache.size >= 60 || cacheBytes + size > 12_000_000) {
      const key = cache.keys().next().value!;
      cacheBytes -= cache.get(key)!.bytes.length;
      cache.delete(key);
    }
    cache.set(path, { bytes, mime, expires: Date.now() + 3600000 });
    cacheBytes += size;
    return image(bytes, mime);
  } catch (failure) {
    console.warn("Bluesky thumbnail request failed", failure instanceof Error ? failure.name : "unknown");
    return error(502);
  }
}
