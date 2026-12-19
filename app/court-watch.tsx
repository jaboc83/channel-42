"use client";

import { useEffect, useState, type ReactNode } from "react";
import { courtCalendar, courtDay, courtDocket, courtOpinions, courtOrders, courtTranscripts, docketLink, type CourtList, type CourtWatch } from "../lib/court-watch";
import { courtCalendarChecked, courtTopics, januaryCalendar, scheduledCases } from "../lib/court-watch-topics";
import { pagesMode } from "../lib/pages-mode";
import snapshot from "../lib/court-watch-snapshot.json";
import { courtWatchId, governmentTarget } from "../lib/government-navigation";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function CourtDate({ day }: { day: string }) {
  return <time dateTime={day}>{dateFormat.format(new Date(day + "T12:00:00Z"))}</time>;
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Issue({ docket }: { docket: string }) {
  const topic = courtTopics[docket];
  return topic ? <p>{topic.issue} <External href={topic.source}>Question presented</External></p> : null;
}

function CourtRecent({ title, list, kind }: { title: string; list?: CourtList; kind: "arguments" | "opinions" }) {
  const isArgument = kind === "arguments";
  return <section className="vote-chamber court-list">
    <h4>{title}</h4>
    {!list ? <p role="status">Checking the Court’s listings…</p> : <>
      {list.state === "saved" && <p>Saved list checked <CourtDate day={snapshot.checkedOn} />. Check the official list for changes.</p>}
      {list.state === "unavailable" && <p>Couldn’t load this list. Use the official link below.</p>}
      {list.state === "live" && !list.entries.length && <p>Nothing listed for this term yet.</p>}
      {!!list.entries.length && <ul>{list.entries.slice(0, 6).map(entry => <li key={entry.docket}>
        <strong><External href={isArgument ? docketLink(entry.docket) : entry.href}>{entry.title}</External></strong>
        <p><CourtDate day={entry.day} /> · {entry.docket}{isArgument ? <> · <External href={entry.href}>Transcript</External></> :
          <> · {entry.docket.includes("A") ? "Application opinion" : "Opinion (PDF)"}</>}</p>
        {isArgument && <Issue docket={entry.docket} />}
        {!isArgument && entry.summary && <p><strong>Court’s summary:</strong> {entry.summary}</p>}
      </li>)}</ul>}
    </>}
    <External href={isArgument ? courtTranscripts : courtOpinions}>{isArgument ? "All official transcripts" : "All official opinions"}</External>
  </section>;
}

export default function SupremeCourtWatch() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<CourtWatch>();
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(courtDay(new Date()));
    const fromHash = () => {
      if (governmentTarget(window.location.hash) !== "court") return;
      setOpen(true);
      requestAnimationFrame(() => document.getElementById(courtWatchId)?.scrollIntoView());
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  useEffect(() => {
    if (pagesMode || !open || data || failed) return;
    const controller = new AbortController();
    fetch("/api/court-watch", { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(response => {
        if (!response.ok) throw Error("Court listings unavailable");
        return response.json() as Promise<CourtWatch>;
      })
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [open, failed, data]);

  const upcoming = !pagesMode && today ? scheduledCases.filter(item => item.day >= today) : [];
  const unavailable: CourtList = { state: "unavailable", entries: [] };
  return <section id={courtWatchId} className="representatives-group vote-agendas" aria-labelledby="court-watch-title">
    <details className="representatives-disclosure" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary><h3 id="court-watch-title">U.S. Supreme Court cases</h3></summary>
      <p>An oral argument isn’t a ruling. A case can be argued months before the Court issues an opinion.</p>
      <ul className="representatives-links">
        <li><External href={courtDocket}>Search the Court docket</External></li>
        <li><External href={courtOrders}>Orders, including emergency actions</External></li>
      </ul>
      <div className="vote-chambers">
        <section className="vote-chamber court-list">
          <h4>Upcoming oral arguments</h4>
          {!!upcoming.length && <>
            <p><External href={januaryCalendar}>January calendar (PDF)</External> · Checked <CourtDate day={courtCalendarChecked} />. Dates can change.</p>
            <ul>{upcoming.map(item => <li key={item.docket}>
              <strong><External href={docketLink(item.docket)}>{item.title}</External></strong>
              <p><CourtDate day={item.day} /> · {item.docket}</p>
              <Issue docket={item.docket} />
            </li>)}</ul>
          </>}
          <External href={courtCalendar}>Current official argument calendar</External>
        </section>
        {pagesMode ? <>
          <section className="vote-chamber"><h4>Recently argued</h4><External href={courtTranscripts}>Official transcripts</External></section>
          <section className="vote-chamber"><h4>Recent opinions</h4><External href={courtOpinions}>Official opinions</External></section>
        </> : <>
        <CourtRecent title="Recently argued" list={data?.arguments ?? (failed ? unavailable : undefined)} kind="arguments" />
        <CourtRecent title="Recent opinions" list={data?.opinions ?? (failed ? unavailable : undefined)} kind="opinions" />
        </>}
      </div>
    </details>
  </section>;
}
