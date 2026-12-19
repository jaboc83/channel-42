"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Menu, RotateCw, X } from "lucide-react";
import { combineHeadlines, centralDay, centralZone, headlineLookbackDays, type Brief, type CalendarEvent, type Headline } from "../lib/feed-model";
import { metroEventLabel } from "../lib/sources";
import { eventEndLabel, eventGoogleCalendarUrl } from "../lib/event-calendar-link";
import { defaultLocalTopics, localTopicFor, localTopicLabels, localTopicOrder, matchesLocalTopics, readLocalTopicPrefs, type LocalTopic, type LocalTopicFilter, type LocalTopics } from "../lib/local-topics";
import { eventWindowEnd, isInsideEventRange, matchesEventType } from "../lib/featured-calendar";
import { collectFood, foodFragment } from "../lib/food";
import FoodView from "./food-view";
import ShopsView from "./shops-view";
import { collectShops, shopsFragment } from "../lib/shops";
import SourceDirectoryDialog from "./source-directory-dialog";
import SocialFeed from "./social-feed";
import SocialLinks from "./social-links";
import { pagesMode, publicAsset } from "../lib/pages-mode";
import Representatives, { representativesFragment } from "./representatives";
import GovernmentView from "./government-view";
import ExploreView from "./explore-view";
import BackToTop from "./back-to-top";
import { exploreFragment, historyCalendarLink } from "../lib/explore";
import { governmentFragment, governmentTarget } from "../lib/government-navigation";

