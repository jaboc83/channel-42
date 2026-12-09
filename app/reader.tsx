"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { centralDay, centralZone, headlineLookbackDays, type Brief, type CalendarEvent, type Headline } from "../lib/feed-model";
import { calendarSources, extraLinks, metroEventLabel, newsSources, patchLinks, type Topic } from "../lib/sources";
import { foodFragment } from "../lib/food";
import FoodView from "./food-view";
import SocialFeed from "./social-feed";
import Representatives, { representativesFragment } from "./representatives";

type View = Topic | "food" | "events" | "social" | "sources" | "representatives";
const views: { id: View; label: string }[] = [
  { id: "local", label: "Local" }, { id: "food", label: "Food" }, { id: "events", label: "Events" },
  { id: "state", label: "Minnesota" },
  { id: "civic", label: "Lakeville civic" }, { id: "representatives", label: "Representatives" },
  { id: "outdoors", label: "Outdoors" },
  { id: "culture", label: "Arts & culture" }, { id: "social", label: "Bluesky" }, { id: "sources", label: "Sources" },
];
const descriptions: Record<Topic, { title: string; copy: string }> = {
  local: { title: "Lakeville & nearby", copy: "Lakeville civic news, plus events and restaurant or shop openings and closings around the south metro." },
  state: { title: "Across Minnesota", copy: "MinnPost reporting on state government and Greater Minnesota, separate from the south-metro headlines." },
  civic: { title: "Lakeville civic news", copy: "City decisions, development, public services and local government in Lakeville." },
  outdoors: { title: "Outdoors & conservation", copy: "Minnesota parks, habitats, wildlife and the stories behind them." },
  culture: { title: "Arts & culture", copy: "Community life and creative work around the Twin Cities." },
};
const headlineDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: centralZone });
const checkedFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: centralZone });
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const readKey = "moening-news-read-v1";
const isRepresentativesFragment = (hash: string) => hash === representativesFragment || hash.startsWith(representativesFragment + "-");
const dateFromDay = (day: string) => new Date(day + "T12:00:00Z");
const iso = (value: Date) => value.toISOString().slice(0, 10);
const monthAt = (day: string, delta = 0) => {
  const date = dateFromDay(day);
  return iso(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1)));
};

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}
function Story({ headline, isRead, toggle }: { headline: Headline; isRead: boolean; toggle: () => void }) {
  return <article className={isRead ? "story is-read" : "story"}>
    <div className="story-copy">
      <p className="source-line"><span>{headline.source}</span><span className="dot-separator" aria-hidden="true" />{headline.area}</p>
      <h3><ExternalLink href={headline.url}>{headline.title}</ExternalLink></h3>
      <time dateTime={headline.date}>{headlineDate.format(new Date(headline.date))}</time>
    </div>
    <button type="button" className="text-button mark-button" aria-pressed={isRead} aria-label={`${isRead ? "Mark unread" : "Mark read"}: ${headline.title}`} onClick={toggle}>
      <Check size={16} aria-hidden="true" /><span>{isRead ? "Read" : "Mark read"}</span>
    </button>
  </article>;
}
function EventList({ events }: { events: CalendarEvent[] }) {
  const groups = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const entries = groups.get(event.day) ?? [];
    entries.push(event);
    groups.set(event.day, entries);
  }
  return <div className="agenda">{[...groups].map(([day, entries]) => <section className="event-day" key={day}>
    <h3><time dateTime={day}>{longDate.format(dateFromDay(day))}</time></h3>
    {entries.map((event) => {
      const metroLabel = metroEventLabel(event.area);
      return <article className="event-row" key={event.id}>
      <strong className="event-time">{event.time ?? "See details"}</strong>
      <div><div className="event-heading">
        <h4><ExternalLink href={event.url}>{event.title}</ExternalLink></h4>
        {metroLabel && <span className="event-metro-tag" title={event.area} aria-label={event.area}>{metroLabel}</span>}
      </div>
      <p>{event.venue || event.area} <span aria-hidden="true">·</span> {event.source}</p></div>
    </article>;
    })}
  </section>)}</div>;
}
function Calendar({ events, today }: { events: CalendarEvent[]; today: string }) {
  const [month, setMonth] = useState(() => monthAt(today));
  const [day, setDay] = useState("");
  const [group, setGroup] = useState("all");
  const start = dateFromDay(month), end = monthAt(month, 1);
  const filtered = useMemo(() => events.filter(event => group === "all" || event.kind === group), [events, group]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const event of filtered) map.set(event.day, (map.get(event.day) ?? 0) + 1);
    return map;
  }, [filtered]);
  const days = new Date(dateFromDay(end).getTime() - 86400000).getUTCDate();
  const agenda = filtered.filter(event => day ? event.day === day : event.day >= month && event.day < end);
  const jump = (delta: number) => { setMonth(monthAt(month, delta)); setDay(""); };
  return <>
    <div className="section-title"><div><p className="eyebrow">Make a plan</p><h2>Events calendar</h2><p>South metro events, library programs, and Lakeville civic dates. MPLS and STP mark events in Minneapolis and St. Paul. Times are Central.</p></div>
      <label className="select-label">Event type<select value={group} onChange={(e) => { setGroup(e.target.value); setDay(""); }}><option value="all">All events</option><option value="library">Library programs</option><option value="civic">Lakeville civic meetings</option><option value="community">Community events</option></select></label>
    </div>
    <div className="calendar">
      <div className="calendar-head">
        <button type="button" className="icon-button" aria-label="Previous month" disabled={month <= monthAt(today)} onClick={() => jump(-1)}><ChevronLeft size={20} /></button>
        <h3>{monthFormat.format(start)}</h3>
        <button type="button" className="icon-button" aria-label="Next month" disabled={month >= monthAt(today, 2)} onClick={() => jump(1)}><ChevronRight size={20} /></button>
      </div>
      <div className="month-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(label => <span className="weekday" key={label}>{label}</span>)}
        {Array.from({ length: start.getUTCDay() }, (_, i) => <span key={`blank-${i}`} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, i) => {
          const cell = `${month.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`;
          const count = counts.get(cell) ?? 0;
          return <button key={cell} type="button" className="day-cell" disabled={cell < today} aria-current={cell === today ? "date" : undefined} aria-pressed={day === cell}
            aria-label={`${longDate.format(dateFromDay(cell))}, ${count} ${count === 1 ? "event" : "events"}`}
            onClick={() => setDay(day === cell ? "" : cell)}>
            <span>{i + 1}</span>{count > 0 && <small>{count}</small>}
          </button>;
        })}
      </div>
    </div>
    <p className="calendar-links"><ExternalLink href="https://www.lakevillemn.gov/Calendar.aspx">Lakeville city calendar</ExternalLink> <span aria-hidden="true">·</span> <ExternalLink href="https://dakotacountymn.gov/parks/programs-events">Dakota County Parks programs</ExternalLink></p>
    <div className="agenda-title"><h3>{day ? longDate.format(dateFromDay(day)) : "Upcoming this month"}</h3>{day && <button className="text-button" type="button" onClick={() => setDay("")}>Show whole month</button>}</div>
    {!agenda.length ? <p className="empty">No events from these sources for this selection.</p> : <EventList events={agenda} />}
  </>;
}
function SourceDirectory({ brief }: { brief?: Brief }) {
  return <div>
    <div className="section-title"><div><p className="eyebrow">Go to the source</p><h2>Source directory</h2><p>Headlines and event titles link to original publications and calendars.</p></div></div>
    <section className="directory"><h3>Local Patch editions</h3><p>Direct links to Patch’s news and event pages. Patch stories aren’t copied into this feed.</p>
      <ul>{patchLinks.map(source => <li key={source.name}><ExternalLink href={source.url}>{source.name}</ExternalLink><ExternalLink href={source.calendar}>Calendar</ExternalLink></li>)}</ul>
    </section>
    <section className="directory"><h3>Headline & calendar sources</h3>
      <ul>{[...newsSources, ...calendarSources].map(source => {
        const state = brief?.sources.find(item => item.id === source.id)?.state;
        return <li key={source.id}><ExternalLink href={source.homepage}>{source.name}</ExternalLink><span>{state === "live" ? "Connected" : state === "cached" ? "Showing cached data" : state === "unavailable" ? "Temporarily unavailable" : source.area}</span></li>;
      })}</ul>
    </section>
    <section className="directory"><h3>More local calendars & updates</h3><ul>{extraLinks.map(source => <li key={source.name}><ExternalLink href={source.url}>{source.name}</ExternalLink></li>)}</ul></section>
  </div>;
}

