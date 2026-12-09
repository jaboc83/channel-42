import assert from "node:assert/strict";
import test from "node:test";
import { majorSportsCalendars, parseEspnHomeGames, parseSaintsHomeGames, parseTwinsHomeGames, parseWildHomeGames } from "../lib/calendar-major-sports.ts";

import { metroEventLabel } from "../lib/sources.ts";

const winter = { today: "2026-12-09", until: "2027-02-09", now: new Date("2026-12-09T20:00:00Z") };
const season = { today: "2027-04-02", until: "2027-04-12", now: new Date("2027-04-02T00:00:00Z") };
const scheduled = { type: { name: "STATUS_SCHEDULED", description: "Scheduled" } };

test("ESPN team calendars validate opponent, home side, venue, neutral games, status and date window", () => {
  const game = {
    id: "401123",
    date: "2026-12-17T02:30Z",
    competitions: [{
      venue: { fullName: "Target Center", address: { city: "Minneapolis" } },
      competitors: [
        { homeAway: "home", team: { id: "16", displayName: "Minnesota Timberwolves" } },
        { homeAway: "away", team: { id: "13", displayName: "Los Angeles Lakers" } },
      ],
      status: scheduled,
      neutralSite: false,
    }],
    links: [{ href: "https://untrusted.example/other" }],
  };
  const comp = game.competitions[0];
  const events = [
    game,
    { ...game, id: "401124", competitions: [{ ...comp, neutralSite: true }] },
    { ...game, id: "401125", competitions: [{ ...comp, venue: { fullName: "Other Arena" } }] },
    { ...game, id: "401126", competitions: [{ ...comp, status: { type: { name: "STATUS_POSTPONED" } } }] },
    { ...game, id: "401127", competitions: [{ ...comp, competitors: [
      { homeAway: "away", team: { id: "16" } },
      { homeAway: "home", team: { id: "13" } },
    ] }] },
    { ...game, id: "401128", date: "2027-02-10T21:00Z" },
  ];
  assert.deepEqual(parseEspnHomeGames({ team: { id: 16 }, events }, "timberwolves", winter), [{
    id: "timberwolves-401123", title: "Minnesota Timberwolves vs. Los Angeles Lakers",
    url: "https://www.espn.com/nba/game/_/gameId/401123",
    day: "2026-12-16", time: "8:30 PM", area: "Minneapolis", venue: "Target Center", source: "ESPN", kind: "sports",
  }]);
  assert.throws(() => parseEspnHomeGames({ team: { id: 13 }, events }, "timberwolves", winter));
});

test("Vikings keep the official TBD date without showing a placeholder kickoff time", () => {
  const rows = parseEspnHomeGames({ events: [{
    id: "401123", timeValid: false, date: "2027-01-10T05:00Z",
    competitions: [{
      venue: { fullName: "U.S. Bank Stadium" },
      competitors: [
        { homeAway: "home", team: { id: "16" } },
        { homeAway: "away", team: { displayName: "Chicago Bears" } },
      ],
      status: { type: { name: "STATUS_SCHEDULED", detail: "1/10 - TBD" }, isTBDFlex: true },
    }],
  }] }, "vikings", winter);
  assert.deepEqual(rows.map(({ day, time }) => [day, time]), [["2027-01-10", undefined]]);
});

test("Twins accept scheduled Target Field home games and reject spring-training venues", () => {
  const game = {
    gamePk: 853158, gameDate: "2027-04-02T20:10:00Z", officialDate: "2027-04-02",
    venue: { id: 3312 }, status: { detailedState: "Scheduled" },
    teams: { home: { team: { id: 142 } }, away: { team: { name: "Tampa Bay Rays" } } },
  };
  assert.deepEqual(parseTwinsHomeGames({ dates: [{ date: "2027-04-02", games: [
    game, { ...game, gamePk: 853159, venue: { id: 2862 } },
    { ...game, gamePk: 853160, status: { detailedState: "Cancelled" } },
  ] }] }, season), [{
    id: "twins-853158", title: "Minnesota Twins vs. Tampa Bay Rays", url: "https://www.mlb.com/gameday/853158",
    day: "2027-04-02", time: "3:10 PM", source: "MLB", area: "Minneapolis", venue: "Target Field", kind: "sports",
  }]);
  assert.deepEqual(parseTwinsHomeGames({ dates: [] }, winter), []);
  assert.throws(() => parseTwinsHomeGames({}, winter));
});

