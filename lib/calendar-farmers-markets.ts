import { centralEventTime, readCalendarText, type CalendarWindow, type FeaturedCalendarSource } from "./featured-calendar.ts";
import type { CalendarEvent } from "./feed-model.ts";

const stPaulHomepage = "https://stpaulfarmersmarket.com/event-organizer/st-paul-farmers-market/";
const stPaulName = "Saint Paul Farmers’ Market";

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// The organizer's EventON plugin emits e.g. 2027-1-9T09:00-6:00.
function normalizeMarketStamp(value: unknown): string | undefined {
  const parts = text(value).match(/^(\d{4})-(\d{1,2})-(\d{1,2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|([+-])(\d{1,2}):(\d{2}))$/i);
  if (!parts) return;
  const [, y, m, d, h, min, sec, tz, sign, zoneHour, zoneMinute] = parts;
  const isoDay = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  const day = new Date(`${isoDay}T00:00:00Z`);
  if (!Number.isFinite(+day) || day.toISOString().slice(0, 10) !== isoDay || +h > 23 || +min > 59 || +(sec ?? "00") > 59) return;
  const zone = tz.toUpperCase() === "Z" ? "Z" : `${sign}${zoneHour.padStart(2, "0")}:${zoneMinute}`;
  return `${isoDay}T${h}:${min}:${sec ?? "00"}${zone}`;
}

export function parseStPaulFarmersMarkets(html: string, window: CalendarWindow): CalendarEvent[] {
  const byDateAndSite = new Map<string, CalendarEvent>();
  const canceled = new Set<string>();
  let recognized = 0;
  for (const [, raw] of html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    let row: Record<string, unknown>;
    try { row = record(JSON.parse(raw)); } catch { continue; }
    const name = text(row.name);
    if (row["@type"] !== "Event" || !/\b(?:Lowertown|Downtown)\b/i.test(name) || !/\bfarmers?[’']? market\b/i.test(name) ||
        !text(row.eventAttendanceMode).endsWith("/OfflineEventAttendanceMode")) continue;
    const location = record(Array.isArray(row.location) ? row.location[0] : row.location);
    const street = text(record(location.address).streetAddress);
    const indoor = /^308\s+prince\b/i.test(street);
    const outdoor = /^290\s+5th\s+(?:st(?:reet)?\.?\s+)?(?:e|east)\b/i.test(street);
    if (!indoor && !outdoor) continue;
    const stamp = normalizeMarketStamp(row.startDate);
    const when = stamp ? centralEventTime(stamp) : undefined;
    let link: URL;
    try { link = new URL(text(row.url)); } catch { continue; }
    if (link.origin !== "https://stpaulfarmersmarket.com" || link.username || link.password || !link.pathname.startsWith("/events/") || !when) continue;
    const status = text(row.eventStatus);
    if (!/\/Event(?:Scheduled|Rescheduled|Cancelled|Postponed)$/.test(status)) continue;
    recognized++;
    if (when.day < window.today || when.day > window.until) continue;
    const site = indoor ? "indoor" : "outdoor";
    const id = `stp-farmers-market|${site}|${when.day}`;
    if (/\/Event(?:Cancelled|Postponed)$/.test(status)) {
      canceled.add(id);
      byDateAndSite.delete(id);
      continue;
    }
    if (canceled.has(id) || byDateAndSite.has(id)) continue;
    link.hash = "";
    link.search = "";
    const endStamp = normalizeMarketStamp(row.endDate);
    const validEnd = stamp && endStamp && Date.parse(endStamp) > Date.parse(stamp);
    byDateAndSite.set(id, {
      id, ...when, ...(stamp ? { startsAt: new Date(stamp).toISOString() } : {}),
      ...(validEnd ? { endsAt: new Date(endStamp).toISOString() } : {}), title: `St. Paul Farmers’ Market (${indoor ? "indoor" : "outdoor"})`,
      url: link.href, area: "St. Paul", source: stPaulName, kind: "market",
      venue: indoor ? "Northern Warehouse · 308 Prince St." : "Lowertown Market · 290 5th St. E.",
    });
  }
  if (!recognized) throw Error("Missing St. Paul market schedule");
  return [...byDateAndSite.values()];
}

type ListedMarket = { id: string; name: string; homepage: string; area: string; venue: string; time: string; endTime?: string; dates: readonly string[] };
function listedMarket(input: ListedMarket): FeaturedCalendarSource {
  const { id, name, homepage, area, venue, time, endTime, dates } = input;
  return {
    id, name, homepage, coverage: "verified-list",
    async load({ today, until }) {
      return dates.filter(day => day >= today && day <= until).map(day => ({
        id: `${id}|${day}`, title: name, source: name, url: homepage, area, venue, time, endTime, day, kind: "market",
      }));
    },
  };
}

export const farmersMarketCalendars: FeaturedCalendarSource[] = [
  {
    id: "st-paul-farmers-market", name: stPaulName, homepage: stPaulHomepage,
    async load(window) { return parseStPaulFarmersMarkets(await readCalendarText(stPaulHomepage), window); },
  },
  // Exact published dates, not inferred recurrence. The links are maintained by the respective organizers.
  listedMarket({
    id: "bloomington-farmers-market", name: "Bloomington Indoor Farmers Market",
    homepage: "https://www.bloomingtonmn.gov/market/bloomington-farmers-market", area: "Bloomington",
    venue: "Bloomington Civic Plaza · 1800 W. Old Shakopee Rd.", time: "9:00 AM", endTime: "1:00 PM",
    dates: ["2026-12-12", "2027-02-13", "2027-03-13"],
  }),
  listedMarket({
    id: "eagan-indoor-market", name: "Eagan Indoor Farmers Market",
    homepage: "https://cityofeagan.com/mf-plan-visit", area: "Eagan",
    venue: "Eagan Community Center · 1501 Central Parkway", time: "3:30 PM", endTime: "6:30 PM",
    dates: ["2026-12-16", "2026-12-30", "2027-01-13", "2027-02-10", "2027-03-10", "2027-04-14"],
  }),
  listedMarket({
    id: "prior-lake-farmers-market", name: "Prior Lake Indoor Farmers Market",
    homepage: "https://www.priorlakefarmersmarket.org/", area: "Prior Lake",
    venue: "South Lake Village · 16731 Hwy 13 S", time: "10:00 AM", endTime: "1:00 PM",
    dates: ["2026-12-19"],
  }),
  listedMarket({
    id: "minneapolis-farmers-market", name: "Minneapolis Farmers Market",
    homepage: "https://www.mplsfarmersmarket.com/", area: "Minneapolis",
    venue: "Lyndale Market · 312 E Lyndale Ave N", time: "9:00 AM", endTime: "12:00 PM",
    dates: ["2026-12-12", "2026-12-19", "2027-01-09", "2027-01-23", "2027-02-06", "2027-02-20", "2027-03-06", "2027-03-20", "2027-04-03", "2027-04-10", "2027-04-17", "2027-04-24", "2027-04-25"],
  }),
];
