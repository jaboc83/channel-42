import type { CalendarEvent } from "./feed-model.ts";
import type { FeaturedCalendarSource } from "./featured-calendar.ts";

// Visit Northfield's seasonal pages retain old entries and can group recurring
// dates into a single span. Use them for discovery; confirm occurrences with organizers.
const verifiedEvents: readonly CalendarEvent[] = [
  {
    id: "northfield-winter-walk-2026-12-10",
    title: "Northfield Winter Walk",
    url: "https://business.northfieldchamber.com/events/details/2026-winter-walk-10466",
    day: "2026-12-10", time: "4:30 PM", endTime: "9:00 PM",
    area: "Northfield", venue: "Historic Downtown Northfield",
    source: "Northfield Chamber of Commerce & Tourism", kind: "community",
  },
  {
    id: "northfield-riverwalk-winter-market-2026-12-19",
    title: "Riverwalk Market Fair: Winter Market",
    url: "https://www.riverwalkmarketfair.org/",
    day: "2026-12-19", time: "9:00 AM", endTime: "1:00 PM",
    area: "Northfield", venue: "Northfield Middle School",
    source: "Riverwalk Market Fair", kind: "market",
  },
];

export const northfieldSeasonalCalendar: FeaturedCalendarSource = {
  id: "northfield-seasonal",
  name: "Visit Northfield seasonal events",
  homepage: "https://www.visitnorthfield.com/events",
  coverage: "verified-list",
  async load({ today, until }) {
    return verifiedEvents.filter(event => event.day >= today && event.day <= until);
  },
};
