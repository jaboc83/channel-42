import assert from "node:assert/strict";
import test from "node:test";
import { centralEventTime, eventWindowEnd, identifyMarketEvent, isInsideEventRange, matchesEventType, restaurantOpeningEvents } from "../lib/featured-calendar.ts";
import type { CalendarEvent } from "../lib/feed-model.ts";
import type { FoodEntry } from "../lib/food.ts";

test("zoned event times are shown on the correct Central date, including summer", () => {
  assert.deepEqual(centralEventTime("2026-12-14T01:30:00Z"), { day: "2026-12-13", time: "7:30 PM" });
  assert.deepEqual(centralEventTime("2026-07-10T04:00:00+00:00"), { day: "2026-07-09", time: "11:00 PM" });
  assert.equal(centralEventTime("2026-12-14T01:30:00"), undefined);
  assert.equal(centralEventTime("not a date"), undefined);
});

test("both optional calendar date boundaries are inclusive across months", () => {
  assert.equal(eventWindowEnd("2026-12-09"), "2027-02-09");
  const start = "2026-12-21", end = "2027-01-09";
  assert.deepEqual(["2026-12-20", start, "2027-01-01", end, "2027-01-10"].filter(day => isInsideEventRange(day, start, end)),
    [start, "2027-01-01", end]);
  assert.ok(isInsideEventRange(start, "", end));
  assert.ok(isInsideEventRange(end, start, ""));
  assert.equal(isInsideEventRange(start, end, start), false);
});

test("calendar only projects dated restaurant plans, not the dates of reports or reviews", () => {
  const definition: FoodEntry = {
    title: "Boil Seafood", city: "Lakeville", cuisine: "Cajun seafood", kind: "planned", day: "2026-12-10",
    dateBasis: "planned", source: "South Metro Scoop", href: "https://example.com/scoop",
  };
  assert.deepEqual(restaurantOpeningEvents([
    definition,
    { ...definition, kind: "opened", dateBasis: "reported" },
    { ...definition, kind: "review", dateBasis: "published" },
    { ...definition, day: "Dec. 10" },
    { ...definition, href: "javascript:alert(1)" },
  ]), [{
    id: "opening|Lakeville|Boil Seafood|2026-12-10",
    title: "Boil Seafood", url: "https://example.com/scoop", day: "2026-12-10",
    area: "Lakeville", source: "South Metro Scoop", kind: "opening",
  }]);
});

test("Food includes markets and openings, which also have separate filters", () => {
  const original: CalendarEvent = {
    id: "1", title: "Downtown Farmers’ Market", url: "https://example.com/market", day: "2026-12-12",
    area: "St. Paul", source: "Organizer", kind: "community",
  };
  const market = identifyMarketEvent(original);
  assert.equal(market.kind, "market");
  assert.equal(identifyMarketEvent({ ...original, title: "Holiday market" }).kind, "community");
  assert.equal(identifyMarketEvent({ ...original, kind: "civic" }).kind, "civic");
  const opening = { ...original, kind: "opening" as const };
  const sports = { ...original, kind: "sports" as const };
  const entries = [market, opening, sports];
  assert.deepEqual(entries.filter(ev => matchesEventType(ev, "food")), [market, opening]);
  assert.deepEqual(entries.filter(ev => matchesEventType(ev, "market")), [market]);
  assert.deepEqual(entries.filter(ev => matchesEventType(ev, "opening")), [opening]);
  assert.deepEqual(entries.filter(ev => matchesEventType(ev, "sports")), [sports]);
  assert.deepEqual(entries.filter(ev => matchesEventType(ev, "all")), entries);
});
