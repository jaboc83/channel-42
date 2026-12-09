import { foodLookbackDays, type FoodEntry } from "../lib/food";

const displayDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dateLabels = { actual: "", reported: "Reported ", planned: "Targeting ", published: "Published " };

function FoodGroup({ title, rows, empty }: { title: string; rows: FoodEntry[]; empty: string }) {
  return <section className="food-group">
    <h3>{title}</h3>
    {rows.length ? <ul>{rows.map((item) => <li key={`${item.href}|${item.title}`}>
      <p className="food-city">{item.city}</p>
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
      <p className="eyebrow">Lakeville & the south metro</p>
      <h2 id="food-title">Food</h2>
      <p>Restaurant openings, closings and published reviews from the past {foodLookbackDays} days. When the exact opening or closing day isn’t known, we show when it was reported.</p>
    </div></div>
    <div className="food-columns">
      <FoodGroup title="Recently opened" rows={opened} empty="No openings found in the sources we follow over the past 30 days." />
      <FoodGroup title="Recently closed" rows={closed} empty="No permanent closings found in the sources we follow over the past 30 days." />
    </div>
    {!!planned.length && <FoodGroup title="Opening soon" rows={planned} empty="" />}
    <FoodGroup title="Restaurant reviews" rows={reviews} empty="No recent published reviews turned up for the south metro." />
    <p className="food-note">This is a shortlist from local reporting, not a complete directory. Planned dates can change.</p>
  </section>;
}
