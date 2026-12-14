import assert from "node:assert/strict";
import test from "node:test";
import { curatedLocalCalendar } from "../lib/calendar-curated-local.ts";

test("curated local events preserve verified times and do not treat ribbon cuttings as openings", async () => {
  const now = new Date("2026-12-14T23:00Z");
  const events = await curatedLocalCalendar.load({ now, today: "2026-12-14", until: "2027-01-24" });
  assert.deepEqual(events.map(({ kind, endTime }) => [kind, endTime]), [
    ["community", "12:00 PM"], ["community", "10:00 PM"], ["sports", undefined],
  ]);
  assert.equal((await curatedLocalCalendar.load({ now, today: "2026-12-16", until: "2027-01-23" })).length, 1);
});
