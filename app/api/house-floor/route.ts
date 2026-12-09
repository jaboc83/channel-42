import { houseFloorWeeks, parseHouseFloorWeek, savedHouseWeek, type HouseSchedule } from "../../../lib/upcoming-votes";
import snapshot from "../../../lib/house-floor-snapshot.json";

async function fetchWeek(monday: string) {
  const compact = monday.replaceAll("-", "");
  const response = await fetch(`https://docs.house.gov/billsthisweek/${compact}/${compact}.xml`, {
    credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
    signal: AbortSignal.timeout(6500), headers: { Accept: "application/xml, text/xml, */*;q=0.5", "User-Agent": "Channel42/1.0 (public legislative calendars)" },
  });
  if (response.status === 404) return null;
  if (!response.ok || !response.body) throw Error(`House calendar HTTP ${response.status}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let xml = "";
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.length;
      if (size > 768 * 1024) {
        await reader.cancel();
        throw Error("House calendar exceeds size limit");
      }
      xml += decoder.decode(next.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
  return parseHouseFloorWeek(xml + decoder.decode(), monday);
}

export async function GET() {
  const mondays = houseFloorWeeks(new Date());
  const results = await Promise.allSettled(mondays.map(fetchWeek));
  const payload: HouseSchedule = {
    weeks: results.flatMap((result, index) => {
      if (result.status === "fulfilled") return result.value ? [result.value] : [];
      console.warn("House weekly schedule unavailable:", result.reason instanceof Error ? result.reason.message : "unknown error");
      const saved = savedHouseWeek(snapshot, mondays[index]);
      return saved ? [saved] : [];
    }),
    partial: results.some(result => result.status === "rejected"),
  };
  return Response.json(payload, {
    headers: { "Cache-Control": payload.partial ? "no-store" : "public, max-age=0, s-maxage=300" },
  });
}
