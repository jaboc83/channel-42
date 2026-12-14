import type { CalendarEvent } from "./feed-model.ts";
import type { FeaturedCalendarSource } from "./featured-calendar.ts";
import { historyCalendarLink } from "./explore.ts";

const society = "Dakota County Historical Society";
type HistoryDate = Pick<CalendarEvent, "day" | "time" | "endTime" | "endApproximate" | "title" | "venue" | "area"> & { slug: string };

// The Society's WordPress endpoint does not publish event dates as structured fields.
// Review the official Upcoming list and the individual detail pages before changing these.
export const historyDatesVerified = "2026-12-14";
const tourTimes = [
  ["11:30 AM", "12:30 PM"], ["1:00 PM", "2:00 PM"], ["2:30 PM", "3:30 PM"],
  ["4:00 PM", "5:00 PM"], ["5:30 PM", "6:30 PM"],
] as const;
export const historyDates: readonly HistoryDate[] = [
  ...["2026-12-17", "2026-12-18"].flatMap(day =>
    // The organizer marks Dec. 17 at 11:30 and 1:00, and Dec. 18 at 11:30 and 5:30, sold out.
    (day === "2026-12-17" ? tourTimes.slice(2) : tourTimes.slice(1, -1)).map(([time, endTime]) => ({
      day, time, endTime, endApproximate: true, title: "Holiday Tours at LeDuc",
      venue: "LeDuc Historic Estate", area: "Hastings", slug: "dec-17-18-holiday-tours-at-leduc",
    }))),
  { day: "2026-12-19", time: "10:00 AM", endTime: "11:00 AM", title: "Stories with Santa at LeDuc", venue: "LeDuc Historic Estate", area: "Hastings", slug: "dec-19-20-stories-with-santa-at-leduc" },
  { day: "2026-12-20", time: "10:00 AM", endTime: "11:00 AM", title: "Stories with Santa at LeDuc", venue: "LeDuc Historic Estate", area: "Hastings", slug: "dec-19-20-stories-with-santa-at-leduc" },
  { day: "2027-01-28", time: "7:00 PM", endTime: "8:00 PM", title: "Midwest Genealogy Basics", venue: "Lawshe Memorial Museum", area: "South St. Paul", slug: "jan-28-americas-250th-genealogy-series-farming-factories-and-the-frontier-midwest-genealogy-basics-at-lawshe" },
];

export const historyCalendar: FeaturedCalendarSource = {
  id: "dakota-county-history",
  name: society,
  homepage: historyCalendarLink.href,
  coverage: "verified-list",
  async load({ today, until }) {
    return historyDates.filter(item => item.day >= today && item.day <= until).map(({ slug, ...item }) => ({
      ...item, id: `dakota-history|${slug}|${item.day}|${item.time ?? ""}`, url: historyCalendarLink.href + slug + "/",
      source: society, kind: "history",
    }));
  },
};
