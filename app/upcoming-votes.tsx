"use client";

import { useEffect, useState } from "react";
import { pagesMode } from "../lib/pages-mode";
import BillBriefs from "./bill-briefs";
import { governmentTarget, upcomingVotesId } from "../lib/government-navigation";
import { houseFloorCalendar, houseFloorWeekLink, voteAgendas, type HouseSchedule } from "../lib/upcoming-votes";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function Official({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

export default function UpcomingVotes({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [schedule, setSchedule] = useState<HouseSchedule>();
  const [opened, setOpened] = useState(defaultOpen);
  useEffect(() => {
    const deepLink = () => {
      if (governmentTarget(window.location.hash) !== "votes") return;
      setOpened(true);
      requestAnimationFrame(() => document.getElementById(upcomingVotesId)?.scrollIntoView());
    };
    deepLink();
    window.addEventListener("hashchange", deepLink);
    return () => window.removeEventListener("hashchange", deepLink);
  }, []);
  useEffect(() => {
    if (pagesMode || !opened || schedule) return;
    const controller = new AbortController();
    fetch("/api/house-floor", { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(response => {
        if (!response.ok) throw Error("No calendar response");
        return response.json() as Promise<HouseSchedule>;
      })
      .then(value => { if (!controller.signal.aborted) setSchedule(value); })
      .catch(() => { if (!controller.signal.aborted) setSchedule({ weeks: [], partial: true }); });
    return () => controller.abort();
  }, [opened, schedule]);

  return <section id={upcomingVotesId} className="representatives-group vote-agendas" aria-labelledby="upcoming-votes-title">
    <details className="representatives-disclosure" open={opened} onToggle={event => setOpened(event.currentTarget.open)}>
      <summary><h3 id="upcoming-votes-title">Upcoming votes &amp; agendas</h3></summary>
      <p>These are schedules for the bodies your representatives serve on, not a list of how they’ll vote. Floor plans can change, and an agenda item isn’t a guaranteed vote.</p>
      <BillBriefs schedule={schedule} active={opened} />
      <div className="vote-chambers">
        <section className="vote-chamber vote-house">
          <h4>U.S. House</h4>
          <p>Minnesota’s 2nd District · The weekly list can include items already considered.</p>
          <ul className="representatives-links">
            <li><Official href={houseFloorCalendar}>Official weekly bill list</Official></li>
            <li><Official href="https://www.majorityleader.gov/schedule/weekly-schedule.htm">Expected vote times</Official></li>
            <li><Official href="https://clerk.house.gov/FloorSummary">Live floor proceedings</Official></li>
          </ul>
          {!pagesMode && !schedule && <p role="status">Checking the House floor calendar…</p>}
          {schedule && !schedule.weeks.length && <p>{schedule.partial
            ? "Couldn’t load the House bill list. Try the official calendar above."
            : "The House hasn’t published a bill list for these weeks."}</p>}
          {schedule?.weeks.map(week => <div className="vote-week" key={week.monday}>
            <h5>Week of <time dateTime={week.monday}>{day.format(new Date(week.monday + "T12:00:00Z"))}</time></h5>
            {week.snapshotCheckedOn && <p>Official list checked <time dateTime={week.snapshotCheckedOn}>{day.format(new Date(week.snapshotCheckedOn + "T12:00:00Z"))}</time>. Use the official link for changes.</p>}
            {week.measures.length ? <Official href={houseFloorWeekLink(week.monday)}>See the official list ({week.measures.length} numbered measures)</Official>
              : <p>No numbered measures listed for this week.</p>}
          </div>)}
        </section>
        {voteAgendas.map(agenda => <section key={agenda.title} className="vote-chamber">
          <h4>{agenda.title}</h4>
          <p>{agenda.area}</p>
          <ul className="representatives-links">{agenda.links.map(link => <li key={link.href}><Official href={link.href}>{link.label}</Official></li>)}</ul>
        </section>)}
      </div>
    </details>
  </section>;
}
