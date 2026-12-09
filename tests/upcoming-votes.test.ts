import assert from "node:assert/strict";
import test from "node:test";
import { houseFloorWeeks, parseHouseFloorWeek, savedHouseWeek, voteAgendas } from "../lib/upcoming-votes.ts";

test("floor weeks roll over at midnight Eastern, not Central or UTC", () => {
  assert.deepEqual(houseFloorWeeks(new Date("2026-12-14T04:59:59Z")), ["2026-12-07", "2026-12-14"]);
  assert.deepEqual(houseFloorWeeks(new Date("2026-12-14T05:00:00Z")), ["2026-12-14", "2026-12-21"]);
});

test("weekly House lists require the requested week and strip removed, draft and duplicate measures", () => {
  const item = (bill: string, title: string, attrs = 'publish-date="2026-12-09" remove-date=""') =>
    `<floor-item ${attrs}><legis-num>${bill}</legis-num><floor-text>${title}</floor-text></floor-item>`;
  const feed = `<floorschedule congress-num="119" week-date="2026-12-07">
    ${item("H.R. 123", "Roads &amp; bridges")}
    ${item("H. Con. Res. 9", "Concurrent resolution")}
    ${item("S.J. Res. 3", "Joint resolution")}
    ${item("H.R. 123", "Duplicate")}
    ${item("H.R. 6", "Withdrawn", 'publish-date="2026-12-09" remove-date="2026-12-10"')}
    ${item("S. 20", "Unpublished", 'publish-date="" remove-date=""')}
    ${item("TBD", "No bill number")}
  </floorschedule>`;
  assert.deepEqual(parseHouseFloorWeek(feed, "2026-12-07"), {
    monday: "2026-12-07", measures: [
      { bill: "H.R. 123", title: "Roads & bridges", href: "https://www.congress.gov/bill/119th-congress/house-bill/123" },
      { bill: "H. Con. Res. 9", title: "Concurrent resolution", href: "https://www.congress.gov/bill/119th-congress/house-concurrent-resolution/9" },
      { bill: "S.J. Res. 3", title: "Joint resolution", href: "https://www.congress.gov/bill/119th-congress/senate-joint-resolution/3" },
    ],
  });
  assert.throws(() => parseHouseFloorWeek(feed, "2026-12-14"));
  assert.throws(() => parseHouseFloorWeek("<html>Not found</html>", "2026-12-07"));
});

test("the directory covers all legislative and local voting bodies and uses HTTPS", () => {
  assert.equal(voteAgendas.length, 6);
  for (const agenda of voteAgendas) for (const link of agenda.links) {
    assert.equal(new URL(link.href).protocol, "https:");
  }
});


test("saved official lists are labeled and never shown for another week", () => {
  const saved = { checkedOn: "2026-12-09", weeks: [{ monday: "2026-12-14", measures: [] }] };
  assert.equal(savedHouseWeek(saved, "2026-12-14")?.snapshotCheckedOn, "2026-12-09");
  assert.equal(savedHouseWeek(saved, "2026-12-21"), undefined);
});
