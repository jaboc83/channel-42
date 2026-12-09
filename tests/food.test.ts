import assert from "node:assert/strict";
import test from "node:test";
import { collectFood, foodLookbackDays, parseFoodReports, restaurantMapHref, type FoodEntry } from "../lib/food.ts";
import { foodRoster } from "../lib/food-roster.ts";

const now = new Date("2026-12-09T22:00:00Z");
const entry = (title: string, day: string, options: Partial<FoodEntry> = {}): FoodEntry => ({
  title, day, city: "Lakeville", kind: "opened", dateBasis: "reported", source: "Test",
  href: `https://example.com/${encodeURIComponent(title)}`, ...options,
});

test("Food includes 60 Central calendar days, sorts newest first, and never promotes plans", () => {
  assert.equal(foodLookbackDays, 60);
  const before = entry("Before window", "2026-10-10");
  const included = entry("At cutoff", "2026-10-11");
  const today = entry("Today", "2026-12-09");
  const future = entry("Unverified tomorrow", "2026-12-10");
  const plan = entry("Tomorrow", "2026-12-10", { kind: "planned", dateBasis: "planned" });
  const lastPlan = entry("Last planned day", "2027-01-08", { kind: "planned", dateBasis: "planned" });
  const distantPlan = entry("Outside planned window", "2027-01-09", { kind: "planned", dateBasis: "planned" });
  const yesterday = entry("Was planned", "2026-12-08", { kind: "planned", dateBasis: "planned" });
  const review = entry("Review", "2026-11-13", { kind: "review", dateBasis: "published" });
  assert.deepEqual(collectFood([included, before, future, plan, lastPlan, distantPlan, yesterday, today, review], [], now), [lastPlan, plan, today, review, included]);
  const expired = collectFood([plan], [], new Date("2026-12-11T13:00:00Z"));
  assert.deepEqual(expired, []);
});

test("curated records override matching syndicated links without dropping other restaurants at the same source", () => {
  const curator = entry("Restaurant Name", "2026-12-05", { dateBasis: "actual" });
  const related = entry("Another name", "2026-12-02", { href: curator.href });
  const headline = entry("Restaurant report", "2026-12-09", { href: curator.href });
  assert.deepEqual(collectFood([curator, related], [headline], now), [curator, related]);
});

test("food reports reject future announcements, temporary closings, sponsored reviews and unclear geography", () => {
  const item = (title: string, description: string, key: number, city = "Lakeville") => `<item>
    <title>${title}</title><link>https://www.southmetroscoop.com/blog/${key}?utm_source=test</link>
    <description>${description}</description><category>${city}</category><category>Food &amp; drink</category>
    <pubDate>Wed, 09 Dec 2026 00:00:00 GMT</pubDate></item>`;
  const reports = parseFoodReports(`<rss><channel>${[
    item("A new Korean restaurant is now open", "Local café.", 1),
    item("We tried the new café", "A firsthand visit.", 2, "Eagan"),
    item("Local restaurant has closed", "Its owner confirms it closed permanently.", 3, "Burnsville"),
    item("New café aims to open in December", "Opening soon.", 4),
    item("Restaurant has closed temporarily", "It will reopen next week.", 5),
    item("Our restaurant review is sponsored", "Paid post.", 6),
    item("New café is now open", "A new spot.", 7, "Minneapolis"),
    item("The new bookstore is now open", "Browse new fiction.", 8),
    item("The local café opened in 1996", "Meet the original owners.", 9),
  ].join("")}</channel></rss>`, "South Metro Scoop");
  assert.deepEqual(reports.map(row => row.cuisine), ["Korean", undefined, undefined]);
  assert.deepEqual(reports.map(({ city, kind, day, dateBasis, href }) => [city, kind, day, dateBasis, href]), [
    ["Lakeville", "opened", "2026-12-08", "reported", "https://www.southmetroscoop.com/blog/1"],
    ["Eagan", "review", "2026-12-08", "published", "https://www.southmetroscoop.com/blog/2"],
    ["Burnsville", "closed", "2026-12-08", "reported", "https://www.southmetroscoop.com/blog/3"],
  ]);
});

test("editorial records have valid dates, public sources and appropriate date labels", () => {
  const basis = { opened: ["actual", "reported"], closed: ["actual", "reported"], review: ["published"], planned: ["planned"] };
  for (const row of foodRoster) {
    assert.equal(new URL(row.href).protocol, "https:");
    assert.match(row.day, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(basis[row.kind].includes(row.dateBasis));
    assert.ok(row.city && row.title && row.source && row.cuisine?.trim());
  }
});

test("KYMN restaurant reports require Northfield and a dining venue in the headline", () => {
  const item = (title: string, key: string, domain = "kymnradio.net") => `<item>
    <title>${title}</title><link>https://${domain}/2026/12/08/${key}/</link>
    <description>Coverage from Northfield.</description>
    <pubDate>Tue, 08 Dec 2026 17:00:00 GMT</pubDate></item>`;
  const reports = parseFoodReports(`<rss><channel>${[
    item("A new Northfield Mexican restaurant is now open", "new-cafe"),
    item("Northfield council takes up a restaurant permit", "council"),
    item("Faribault café has closed for good", "another-city"),
    item("A Northfield restaurant has closed temporarily", "temporary"),
    item("Northfield café is now open", "offsite-copy", "example.com"),
    item("Northfield music venue is now open", "not-dining"),
  ].join("")}</channel></rss>`, "KYMN Radio", "kymn");
  assert.deepEqual(reports, [{
    title: "A new Northfield Mexican restaurant is now open", city: "Northfield", cuisine: "Mexican", kind: "opened",
    day: "2026-12-08", dateBasis: "reported", source: "KYMN Radio", href: "https://kymnradio.net/2026/12/08/new-cafe/",
  }]);
});


test("restaurant pins open exact public locations in Google Maps without an origin", () => {
  const address = "8090 Old Carriage Ct, Suite C, Shakopee, MN 55379";
  const url = new URL(restaurantMapHref(` ${address} `)!);
  assert.equal(url.origin + url.pathname, "https://www.google.com/maps/search/");
  assert.deepEqual([...url.searchParams], [["api", "1"], ["query", address]]);
  assert.equal(restaurantMapHref(), undefined);
  assert.equal(restaurantMapHref(" "), undefined);
});

test("curated restaurants have addresses for their listed branches", () => {
  for (const row of foodRoster) {
    assert.ok(row.address?.includes(`${row.city}, MN`), row.title);
  }
  const northfield = foodRoster.find(row => row.title === "B&L Pizza");
  assert.equal(northfield?.address, "514 Division St S, Northfield, MN");
});
