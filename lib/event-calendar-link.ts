import { centralZone, type CalendarEvent } from "./feed-model.ts";

type EventTiming = Pick<CalendarEvent, "day" | "time" | "kind" | "startsAt" | "endsAt" | "endDay">;
const partsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: centralZone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});
const utcString = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const dateString = (day: string) => day.replace(/-/g, "");
const dateOnly = (day: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day;
};
const hasZone = (time: string | undefined): time is string =>
  !!time && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(time) && Number.isFinite(Date.parse(time));

function centralWallTime(day: string, time: string | undefined): Date | undefined {
  const clock = time?.match(/^(1[0-2]|0?[1-9]):([0-5]\d)\s*([AP]M)$/i);
  if (!clock) return;
  const [, hour, minutes, suffix] = clock;
  const hour24 = (Number(hour) % 12) + (suffix.toUpperCase() === "PM" ? 12 : 0);
  const target = Date.parse(`${day}T${String(hour24).padStart(2, "0")}:${minutes}:00Z`);
  let candidate = target;
  for (let i = 0; i < 4; i++) {
    const parts = Object.fromEntries(partsFormatter.formatToParts(candidate).map(({ type, value }) => [type, value]));
    const wall = Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
    const delta = target - wall;
    if (!delta) return new Date(candidate);
    candidate += delta;
  }
}

export function eventCalendarDates(event: EventTiming): { dates: string; note?: string } | undefined {
  if (!dateOnly(event.day)) return;
  const start = hasZone(event.startsAt) ? new Date(event.startsAt) : centralWallTime(event.day, event.time);
  if (!start) {
    const exclusive = event.endDay && dateOnly(event.endDay) && event.endDay > event.day ? event.endDay
      : new Date(Date.parse(event.day + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
    return { dates: `${dateString(event.day)}/${dateString(exclusive)}`,
      note: "Saved as an all-day reminder. Check the source for times and availability." };
  }
  const exactEnd = hasZone(event.endsAt) && Date.parse(event.endsAt) > +start ? new Date(event.endsAt) : undefined;
  const minutes = event.kind === "sports" ? 150 : 60;
  return { dates: `${utcString(start)}/${utcString(exactEnd ?? new Date(+start + minutes * 60000))}`,
    ...(exactEnd ? {} : { note: "The end time is an estimate. Check the official listing for changes." }) };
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
