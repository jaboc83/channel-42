import { centralZone, centralWallTime, isEventDay, zonedEventInstant } from "./event-time.ts";
export { centralZone } from "./event-time.ts";
import type { ShopEntry } from "./shops.ts";
import { metroEventLabel, type EventSource, type NewsSource, type Topic } from "./sources.ts";

import type { FoodEntry } from "./food.ts";

export type Headline = {
  id: string; title: string; url: string; date: string;
  source: string; area: string; topics: Topic[];
};
export type CalendarEvent = {
  id: string; title: string; url: string; day: string; time?: string;
  startsAt?: string; endsAt?: string; endDay?: string; endTime?: string; endApproximate?: boolean;
  area: string; source: string; venue?: string; kind: "library" | "civic" | "community" | "sports" | "music" | "opening" | "market" | "history";
};
export type FeedStatus = { id: string; name: string; homepage: string; state: "live" | "cached" | "unavailable"; count: number; coverage?: "verified-list" };
export type Brief = { checkedAt: string; headlines: Headline[]; events: CalendarEvent[]; sources: FeedStatus[]; food: FoodEntry[]; shops: ShopEntry[] };

const entities: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…",
};
function decode(value: string) {
  return value.replace(/&(#(?:x[\da-f]+|\d+)|[a-z]+);/gi, (match, name: string) => {
    if (!name.startsWith("#")) return entities[name.toLowerCase()] ?? match;
    const raw = name.slice(1);
    const number = raw[0]?.toLowerCase() === "x" ? Number.parseInt(raw.slice(1), 16) : Number(raw);
    return number > 0 && number <= 0x10ffff && !(number >= 0xd800 && number <= 0xdfff) ? String.fromCodePoint(number) : "";
  });
}
export function textOnly(value: string) {
  const unwrapped = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  return decode(decode(unwrapped).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
export function tag(item: string, name: string) {
  return item.match(new RegExp(`<${name}(?:\\s[^>]*|)>([\\s\\S]*?)<\\/${name}>`, "i"))?.[1] ?? "";
}
function articleUrl(value: string, base: string) {
  if (!value.trim()) return undefined;
  try {
    const url = new URL(textOnly(value), base);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return undefined;
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|mc_(cid|eid)$)/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return url.href;
  } catch { return undefined; }
}

const civic = /\b(council|ordinance|planning commission|school board|county board|tax(?:es|ation)?|budget|development|zoning|road closure|public hearing|public works|transit|city hall|city election)\b/i;
const outdoors = /\b(trail|trails|nature|conservation|climate|wildlife|habitat|buckthorn|park|parks|watershed|bird|birds|gardening|hike|hiking)\b/i;
const civicCategory = /^(?:city council|local government|planning commission)$/i;
const lakevilleCivic = /\b(?:police|fire department|firefighters?|interchange|wastewater|water main|city services|capital improvement|school expansion|school funding|planning commission|board meeting|road construction)\b/i;
const nearbyEvent = /\b(?:concerts?|festivals?|performances?|parades?|craft fairs?|art fairs?|farmers markets?|holiday lights|lights tour|farm lights|book talks?|workshops?|community events?|open houses?|lawn pass|live music|public skating|storytime|craft shows?)\b/i;
const localSports = /\b(?:high school sports|basketball|football|volleyball|wrestling|boys hockey|girls hockey|sporting results|varsity|junior varsity)\b/i;
const businessVenue = /\b(?:restaurants?|eatery|eateries|caf[eé]s?|coffee shops?|baker(?:y|ies)|food halls?|grocery|shops?|storefronts?|stores?|bookstores?|boutiques?|delis?|diners?|pizzerias?|taprooms?|breweries|brewery|(?:cocktail |wine |secret )bars?|seafood|spots? to eat|eat-in)\b/i;
const businessChange = /\b(?:new|now open|open(?:s|ing|ed)|reopen(?:s|ing|ed)?|close(?:s|d)?|closing|shut(?:s|ting)? down|last call|coming|relocat(?:es|ing|ed)|cut(?:s|ting)? the ribbon|(?:just )?added|there(?:'|’)s now|now (?:has|have)|(?:'|’)?ve got a shop)\b/i;
const businessGuide = /\b(?:ranked by you|best of|where to eat|favorite restaurants|thanksgiving takeout and dining)\b/i;
const culture = /\b(art|arts|music|theater|theatre|concert|festival|exhibit|museum|holiday lights|library|bookstore|community event)\b/i;

function localTopics(source: NewsSource, title: string, categories: string[], summary: string): { topics: Topic[]; lakeville: boolean } {
  const lakeville = source.localCoverage === "lakeville" || categories.some((category) => /^lakeville$/i.test(category)) ||
    /\blakeville\b/i.test(title);
  if (categories.some((category) => /sports|obituaries/i.test(category)) || localSports.test(title)) return { topics: [], lakeville };
  const isCivic = civic.test(title) || categories.some((category) => civicCategory.test(category)) ||
    (lakeville && lakevilleCivic.test(title));
  const isFood = categories.some((category) => /^food & drink$/i.test(category));
  const venue = isFood || businessVenue.test(title) || (!isCivic && businessVenue.test(summary));
  const business = venue && !businessGuide.test(title) &&
    (businessChange.test(title) || (/shop|boutique|restaurant|cafe|coffee|bar|bakery/i.test(title) && businessChange.test(summary)));
  const event = nearbyEvent.test(title) && !/\b(?:recycling|permit applications?)\b/i.test(title) && (!isCivic ||
    (/\b(?:concert|festival|lights tour|holiday lights|parade|craft fair|farmers market)\b/i.test(title) && !/\b(?:permit|funding|budget|ordinance|city council|election)\b/i.test(title)));
  if (!(lakeville && isCivic) && !business && !event) return { topics: [], lakeville };
  const topics: Topic[] = ["local"];
  if (lakeville && isCivic) topics.push("civic");
  if (event || culture.test(title)) topics.push("culture");
  if (outdoors.test(title)) topics.push("outdoors");
  return { topics, lakeville };
}

function headline(source: NewsSource, rawTitle: string, rawUrl: string, rawDate: string, categories: string[] = [], rawSummary = ""): Headline | undefined {
  const title = textOnly(rawTitle);
  const url = articleUrl(rawUrl, source.homepage);
  const stamp = Date.parse(textOnly(rawDate));
  if (!title || title.length > 450 || !url || !Number.isFinite(stamp) || /^(?:sponsored (?:content|commentary)|advertisement):/i.test(title)) return undefined;
  const selection = source.localCoverage ? localTopics(source, title, categories, textOnly(rawSummary).slice(0, 300)) : { topics: source.topics, lakeville: false };
  return { id: url, title, url, date: new Date(stamp).toISOString(), source: source.name, area: selection.lakeville ? "Lakeville" : source.area, topics: selection.topics };
}

export function parseNews(body: string, source: NewsSource): Headline[] {
  const stories: Headline[] = [];
  if (source.format === "dnr") {
    const cards = body.matchAll(/<h3\b[^>]*>\s*(?:<hr\s*\/?>\s*)?<a\b[^>]*href=["'](\/news\/\d{4}\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/h3>\s*<p>\s*Published on\s+([^<]+)<\/p>/gi);
    for (const [, url, title, date] of cards) {
      const item = headline(source, title, url, date);
      if (item) stories.push(item);
    }
  } else {
    if (!/<(?:rss|feed|rdf:RDF)\b/i.test(body)) throw Error("Not a feed");
    for (const [, raw] of body.matchAll(/<(?:item|entry)(?:\s[^>]*|)>([\s\S]*?)<\/(?:item|entry)>/gi)) {
      const url = tag(raw, "link") || raw.match(/<link\b(?![^>]*rel=["'](?:self|enclosure)["'])[^>]*href=["']([^"']+)["']/i)?.[1] || "";
      const categories = [...raw.matchAll(/<category\b[^>]*>([\s\S]*?)<\/category>/gi)].map(([, category]) => textOnly(category));
      const item = headline(source, tag(raw, "title"), url, tag(raw, "pubDate") || tag(raw, "published") || tag(raw, "updated") || tag(raw, "dc:date"), categories, tag(raw, "description") || tag(raw, "summary"));
      if (item) stories.push(item);
    }
  }
  if (!stories.length) throw Error("No readable headlines");
  return stories.filter((story) => story.topics.length > 0).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 25);
}

const centralDayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: centralZone, year: "numeric", month: "2-digit", day: "2-digit" });
const centralClock = new Intl.DateTimeFormat("en-US", { timeZone: centralZone, hour: "numeric", minute: "2-digit" });
export const centralDay = (date: Date) => centralDayFormat.format(date);
const longDate = /^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})/;
const monthNames = ["january","february","march","april","may","june","july","august","september","october","november","december"];
const pad2 = (n: number) => String(n).padStart(2, "0");
function civicDate(raw: string) {
  const m = textOnly(raw).match(longDate);
  if (!m) return undefined;
  const month = monthNames.indexOf(m[1].toLowerCase()) + 1;
  const date = Number(m[2]);
  if (month < 1 || date < 1 || date > 31) return undefined;
  return `${m[3]}-${pad2(month)}-${pad2(date)}`;
}
function icalText(raw: string) {
  return textOnly(raw.replace(/\\([nN,;\\])/g, (_, c: string) => /n/i.test(c) ? " " : c));
}
const civicCalendarTitle = /\b(?:city council|county board|school board|planning commission|park board meeting|public hearing|work session|board meeting|advisory committee|city committee|municipal meeting|commissioners)\b/i;
const civicParkOpenHouse = /\b(?:off-leash recreation area opportunities|(?:park|city) (?:master|comprehensive) plan|public engagement)\b/i;
const canceledCalendarTitle = /^(?:cancel(?:led|ed)|postponed)\b/i;
const nonProgramTitle = /^(?:library closed|bookmobile\b.*\b(?:assisted living|older adult|hand in hand)\b)/i;

function matchesListedCity(area: string, venue: string) {
  if (area === "Minneapolis") return /(?:^|,\s*)Minneapolis(?=,|\s+MN\b|$)/i.test(venue);
  if (area === "St. Paul") return /(?:^|,\s*)(?:St\.?|Saint)\s+Paul(?=,|\s+MN\b|$)/i.test(venue);
  return true;
}

function civicTimes(raw: string, day: string) {
  const m = textOnly(raw).match(/^(1[0-2]|0?[1-9]):([0-5]\d)\s*([AP]M)\b(?:\s*[-–—]\s*(1[0-2]|0?[1-9]):([0-5]\d)\s*([AP]M)\b)?/i);
  if (!m) return {};
  const time = `${Number(m[1])}:${m[2]} ${m[3].toUpperCase()}`;
  const end = m[4] ? `${Number(m[4])}:${m[5]} ${m[6].toUpperCase()}` : "";
  // CivicEngage commonly uses 11:59 PM as an unspecified end-of-day placeholder.
  const startDate = centralWallTime(day, time);
  const endDate = end && end !== "11:59 PM" ? centralWallTime(day, end) : undefined;
  return { time, ...(startDate && endDate && +endDate > +startDate ? { endsAt: endDate.toISOString() } : {}) };
}

function calendarStamp(raw: string | undefined, params: string) {
  const m = raw?.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/i);
  if (!m) return;
  const [, year, month, date, hours, minutes, seconds, utc] = m;
  const day = `${year}-${month}-${date}`;
  if (!isEventDay(day)) return;
  if (!hours) return { day, dateOnly: true };
  const tzid = params.match(/(?:^|;)TZID=(?:"([^"]+)"|([^;]+))/i);
  const zone = utc ? "UTC" : tzid?.[1] ?? tzid?.[2] ?? centralZone;
  return { day, dateOnly: false, instant: zonedEventInstant(day, `${hours}:${minutes}:${seconds}`, zone) };
}

function timedDuration(raw: string | undefined) {
  const m = raw?.match(/^\+?PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!m) return;
  const seconds = Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
  return seconds > 0 && seconds <= 86400 ? seconds * 1000 : undefined;
}

export function parseEvents(body: string, source: EventSource): CalendarEvent[] {
  if (source.format === "civic") {
    if (!/<rss\b/i.test(body)) throw Error("Not a city calendar feed");
    const events: CalendarEvent[] = [];
    for (const [, raw] of body.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
      const title = textOnly(tag(raw, "title"));
      const day = civicDate(tag(raw, "calendarEvent:EventDates"));
      const url = articleUrl(tag(raw, "link"), source.homepage);
      const venue = textOnly(tag(raw, "calendarEvent:Location")).replace(/([^\s])([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*MN\b)/, "$1, $2");
      if (title && day && url && !/^(?:cancel(?:led|ed)\b|\b(postponed)\b)/i.test(title)) events.push({ id: url, title, url, day, ...civicTimes(tag(raw, "calendarEvent:EventTimes"), day), venue, area: source.area, source: source.name, kind: civic.test(title) || /\b(?:commission|authority|work session|board meeting|advisory committee|city committee|municipal meeting|commissioners)\b/i.test(title) ? "civic" : "community" });
    }
    return events;
  }
  if (!body.startsWith("BEGIN:VCALENDAR")) throw Error("Not an iCalendar feed");
  const unfolded = body.replace(/\r?\n[ \t]/g, "");
  const events: CalendarEvent[] = [];
  for (const [, raw] of unfolded.matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)\r?\nEND:VEVENT/g)) {
    const fields = new Map<string, string>();
    const parameters = new Map<string, string>();
    for (const line of raw.split(/\r?\n/)) {
      const offset = line.indexOf(":");
      if (offset < 1) continue;
      const property = line.slice(0, offset);
      const key = property.split(";")[0].toUpperCase();
      if (!fields.has(key)) {
        fields.set(key, line.slice(offset + 1));
        parameters.set(key, property.slice(key.length + 1));
      }
    }
    if (fields.get("STATUS") === "CANCELLED") continue;
    const start = calendarStamp(fields.get("DTSTART"), parameters.get("DTSTART") ?? "");
    const title = icalText(fields.get("SUMMARY") || "");
    const url = articleUrl(fields.get("URL") || "", source.homepage);
    if (!start || !title || !url) continue;
    if (source.publicProgramsOnly && (civicCalendarTitle.test(title) || civicParkOpenHouse.test(title) ||
        canceledCalendarTitle.test(title) || nonProgramTitle.test(title) ||
        /\bholiday closing\b/i.test(fields.get("CATEGORIES") ?? "") ||
        /^(?:PRIVATE|CONFIDENTIAL)$/i.test(fields.get("CLASS") ?? ""))) continue;
    const venue = icalText(fields.get("LOCATION") || "");
    const kind = source.kind ?? "library";
    if (metroEventLabel(source.area) && (!matchesListedCity(source.area, venue) ||
        civicCalendarTitle.test(title) || civicParkOpenHouse.test(title) || canceledCalendarTitle.test(title))) continue;
    const instant = start.instant;
    const end = calendarStamp(fields.get("DTEND"), parameters.get("DTEND") ?? "");
    const duration = !fields.has("DTEND") ? timedDuration(fields.get("DURATION")) : undefined;
    const endInstant = end?.instant ?? (instant && duration ? new Date(+instant + duration) : undefined);
    events.push({
      id: `${url}|${fields.get("DTSTART")}`, title, url, day: instant ? centralDay(instant) : start.day,
      ...(instant ? { startsAt: instant.toISOString(), time: centralClock.format(instant) } : {}),
      ...(instant && endInstant && +endInstant > +instant ? { endsAt: endInstant.toISOString() } : {}),
      ...(start.dateOnly && end?.dateOnly && end.day > start.day ? { endDay: end.day } : {}),
      venue, area: source.area, source: source.name, kind,
    });
  }
  return events;
}

export function isLocalCalendarEvent(event: CalendarEvent) {
  return event.kind !== "civic" || event.area === "Lakeville";
}

export function clockMinutes(time?: string) {
  const m = time?.match(/^(\d+):(\d+)\s+(AM|PM)$/i);
  return m ? (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3].toUpperCase() === "PM" ? 720 : 0) : -1;
}

export const headlineLookbackDays = 7;

export function combineHeadlines(items: Headline[], now: Date) {
  const end = now.getTime();
  const start = end - headlineLookbackDays * 86400000;
  const seen = new Set<string>();
  const newest = [...items].sort((a, b) => b.date.localeCompare(a.date));
  return newest.filter((item) => {
    const date = Date.parse(item.date);
    const words = item.title.toLowerCase().replace(/[\p{P}\p{S}]/gu, " ").replace(/\s+/g, " ").trim();
    const titleKey = `title:${words}`;
    if (!Number.isFinite(date) || date < start || date > end || seen.has(item.id) || seen.has(titleKey)) return false;
    seen.add(item.id);
    seen.add(titleKey);
    return true;
  });
}
