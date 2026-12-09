import test from "node:test";
import assert from "node:assert/strict";
import { farmersMarketCalendars, parseStPaulFarmersMarkets } from "../lib/calendar-farmers-markets.ts";

const fixture = (overrides = {}) => `<script type="application/ld+json">${JSON.stringify({
  "@type": "Event",
  name: "St. Paul Indoor Farmers' Market: Lowertown Sundays",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  startDate: "2027-1-3T09:00-6:00",
  url: "https://stpaulfarmersmarket.com/events/market/var/ri-1.l-L1",
  location: [{ address: { streetAddress: "308 Prince St. E" } }],
  ...overrides,
})}</script>`;
const window = { today: "2026-12-09", until: "2027-02-09", now: new Date("2026-12-09T19:00:00Z") };

test("St. Paul extracts explicit in-range occurrences and deduplicates seasonal aliases", () => {
  const events = parseStPaulFarmersMarkets([
    fixture(),
    fixture({ name: "St. Paul Indoor Farmers' Market: Lowertown Saturdays" }),
    fixture({ startDate: "2027-2-10T09:00-6:00" }),
    fixture({ name: "Christmas Trees Available" }),
    fixture({ location: [{ address: { streetAddress: "20 Other St" } }] }),
    fixture({ location: [{ address: { streetAddress: "290 5th St E" } }] }),
  ].join(""), window);
  assert.deepEqual(events.map(e => [e.area, e.day, e.time, e.kind, e.venue]), [
    ["St. Paul", "2027-01-03", "9:00 AM", "market", "Northern Warehouse · 308 Prince St."],
    ["St. Paul", "2027-01-03", "9:00 AM", "market", "Lowertown Market · 290 5th St. E."],
  ]);
});

test("canceled aliases cannot restore a market occurrence and invalid sources fail", () => {
  assert.deepEqual(parseStPaulFarmersMarkets([
    fixture(), fixture({ eventStatus: "https://schema.org/EventCancelled" }), fixture(),
  ].join(""), window), []);
  assert.throws(() => parseStPaulFarmersMarkets(fixture({ url: "https://example.com/events/market" }), window));
  assert.throws(() => parseStPaulFarmersMarkets(fixture({ startDate: "2027-02-30T09:00-6:00" }), window));
});

test("nearby markets show published dates without inventing January Bloomington dates", async () => {
  const bloomington = farmersMarketCalendars.find(source => source.id === "bloomington-farmers-market");
  const eagan = farmersMarketCalendars.find(source => source.id === "eagan-indoor-market");
  assert.deepEqual((await bloomington?.load(window))?.map(event => event.day), ["2026-12-12"]);
  assert.deepEqual((await eagan?.load(window))?.map(event => event.day), ["2026-12-16", "2026-12-30", "2027-01-13"]);
});
