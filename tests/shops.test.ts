import assert from "node:assert/strict";
import test from "node:test";
import { collectShops, parseShopReports, shopRoster, shopsWindowStart } from "../lib/shops.ts";

const item = (slug: string, title: string, summary = "A locally owned storefront.", city = "Lakeville") => `<item>
  <title>${title}</title><link>https://www.southmetroscoop.com/blog/${slug}?utm_source=test</link>
  <description>${summary}</description><category>${city}</category>
  <pubDate>Tue, 08 Dec 2026 17:00:00 GMT</pubDate></item>`;
const rss = (...items: string[]) => `<rss><channel>${items.join("")}</channel></rss>`;

test("shop reporting requires a storefront, independent ownership and unambiguous status", () => {
  const reports = parseShopReports(rss(
    item("books", "Lakeville's independent bookstore is now open"),
    item("flowers", "A flower shop closed for good"),
    item("food", "A locally owned bakery is now open"),
    item("chain", "A locally owned hardware store is officially open", "The regional chain's newest franchise."),
    item("plan", "A locally owned bookshop will open soon"),
    item("pause", "Gift shop temporarily closed for the season"),
    item("moved", "A toy store is now open after relocating"),
    item("unknown", "A clothing store is now open", "It's the newest store."),
    item("far-away", "A locally owned gift shop is now open", "A new storefront.", "Duluth"),
  ), "South Metro Scoop", "scoop");
  assert.deepEqual(reports.map(row => [row.city, row.kind, row.href]), [
    ["Lakeville", "opened", "https://www.southmetroscoop.com/blog/books"],
    ["Lakeville", "closed", "https://www.southmetroscoop.com/blog/flowers"],
  ]);
  assert.ok(reports.every(row => row.dateBasis === "reported" && row.address === undefined));
});

test("KYMN shop reporting requires Northfield in the headline and a local story URL", () => {
  const one = item("books", "Northfield's independent bookstore is now open").replace("www.southmetroscoop.com/blog/books", "kymnradio.net/2026/12/08/books/");
  const other = item("books", "Faribault's independent bookstore is now open").replace("www.southmetroscoop.com/blog/books", "kymnradio.net/2026/12/08/books/");
  const values = parseShopReports(rss(one, other, one.replace("kymnradio.net", "example.org")), "KYMN Radio", "kymn");
  assert.equal(values.length, 1);
  assert.equal(values[0].city, "Northfield");
});

test("the six-month Shops window prefers verified editorial cards to matching reports", () => {
  const [seed] = shopRoster;
  const now = new Date("2026-12-09T22:00:00Z");
  const old = { ...seed, day: "2026-06-08", href: "https://example.com/old" };
  const cutoff = { ...seed, day: "2026-06-09", href: "https://example.com/cutoff" };
  const future = { ...seed, day: "2026-12-10", href: "https://example.com/future" };
  assert.deepEqual(collectShops([seed], [{ ...seed, address: undefined }, old, cutoff, future], now), [seed, cutoff]);
});


test("the six-month cutoff clamps month-end dates and rolls across years", () => {
  assert.equal(shopsWindowStart("2026-08-31"), "2026-02-28");
  assert.equal(shopsWindowStart("2028-08-31"), "2028-02-29");
  assert.equal(shopsWindowStart("2027-01-31"), "2026-07-31");
});


test("curated relocations and reported closings keep their own status and evidence", () => {
  const moves = shopRoster.filter(shop => shop.kind === "moved");
  assert.ok(moves.length >= 1);
  assert.ok(moves.every(shop => shop.address && shop.corroboration?.href));
  const closing = shopRoster.find(shop => shop.title === "OneTen Cycles");
  assert.equal(closing?.kind, "closed");
  assert.equal(closing.dateBasis, "reported");
  assert.ok(closing.corroboration?.href);
});
