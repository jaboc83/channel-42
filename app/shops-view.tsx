import { shopsLookbackMonths, type ShopEntry } from "../lib/shops";
import { AddressCardGroup } from "./food-view";

export default function ShopsView({ entries }: { entries: ShopEntry[] }) {
  const moved = entries.filter(item => item.kind === "moved");
  return <section className="food-view" id="shops" aria-labelledby="shops-title">
    <div className="section-title"><div>
      <p className="eyebrow">Lakeville, the south metro &amp; Northfield</p>
      <h2 id="shops-title">Local shops</h2>
      <p>Independent storefronts that opened, moved, or permanently closed in the past {shopsLookbackMonths} months.</p>
    </div></div>
    <div className="food-columns">
      <AddressCardGroup mark="opened" title="Recently opened" rows={entries.filter(item => item.kind === "opened")} empty="No recent independent shop openings found in the sources we follow." />
      <AddressCardGroup mark="closed" title="Recently closed" rows={entries.filter(item => item.kind === "closed")} empty="No recent permanent closures found in the sources we follow." />
    </div>
    {!!moved.length && <AddressCardGroup title="Recently moved" rows={moved} empty="" />}
    <p className="food-note">Small shops don’t always announce changes publicly. If we don’t know the exact date, we show when it was reported.</p>
  </section>;
}