export default function Reader({ initialBrief }: { initialBrief: Brief }) {
  const [view, setView] = useState<View>("local");
  const [brief, setBrief] = useState<Brief>(initialBrief);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showRead, setShowRead] = useState(false);
  const [read, setRead] = useState<Set<string>>(() => new Set());
  const [source, setSource] = useState("all");
  const [limit, setLimit] = useState(20);

  const loadBrief = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch("/api/brief", { credentials: "omit", referrerPolicy: "no-referrer", signal });
      if (!response.ok) throw Error("Unable to load");
      const result: Brief = await response.json();
      if (!Array.isArray(result.headlines) || !Array.isArray(result.events) || !Array.isArray(result.sources)) throw Error("Invalid response");
      if (!signal?.aborted) setBrief(result);
    } catch {
      if (!signal?.aborted) setFailed(true);
    } finally { if (!signal?.aborted) setLoading(false); }
  }, []);
  useEffect(() => {
    const selectFromFragment = () => {
      const hash = window.location.hash;
      if (isRepresentativesFragment(hash)) setView("representatives");
      else if (hash === foodFragment) setView("food");
    };
    window.addEventListener("hashchange", selectFromFragment);
    const storage = window.setTimeout(() => {
      selectFromFragment();
      try {
        const values: unknown = JSON.parse(localStorage.getItem(readKey) ?? "[]");
        if (Array.isArray(values)) setRead(new Set(values.filter((item): item is string => typeof item === "string").slice(-1000)));
      } catch { /* Reading still works without storage. */ }
    }, 0);
    return () => {
      window.clearTimeout(storage);
      window.removeEventListener("hashchange", selectFromFragment);
    };
  }, []);
  const toggle = (id: string) => {
    const next = new Set(read);
    if (next.has(id)) next.delete(id); else next.add(id);
    setRead(next);
    try { localStorage.setItem(readKey, JSON.stringify([...next].slice(-1000))); } catch { /* Storage is optional. */ }
  };
  const choose = (id: View) => {
    if (id === "food" || id === "representatives" || window.location.hash === foodFragment || isRepresentativesFragment(window.location.hash)) {
      const suffix = id === "representatives" ? representativesFragment : id === "food" ? foodFragment : "";
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + suffix);
    }
    setView(id); setSource("all"); setLimit(20);
  };
  const candidates = brief?.headlines.filter(item => item.topics.some(topic => topic === view)) ?? [];
  const choices = [...new Set(candidates.map(item => item.source))].sort();
  const matching = candidates.filter(item => source === "all" || item.source === source);
  const hidden = matching.filter(item => read.has(item.id)).length;
  const visible = matching.filter(item => showRead || !read.has(item.id));
  const today = centralDay(brief ? new Date(brief.checkedAt) : new Date());
  const unavailable = brief?.sources.filter(item => item.state !== "live").length ?? 0;
  const headlineView = view !== "food" && view !== "events" && view !== "social" && view !== "sources" && view !== "representatives" ? descriptions[view] : undefined;
  return <>
    <a href="#content" className="skip-link">Skip to content</a>
    <header>
      <div className="wrap masthead">
        <img className="masthead-mark" src="/favicon.svg?v=station-flag" width={56} height={56} alt="" />
        <div className="identity"><p className="eyebrow">Your local signal</p><h1>Channel 42</h1></div>
        <div className="masthead-actions">{view !== "social" && view !== "representatives" && <button type="button" className="icon-button refresh" disabled={loading} onClick={() => void loadBrief()} aria-label="Refresh feeds"><RotateCw size={17} className={loading ? "spinning" : ""} /><span>Refresh</span></button>}</div>
      </div>
      <nav className="wrap navigation" aria-label="Sections">
        {views.map(item => <button key={item.id} type="button" aria-current={view === item.id ? "page" : undefined} onClick={() => choose(item.id)}>
          {item.id === "events" && <CalendarDays size={15} aria-hidden="true" />}{item.label}
        </button>)}
      </nav>
    </header>
    <main className="wrap" id="content">
      {view !== "social" && view !== "representatives" && <div className="status-bar" role="status">
        {loading ? "Checking feeds…" : failed ? "Couldn’t refresh the feeds. Use Refresh to try again." : brief ? `Checked at ${checkedFormat.format(new Date(brief.checkedAt))} Central` : ""}
        {!loading && unavailable > 0 && <button className="text-button" type="button" onClick={() => choose("sources")}>{unavailable} {unavailable === 1 ? "source needs" : "sources need"} a retry</button>}
      </div>}
      {headlineView && <>
        <div className="section-title"><div><p className="eyebrow">{view === "state" ? "Statewide news" : "The local brief"}</p><h2>{headlineView.title}</h2><p>{headlineView.copy}</p></div>
          {choices.length > 1 && <label className="select-label">Source<select value={source} onChange={event => { setSource(event.target.value); setLimit(20); }}><option value="all">All sources</option>{choices.map(choice => <option key={choice}>{choice}</option>)}</select></label>}
        </div>
        <div className="story-toolbar"><span>{brief ? `${visible.length} ${visible.length === 1 ? "headline" : "headlines"} · past ${headlineLookbackDays} days` : "Headlines"}</span>
          <label><input type="checkbox" checked={showRead} onChange={event => setShowRead(event.target.checked)} /> Show read{hidden ? ` (${hidden})` : ""}</label>
        </div>
        {!visible.length && <p className="empty">{loading && !brief ? "Loading headlines…" : failed && !brief ? "No feed data loaded yet." : hidden ? "You’re caught up here." : "No recent headlines in this view."}</p>}
        <div className="story-list">{visible.slice(0, limit).map(headline => <Story key={headline.id} headline={headline} isRead={read.has(headline.id)} toggle={() => toggle(headline.id)} />)}</div>
        {visible.length > limit && <button type="button" className="show-more" onClick={() => setLimit(limit + 20)}>Show more headlines</button>}
        {view === "local" && <aside className="patch-strip"><h3>Local Patch editions</h3><p>{patchLinks.slice(0, 4).map(item => <ExternalLink key={item.url} href={item.url}>{item.name}</ExternalLink>)}</p></aside>}
      </>}
      {view === "food" && <FoodView entries={brief?.food ?? []} />}
      {view === "events" && <Calendar events={brief?.events ?? []} today={today} />}
      {view === "social" && <SocialFeed />}
      {view === "representatives" && <Representatives />}
      {view === "sources" && <SourceDirectory brief={brief} />}
    </main>
    <footer className="wrap">Read history stays on this device. No account or analytics.</footer>
  </>;
}
