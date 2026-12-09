import { centralEventTime, readCalendarJson, readCalendarText } from "./featured-calendar.ts";
import type { CalendarWindow, FeaturedCalendarSource } from "./featured-calendar.ts";
import type { CalendarEvent } from "./feed-model.ts";

const loons = { id: "loons-schedule", name: "Minnesota United", homepage: "https://www.mnufc.com/schedule/" };
const lynx = { id: "lynx-schedule", name: "Minnesota Lynx", homepage: "https://www.espn.com/wnba/team/schedule/_/name/min/minnesota-lynx" };
const frost = { id: "frost-schedule", name: "Minnesota Frost", homepage: "https://www.thepwhl.com/en/teams/minnesota-frost/schedule" };

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const records = (value: unknown) => Array.isArray(value) ? value.map(record) : [];
const str = (value: unknown) => typeof value === "string" ? value.trim() : "";
const isInside = (start: string, window: CalendarWindow) => start >= window.today && start <= window.until;
const discardStatus = /\b(?:cancel(?:led|ed)|postponed|abandoned|suspended)\b/i;
const identifier = (value: unknown) => /^(?:[1-9]\d{0,11})$/.test(String(value)) ? String(value) : "";
const unique = (events: CalendarEvent[]) => [...new Map(events.map(event => [event.id, event])).values()];
const years = ({ today, until }: CalendarWindow) => [...new Set([today.slice(0, 4), until.slice(0, 4)])];

function isoDay(year: string, month: string, date: string): string | undefined {
  const iso = `${year}-${month}-${date}`;
  const stamp = new Date(`${iso}T00:00:00Z`);
  if (Number.isFinite(+stamp) && stamp.toISOString().slice(0, 10) === iso) return iso;
}

function blankDate(date: string): string | undefined {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? isoDay(match[1], match[2], match[3]) : undefined;
}

function safeText(value: unknown) {
  const name = str(value);
  return name.length <= 150 && !/[<>\u0000-\u001f]/.test(name) ? name : "";
}

function metroCity(value: unknown) {
  const city = str(value);
  if (/^minneapolis$/i.test(city)) return "Minneapolis";
  if (/^(?:saint|st\.?) paul$/i.test(city)) return "St. Paul";
}

function icalText(value: string) {
  return value.replace(/\\([nN,;\\])/g, (_, c: string) => /n/i.test(c) ? " " : c).trim();
}

export function parseLoonsHomeGames(ical: string, window: CalendarWindow): CalendarEvent[] {
  if (!/^BEGIN:VCALENDAR\b/i.test(ical.trimStart())) throw Error("Invalid Minnesota United calendar");
  const unfolded = ical.replace(/\r?\n[ \t]/g, "");
  const events: CalendarEvent[] = [];
  for (const [, block] of unfolded.matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)\r?\nEND:VEVENT/gi)) {
    const title = icalText(block.match(/^SUMMARY(?:;[^:\r\n]+)?:([^\r\n]*)/im)?.[1] ?? "");
    const location = icalText(block.match(/^LOCATION(?:;[^:\r\n]+)?:([^\r\n]*)/im)?.[1] ?? "");
    const status = block.match(/^STATUS:([^\r\n]*)/im)?.[1] ?? "";
    const opponent = safeText(title.match(/^(?:MNUFC|Minnesota United(?: FC)?)\s+(?:vs\.?|v\.?)\s+(.+)$/i)?.[1]);
    if (!opponent || discardStatus.test(`${status} ${title}`) ||
        !/^Allianz Field(?:,\s*(?:Saint|St\.?) Paul,\s*(?:MN|Minnesota))?$/i.test(location)) continue;
    const start = block.match(/^DTSTART([^:\r\n]*):(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(?:(\d{2}))?(Z)?)?\s*$/im);
    if (!start) continue;
    const [, params, y, m, d, hh, mm, ss, utc] = start;
    const localDay = isoDay(y, m, d);
    if (!localDay) continue;
    let day = localDay;
    let time: string | undefined;
    if (hh && mm) {
      const h = Number(hh), min = Number(mm);
      if (h > 23 || min > 59) continue;
      if (utc) {
        const central = centralEventTime(`${localDay}T${hh}:${mm}:${ss || "00"}Z`);
        if (!central) continue;
        ({ day, time } = central);
      } else if (/(?:^|;)TZID="?America\/Chicago"?(?:;|$)/i.test(params)) {
        time = `${h % 12 || 12}:${mm} ${h >= 12 ? "PM" : "AM"}`;
      } else {
        continue;
      }
    }
    if (!isInside(day, window)) continue;
    events.push({
      id: `loons-home|${day}|${opponent.toLowerCase()}`, title: `${loons.name} vs. ${opponent}`,
      day, time, url: loons.homepage, area: "St. Paul", venue: "Allianz Field", kind: "sports", source: loons.name,
    });
  }
  return unique(events);
}

