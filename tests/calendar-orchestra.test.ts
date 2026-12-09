import assert from "node:assert/strict";
import { test } from "node:test";
import { orchestraCalendars } from "../lib/calendar-orchestra.ts";

test("Minnesota Orchestra uses official detail links and retains different showtimes", async () => {
  const source = orchestraCalendars[0];
  assert.equal(source.coverage, "verified-list");
  const events = await source.load({ today: "2026-12-12", until: "2026-12-12", now: new Date("2026-12-12T12:00:00Z") });
  assert.deepEqual(events.map(event => event.time), ["2:00 PM", "7:00 PM"]);
  assert.equal(new Set(events.map(event => event.id)).size, 2);
  for (const event of events) {
    assert.deepEqual(
      { kind: event.kind, venue: event.venue, area: event.area, url: event.url },
      { kind: "music", venue: "Orchestra Hall", area: "Minneapolis",
        url: "https://www.minnesotaorchestra.org/tickets/calendar/movies-music/home-alone-in-concert-with-the-minnesota-orchestra" },
    );
  }
});

test("Minnesota Orchestra performances respect both ends of the requested Central date window", async () => {
  const source = orchestraCalendars[0];
  const events = await source.load({ today: "2026-12-31", until: "2027-01-01", now: new Date("2026-12-31T16:00:00Z") });
  assert.deepEqual(events.map(event => [event.day, event.time]), [["2026-12-31", "8:30 PM"], ["2027-01-01", "2:00 PM"]]);
  assert.deepEqual(await source.load({ today: "2028-01-01", until: "2028-02-01", now: new Date("2028-01-01T12:00:00Z") }), []);
});
