import { centralDay, tag, textOnly } from "./feed-model.ts";
import { southMetroCities } from "./food.ts";

export type ShopEntry = {
  title: string;
  city: string;
  category?: string;
  address?: string;
  kind: "opened" | "closed";
  day: string;
  dateBasis: "actual" | "reported";
  source: string;
  href: string;
};

export const shopsLookbackMonths = 6;
export const shopsFragment = "#shops";

export const shopRoster: readonly ShopEntry[] = [{
  title: "Borrowed Blooms", city: "Lakeville", category: "Flowers & artisan gifts",
  address: "7692 160th St W, Lakeville, MN 55044",
  kind: "opened", day: "2026-11-30", dateBasis: "reported",
  source: "South Metro Scoop", href: "https://www.southmetroscoop.com/blog/borrowed-blooms-lakeville-wood-flowers",
}];

const retail = /\b(?:bookstore|bookshop|boutique|florist|(?:book|gift|flower|record|comic|bike|bicycle|antique|thrift|consignment|hobby|craft|yarn|fabric|toy|clothing|furniture|jewelry|hardware|grocery|specialty retail) (?:shop|store))s?\b/i;
const independent = /\b(?:locally owned|local family[- ]owned|local independent|independently owned|owner[- ]operated|independent (?:bookstore|bookshop|boutique|retailer|shop|store))\b/i;
const opened = /\b(?:now open|has opened|opened its doors|just opened|is officially open|opened (?:today|yesterday|(?:earlier )?this (?:week|month)))\b/i;
const closed = /\b(?:permanently closed|closed for good|shut its doors for good|closed its doors permanently)\b/i;
const excluded = /\b(?:chains?|franchis\w*|online[- ]only|pop[- ]up|temporary|temporarily|seasonal|for (?:the )?season|restaurant|café|cafe|coffee shop|tasting room|bakery|brewery|barber|salon|grand reopening|moving to|relocat\w*|rumou?rs?|will (?:open|close)|opening soon|closing soon|plans? to|set to|could (?:open|close)|anniversary|sponsored|roundup)\b/i;

export function parseShopReports(body: string, source: string, feed: "scoop" | "kymn"): ShopEntry[] {
  if (!/<rss\b/i.test(body)) return [];
  const result: ShopEntry[] = [];
  for (const [, item] of body.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const title = textOnly(tag(item, "title"));
    const summary = textOnly(tag(item, "description")).slice(0, 450);
    const context = `${title} ${summary}`;
    const categories = [...item.matchAll(/<category\b[^>]*>([\s\S]*?)<\/category>/gi)].map(([, value]) => textOnly(value).toLowerCase());
    const cities = feed === "kymn" ? (/\bNorthfield\b/i.test(title) ? ["Northfield"] : [])
      : southMetroCities.filter(city => categories.includes(city.toLowerCase()));
    const date = new Date(textOnly(tag(item, "pubDate")));
    if (cities.length !== 1 || title.length > 220 || !Number.isFinite(+date) ||
        !retail.test(title) || !independent.test(context) || excluded.test(context)) continue;
    const isOpen = opened.test(title);
    const isClosed = closed.test(title);
    if (isOpen === isClosed) continue;
    try {
      const url = new URL(textOnly(tag(item, "link")));
      const valid = feed === "kymn"
        ? url.origin === "https://kymnradio.net" && /^\/\d{4}\/\d{2}\/\d{2}\/[a-z0-9-]+\/$/i.test(url.pathname)
        : url.origin === "https://www.southmetroscoop.com" && /^\/blog\/[a-z0-9-]+\/?$/i.test(url.pathname);
      if (!valid || url.username || url.password) continue;
      url.search = "";
      url.hash = "";
      result.push({ title, city: cities[0], kind: isOpen ? "opened" : "closed", day: centralDay(date), dateBasis: "reported", source, href: url.href });
    } catch { /* Ignore invalid publisher links. */ }
  }
  return result;
}

// Calendar months, using Central dates and clamping days such as August 31 to February’s last day.
export function shopsWindowStart(today: string) {
  const cutoff = new Date(today + "T12:00:00Z");
  const day = cutoff.getUTCDate();
  cutoff.setUTCDate(1);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - shopsLookbackMonths);
  const monthEnd = new Date(Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0)).getUTCDate();
  cutoff.setUTCDate(Math.min(day, monthEnd));
  return cutoff.toISOString().slice(0, 10);
}

export function collectShops(curated: readonly ShopEntry[], reports: readonly ShopEntry[], now: Date): ShopEntry[] {
  const today = centralDay(now);
  const first = shopsWindowStart(today);
  const seen = new Set<string>();
  return [...curated, ...reports].filter(row => {
    const key = row.href.replace(/\/$/, "");
    if (row.day < first || row.day > today || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => b.day.localeCompare(a.day) || a.title.localeCompare(b.title));
}
