import assert from "node:assert/strict";
import test from "node:test";
import { northfieldSeasonalCalendar } from "../lib/calendar-northfield-seasonal.ts";
import { eventCalendarDates } from "../lib/event-calendar-link.ts";
import { isLocalCalendarEvent } from "../lib/feed-model.ts";
import { matchesEventType } from "../lib/featured-calendar.ts";

test("Northfield events are selected by occurrence date and use organizer hours", async () => {
  const now = new Date("2026-12-10T13:00:00Z");
  const [walk, market] = await northfieldSeasonalCalendar.load({ today: "2026-12-10", until: "2026-12-19", now });
  assert.equal(walk.title, "Northfield Winter Walk");
  assert.equal(walk.area, "Northfield");
  assert.ok(isLocalCalendarEvent(walk));
  assert.deepEqual(eventCalendarDates(walk), { dates: "20261210T223000Z/20261211T030000Z" });
  assert.ok(matchesEventType(market, "food"));
  assert.deepEqual(eventCalendarDates(market), { dates: "20261219T150000Z/20261219T190000Z" });
  assert.deepEqual(await northfieldSeasonalCalendar.load({ today: "2026-12-11", until: "2026-12-18", now }), []);
  assert.deepEqual(await northfieldSeasonalCalendar.load({ today: "2027-12-01", until: "2027-12-31", now }), []);
});
