import { foodLookbackDays, type FoodEntry } from "../lib/food";

const displayDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dateLabels = { actual: "", reported: "Reported ", planned: "Targeting ", published: "Published " };

function FoodGroup({ title, rows, empty, mark }: { title: string; rows: FoodEntry[]; empty: string; mark?: "opened" | "closed" }) {
  return <section className="food-group">
    <h3>{mark && <span className={`food-group-mark food-group-mark-${mark}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d={mark === "opened" ? "M3 8h10M8 3v10" : "M3 8h10"} />
      </svg>
    </span>}{title}</h3>
    {rows.length ? <ul>{rows.map((item) => <li key={`${item.href}|${item.title}`}>
      <p className="food-city">{item.city} <span aria-hidden="true">·</span> {item.cuisine || "Cuisine not listed"}</p>
      <h4><a href={item.href} target="_blank" rel="noreferrer">{item.title}</a></h4>
      <p>{dateLabels[item.dateBasis]}<time dateTime={item.day}>{displayDay.format(new Date(item.day + "T12:00:00Z"))}</time> <span aria-hidden="true">·</span> {item.source}</p>
    </li>)}</ul> : <p className="empty">{empty}</p>}
  </section>;
}

export default function FoodView({ entries }: { entries: FoodEntry[] }) {
  const opened = entries.filter(item => item.kind === "opened");
  const closed = entries.filter(item => item.kind === "closed");
  const planned = entries.filter(item => item.kind === "planned").reverse();
  const reviews = entries.filter(item => item.kind === "review");

  return <section className="food-view" id="food" aria-labelledby="food-title">
    <div className="section-title"><div>
      <p className="eyebrow">Lakeville, the south metro & Northfield</p>
      <h2 id="food-title">Food</h2>
      <p>Restaurant openings, closings and published reviews from the past {foodLookbackDays} days. When the exact opening or closing day isn’t known, we show when it was reported.</p>
    </div></div>
    <div className="food-columns">
      <FoodGroup mark="opened" title="Recently opened" rows={opened} empty={`No openings found in the sources we follow over the past ${foodLookbackDays} days.`} />
      <FoodGroup mark="closed" title="Recently closed" rows={closed} empty={`No permanent closings found in the sources we follow over the past ${foodLookbackDays} days.`} />
    </div>
    {!!planned.length && <FoodGroup title="Opening soon" rows={planned} empty="" />}
    <FoodGroup title="Restaurant reviews" rows={reviews} empty="No recent published reviews turned up in the sources we follow." />
    <p className="food-note">This is a shortlist from local reporting, not a complete directory. Planned dates can change.</p>
  </section>;
}
