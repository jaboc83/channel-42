"use client";

import { useEffect, useState, type ReactNode } from "react";
import { centralDay } from "../lib/feed-model";
import { billSourceGuide, houseWeeksForBill, mnSession, visibleBillBriefs, type BillBrief } from "../lib/bill-briefs";
import { legislationBriefs } from "../lib/bill-brief-roster";
import { houseFloorWeekLink, type HouseSchedule } from "../lib/upcoming-votes";

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const fiscalLabels = { "official-estimate": "Official estimate", "earlier-estimate": "Official estimate for an earlier version", "authorized-funding": "Funding in the text; not a cost estimate", "no-verified-estimate": "No verified estimate for this version" };

function DateText({ value }: { value: string }) {
  return <time dateTime={value}>{short.format(new Date(value + "T12:00:00Z"))}</time>;
}
function Link({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function BriefCard({ bill, schedule }: { bill: BillBrief; schedule?: HouseSchedule }) {
  const weeks = houseWeeksForBill(bill, schedule?.weeks ?? []);
  return <li className="bill-card">
    <details>
      <summary>
        <span className="bill-id">{bill.number} · {bill.stage === "pending" ? "Proposal" : bill.stage === "enacted" ? "Already law" : "Closed"}</span>
        <strong>{bill.title}</strong>
      </summary>
      <p className="bill-meta">Checked <DateText value={bill.checkedOn} /> · <Link href={bill.version.href}>{bill.versionLabel}</Link></p>
      <dl className="bill-fields">
        <dt>What it does</dt><dd>{bill.does}</dd>
        <dt>What it changes in existing law</dt><dd>{bill.legalChange}</dd>
        <dt>Who it affects</dt><dd>{bill.affected}</dd>
        <dt>Financial implications</dt><dd><strong>{fiscalLabels[bill.fiscal.basis]}.</strong> {bill.fiscal.text}{bill.fiscal.source && <> <Link href={bill.fiscal.source.href}>{bill.fiscal.source.label}</Link></>}</dd>
        <dt>Status and upcoming votes</dt><dd>
          <p>{bill.status.text} {bill.status.nextVote} <Link href={bill.status.source.href}>{bill.status.source.label}</Link>
          {bill.status.voteSource && <> · <Link href={bill.status.voteSource.href}>{bill.status.voteSource.label}</Link></>}</p>
          {weeks.map(week => <p key={week.monday}>On the House floor list for the week of <Link href={houseFloorWeekLink(week.monday)}><DateText value={week.monday} /></Link>{week.snapshotCheckedOn && <> (list checked <DateText value={week.snapshotCheckedOn} />)</>}. Listing does not confirm a vote.</p>)}
        </dd>
      </dl>
      <section className="bill-analysis" aria-label="Arguments and tradeoffs">
        <h6>Arguments and tradeoffs</h6>
        {bill.arguments.basis === "analysis" && <p>Channel 42 analysis, not statements attributed to supporters or opponents.</p>}
        {bill.arguments.basis === "mixed" && <p>Support below is documented. The potential concern is Channel 42 analysis, not a statement from an opponent.</p>}
        <p><strong>{bill.arguments.basis === "analysis" ? "Potential benefit" : "For"}:</strong> {bill.arguments.for}</p>
        <p><strong>{bill.arguments.basis === "documented" ? "Against" : "Potential concern"}:</strong> {bill.arguments.against}</p>
        {!!bill.arguments.sources?.length && <ul className="representatives-links">{bill.arguments.sources.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>}
      </section>
      <ul className="representatives-links bill-links">
        <li><Link href={bill.official.href}>{bill.official.label}</Link></li>
        {bill.sources.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
      </ul>
    </details>
  </li>;
}

export default function BillBriefs({ schedule, active }: { schedule?: HouseSchedule; active: boolean }) {
  const [today, setToday] = useState("");
  useEffect(() => { if (active) setToday(centralDay(new Date())); }, [active]);
  const visible = today ? visibleBillBriefs(legislationBriefs, today) : [];
  const federal = visible.filter(bill => bill.level === "federal");
  const state = visible.filter(bill => bill.level === "minnesota");
  const statePending = state.some(bill => bill.stage === "pending");
  return <section className="bill-briefs" aria-labelledby="bill-briefs-title">
    <h4 id="bill-briefs-title">Bills in plain English</h4>
    <p>Selected, source-checked briefs. The official calendars below list other measures and any last-minute changes.</p>
    <div className="bill-levels">
      <section aria-labelledby="bill-federal"><h5 id="bill-federal">Federal</h5>
        {federal.length ? <ul className="bill-list">{federal.map(bill => <BriefCard key={bill.id} bill={bill} schedule={schedule} />)}</ul>
          : <p>No current federal briefs available. See the official schedules below.</p>}
      </section>
      <section aria-labelledby="bill-minnesota"><h5 id="bill-minnesota">Minnesota</h5>
        {!statePending && <p>{today && today >= mnSession.checkedOn && today < mnSession.convenes
          ? <>No bill votes verified as of <DateText value={mnSession.checkedOn} />. The next regular session is scheduled to begin <DateText value={mnSession.convenes} />. <Link href={mnSession.session.href}>{mnSession.session.label}</Link> · </>
          : <>No current Minnesota proposal briefs available. </>}
          <Link href={mnSession.calendar.href}>{mnSession.calendar.label}</Link>
        </p>}
        {state.length > 0 && <ul className="bill-list">{state.map(bill => <BriefCard key={bill.id} bill={bill} />)}</ul>}
      </section>
    </div>
    <details className="bill-source-guide">
      <summary>How these bills are explained</summary>
      <p>The official text and action history control. We check the exact version, distinguish published cost estimates from funding proposals, and separate documented arguments from our own analysis. Briefs expire unless rechecked.</p>
      <ul>{billSourceGuide.map(source => <li key={source.href}><Link href={source.href}>{source.label}</Link>: {source.note}</li>)}</ul>
    </details>
  </section>;
}