type View = "local" | "food" | "shops" | "events" | "explore" | "state" | "social" | "representatives" | "government";
const views: { id: View; label: string }[] = [
  { id: "local", label: "Local" }, { id: "food", label: "Food" }, { id: "shops", label: "Shops" }, { id: "events", label: "Events" }, { id: "explore", label: "Explore" },
  { id: "state", label: "Minnesota" }, { id: "representatives", label: "Representatives" }, { id: "government", label: "Government" },
  { id: "social", label: "Bluesky" },
];
const descriptions = {
  local: { title: "Lakeville & nearby", copy: "Lakeville and south-metro news, with filters for civic news, outdoors, and arts and culture." },
  state: { title: "Across Minnesota", copy: "MinnPost and MPR News reporting on Minnesota, separate from the local brief." },
};
const headlineDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: centralZone });
const checkedFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: centralZone });
const snapshotFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: centralZone });
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const eventsFragment = "#events";
const readKey = "moening-news-read-v1";
const localTopicKey = "channel-42-local-topics-v1";
const isRepresentativesFragment = (hash: string) => hash === representativesFragment || hash.startsWith(representativesFragment + "-");
const isExploreFragment = (hash: string) => hash === exploreFragment || hash.startsWith(exploreFragment + "-");
const dateFromDay = (day: string) => new Date(day + "T12:00:00Z");
const iso = (value: Date) => value.toISOString().slice(0, 10);
const monthAt = (day: string, delta = 0) => {
  const date = dateFromDay(day);
  return iso(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1)));
};

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}
function Story({ headline, isRead, toggle, category }: { headline: Headline; isRead: boolean; toggle: () => void; category?: LocalTopic }) {
  return <article className={isRead ? "story is-read" : "story"}>
    <div className="story-copy">
      <p className="source-line"><span>{headline.source}</span><span className="dot-separator" aria-hidden="true" />{headline.area}{category && <span className="headline-topic" data-local-topic={category}>{localTopicLabels[category]}</span>}</p>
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
      const locationLabel = event.area === "Northfield" ? "Northfield" : metroEventLabel(event.area);
      const calendarUrl = eventGoogleCalendarUrl(event);
      const endLabel = eventEndLabel(event);
      return <article className="event-row" key={event.id}>
      <strong className="event-time">{event.time ?? "See details"}{endLabel && <span className="event-end-time">to {endLabel}</span>}</strong>
      <div><div className="event-heading">
        <h4><ExternalLink href={event.url}>{event.title}</ExternalLink></h4>
        {locationLabel && <span className="event-tag" data-tag={locationLabel} title={event.area} aria-label={event.area}>{locationLabel}</span>}
        {event.kind === "opening" && <span className="event-tag" data-tag="opening">Planned opening</span>}
        {event.kind === "history" && <span className="event-tag" data-tag="history">Local history</span>}
        {event.kind === "market" && <span className="event-tag" data-tag="market">Farmers market</span>}
      </div>
      <p>{event.venue || event.area} <span aria-hidden="true">·</span> {event.source}</p></div>
      {calendarUrl && <a className="icon-button event-calendar-add" href={calendarUrl} target="_blank" rel="noreferrer"
        title="Add to Google Calendar" aria-label={`Add ${event.title} to Google Calendar`}>
        <CalendarPlus size={18} aria-hidden="true" />
      </a>}
    </article>;
    })}
  </section>)}</div>;
}
function Calendar({ events, today }: { events: CalendarEvent[]; today: string }) {
  const [month, setMonth] = useState(() => monthAt(today));
  const [day, setDay] = useState("");
  const [group, setGroup] = useState("all");
  const [from, setFrom] = useState("");
  const [through, setThrough] = useState("");
  const start = dateFromDay(month), end = monthAt(month, 1);
  const until = eventWindowEnd(today);
  const hasRange = Boolean(from || through);
  const validCalendarDay = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today && date <= until;
  const outOfBounds = Boolean((from && !validCalendarDay(from)) || (through && !validCalendarDay(through)));
  const reversed = Boolean(from && through && from > through);
  const invalidRange = outOfBounds || reversed;
  const filtered = useMemo(() => invalidRange ? [] : events.filter(event =>
    matchesEventType(event, group) && isInsideEventRange(event.day, from, through)
  ), [events, group, from, through, invalidRange]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const event of filtered) map.set(event.day, (map.get(event.day) ?? 0) + 1);
    return map;
  }, [filtered]);
  const days = new Date(dateFromDay(end).getTime() - 86400000).getUTCDate();
  const agenda = filtered.filter(event => day ? event.day === day : hasRange || (event.day >= month && event.day < end));
  const jump = (delta: number) => { setMonth(monthAt(month, delta)); setDay(""); };
  return <section id="events" aria-labelledby="events-title">
    <div className="section-title"><div><p className="eyebrow">Make a plan</p><h2 id="events-title">Events calendar</h2>
      <p>Local events, home games, selected Minnesota Orchestra performances, historical society programs, farmers markets, and planned restaurant openings. MPLS and STP mark Minneapolis and St. Paul. Times are Central.</p>
    </div></div>
    <div className="event-filters">
      <label className="select-label">Event type<select value={group} onChange={(e) => { setGroup(e.target.value); setDay(""); }}>
        <option value="all">All events</option>
        <option value="community">Community events</option>
        <option value="library">Library programs</option>
        <option value="history">Local history</option>
        <option value="civic">Lakeville civic meetings</option>
        <option value="sports">Sports</option>
        <option value="music">Orchestra</option>
        <option value="food">Food events</option>
        <option value="opening">Restaurant openings</option>
        <option value="market">Farmers markets</option>
      </select></label>
      <label className="select-label">Start date<input type="date" min={today} max={until} value={from} aria-invalid={invalidRange || undefined}
        onChange={e => { const next = e.target.value; setFrom(next); setDay(""); if (validCalendarDay(next)) setMonth(monthAt(next)); }} /></label>
      <label className="select-label">End date<input type="date" min={today} max={until} value={through} aria-invalid={invalidRange || undefined}
        onChange={e => { const next = e.target.value; setThrough(next); setDay(""); if (validCalendarDay(next) && !from) setMonth(monthAt(next)); }} /></label>
      {hasRange && <button className="text-button" type="button" onClick={() => { setFrom(""); setThrough(""); setDay(""); }}>Clear dates</button>}
    </div>
    {invalidRange && <p className="event-range-error" role="alert">{outOfBounds
      ? "Choose dates within the calendar’s upcoming range."
      : "End date has to be on or after the start date."}</p>}
    <div className="calendar">
      <div className="calendar-head">
        <button type="button" className="icon-button" aria-label="Previous month" disabled={month <= monthAt(today)} onClick={() => jump(-1)}><ChevronLeft size={20} /></button>
        <h3>{monthFormat.format(start)}</h3>
        <button type="button" className="icon-button" aria-label="Next month" disabled={month >= monthAt(until)} onClick={() => jump(1)}><ChevronRight size={20} /></button>
      </div>
      <div className="month-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(label => <span className="weekday" key={label}>{label}</span>)}
        {Array.from({ length: start.getUTCDay() }, (_, i) => <span key={`blank-${i}`} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, i) => {
          const cell = `${month.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`;
          const count = counts.get(cell) ?? 0;
          return <button key={cell} type="button" className="day-cell" disabled={cell < today || cell > until || invalidRange || !isInsideEventRange(cell, from, through)} aria-current={cell === today ? "date" : undefined} aria-pressed={day === cell}
            aria-label={`${longDate.format(dateFromDay(cell))}, ${count} ${count === 1 ? "event" : "events"}`}
            onClick={() => setDay(day === cell ? "" : cell)}>
            <span>{i + 1}</span>{count > 0 && <small>{count}</small>}
          </button>;
        })}
      </div>
    </div>
    <div className="agenda-title"><h3>{day ? longDate.format(dateFromDay(day)) : hasRange ? "Events in your date range" : "Upcoming this month"}</h3>{day && <button className="text-button" type="button" onClick={() => setDay("")}>{hasRange ? "Show full range" : "Show whole month"}</button>}</div>
    {!agenda.length ? <p className="empty">No events from these sources for this selection.</p> : <EventList events={agenda} />}
    {group === "history" && <p className="calendar-links">Selected dates. Check the <ExternalLink href={historyCalendarLink.href}>historical society’s official calendar</ExternalLink> for openings and changes, or <a href={exploreFragment}>find historic sites in Explore</a>.</p>}
  </section>;
}
export default function Reader() {
  const [view, setView] = useState<View>("local");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [brief, setBrief] = useState<Brief>();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [showRead, setShowRead] = useState(false);
  const [read, setRead] = useState<Set<string>>(() => new Set());
  const [source, setSource] = useState("all");
  const [localTopics, setLocalTopics] = useState<LocalTopics>(defaultLocalTopics);
  const [limit, setLimit] = useState(20);

  const loadBrief = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch(pagesMode ? "./data/brief.json" : "/api/brief", { credentials: "omit", referrerPolicy: "no-referrer",
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000),
      });
      if (!response.ok) throw Error("Unable to load");
      const result: Brief = await response.json();
      if (!Array.isArray(result.headlines) || !Array.isArray(result.events) || !Array.isArray(result.sources) || !Number.isFinite(Date.parse(result.checkedAt))) throw Error("Invalid response");
      if (!signal?.aborted) setBrief(result);
    } catch {
      if (!signal?.aborted) setFailed(true);
    } finally { if (!signal?.aborted) setLoading(false); }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void loadBrief(controller.signal);
    return () => controller.abort();
  }, [loadBrief]);
  useEffect(() => {
    const selectFromFragment = () => {
      const hash = window.location.hash;
      if (governmentTarget(hash)) setView("government");
      else if (isRepresentativesFragment(hash)) setView("representatives");
      else if (hash === shopsFragment) setView("shops");
      else if (hash === foodFragment) setView("food");
      else if (hash === eventsFragment) setView("events");
      else if (isExploreFragment(hash)) setView("explore");
    };
    window.addEventListener("hashchange", selectFromFragment);
    const storage = window.setTimeout(() => {
      selectFromFragment();
      try {
        const values: unknown = JSON.parse(localStorage.getItem(readKey) ?? "[]");
        if (Array.isArray(values)) setRead(new Set(values.filter((item): item is string => typeof item === "string").slice(-1000)));
      } catch { /* Reading still works without storage. */ }
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(localTopicKey) ?? "null");
        setLocalTopics(readLocalTopicPrefs(saved));
      } catch { /* Filtering still works without storage. */ }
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
  const closeMenu = () => {
    menuButton.current?.focus({ preventScroll: true });
    setMenuOpen(false);
  };
  const choose = (id: View) => {
    if (menuOpen) closeMenu();
    if (id === "government" || id === "shops" || id === "events" || id === "explore" || id === "food" || id === "representatives" || window.location.hash === eventsFragment || isExploreFragment(window.location.hash) || window.location.hash === foodFragment || window.location.hash === shopsFragment || isRepresentativesFragment(window.location.hash) || governmentTarget(window.location.hash)) {
      const suffix = id === "government" ? governmentFragment : id === "representatives" ? representativesFragment : id === "food" ? foodFragment : id === "shops" ? shopsFragment : id === "events" ? eventsFragment : id === "explore" ? exploreFragment : "";
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + suffix);
    }
    setView(id); setSource("all"); setLimit(20);
  };
  const changeLocalTopic = (topic: LocalTopicFilter, shown: boolean) => {
    const next = { ...localTopics, [topic]: shown };
    setLocalTopics(next);
    setSource("all");
    setLimit(20);
    try { localStorage.setItem(localTopicKey, JSON.stringify(next)); } catch { /* Storage is optional. */ }
  };
  const now = new Date();
  const today = centralDay(pagesMode || !brief ? now : new Date(brief.checkedAt));
  const headlines = brief && (pagesMode ? combineHeadlines(brief.headlines, now) : brief.headlines);
  const candidates = headlines?.filter(item => {
    if (view === "state") return item.topics.includes("state");
    if (view !== "local") return false;
    return matchesLocalTopics(item.topics, localTopics);
  }) ?? [];
  const choices = [...new Set(candidates.map(item => item.source))].sort();
  const chosenSource = choices.includes(source) ? source : "all";
  const matching = candidates.filter(item => chosenSource === "all" || item.source === chosenSource);
  const hidden = matching.filter(item => read.has(item.id)).length;
  const visible = matching.filter(item => showRead || !read.has(item.id));
  const unavailable = brief?.sources.filter(item => item.state !== "live").length ?? 0;
  const headlineView = view === "local" || view === "state" ? descriptions[view] : undefined;
  return <>
    <a href="#content" className="skip-link">Skip to content</a>
    <header
      onKeyDown={event => {
        if (event.key === "Escape" && menuOpen) {
          event.preventDefault();
          closeMenu();
        }
      }}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}>
      <div className="wrap masthead">
        <button ref={menuButton} type="button" className="navigation-toggle" aria-expanded={menuOpen}
          aria-controls="channel-sections" aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen(open => !open)}>
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
        <div className="identity">
          <p className="eyebrow">Your local signal</p>
          <h1 id="channel-title" className="masthead-title" tabIndex={-1}><span>Channel</span>{" "}
            <img src={publicAsset("/channel-42-wordmark.svg")} width={48} height={48} alt="42" />
          </h1>
        </div>
        <div className="masthead-actions">{view !== "social" && view !== "representatives" && view !== "government" && view !== "explore" && <button type="button" className="icon-button refresh" disabled={loading} onClick={() => void loadBrief()} aria-label={pagesMode ? "Reload snapshot" : "Refresh feeds"}><RotateCw size={17} className={loading ? "spinning" : ""} /><span>{pagesMode ? "Reload" : "Refresh"}</span></button>}</div>
      </div>
      <nav className="wrap navigation" id="channel-sections" aria-label="Sections" data-expanded={menuOpen}>
        <div className="navigation-items">
          {views.map(item => <button key={item.id} type="button" aria-current={view === item.id ? "page" : undefined} onClick={() => choose(item.id)}>
            {item.label}
          </button>)}
        </div>
      </nav>
    </header>
    <main className="wrap" id="content">
      {view !== "social" && view !== "representatives" && view !== "government" && view !== "explore" && <div className="status-bar" role="status">
        {pagesMode
          ? loading ? "Loading the published snapshot…" : failed ? "Couldn’t load the snapshot. Use Reload to try again." : brief ? `Snapshot updated ${snapshotFormat.format(new Date(brief.checkedAt))} Central` : ""
          : loading ? "Checking feeds…" : failed ? "Couldn’t refresh the feeds. Use Refresh to try again." : brief ? `Checked at ${checkedFormat.format(new Date(brief.checkedAt))} Central` : ""}
        {!loading && unavailable > 0 && <span>{unavailable} {pagesMode ? (unavailable === 1 ? "source unavailable at build" : "sources unavailable at build") : (unavailable === 1 ? "source needs a retry" : "sources need a retry")}</span>}
      </div>}
      {headlineView && <>
        <div className="section-title"><div><p className="eyebrow">{view === "state" ? "Statewide news" : "The local brief"}</p><h2>{headlineView.title}</h2><p>{headlineView.copy}</p></div>
          {choices.length > 1 && <label className="select-label">Source<select value={chosenSource} onChange={event => { setSource(event.target.value); setLimit(20); }}><option value="all">All sources</option>{choices.map(choice => <option key={choice}>{choice}</option>)}</select></label>}
        </div>
        {view === "local" && <fieldset className="local-topic-filters">
          <legend>Show topics</legend>
          <div className="local-topic-grid">
            {localTopicOrder.map(topic => <label key={topic} data-local-topic={topic}>
              <input type="checkbox" checked={localTopics[topic]} onChange={event => changeLocalTopic(topic, event.target.checked)} />
              <span>{localTopicLabels[topic]}</span>
            </label>)}
          </div>
        </fieldset>}
        <div className="story-toolbar"><span>{brief ? `${visible.length} ${visible.length === 1 ? "headline" : "headlines"} · past ${headlineLookbackDays} days` : "Headlines"}</span>
          <label><input type="checkbox" checked={showRead} onChange={event => setShowRead(event.target.checked)} /> Show read{hidden ? ` (${hidden})` : ""}</label>
        </div>
        {!visible.length && <p className="empty">{loading && !brief ? "Loading headlines…" : failed && !brief ? "No feed data loaded yet." : hidden ? "You’re caught up here." : view === "local" && !localTopicOrder.some(topic => localTopics[topic]) ? "No recent Around town headlines. Turn on a topic to see more." : "No recent headlines in this view."}</p>}
        <div className="story-list">{visible.slice(0, limit).map(headline => <Story key={headline.id} headline={headline} isRead={read.has(headline.id)} category={view === "local" ? localTopicFor(headline.topics) : undefined} toggle={() => toggle(headline.id)} />)}</div>
        {visible.length > limit && <button type="button" className="show-more" onClick={() => setLimit(limit + 20)}>Show more headlines</button>}
      </>}
      {!brief && (view === "food" || view === "shops" || view === "events") &&
        <p className="empty">{loading ? "Loading this section…" : "No feed data loaded yet."}</p>}
      {brief && view === "food" && <FoodView entries={pagesMode ? collectFood(brief.food, [], now) : brief.food} />}
      {brief && view === "shops" && <ShopsView entries={pagesMode ? collectShops(brief.shops, [], now) : brief.shops} />}
      {brief && view === "events" && <Calendar events={pagesMode ? brief.events.filter(event => event.day >= today) : brief.events} today={today} />}
      {view === "explore" && <ExploreView />}
      {view === "social" && (pagesMode ? <SocialLinks /> : <SocialFeed />)}
      {view === "representatives" && <Representatives />}
      {view === "government" && <GovernmentView />}
    </main>
    <footer className="wrap site-footer">
      <span>Reading preferences stay on this device. No account or analytics.</span>
      <SourceDirectoryDialog brief={brief} />
    </footer>
    <BackToTop />
  </>;
}
