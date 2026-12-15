"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { isLocalBlueskyImageSrc, maxBlueskyImageBytes } from "../lib/bluesky-images";
import { featuredArtist, minnesotaTags, type SocialFeedData, type SocialImage, type SocialPost } from "../lib/bluesky";

const timestamp = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" });

function SocialPhoto({ image, postHref }: { image: SocialImage; postHref: string }) {
  const tile = useRef<HTMLAnchorElement>(null);
  const [data, setData] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isLocalBlueskyImageSrc(image.src)) { setFailed(true); return; }
    const controller = new AbortController();
    let fileReader: FileReader | undefined;
    const load = async () => {
      try {
        const response = await fetch(image.src, {
          credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal,
        });
        if (!response.ok || !/^image\/(jpeg|png|webp)$/.test(response.headers.get("Content-Type") ?? "")) throw Error();
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        if (blob.size > maxBlueskyImageBytes) throw Error();
        fileReader = new FileReader();
        fileReader.onload = () => {
          if (!controller.signal.aborted && typeof fileReader?.result === "string") setData(fileReader.result);
        };
        fileReader.onerror = () => { if (!controller.signal.aborted) setFailed(true); };
        fileReader.readAsDataURL(blob);
      } catch { if (!controller.signal.aborted) setFailed(true); }
    };
    if (typeof IntersectionObserver === "undefined" || !tile.current) {
      void load();
      return () => { controller.abort(); fileReader?.abort(); };
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void load();
    }, { rootMargin: "200px" });
    observer.observe(tile.current);
    return () => { observer.disconnect(); controller.abort(); fileReader?.abort(); };
  }, [image.src]);

  return <a ref={tile} href={postHref} target="_blank" rel="noreferrer" aria-label={`Open on Bluesky: ${image.alt}`}>
    {data && !failed ? <img src={data} alt={image.alt} decoding="async" onError={() => setFailed(true)} />
      : <span>{failed ? "View photo on Bluesky" : "Loading photo…"}</span>}
  </a>;
}

function PostCard({ post }: { post: SocialPost }) {
  return <article className="story social-card">
      <header><div><strong>{post.displayName}</strong> <span>@{post.handle}</span></div><span className="social-tag">{post.tag === "Pants" ? "Pants" : `#${post.tag}`}</span></header>
      {post.text && <p className="post-text">{post.text}</p>}
      {Boolean(post.images?.length) && <div className={`social-photos${post.images?.length === 1 ? " social-photos-single" : ""}`}>
        {post.images?.map((image) => <SocialPhoto key={image.src} image={image} postHref={post.href} />)}
      </div>}
      <footer><time dateTime={post.published}>{timestamp.format(new Date(post.published))} CT</time> <span aria-hidden="true">·</span> <a href={post.href} target="_blank" rel="noreferrer">View on Bluesky</a></footer>
    </article>;
}

export default function SocialFeed() {
  const [data, setData] = useState<SocialFeedData>();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/social", { credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw Error("Unable to load Bluesky");
        const next: SocialFeedData = await response.json();
        if (!Array.isArray(next.posts) || !Array.isArray(next.tags)) throw Error("Invalid response");
        if (!controller.signal.aborted) { setData(next); setFailed(false); }
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);
  const hasPartial = data?.tags.some(({ state }) => state !== "live");

  return <section className="social-view" aria-label="Bluesky posts">
    <div className="section-title"><div><h2>Bluesky</h2><p>Minnesota chatter and a few drawings from Pants.</p></div></div>
    <div className="social-toolbar">
      <span role="status">{loading ? "Checking Bluesky…" : failed ? "Bluesky could not be refreshed." : hasPartial ? "Some hashtags couldn’t be refreshed." : `${(data?.posts.length ?? 0) + (data?.artist?.posts.length ?? 0)} recent posts`}</span>
      <button type="button" className="icon-button" disabled={loading} onClick={() => { setLoading(true); setAttempt(attempt + 1); }}><RotateCw size={16} aria-hidden="true" /> Refresh posts</button>
    </div>
    <section aria-labelledby="pants-heading">
      <div className="section-title"><div><h3 id="pants-heading">Pants comics &amp; drawings</h3>
        <p>Recent image posts by <a href={featuredArtist.href} target="_blank" rel="noreferrer">{featuredArtist.name}</a>.</p></div></div>
      {data?.artist?.state === "cached" && <p className="empty">Showing the last available drawings.</p>}
      {!loading && !data?.artist?.posts.length && <p className="empty">{failed || data?.artist?.state !== "live"
        ? "Drawings couldn’t be refreshed." : "No recent drawings."} <a href={featuredArtist.href + "/media"} target="_blank" rel="noreferrer">Browse on Bluesky</a>.</p>}
      <div className="story-list">{data?.artist?.posts.map(post => <PostCard key={post.id} post={post} />)}</div>
    </section>
    <section aria-labelledby="minnesota-bluesky-heading">
      <div className="section-title"><div><h3 id="minnesota-bluesky-heading">Minnesota on Bluesky</h3></div></div>
      <ul className="social-tags" aria-label="Tracked hashtags">{minnesotaTags.map(tag => <li key={tag}>#{tag}</li>)}</ul>
      {!data?.posts.length && !loading && <p className="empty">{failed || hasPartial ? "No posts are available right now." : "No recent posts matched these hashtags."}</p>}
      <div className="story-list">{data?.posts.map(post => <PostCard key={post.id} post={post} />)}</div>
    </section>
  </section>;
}
