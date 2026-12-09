import { textOnly } from "./feed-model.ts";

export const courtOrigin = "https://www.supremecourt.gov";
export const courtCalendar = courtOrigin + "/oral_arguments/calendarsandlists.aspx";
export const courtDocket = courtOrigin + "/docket/docket.aspx";
export const courtOrders = courtOrigin + "/orders/ordersofthecourt.aspx";
export const courtOpinions = courtOrigin + "/opinions/slipopinion";
export const courtTranscripts = courtOrigin + "/oral_arguments/argument_transcript";

export type CourtEntry = { docket: string; title: string; day: string; href: string; summary?: string };
export type CourtList = { entries: CourtEntry[]; state: "live" | "saved" | "unavailable" };
export type CourtWatch = { term: number; checkedOn: string; arguments: CourtList; opinions: CourtList };

const dcDate = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });

export function courtDay(now: Date) {
  const date = Object.fromEntries(dcDate.formatToParts(now).map(part => [part.type, part.value]));
  return `${date.year}-${date.month}-${date.day}`;
}

export function courtTerm(day: string) {
  const year = Number(day.slice(0, 4));
  const october = new Date(Date.UTC(year, 9, 1, 12));
  const firstMonday = 1 + (8 - october.getUTCDay()) % 7;
  return day < `${year}-10-${String(firstMonday).padStart(2, "0")}` ? year - 1 : year;
}

export function docketLink(number: string) {
  return `${courtOrigin}/docket/docketfiles/html/public/${number.toLowerCase()}.html`;
}

function shortDay(value: string): string | undefined {
  const parts = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  if (!parts) return;
  const day = `20${parts[3]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
  const date = new Date(day + "T12:00:00Z");
  if (Number.isFinite(+date) && date.toISOString().slice(0, 10) === day) return day;
}

const docketPattern = /^\d{2}(?:-\d{1,5}|A\d{1,5})$/i;
const linkIn = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i;
const kindPath = {
  arguments: /^\/oral_arguments\/argument_transcripts\/\d{4}\/[\w-]+\.pdf$/i,
  opinions: /^\/opinions\/\d{2}pdf\/[\w-]+\.pdf$/i,
};

export function parseCourtList(html: string, kind: "arguments" | "opinions", term: number, today: string): CourtEntry[] {
  if (!new RegExp(`Term Year:\\s*${term}\\b`).test(html) ||
      !(kind === "arguments" ? /Date Argued|no (?:oral )?argument transcripts/i.test(html) : /Opinions of the Court/i.test(html))) {
    throw Error("Unrecognized Supreme Court listing");
  }
  const page = kind === "arguments" ? courtTranscripts : courtOpinions;
  const result: CourtEntry[] = [];
  const seen = new Set<string>();
  for (const [, row] of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(([, body]) => body);
    const isArgument = kind === "arguments";
    if (cells.length < (isArgument ? 2 : 4)) continue;
    const link = cells[isArgument ? 0 : 3].match(linkIn);
    if (!link) continue;
    const docket = textOnly(isArgument ? link[2] : cells[2]).toUpperCase();
    const title = textOnly(isArgument ? cells[0].replace(link[0], "") : link[2]);
    const day = shortDay(textOnly(cells[1]));
    if (!day || day > today || courtTerm(day) !== term || !title || title.length > 260 || !docketPattern.test(docket)) continue;
    let url: URL;
    try { url = new URL(link[1], page + "/" + term); } catch { continue; }
    if (url.origin !== courtOrigin || url.username || url.password || !kindPath[kind].test(url.pathname)) continue;
    if (seen.has(docket)) continue;
    seen.add(docket);
    const summary = !isArgument ? textOnly(link[0].match(/\btitle\s*=\s*(["'])([\s\S]*?)\1/i)?.[2] ?? "") : "";
    result.push({ title, docket, day, href: courtOrigin + url.pathname, ...(summary && summary.length <= 700 ? { summary } : {}) });
  }
  return result.sort((a, b) => b.day.localeCompare(a.day)).slice(0, 12);
}