export function parseFrostHomeGames(html: string, window: CalendarWindow): CalendarEvent[] {
  const script = html.match(/<script\b[^>]*\bid=["']vike_pageContext["'][^>]*>([\s\S]*?)<\/script\s*>/i)?.[1];
  if (!script) throw Error("Missing PWHL schedule data");
  const page = record(record(record(JSON.parse(script)).props).pageData);
  const seasons = records(page.content).flatMap(block => records(record(block.schedule_block).schedule));
  if (!seasons.length || !seasons.some(season => Array.isArray(season.games))) throw Error("Missing PWHL seasons");
  const results = seasons.flatMap(season => records(season.games).flatMap(game => {
    const id = identifier(game.game_id);
    const state = str(game.game_status);
    const opponent = safeText(record(game.visiting_team).visiting_team_name);
    if (!id || !opponent || !/^minnesota frost$/i.test(str(record(game.home_team).home_team_name)) ||
        !state || discardStatus.test(state) || /^final\b/i.test(state)) return [];
    const place = safeText(game.venue_name).match(/^(.+?)\s*\|\s*(.+?),\s*MN$/i);
    const area = metroCity(place?.[2]);
    if (!place || !area) return [];
    const dateOnly = /\b(?:TBA|TBD)\b/i.test(state);
    const timing = centralEventTime(str(game.date_played));
    // The league may supply a placeholder UTC instant when puck drop is TBA.
    // Use its explicit local game title date instead and leave the time blank.
    const day = dateOnly ? blankDate(str(game.title).match(/ - (\d{4}-\d{2}-\d{2})$/)?.[1] ?? "") : timing?.day;
    if (!day || !isInside(day, window)) return [];
    const displayOpponent = opponent === opponent.toUpperCase()
      ? opponent.toLowerCase().replace(/(?:^|\s)\p{L}/gu, char => char.toUpperCase()) : opponent;
    return [{
      id: `pwhl-frost-${id}`, title: `Minnesota Frost vs. ${displayOpponent}`,
      url: `https://www.thepwhl.com/en/stats/game-center/${id}`, day,
      time: dateOnly ? undefined : timing?.time, area, venue: place[1],
      kind: "sports" as const, source: frost.name,
    }];
  }));
  return unique(results);
}

export function parseLynxHomeGames(payload: unknown, window: CalendarWindow): CalendarEvent[] {
  const schedule = record(payload);
  if (!Array.isArray(schedule.events) || String(record(schedule.team).id) !== "8") throw Error("Invalid Minnesota Lynx schedule");
  const results = records(schedule.events).flatMap(event => records(event.competitions).flatMap(game => {
    const id = identifier(game.id ?? event.id);
    const competitors = records(game.competitors);
    const home = competitors.find(team => team.homeAway === "home");
    const away = competitors.find(team => team.homeAway === "away");
    const opponent = safeText(record(away?.team).displayName ?? record(away?.team).name);
    const venueData = record(game.venue);
    const address = record(venueData.address);
    const area = metroCity(address.city);
    const venue = safeText(venueData.fullName);
    const status = record(record(game.status ?? event.status).type);
    if (!id || !opponent || String(record(home?.team).id ?? home?.id) !== "8" ||
        !area || !/^MN$/i.test(str(address.state)) || !venue || game.neutralSite === true ||
        status.completed === true || status.state === "post" || /cancel|postpon|abandon|suspend/i.test(`${str(status.name)} ${str(status.description)}`)) return [];
    const start = str(game.date ?? event.date);
    const timing = centralEventTime(start);
    const timeValid = game.timeValid !== false && event.timeValid !== false;
    const day = timeValid ? timing?.day : blankDate(start.slice(0, 10));
    if (!day || !isInside(day, window)) return [];
    return [{
      id: `wnba-lynx-${id}`, title: `Minnesota Lynx vs. ${opponent}`, day,
      time: timeValid ? timing?.time : undefined, area, venue,
      url: `https://www.espn.com/wnba/game/_/gameId/${id}`, kind: "sports" as const, source: lynx.name,
    }];
  }));
  return unique(results);
}

async function loadLoons(window: CalendarWindow): Promise<CalendarEvent[]> {
  let officialLinks: string[] = [];
  try {
    const page = await readCalendarText(loons.homepage);
    officialLinks = [...new Set(page.replace(/&amp;/g, "&").match(
      /https:\/\/content\.mnufc\.tech\/calendars\/[A-Za-z0-9_.-]+\.ics\b/g,
    ) ?? [])].slice(0, 4);
  } catch { /* Try the club's legacy published calendars. */ }
  const urls = officialLinks.length ? officialLinks : years(window).map(year =>
    `https://images.mlssoccer.com/raw/upload/assets/min/calendar/mnufc${year}.ics`);
  const parsed = await Promise.allSettled(urls.map(async url => parseLoonsHomeGames(await readCalendarText(url), window)));
  const results = parsed.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
  if (!results.length) throw Error("No Minnesota United calendars available");
  return unique(results.flat());
}

async function loadLynx(window: CalendarWindow): Promise<CalendarEvent[]> {
  const results = await Promise.allSettled(years(window).map(async year => parseLynxHomeGames(
    await readCalendarJson(`https://site.api.espn.com/apis/site/v2/sports/basketball/wnba/teams/8/schedule?season=${year}`), window,
  )));
  if (results.every(result => result.status === "rejected")) throw Error("No Minnesota Lynx schedules available");
  return unique(results.flatMap(result => result.status === "fulfilled" ? result.value : []));
}

export const loonsLynxFrostCalendars: FeaturedCalendarSource[] = [
  { ...loons, load: loadLoons },
  { ...lynx, load: loadLynx },
  { ...frost, async load(window) { return parseFrostHomeGames(await readCalendarText(frost.homepage), window); }},
];
