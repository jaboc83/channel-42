"use client";

import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";
import { minnesotaTags, type SocialFeedData } from "../lib/bluesky";

const timestamp = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" });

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

  return <section className="social-view" aria-label="Minnesota Bluesky posts">
    <div className="section-title"><div><p className="eyebrow">On Bluesky</p><h2>Minnesota on Bluesky</h2><p>Recent public posts from Minnesota, the Twin Cities and Dakota County.</p></div></div>
    <ul className="social-tags" aria-label="Tracked hashtags">{minnesotaTags.map((tag) => <li key={tag}>#{tag}</li>)}</ul>
    <div className="social-toolbar">
      <span role="status">{loading ? "Checking Bluesky…" : failed ? "Bluesky could not be refreshed." : hasPartial ? "Some hashtags couldn’t be refreshed." : `${data?.posts.length ?? 0} recent posts`}</span>
      <button type="button" className="icon-button" disabled={loading} onClick={() => { setLoading(true); setAttempt(attempt + 1); }}><RotateCw size={16} aria-hidden="true" /> Refresh posts</button>
    </div>
    {!data?.posts.length && !loading && <p className="empty">{failed || hasPartial ? "No posts are available right now." : "No recent posts matched these hashtags."}</p>}
    <div className="story-list">{data?.posts.map((post) => <article className="story social-card" key={post.id}>
      <header><div><strong>{post.displayName}</strong> <span>@{post.handle}</span></div><span className="social-tag">#{post.tag}</span></header>
      <p className="post-text">{post.text}</p>
      <footer><time dateTime={post.published}>{timestamp.format(new Date(post.published))} CT</time> <span aria-hidden="true">·</span> <a href={post.href} target="_blank" rel="noreferrer">View on Bluesky</a></footer>
    </article>)}</div>
  </section>;
}
