"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { pagesMode } from "../lib/pages-mode";
import { featuredArtist, minnesotaTags } from "../lib/bluesky";
import { northfieldFoodSource } from "../lib/food";
import { shopsEditorialSources } from "../lib/shops";
import type { Brief, FeedStatus } from "../lib/feed-model";
import { calendarSources, extraLinks, newsSources, patchLinks } from "../lib/sources";
import { exploreChecked, exploreSources } from "../lib/explore";
import "./source-directory-dialog.css";

const feedStatus: Record<FeedStatus["state"], string> = {
  live: pagesMode ? "Included at last build" : "Connected",
  cached: "Showing cached data",
  unavailable: "Temporarily unavailable",
};

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

export default function SourceDirectoryDialog({ brief }: { brief?: Brief }) {
  const trigger = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const statusById = new Map(brief?.sources.map(item => [item.id, item.state]));
  const northfieldFoodStatus = statusById.get(northfieldFoodSource.id);
  const baseSourceIds = new Set([...newsSources, ...calendarSources, northfieldFoodSource].map(source => source.id));
  const scheduleSources = brief?.sources.filter(source => !baseSourceIds.has(source.id)) ?? [];

  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const panel = dialog.current;
    if (panel && !panel.open) {
      panel.scrollTop = 0;
      panel.showModal();
    }
  }

  return <>
    <a href="#sources" ref={trigger} aria-haspopup="dialog" aria-controls="sources" onClick={open}>Sources</a>
    <dialog id="sources" className="source-dialog" ref={dialog} aria-labelledby="source-dialog-title"
      onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <div className="source-dialog-bar">
        <h2 id="source-dialog-title">Source directory</h2>
        <button type="button" className="icon-button" onClick={() => dialog.current?.close()}>Close</button>
      </div>
      <div className="source-dialog-body">
        <p className="source-dialog-intro">Headlines and event titles link to original publications and calendars. Food cards cite their reporting, restaurant announcements, or reviews.</p>
        <section className="directory">
          <h3>Local Patch editions</h3>
          <p>Direct links to Patch’s news and event pages. Patch stories aren’t copied into this feed.</p>
          <ul>{patchLinks.map(source => <li key={source.name}>
            <SourceLink href={source.url}>{source.name}</SourceLink>
            <SourceLink href={source.calendar}>Calendar</SourceLink>
          </li>)}</ul>
        </section>
        <section className="directory">
          <h3>Headline &amp; calendar sources</h3>
          <ul>{[...newsSources, ...calendarSources].map(source => {
            const status = statusById.get(source.id);
            return <li key={source.id}>
              <SourceLink href={source.homepage}>{source.name}</SourceLink>
              <span>{status ? feedStatus[status] : source.area}</span>
            </li>;
          })}</ul>
        </section>
        {!!scheduleSources.length && <section className="directory">
          <h3>Sports, orchestra &amp; community events</h3>
          <ul>{scheduleSources.map(source => <li key={source.id}>
            <SourceLink href={source.homepage}>{source.name}</SourceLink>
            <span>{source.coverage === "verified-list" ? "Selected verified dates" : feedStatus[source.state]}</span>
          </li>)}</ul>
        </section>}
        <section className="directory">
          <h3>Food &amp; independent shops</h3>
          <p>Shops checks South Metro Scoop and KYMN feeds automatically. City, chamber and local reporting leads below are reviewed separately, not pulled live. Cards link to their sources.</p>
          <ul><li>
            <SourceLink href={northfieldFoodSource.homepage}>{northfieldFoodSource.name} · Northfield</SourceLink>
            <span>{northfieldFoodStatus ? feedStatus[northfieldFoodStatus] : "Restaurant and shop coverage"}</span>
          </li>{shopsEditorialSources.map(source => <li key={source.href}><SourceLink href={source.href}>{source.name}</SourceLink><span>Reviewed periodically</span></li>)}</ul>
        </section>
        <section className="directory">
          <h3>Explore</h3>
          <p>Curated from official organizations, not pulled from a live feed. Last checked <time dateTime={exploreChecked}>{exploreChecked}</time>.</p>
          <ul>{exploreSources.map(source => <li key={source.href}><SourceLink href={source.href}>{source.label}</SourceLink></li>)}</ul>
        </section>
        <section className="directory">
          <h3>More local calendars &amp; updates</h3>
          <ul>{extraLinks.map(source => <li key={source.name}><SourceLink href={source.url}>{source.name}</SourceLink></li>)}</ul>
        </section>
        {!pagesMode && <section className="directory">
          <h3>Bluesky</h3>
          <ul>{minnesotaTags.map(tag => <li key={tag}><SourceLink href={`https://bsky.app/hashtag/${tag}`}>#{tag}</SourceLink></li>)}
            <li><SourceLink href={featuredArtist.href}>Mr. Joshua (Pants) · illustrated posts</SourceLink></li></ul>
        </section>}
      </div>
    </dialog>
  </>;
}
