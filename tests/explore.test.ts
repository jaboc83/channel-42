import assert from "node:assert/strict";
import test from "node:test";
import { exploreFragment, exploreGroups } from "../lib/explore.ts";
import { historyCalendar } from "../lib/calendar-local-history.ts";
import { matchesEventType } from "../lib/featured-calendar.ts";

test("Explore separates places, makerspaces and passes and links to official HTTPS resources", () => {
  assert.equal(exploreFragment, "#explore");
  assert.deepEqual(exploreGroups.map(group => group.id), ["history", "art", "make", "borrow"]);
  for (const group of exploreGroups) for (const card of group.cards) {
    assert.ok(card.location && card.access && card.links.length);
    for (const link of card.links) assert.equal(new URL(link.href).protocol, "https:");
  }
  const parks = exploreGroups.find(group => group.id === "borrow")!.cards[0];
  assert.match(parks.location, /Inver Glen.*Kaposia/);
  assert.doesNotMatch(parks.location, /Heritage/);
});

test("the art and history directory flags access limits and includes a self-guided tour", () => {
  const art = exploreGroups.find(group => group.id === "art")!;
  assert.equal(art.cards.length, 4);
  assert.match(art.cards.find(card => card.title === "Caponi Art Park")!.access, /Seasonal/);
  const history = exploreGroups.find(group => group.id === "history")!;
  assert.match(history.cards.find(card => card.title === "Dakota City Heritage Village")!.access, /appointment/);
  assert.ok(history.cards.find(card => card.title === "Northfield History Center")!.links.some(link => link.label.includes("self-guided")));
});

test("historical society programs have separate event dates and honor the selected calendar window", async () => {
  const result = await historyCalendar.load({ now: new Date("2026-12-18T12:00Z"), today: "2026-12-18", until: "2026-12-20" });
  assert.deepEqual(result.map(event => event.day), ["2026-12-18", "2026-12-19", "2026-12-20"]);
  assert.equal(new Set(result.map(event => event.id)).size, 3);
  assert.ok(result.every(event => matchesEventType(event, "history") && !matchesEventType(event, "food")));
  assert.ok(result.every(event => new URL(event.url).hostname === "dakotahistory.org"));
});
