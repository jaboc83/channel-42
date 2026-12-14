import type { CalendarEvent } from "./feed-model.ts";
import type { FeaturedCalendarSource } from "./featured-calendar.ts";

// Dated, locally relevant events verified against the linked organizer pages.
const dates: readonly CalendarEvent[] = [
  {
    id: "local|indihut-open-house|2026-12-15", day: "2026-12-15", time: "11:00 AM", endTime: "12:00 PM",
    title: "IndiHut open house and ribbon cutting", area: "Lakeville", venue: "IndiHut Veggie Kitchen",
    source: "Lakeville Chamber of Commerce", kind: "community",
    url: "https://business.lakevillechamber.org/events/details/ribbon-cutting-indihut-restaurant-407373",
  },
  {
    id: "local|nye-booktroverts|2026-12-31", day: "2026-12-31", time: "8:00 PM", endTime: "10:00 PM",
    title: "NYE for Booktroverts", area: "Lakeville", venue: "Niche Books", source: "Niche Books", kind: "community",
    url: "https://nichebooksmn.com/event/nye-for-booktroverts-2026/",
  },
  {
    id: "local|minny-is-unrivaled|2027-01-24", day: "2027-01-24", time: "1:00 PM",
    title: "Minny is Unrivaled: Mist–Lunar Owls and Breeze–Hive", area: "Minneapolis", venue: "Target Center",
    source: "Target Center / Unrivaled", kind: "sports",
    url: "https://www.targetcenter.com/events/detail/minnyisunrivaled",
  },
];

export const curatedLocalCalendar: FeaturedCalendarSource = {
  id: "curated-local", name: "Organizer-verified local events", coverage: "verified-list",
  homepage: "https://www.lakevillechamber.org/local-events/",
  async load({ today, until }) {
    return dates.filter(event => event.day >= today && event.day <= until);
  },
};
