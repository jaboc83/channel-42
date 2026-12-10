import { foodLookbackDays, restaurantMapHref, type FoodEntry } from "../lib/food";

const displayDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dateLabels = { actual: "", reported: "Reported ", planned: "Targeting ", published: "Published " };

type AddressCard = Omit<FoodEntry, "kind"> & { kind: FoodEntry["kind"] | "moved"; category?: string; corroboration?: { label: string; href: string } };

export function AddressCardGroup({ title, rows, empty, mark, uncategorized }: {
  title: string; rows: AddressCard[]; empty: string; mark?: "opened" | "closed"; uncategorized?: string;
}) {
  return <section className="food-group">
    <h3>{mark && <span className={`food-group-mark food-group-mark-${mark}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d={mark === "opened" ? "M3 8h10M8 3v10" : "M3 8h10"} />
      </svg>
    </span>}{title}</h3>
    {rows.length ? <ul>{rows.map((item) => {
      const mapHref = restaurantMapHref(item.address);
      const category = item.category ?? item.cuisine ?? uncategorized;
      const mapLabel = item.kind === "closed" ? "View former location" : item.kind === "moved" ? "View new location" : "View location";
      return <li key={`${item.href}|${item.title}`} className="food-card">
        <div className="food-card-copy">
          <p className="food-city">{item.city}{category && <> <span aria-hidden="true">·</span> {category}</>}</p>
          <h4><a href={item.href} target="_blank" rel="noreferrer">{item.title}</a></h4>
          <p>{dateLabels[item.dateBasis]}<time dateTime={item.day}>{displayDay.format(new Date(item.day + "T12:00:00Z"))}</time> <span aria-hidden="true">·</span> {item.source}{item.corroboration && <> <span aria-hidden="true">·</span> <a href={item.corroboration.href} target="_blank" rel="noreferrer">{item.corroboration.label}</a></>}</p>
        </div>
        {mapHref && <a className="food-map-pin" href={mapHref} target="_blank" rel="noreferrer"
          aria-label={`${mapLabel} of ${item.title} in Google Maps`} title={item.address}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
        </a>}
      </li>;
    })}</ul> : <p className="empty">{empty}</p>}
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
      <AddressCardGroup uncategorized="Cuisine not listed" mark="opened" title="Recently opened" rows={opened} empty={`No openings found in the sources we follow over the past ${foodLookbackDays} days.`} />
      <AddressCardGroup uncategorized="Cuisine not listed" mark="closed" title="Recently closed" rows={closed} empty={`No permanent closings found in the sources we follow over the past ${foodLookbackDays} days.`} />
    </div>
    {!!planned.length && <AddressCardGroup uncategorized="Cuisine not listed" title="Opening soon" rows={planned} empty="" />}
    <AddressCardGroup uncategorized="Cuisine not listed" title="Restaurant reviews" rows={reviews} empty="No recent published reviews turned up in the sources we follow." />
    <p className="food-note">This is a shortlist from local reporting, not a complete directory. Planned dates can change.</p>
  </section>;
}
