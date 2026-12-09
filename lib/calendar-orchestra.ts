import type { CalendarEvent } from "./feed-model.ts";
import type { FeaturedCalendarSource } from "./featured-calendar.ts";

const root = "https://www.minnesotaorchestra.org/tickets/calendar";
const source = "Minnesota Orchestra";

type Performance = readonly [day: string, centralTime: string];
type Program = readonly [title: string, path: string, performances: readonly Performance[]];

// Selected in-person performances checked against the orchestra's published calendar
// on 2026-12-09. Individual links are the orchestra's, with local showtimes
// cross-checked in Orchestra Hall's public event listing. The official
// page does not serve a machine-readable calendar to the site worker.
const programs: readonly Program[] = [
  ["A Charlie Brown Christmas", "holiday/a-charlie-brown-christmas-live-at-the-symphony", [["2026-12-09", "7:00 PM"]]],
  ["Home Alone in Concert", "movies-music/home-alone-in-concert-with-the-minnesota-orchestra",
    [["2026-12-11", "7:00 PM"], ["2026-12-12", "2:00 PM"], ["2026-12-12", "7:00 PM"], ["2026-12-13", "2:00 PM"]]],
  ["Handel’s Messiah", "classical/handels-messiah", [["2026-12-18", "7:00 PM"], ["2026-12-19", "8:00 PM"]]],
  ["Merry & Bright with Charles Lazarus", "holiday/merry-and-bright", [["2026-12-20", "2:00 PM"]]],
  ["Boléro: A New Year’s Celebration", "classical/a-new-years-celebration", [["2026-12-31", "8:30 PM"], ["2027-01-01", "2:00 PM"]]],
  ["Mozart, Haydn and Shostakovich", "classical/mozart-haydn-and-shostakovich", [["2027-01-08", "8:00 PM"], ["2027-01-09", "7:00 PM"]]],
  ["Amadeus Live", "movies-music/amadeus-live", [["2027-01-15", "7:00 PM"], ["2027-01-16", "7:00 PM"], ["2027-01-17", "2:00 PM"]]],
  ["Tchaikovsky Violin Concerto", "classical/tchaikovsky-violin-concerto", [["2027-01-22", "8:00 PM"], ["2027-01-23", "7:00 PM"]]],
  ["Beethoven, Britten and More", "chamber/beethoven-britten-and-more", [["2027-01-24", "2:00 PM"]]],
  ["Søndergård, Hadelich and Prokofiev", "classical/sondergard-hadelich-and-prokofiev",
    [["2027-02-11", "11:00 AM"], ["2027-02-12", "8:00 PM"], ["2027-02-13", "7:00 PM"]]],
  ["Lunar New Year Concert", "holiday/lunar-new-year-concert", [["2027-02-19", "8:00 PM"]]],
  ["Under the Red Lanterns", "family-sensory-friendly/under-the-red-lanterns", [["2027-02-21", "2:00 PM"]]],
  ["Ravel Piano Concerto in G", "classical/ravel-piano-concerto-in-g", [["2027-02-25", "11:00 AM"], ["2027-02-26", "8:00 PM"]]],
  ["Samara Joy with the Minnesota Orchestra", "live/samara-joy", [["2027-02-27", "7:00 PM"]]],
];

function verifiedPerformances(today: string, until: string): CalendarEvent[] {
  return programs.flatMap(([title, path, performances]) => performances
    .filter(([day]) => day >= today && day <= until)
    .map(([day, time]) => ({
      id: `mn-orchestra:${path}:${day}:${time}`,
      title, time, day, url: `${root}/${path}`, source,
      kind: "music" as const, venue: "Orchestra Hall", area: "Minneapolis",
    })));
}

export const orchestraCalendars: FeaturedCalendarSource[] = [{
  id: "minnesota-orchestra",
  name: source,
  homepage: root,
  coverage: "verified-list",
  load: async ({ today, until }) => verifiedPerformances(today, until),
}];
