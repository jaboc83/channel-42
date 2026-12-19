import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { getBrief } from "../lib/brief-server.ts";
import { newsSources } from "../lib/sources.ts";

const brief = await getBrief();
const newsIds = new Set(newsSources.map(({ id }) => id));
// A widespread upstream outage should not overwrite a good deployed snapshot.
if (!brief.sources.some(source => newsIds.has(source.id) && source.state === "live" && source.count > 0)) {
  throw new Error("No configured news source returned headlines. Keep the previous Pages deployment.");
}

const target = new URL("../dist/pages/data/", import.meta.url);
await mkdir(target, { recursive: true });
await writeFile(new URL("brief.json", target), JSON.stringify(brief) + "\n", "utf8");
console.log("Wrote", fileURLToPath(target), brief.checkedAt, {
  headlines: brief.headlines.length, events: brief.events.length, food: brief.food.length, shops: brief.shops.length,
  unavailable: brief.sources.filter(({ state }) => state === "unavailable").map(({ id }) => id),
});
