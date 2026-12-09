import { centralDay, tag, textOnly } from "./feed-model.ts";

export const foodLookbackDays = 60;
const foodLookaheadDays = 30;
export const foodFragment = "#food";

export const northfieldFoodSource = {
  id: "kymn-northfield-food",
  name: "KYMN Radio",
  url: "https://kymnradio.net/category/news/feed/",
  homepage: "https://kymnradio.net/local-news/",
};

export type FoodEntry = {
  title: string;
  city: string;
  cuisine?: string;
  // Only a confirmed public business address; news headlines are not map destinations.
  address?: string;
  kind: "opened" | "closed" | "planned" | "review";
  day: string;
  dateBasis: "actual" | "reported" | "planned" | "published";
  source: string;
  href: string;
};

export function restaurantMapHref(address?: string): string | undefined {
  if (!address?.trim()) return undefined;
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", address.trim());
  return url.href;
}

export const southMetroCities = [
  "Apple Valley", "Bloomington", "Burnsville", "Eagan", "Edina", "Farmington",
  "Hastings", "Inver Grove Heights", "Lakeville", "Mendota Heights", "Northfield",
  "Prior Lake", "Rosemount", "Savage", "Shakopee", "South St. Paul", "West St. Paul",
];
const restaurant = /\b(?:restaurants?|caf[eé]|coffee shops?|bakery|eatery|diner|bistro|food hall|pizzeria|steakhouse|deli|taphouse|burger (?:joint|spot)|taco (?:shop|spot)|places? to eat|spots? to eat)(?![\p{L}\p{N}])/iu;
const opening = /\b(?:now open|has opened|opened its doors|just opened|is officially open|opened (?:today|yesterday|(?:earlier )?this (?:week|month))|just added \d+ new spots? to eat)\b/i;
const closing = /\b(?:permanently closed|closed for good|has closed|shut (?:its )?(?:doors|down)|served its last)\b/i;
const review = /\b(?:restaurant review|(?:we|i) (?:tried|ate at|tasted|dined at)|dining review)\b/i;
const uncertain = /\b(?:if all goes|plans? to|plan for|set to|aims? to|aiming to|looking to|coming soon|will open|will close|not yet open|has not opened|poised to|could (?:open|close)|due to open|temporarily|temporary closure|closed (?:today|this week|for remodel|for renovations)|reopen(?:s|ed|ing)?)\b/i;
const roundup = /\b(?:guide|ranked|roundup|readers? (?:choose|vote)|(?:best|favorite|top) (?:new )?restaurants|sponsored|advertorial)\b/i;

// A linked report only gets a cuisine label when the headline names one plainly.
const cuisineTerms: ReadonlyArray<[string, RegExp]> = [
  ["Cajun", /\bCajun (?:seafood|restaurant|food|cuisine|eatery|spot)\b/i],
  ["Tex-Mex", /\bTex[- ]Mex\b/i],
  ["Mexican", /\bMexican (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Italian-American", /\bItalian[- ]American (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Italian", /\bItalian (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Korean", /\bKorean (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Japanese", /\bJapanese (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Thai", /\bThai (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Vietnamese", /\bVietnamese (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Indian", /\bIndian (?:restaurant|food|cuisine|eatery|spot)\b/i],
  ["Mediterranean", /\bMediterranean (?:restaurant|food|cuisine|eatery|spot)\b/i],
];

function reportedCuisine(title: string): string | undefined {
  const matches = cuisineTerms.filter(([, pattern]) => pattern.test(title));
  return matches.length === 1 ? matches[0][0] : undefined;
}

function metroCity(categories: string[]) {
  const cities = southMetroCities.filter(city => categories.some(category => category.toLowerCase() === city.toLowerCase()));
  return cities.length === 1 ? cities[0] : undefined;
}

// These RSS entries are published reports, not independently verified doors-open dates.
export function parseFoodReports(body: string, source: string, feed: "scoop" | "kymn" = "scoop"): FoodEntry[] {
  if (!/<rss\b/i.test(body)) return [];
  const items: FoodEntry[] = [];
  for (const [, raw] of body.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const categories = [...raw.matchAll(/<category\b[^>]*>([\s\S]*?)<\/category>/gi)].map(([, value]) => textOnly(value));
    const title = textOnly(tag(raw, "title"));
    const summary = textOnly(tag(raw, "description")).slice(0, 450);
    const date = new Date(textOnly(tag(raw, "pubDate")));
    // The local radio feed has no dining category. Require explicit location and dining in the headline,
    // so restaurants mentioned in unrelated council or business coverage do not become food cards.
    const city = feed === "kymn"
      ? (/\bNorthfield\b/i.test(title) && restaurant.test(title) ? "Northfield" : undefined)
      : (categories.some(value => /^food & drink$/i.test(value)) ? metroCity(categories) : undefined);
    if (!city || !title || title.length > 220 ||
        !Number.isFinite(+date) || roundup.test(title) || uncertain.test(title) ||
        (!restaurant.test(title) && !restaurant.test(summary))) continue;

    let href: string;
    try {
      const url = new URL(textOnly(tag(raw, "link")));
      const validLink = feed === "kymn"
        ? url.origin === "https://kymnradio.net" && /^\/\d{4}\/\d{2}\/\d{2}\/[a-z0-9-]+\/$/i.test(url.pathname)
        : url.origin === "https://www.southmetroscoop.com" && url.pathname.startsWith("/blog/");
      if (!validLink || url.username || url.password) continue;
      url.search = "";
      url.hash = "";
      href = url.href;
    } catch { continue; }

    const kind = review.test(title) ? "review"
      : closing.test(title) && !uncertain.test(summary) ? "closed"
      : opening.test(title) && !uncertain.test(summary) ? "opened" : undefined;
    if (!kind) continue;
    const cuisine = reportedCuisine(title);
    items.push({ title, city, ...(cuisine ? { cuisine } : {}), kind, day: centralDay(date), dateBasis: kind === "review" ? "published" : "reported", source, href });
  }
  return items;
}

function dayShift(day: string, offset: number) {
  const value = new Date(day + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + offset);
  return value.toISOString().slice(0, 10);
}

export function collectFood(curated: readonly FoodEntry[], reports: readonly FoodEntry[], now: Date): FoodEntry[] {
  const today = centralDay(now);
  const start = dayShift(today, 1 - foodLookbackDays);
  const future = dayShift(today, foodLookaheadDays);
  const curatedLinks = new Set(curated.map(({ href }) => href));
  const seen = new Set<string>();
  return [...curated, ...reports.filter(row => !curatedLinks.has(row.href))]
    .filter(entry => {
      const { kind, day, title, city } = entry;
      const id = `${kind}|${city}|${title}`.toLowerCase();
      if (seen.has(id)) return false;
      if (kind === "planned" ? day < today || day > future : day < start || day > today) return false;
      seen.add(id);
      return true;
    })
    .sort((a, b) => b.day.localeCompare(a.day) || a.title.localeCompare(b.title));
}
