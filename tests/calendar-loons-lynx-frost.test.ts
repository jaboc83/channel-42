import assert from "node:assert/strict";
import test from "node:test";
import { parseFrostHomeGames, parseLoonsHomeGames, parseLynxHomeGames } from "../lib/calendar-loons-lynx-frost.ts";

const window = { today: "2026-12-09", until: "2027-02-09", now: new Date("2026-12-09T15:00:00Z") };

test("Loons use Chicago-local or Central-normalized times, require Allianz Field and home notation", () => {
  const make = (start: string, title: string, place: string, status = "CONFIRMED") =>
    `BEGIN:VEVENT\r\nDTSTART${start}\r\nSUMMARY:${title}\r\nLOCATION:${place}\r\nSTATUS:${status}\r\nEND:VEVENT`;
  const field = "Allianz Field\\, Saint Paul\\, MN";
  const records = [
    make(";TZID=America/Chicago:20261210T190000", "MNUFC vs Seattle", field),
    make(":20270102T010000Z", "MNUFC vs Austin", field),
    make(";VALUE=DATE:20270103", "MNUFC vs Houston", field),
    make(";TZID=America/Chicago:20261211T190000", "Seattle vs MNUFC", field),
    make(";TZID=America/Chicago:20261213T190000", "MNUFC vs Seattle", "T-Mobile Center\\, Kansas City\\, MO"),
    make(";TZID=America/Chicago:20261214T190000", "MNUFC vs Seattle", field, "CANCELLED"),
    make(";TZID=America/Chicago:20270210T190000", "MNUFC vs Seattle", field),
  ];
  const events = parseLoonsHomeGames(`BEGIN:VCALENDAR\r\n${records.join("\r\n")}\r\nEND:VCALENDAR`, window);
  assert.deepEqual(events.map(event => [event.day, event.time, event.area, event.venue]), [
    ["2026-12-10", "7:00 PM", "St. Paul", "Allianz Field"],
    ["2027-01-01", "7:00 PM", "St. Paul", "Allianz Field"],
    ["2027-01-03", undefined, "St. Paul", "Allianz Field"],
  ]);
  assert.ok(events.every(event => event.kind === "sports"));
});

test("Frost selects official local home games, drops nonlocal nominal homes and keeps valid TBA dates", () => {
  const make = (patch: object = {}) => ({
    game_id: "375", date_played: "2026-12-13T19:00:00Z", game_status: "2:00 p.m. ET",
    venue_name: "Grand Casino Arena | St. Paul, MN",
    home_team: { home_team_name: "MINNESOTA FROST" },
    visiting_team: { visiting_team_name: "SEATTLE TORRENT" }, ...patch,
  });
  const games = [
    make(), make({ game_id: "415", venue_name: "United Center | Chicago, IL" }),
    make({ game_id: "416", game_status: "Postponed" }),
    make({ game_id: "417", game_status: "Final" }),
    make({ game_id: "418", home_team: { home_team_name: "SEATTLE TORRENT" } }),
    make({ game_id: "419", date_played: "2027-02-09T00:00:00Z", title: "Seattle @ Minnesota - 2027-02-09", game_status: "TBA" }),
  ];
  const html = `<script type="application/json" id="vike_pageContext">${JSON.stringify({ props: { pageData: { content: [{ schedule_block: { schedule: [{ games }] } }] } } })}</script>`;
  const result = parseFrostHomeGames(html, window);
  assert.deepEqual(result.map(event => [event.title, event.day, event.time, event.url, event.venue]), [
    ["Minnesota Frost vs. Seattle Torrent", "2026-12-13", "1:00 PM", "https://www.thepwhl.com/en/stats/game-center/375", "Grand Casino Arena"],
    ["Minnesota Frost vs. Seattle Torrent", "2027-02-09", undefined, "https://www.thepwhl.com/en/stats/game-center/419", "Grand Casino Arena"],
  ]);
  assert.throws(() => parseFrostHomeGames("<html>service error</html>", window));
});

test("Lynx uses actual city and venue, excludes away and neutral games, and accepts a published empty schedule", () => {
  const competitor = (id: string, homeAway: string, displayName: string) => ({ homeAway, team: { id, displayName } });
  const make = (id: string, patch: object = {}) => ({ id, competitions: [{
    date: "2026-12-12T01:00Z", timeValid: true,
    competitors: [competitor("20", "away", "Toronto Tempo"), competitor("8", "home", "Minnesota Lynx")],
    venue: { fullName: "Target Center", address: { city: "Minneapolis", state: "MN" } },
    status: { type: { state: "pre" } }, ...patch,
  }] });
  const events = [
    make("40123"),
    make("40124", { neutralSite: true }),
    make("40125", { status: { type: { name: "STATUS_CANCELED" } } }),
    make("40126", { competitors: [competitor("20", "home", "Toronto Tempo"), competitor("8", "away", "Minnesota Lynx")] }),
    make("40127", { venue: { fullName: "Other Arena", address: { city: "Chicago", state: "IL" } } }),
  ];
  const payload = { team: { id: "8" }, events };
  assert.deepEqual(parseLynxHomeGames(payload, window).map(event => [event.title, event.day, event.time, event.area, event.venue]), [
    ["Minnesota Lynx vs. Toronto Tempo", "2026-12-11", "7:00 PM", "Minneapolis", "Target Center"],
  ]);
  assert.deepEqual(parseLynxHomeGames({ ...payload, events: [] }, window), []);
  assert.throws(() => parseLynxHomeGames({ error: true }, window));
});
