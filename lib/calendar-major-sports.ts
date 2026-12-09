import { textOnly, type CalendarEvent } from "./feed-model.ts";
import { centralEventTime, readCalendarJson, type FeaturedCalendarSource } from "./featured-calendar.ts";

type ScheduleWindow = Parameters<FeaturedCalendarSource["load"]>[0];
type Json = Record<string, unknown>;
const record = (value: unknown): Json => value && typeof value === "object" && !Array.isArray(value) ? value as Json : {};
const string = (value: unknown) => typeof value === "string" ? value : "";
const name = (value: unknown) => textOnly(string(value)).slice(0, 100);
const idOf = (value: unknown) => (typeof value === "number" || typeof value === "string") && /^\d{1,12}$/.test(String(value)) ? String(value) : "";
const items = (value: unknown) => Array.isArray(value) ? value.map(record) : [];
const dateOnly = (value: unknown) => /^\d{4}-\d{2}-\d{2}$/.test(string(value)) ? string(value) : "";
const teamLabel = (team: Json) => name(team.displayName) || name(team.name);
const validStatus = (words: unknown) => !/postpon|cancel|suspend|abandon|forfeit|deleted/i.test(string(words));

function eventDate(raw: unknown, officialDay: unknown, tbd = false) {
  const stamp = string(raw);
  const converted = /(?:Z|[+-]\d{2}:\d{2})$/i.test(stamp) ? centralEventTime(stamp) : undefined;
  const day = tbd ? dateOnly(officialDay) || converted?.day : converted?.day;
  return day ? { day, ...(converted && !tbd ? { time: converted.time } : {}) } : undefined;
}

function within(window: ScheduleWindow, day: string) {
  return window.today <= day && day <= window.until;
}

const espnSources = {
  timberwolves: {
    name: "Minnesota Timberwolves", league: "basketball/nba", section: "nba", teamId: "16",
    homepage: "https://www.nba.com/timberwolves/schedule", venue: "Target Center", area: "Minneapolis",
  },
  vikings: {
    name: "Minnesota Vikings", league: "football/nfl", section: "nfl", teamId: "16",
    homepage: "https://www.vikings.com/schedule/", venue: "U.S. Bank Stadium", area: "Minneapolis",
  },
} as const;

export function parseEspnHomeGames(data: unknown, key: keyof typeof espnSources, window: ScheduleWindow): CalendarEvent[] {
  const payload = record(data);
  if (!Array.isArray(payload.events)) throw new Error("Invalid ESPN schedule");
  const source = espnSources[key];
  if (payload.team && idOf(record(payload.team).id) !== source.teamId) throw new Error("Unexpected ESPN team");
  return items(payload.events).flatMap(event => {
    const gameId = idOf(event.id);
    if (!gameId) return [];
    return items(event.competitions).flatMap(game => {
      const status = record(record(game.status).type);
      if (!validStatus(status.name) || !validStatus(status.description) || !validStatus(status.detail) || game.neutralSite === true) return [];
      const venue = record(game.venue);
      const location = record(venue.address);
      if (name(venue.fullName).toLowerCase() !== source.venue.toLowerCase() ||
          (location.city && name(location.city).toLowerCase() !== source.area.toLowerCase())) return [];
      const sides = items(game.competitors);
      const host = sides.find(team => team.homeAway === "home");
      if (idOf(record(host?.team).id ?? host?.id) !== source.teamId) return [];
      const visitor = teamLabel(record(sides.find(team => team.homeAway === "away")?.team));
      if (!visitor || /^(?:TBD|TBA)$/i.test(visitor)) return [];
      const tbd = event.timeValid === false || game.timeValid === false || record(game.status).isTBDFlex === true;
      const stamp = game.date ?? event.date;
      const detail = string(status.detail).match(/^(\d{1,2})\/(\d{1,2})(?:\s|$)/);
      // ESPN's midnight Eastern TBD placeholder otherwise moves to the prior evening in Central.
      const announcedDay = detail && /^\d{4}-/.test(string(stamp))
        ? `${string(stamp).slice(0, 4)}-${detail[1].padStart(2, "0")}-${detail[2].padStart(2, "0")}`
        : undefined;
      const date = eventDate(stamp, game.officialDate ?? event.officialDate ?? announcedDay, tbd);
      if (!date || !within(window, date.day)) return [];
      return [{
        id: `${key}-${gameId}`, title: `${source.name} vs. ${visitor}`,
        url: `https://www.espn.com/${source.section}/game/_/gameId/${gameId}`,
        ...date, source: "ESPN", area: source.area, venue: source.venue, kind: "sports",
      }];
    });
  });
}

const baseballSources = {
  twins: {
    name: "Minnesota Twins", sportId: 1, teamId: "142", venueId: "3312", venue: "Target Field",
    area: "Minneapolis", league: "MLB", domain: "www.mlb.com", homepage: "https://www.mlb.com/twins/schedule",
  },
  saints: {
    name: "St. Paul Saints", sportId: 11, teamId: "1960", venueId: "5472", venue: "CHS Field",
    area: "St. Paul", league: "MiLB", domain: "www.milb.com", homepage: "https://www.milb.com/st-paul/schedule",
  },
} as const;
type BaseballTeam = keyof typeof baseballSources;

