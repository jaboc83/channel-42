import assert from "node:assert/strict";
import test from "node:test";
import { eventCalendarDates, eventGoogleCalendarUrl } from "../lib/event-calendar-link.ts";
import { parseEvents, type CalendarEvent } from "../lib/feed-model.ts";
import { calendarSources } from "../lib/sources.ts";

const event: CalendarEvent = { id: "example", title: "Sew & mend", day: "2026-12-10", time: "2:00 PM",
  url: "https://example.org/program/?foo=bar", source: "Library", venue: "Heritage Library", area: "Lakeville", kind: "library" };

test("Google Calendar template contains Central time, encoded text, venue and the source", () => {
  const result = new URL(eventGoogleCalendarUrl(event)!);
  assert.equal(result.origin, "https://calendar.google.com");
  assert.equal(result.searchParams.get("action"), "TEMPLATE");
  assert.equal(result.searchParams.get("text"), "Sew & mend");
  assert.equal(result.searchParams.get("dates"), "20261210T200000Z/20261210T210000Z");
  assert.equal(result.searchParams.get("location"), "Heritage Library, Lakeville");
  assert.equal(result.searchParams.get("ctz"), "America/Chicago");
  assert.match(result.searchParams.get("details")!, /estimate.*\nEvent details \(Library\): https:\/\/example\.org\/program\/\?foo=bar/);
  assert.equal(eventCalendarDates({ ...event, day: "2027-07-01", time: "7:00 PM", kind: "sports" })?.dates,
    "20270702T000000Z/20270702T023000Z");
});

test("date-only items are reminders, with no guessed time and an exclusive end date", () => {
  assert.match(eventCalendarDates({ ...event, time: undefined })?.note ?? "", /all-day reminder/);
  assert.equal(eventCalendarDates({ ...event, day: "2026-12-31", time: undefined })?.dates, "20261231/20270101");
  assert.equal(eventCalendarDates({ ...event, time: undefined, endDay: "2026-12-13" })?.dates, "20261210/20261213");
  assert.equal(eventCalendarDates({ ...event, day: "2026-02-30" }), undefined);
});

test("known calendar feed end times are retained rather than estimated", () => {
  const library = calendarSources.find(source => source.id === "dakota-library")!;
  const body = ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "DTSTART:20261210T200000Z", "DTEND:20261210T213000Z",
    "SUMMARY:Sewing class", "URL:https://example.org/class", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const [entry] = parseEvents(body, library);
  assert.deepEqual(eventCalendarDates(entry), { dates: "20261210T200000Z/20261210T213000Z" });
});
