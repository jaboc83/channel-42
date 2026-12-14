import { curatedLocalCalendar } from "./calendar-curated-local.ts";
import { eventWindowEnd, identifyMarketEvent, restaurantOpeningEvents } from "./featured-calendar.ts";
import { majorSportsCalendars } from "./calendar-major-sports.ts";
import { loonsLynxFrostCalendars } from "./calendar-loons-lynx-frost.ts";
import { orchestraCalendars } from "./calendar-orchestra.ts";
import { farmersMarketCalendars } from "./calendar-farmers-markets.ts";
import { historyCalendar } from "./calendar-local-history.ts";
import { northfieldSeasonalCalendar } from "./calendar-northfield-seasonal.ts";
import { collectFood, northfieldFoodSource, parseFoodReports } from "./food.ts";
import { collectShops, parseShopReports, shopRoster } from "./shops.ts";
import { foodRoster } from "./food-roster.ts";
import { calendarSources, newsSources, type NewsSource } from "./sources.ts";
import { centralDay, clockMinutes, combineHeadlines, isLocalCalendarEvent, parseEvents, parseNews, type Brief, type FeedStatus } from "./feed-model.ts";

const refreshAfter = 10 * 60 * 1000;
const retireAfter = 24 * 60 * 60 * 1000;
const payloadLimit = 2 * 1024 * 1024;
type Source = { id: string; name: string; homepage: string; coverage?: "verified-list" };
type Entry<T> = { data: T[]; checked: number };
const cache = new Map<string, Entry<unknown>>();

async function download(url: string) {
  const response = await fetch(url, {
    cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/rss+xml, application/atom+xml, text/calendar, text/html, application/xml;q=0.9", "User-Agent": "Channel42/1.0 (public local headlines)" },
  });
  if (!response.ok || !response.body || Number(response.headers.get("content-length") || 0) > payloadLimit) throw Error("Feed unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0, body = "";
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      bytes += next.value.length;
      if (bytes > payloadLimit) { await reader.cancel(); throw Error("Feed exceeds size limit"); }
      body += decoder.decode(next.value, { stream: true });
    }
  } finally { reader.releaseLock(); }
  return body + decoder.decode();
}
async function load<T, S extends Source>(source: S, read: (source: S) => Promise<T[]>, now: number) {
  const before = cache.get(source.id) as Entry<T> | undefined;
  let state: FeedStatus["state"] = "live";
  let data = before?.data ?? [];
  if (!before || now - before.checked >= refreshAfter) {
    try {
      data = await read(source);
      if ((cache.get(source.id)?.checked ?? 0) <= now) cache.set(source.id, { data, checked: now });
    } catch {
      if (before && now - before.checked < retireAfter) state = "cached";
      else { state = "unavailable"; data = []; }
    }
  }
  return { data, status: { id: source.id, name: source.name, homepage: source.homepage, state, count: data.length, ...(source.coverage ? { coverage: source.coverage } : {}) } };
}
async function loadNews(source: NewsSource, now: number) {
  const { data: [bundle], status } = await load(source, async current => {
    const body = await download(current.url);
    return [{
      headlines: parseNews(body, current),
      food: current.id === "scoop-food" ? parseFoodReports(body, current.name) : [],
      shops: current.id.startsWith("scoop") ? parseShopReports(body, current.name, "scoop") : [],
    }];
  }, now);
  const headlines = bundle?.headlines ?? [];
  return { data: headlines, food: bundle?.food ?? [], shops: bundle?.shops ?? [], status: { ...status, count: headlines.length } };
}
async function makeBrief(): Promise<Brief> {
  const now = new Date();
  const today = centralDay(now);
  const until = eventWindowEnd(today);
  const window = { now, today, until };
  const featuredSources = [...orchestraCalendars, ...majorSportsCalendars, ...loonsLynxFrostCalendars, ...farmersMarketCalendars, historyCalendar, northfieldSeasonalCalendar, curatedLocalCalendar];
  const [news, calendars, featured, northfieldFood] = await Promise.all([
    Promise.all(newsSources.map((source) => loadNews(source, +now))),
    Promise.all(calendarSources.map(source => load(source, async current => parseEvents(await download(current.url), current), +now))),
    Promise.all(featuredSources.map(source => load(source, current => current.load(window), +now))),
    load(northfieldFoodSource, async source => {
      const body = await download(source.url);
      if (!/<rss\b/i.test(body)) throw Error("Northfield food feed unavailable");
      return [{ food: parseFoodReports(body, source.name, "kymn"), shops: parseShopReports(body, source.name, "kymn") }];
    }, +now),
  ]);
  const food = collectFood(foodRoster, [...news.flatMap(result => result.food), ...(northfieldFood.data[0]?.food ?? [])], now);
  const shops = collectShops(shopRoster, [...news.flatMap(result => result.shops), ...(northfieldFood.data[0]?.shops ?? [])], now);
  const seen = new Set<string>();
  const calendarEvents = [...calendars, ...featured].flatMap(result => result.data);
  const events = [...calendarEvents.map(identifyMarketEvent), ...restaurantOpeningEvents(food)].filter((event) => {
    if (!isLocalCalendarEvent(event) || event.day < today || event.day > until || seen.has(event.id)) return false;
    seen.add(event.id);
    return true;
  }).sort((a,b) => a.day.localeCompare(b.day) || clockMinutes(a.time) - clockMinutes(b.time) || a.title.localeCompare(b.title));
  return {
    checkedAt: now.toISOString(), headlines: combineHeadlines(news.flatMap((result) => result.data), now),
    events, food, shops,
    sources: [...news, ...calendars, ...featured].map((result) => result.status).concat({ ...northfieldFood.status, count: (northfieldFood.data[0]?.food.length ?? 0) + (northfieldFood.data[0]?.shops.length ?? 0) }),
  };
}
export function getBrief() {
  // Only completed feed records are shared. Pending fetches belong to their request.
  return makeBrief();
}