function parseBaseballHomeGames(data: unknown, key: BaseballTeam, window: ScheduleWindow): CalendarEvent[] {
  const source = baseballSources[key];
  const payload = record(data);
  if (!Array.isArray(payload.dates)) throw new Error("Invalid MLB schedule");
  return items(payload.dates).flatMap(day => items(day.games).flatMap(game => {
    const id = idOf(game.gamePk);
    const teams = record(game.teams);
    const venue = record(game.venue);
    const status = record(game.status);
    const opponent = teamLabel(record(record(teams.away).team));
    if (!id || idOf(record(record(teams.home).team).id) !== source.teamId || idOf(venue.id) !== source.venueId ||
        game.neutralSite === true || game.reverseHomeAwayStatus === true || game.publicFacing === false ||
        !opponent || /^(?:TBD|TBA)$/i.test(opponent) || !validStatus(status.detailedState)) return [];
    const date = eventDate(game.gameDate, game.officialDate ?? day.date, status.startTimeTBD === true);
    if (!date || !within(window, date.day)) return [];
    return [{
      id: `${key}-${id}`, title: `${source.name} vs. ${opponent}`, url: `https://${source.domain}/gameday/${id}`,
      ...date, source: source.league, area: source.area, venue: source.venue, kind: "sports",
    }];
  }));
}

export function parseTwinsHomeGames(data: unknown, window: ScheduleWindow) {
  return parseBaseballHomeGames(data, "twins", window);
}

export function parseSaintsHomeGames(data: unknown, window: ScheduleWindow) {
  return parseBaseballHomeGames(data, "saints", window);
}

export function parseWildHomeGames(data: unknown, window: ScheduleWindow): CalendarEvent[] {
  const payload = record(data);
  if (!Array.isArray(payload.games)) throw new Error("Invalid NHL schedule");
  return items(payload.games).flatMap(game => {
    const id = idOf(game.id);
    const venue = name(record(game.venue).default);
    const home = record(game.homeTeam);
    const away = record(game.awayTeam);
    const place = name(record(away.placeName).default);
    const common = name(record(away.commonName).default);
    const opponent = place && common ? `${place} ${common}` : "";
    if (!id || home.abbrev !== "MIN" || game.neutralSite === true || game.gameScheduleState !== "OK" ||
        !/^(?:Grand Casino Arena|Xcel Energy Center)$/i.test(venue) || !opponent) return [];
    const date = eventDate(game.startTimeUTC, game.gameDate, game.startTimeTBD === true);
    if (!date || !within(window, date.day)) return [];
    const link = string(game.gameCenterLink);
    const url = /^\/gamecenter\/[a-z0-9-]+\/\d{4}\/\d{2}\/\d{2}\/\d{10}$/.test(link) && link.endsWith("/" + id)
      ? `https://www.nhl.com${link}` : "https://www.nhl.com/wild/schedule";
    return [{
      id: `wild-${id}`, title: `Minnesota Wild vs. ${opponent}`, url,
      ...date, source: "NHL", area: "St. Paul", venue, kind: "sports",
    }];
  });
}

function seasons(window: ScheduleWindow, split = true) {
  const startYear = (day: string) => Number(day.slice(0, 4)) - (Number(day.slice(5, 7)) < 7 ? 1 : 0);
  return [...new Set([startYear(window.today), startYear(window.until)])].map(year => split ? String(year + 1) : String(year));
}

function espnCalendar(key: keyof typeof espnSources): FeaturedCalendarSource {
  const source = espnSources[key];
  return {
    id: `calendar-${key}`, name: source.name, homepage: source.homepage,
    async load(window) {
      const results = await Promise.all(seasons(window, key === "timberwolves").map(async year => {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${source.league}/teams/${source.teamId}/schedule?season=${year}`;
        return parseEspnHomeGames(await readCalendarJson(url), key, window);
      }));
      return results.flat();
    },
  };
}

function baseballCalendar(key: BaseballTeam): FeaturedCalendarSource {
  const source = baseballSources[key];
  return {
    id: `calendar-${key}`, name: source.name, homepage: source.homepage,
    async load(window) {
      const url = `https://statsapi.mlb.com/api/v1/schedule?sportId=${source.sportId}&teamId=${source.teamId}&startDate=${window.today}&endDate=${window.until}`;
      return parseBaseballHomeGames(await readCalendarJson(url), key, window);
    },
  };
}

export const majorSportsCalendars: FeaturedCalendarSource[] = [
  espnCalendar("timberwolves"),
  baseballCalendar("twins"),
  baseballCalendar("saints"),
  espnCalendar("vikings"),
  {
    id: "calendar-wild", name: "Minnesota Wild", homepage: "https://www.nhl.com/wild/schedule",
    async load(window) {
      const results = await Promise.all(seasons(window).map(async end => {
        const url = `https://api-web.nhle.com/v1/club-schedule-season/MIN/${Number(end) - 1}${end}`;
        return parseWildHomeGames(await readCalendarJson(url), window);
      }));
      return results.flat();
    },
  },
];