test("Wild use the NHL matchup date and ignore postponed and neutral games", () => {
  const game = {
    id: 2026020517, gameDate: "2026-12-12", gameScheduleState: "OK",
    startTimeUTC: "2026-12-12T20:30:00Z", neutralSite: false,
    venue: { default: "Grand Casino Arena" }, homeTeam: { abbrev: "MIN" },
    awayTeam: { placeName: { default: "Winnipeg" }, commonName: { default: "Jets" } },
    gameCenterLink: "/gamecenter/wpg-vs-min/2026/12/12/2026020517",
  };
  const result = parseWildHomeGames({ games: [
    game, { ...game, id: 2026020518, gameScheduleState: "PPD" },
    { ...game, id: 2026020519, neutralSite: true },
    { ...game, id: 2026020520, homeTeam: { abbrev: "WPG" } },
  ] }, winter);
  assert.equal(result.length, 1);
  assert.equal(result[0].time, "2:30 PM");
  assert.equal(result[0].area, "St. Paul");
  assert.equal(result[0].url, "https://www.nhl.com/gamecenter/wpg-vs-min/2026/12/12/2026020517");
  assert.ok(majorSportsCalendars.every(row => row.homepage.startsWith("https://")));
});

test("Saints accept only public CHS Field home games, preserve the STP label and omit TBD times", () => {
  const opener = {
    gamePk: 860667, gameDate: "2027-03-26T23:37:00Z", officialDate: "2027-03-26",
    venue: { id: 5472 }, status: { detailedState: "Scheduled", startTimeTBD: false },
    teams: { home: { team: { id: 1960 } }, away: { team: { id: 416, name: "Louisville Bats" } } },
  };
  const games = [
    opener,
    { ...opener, gamePk: 860655, gameDate: "2027-03-27T05:00:00Z", officialDate: "2027-03-27",
      status: { detailedState: "Scheduled", startTimeTBD: true } },
    { ...opener, gamePk: 3, teams: { home: opener.teams.away, away: opener.teams.home } },
    { ...opener, gamePk: 4, venue: { id: 3312 } },
    { ...opener, gamePk: 5, neutralSite: true },
    { ...opener, gamePk: 6, status: { detailedState: "Postponed" } },
    { ...opener, gamePk: 7, reverseHomeAwayStatus: true },
    { ...opener, gamePk: 8, publicFacing: false },
    { ...opener, gamePk: 9, gameDate: "2027-03-29T23:37:00Z" },
  ];
  const dates = { dates: [{ date: opener.officialDate, games }] };
  const spring = { today: "2027-03-26", until: "2027-03-27", now: new Date("2027-03-26T12:00:00Z") };
  const result = parseSaintsHomeGames(dates, spring);
  assert.deepEqual(result.map(({ id, day, time }) => [id, day, time]), [
    ["saints-860667", "2027-03-26", "6:37 PM"], ["saints-860655", "2027-03-27", undefined],
  ]);
  assert.deepEqual(result[0], {
    id: "saints-860667", title: "St. Paul Saints vs. Louisville Bats", url: "https://www.milb.com/gameday/860667",
    day: "2027-03-26", time: "6:37 PM", source: "MiLB", area: "St. Paul", venue: "CHS Field", kind: "sports",
  });
  assert.equal(metroEventLabel(result[0].area), "STP");
  assert.deepEqual(parseSaintsHomeGames(dates, winter), []);
  assert.deepEqual(parseSaintsHomeGames({ dates: [] }, winter), []);
  assert.throws(() => parseSaintsHomeGames({}, spring));
});
