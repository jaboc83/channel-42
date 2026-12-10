import { centralDay, type CalendarEvent } from "./feed-model.ts";
import { centralZone, centralWallTime, isEventDay } from "./event-time.ts";

type EventTiming = Pick<CalendarEvent, "day" | "time" | "kind" | "startsAt" | "endsAt" | "endDay" | "endTime" | "endApproximate">;
const utcString = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const dateString = (day: string) => day.replace(/-/g, "");
const hasZone = (time: string | undefined): time is string =>
  !!time && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(time) && Number.isFinite(Date.parse(time));
const endClock = new Intl.DateTimeFormat("en-US", { timeZone: centralZone, hour: "numeric", minute: "2-digit" });
const endDate = new Intl.DateTimeFormat("en-US", { timeZone: centralZone, month: "short", day: "numeric" });

function eventStart(event: EventTiming) {
  if (!isEventDay(event.day)) return;
  return hasZone(event.startsAt) ? new Date(event.startsAt) : centralWallTime(event.day, event.time);
}

function publishedEnd(event: EventTiming, start: Date) {
  const value = hasZone(event.endsAt) ? new Date(event.endsAt) : centralWallTime(event.day, event.endTime);
  if (value && +value > +start) return value;
}

export function eventEndLabel(event: EventTiming) {
  const start = eventStart(event);
  const end = start && publishedEnd(event, start);
  if (!end) return;
  const day = centralDay(end) === event.day ? "" : `${endDate.format(end)} `;
  return `${event.endApproximate ? "about " : ""}${day}${endClock.format(end)}`;
}

export function eventCalendarDates(event: EventTiming): { dates: string; note?: string } | undefined {
  if (!isEventDay(event.day)) return;
  const start = eventStart(event);
  if (!start) {
    const exclusive = event.endDay && isEventDay(event.endDay) && event.endDay > event.day ? event.endDay
      : new Date(Date.parse(event.day + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
    return { dates: `${dateString(event.day)}/${dateString(exclusive)}`,
      note: "Saved as an all-day reminder. Check the source for times and availability." };
  }
  const exactEnd = publishedEnd(event, start);
  const minutes = event.kind === "sports" ? 150 : 60;
  return { dates: `${utcString(start)}/${utcString(exactEnd ?? new Date(+start + minutes * 60000))}`,
    ...(exactEnd ? (event.endApproximate ? { note: "The organizer lists an approximate duration. Check the official listing for changes." } : {})
      : { note: "The end time is an estimate. Check the official listing for changes." }) };
}

export function eventGoogleCalendarUrl(event: CalendarEvent): string | undefined {
  const timing = eventCalendarDates(event);
  if (!timing) return;
  const location = [event.venue, event.area].filter((value, index, pieces) => value && pieces.indexOf(value) === index).join(", ");
  const details = [event.kind === "opening" ? "Planned opening. Confirm before going." : undefined, timing.note,
    `Event details (${event.source}): ${event.url}`].filter(Boolean).join("\n");
  return "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: event.title, dates: timing.dates, details, location, ctz: centralZone,
  });
}
