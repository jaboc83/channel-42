import { tag, textOnly } from "./feed-model.ts";

const easternDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
});

export type HouseMeasure = { bill: string; title: string; href: string };
export type HouseWeek = { monday: string; measures: HouseMeasure[]; snapshotCheckedOn?: string };
export type HouseSchedule = { weeks: HouseWeek[]; partial: boolean };

export function houseFloorWeeks(now: Date) {
  const parts = Object.fromEntries(easternDay.formatToParts(now).map(part => [part.type, part.value]));
  const date = new Date(`${parts.year}-${parts.month}-${parts.day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  const thisWeek = date.toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() + 7);
  return [thisWeek, date.toISOString().slice(0, 10)];
}

// A snapshot is only usable for an exact requested week, never recycled into a later schedule.
export function savedHouseWeek(snapshot: { checkedOn: string; weeks: HouseWeek[] }, monday: string): HouseWeek | undefined {
  const week = snapshot.weeks.find(item => item.monday === monday);
  return week ? { ...week, snapshotCheckedOn: snapshot.checkedOn } : undefined;
}

export const houseFloorCalendar = "https://docs.house.gov/floor/";
export function houseFloorWeekLink(monday: string) {
  return `${houseFloorCalendar}Default.aspx?date=${monday}`;
}

export function parseHouseFloorWeek(xml: string, monday: string): HouseWeek {
  const heading = xml.match(/<floorschedule\b([^>]*)>/i)?.[1] ?? "";
  const congress = heading.match(/\bcongress-num="(\d{2,3})"/i)?.[1];
  const week = heading.match(/\bweek-date="(\d{4}-\d{2}-\d{2})"/i)?.[1];
  if (!congress || week !== monday) throw new Error("Unexpected House calendar");
  const types: Record<string, string> = {
    hr: "house-bill", s: "senate-bill", hres: "house-resolution", sres: "senate-resolution",
    hjres: "house-joint-resolution", sjres: "senate-joint-resolution",
    hconres: "house-concurrent-resolution", sconres: "senate-concurrent-resolution",
  };
  const seen = new Set<string>();
  const measures: HouseMeasure[] = [];
  for (const [, attrs, body] of xml.matchAll(/<floor-item\b([^>]*)>([\s\S]*?)<\/floor-item>/gi)) {
    if (/\bremove-date="[^"]+"/i.test(attrs) || !/\bpublish-date="[^"]+"/i.test(attrs)) continue;
    const bill = textOnly(tag(body, "legis-num"));
    const match = bill.match(/^([HS](?:\.?\s*(?:[JC](?:on)?\.?\s*)?R(?:es)?)?)\.?\s*(\d{1,6})$/i);
    const key = match?.[1].replace(/[^a-z]/gi, "").toLowerCase();
    const type = key && types[key];
    const title = textOnly(tag(body, "floor-text"));
    if (!match || !type || !title || title.length > 550) continue;
    const href = `https://www.congress.gov/bill/${congress}th-congress/${type}/${match[2]}`;
    if (seen.has(href)) continue;
    seen.add(href);
    measures.push({ bill, title, href });
  }
  return { monday, measures };
}

export const voteAgendas = [
  { title: "U.S. Senate", area: "Minnesota’s two U.S. senators", links: [
    { label: "Next vote & floor updates", href: "https://www.dailypress.senate.gov/on-the-floor/" },
    { label: "Senate floor schedule", href: "https://www.senate.gov/legislative/legislative_home.htm" },
  ] },
  { title: "Minnesota House", area: "District 57B", links: [
    { label: "Calendar for the Day", href: "https://www.house.mn.gov/cco/calendar.asp" },
    { label: "Supplemental Calendar", href: "https://www.house.mn.gov/cco/calendarsup.asp" },
    { label: "Fiscal Calendar", href: "https://www.house.mn.gov/cco/fiscal.asp" },
  ] },
  { title: "Minnesota Senate", area: "District 57", links: [
    { label: "Senate calendar", href: "https://www.senate.mn/orders/calendar.html" },
    { label: "Orders of Business", href: "https://www.senate.mn/orders/index.html" },
  ] },
  { title: "Lakeville City Council", area: "Ordinances, resolutions and other actions", links: [
    { label: "Council agendas & packets", href: "https://www.lakevillemn.gov/129/Agendas-Minutes" },
  ] },
  { title: "ISD 194 School Board", area: "School policies, budgets and other actions", links: [
    { label: "Board agendas & materials", href: "https://meetings.boardbook.org/Public/Organization/1160" },
  ] },
  { title: "Dakota County Board", area: "County actions and resolutions", links: [
    { label: "Commissioner meetings & agendas", href: "https://dakotacountymn.gov/government/board-of-commissioners/commissioner-meetings" },
  ] },
] as const;
