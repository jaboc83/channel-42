import { centralDay, centralZone, type CalendarEvent } from "./feed-model.ts";
import type { FoodEntry } from "./food.ts";

export type CalendarWindow = { today: string; until: string; now: Date };
export type FeaturedCalendarSource = {
  id: string; name: string; homepage: string;
  coverage?: "verified-list";
  load: (window: CalendarWindow) => Promise<CalendarEvent[]>;
};

const payloadLimit = 2 * 1024 * 1024;
async function downloadCalendar(url: string, accept: string): Promise<string> {
  // The callers supply fixed, public upstreams; there is no visitor-supplied destination.
  const upstream = new URL(url);
  if (upstream.protocol !== "https:" || upstream.username || upstream.password) throw Error("Invalid calendar source");
  const response = await fetch(upstream, {
    cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(7500), headers: { Accept: accept },
  });
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > payloadLimit) {
    await response.body?.cancel();
    throw Error("Calendar unavailable");
  }
  const decoder = new TextDecoder();
  const reader = response.body.getReader();
  let bytes = 0, data = "";
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      bytes += next.value.length;
      if (bytes > payloadLimit) { await reader.cancel(); throw Error("Calendar exceeds size limit"); }
      data += decoder.decode(next.value, { stream: true });
    }
  } finally { reader.releaseLock(); }
  return data + decoder.decode();
}

export const readCalendarText = (url: string) => downloadCalendar(url, "text/calendar, text/html, application/xml;q=0.9");
export async function readCalendarJson(url: string): Promise<unknown> {
  return JSON.parse(await downloadCalendar(url, "application/json")) as unknown;
}

const centralTime = new Intl.DateTimeFormat("en-US", { timeZone: centralZone, hour: "numeric", minute: "2-digit" });
export function centralEventTime(iso: string): { day: string; time: string } | undefined {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso)) return;
  const stamp = new Date(iso);
  if (!Number.isFinite(+stamp)) return;
  return { day: centralDay(stamp), time: centralTime.format(stamp) };
}

export function restaurantOpeningEvents(entries: readonly FoodEntry[]): CalendarEvent[] {
  return entries.flatMap(entry => {
    if (entry.kind !== "planned" || entry.dateBasis !== "planned" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.day)) return [];
    let link: URL;
    try { link = new URL(entry.href); } catch { return []; }
    if (link.protocol !== "https:" || link.username || link.password) return [];
    return [{
      id: `opening|${entry.city}|${entry.title}|${entry.day}`,
      title: entry.title, url: link.href, day: entry.day,
      area: entry.city, source: entry.source, kind: "opening",
    }];
  });
}

export function isInsideEventRange(day: string, start = "", end = ""): boolean {
  return (!start || day >= start) && (!end || day <= end);
}

export const eventLookaheadDays = 62;
export function eventWindowEnd(today: string): string {
  const date = new Date(today + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + eventLookaheadDays);
  return date.toISOString().slice(0, 10);
}


export function identifyMarketEvent(event: CalendarEvent): CalendarEvent {
  return event.kind === "community" && /\bfarmers?['’]?\s+markets?\b/i.test(event.title)
    ? { ...event, kind: "market" }
    : event;
}

export function matchesEventType(event: CalendarEvent, value: string): boolean {
  return value === "all" || value === event.kind ||
    (value === "food" && (event.kind === "opening" || event.kind === "market"));
}
