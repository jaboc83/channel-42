import { houseFloorWeeks, parseHouseFloorWeek, type HouseSchedule } from "../../../lib/upcoming-votes";

async function fetchWeek(monday: string) {
  const compact = monday.replaceAll("-", "");
  const response = await fetch(`https://docs.house.gov/billsthisweek/${compact}/${compact}.xml`, {
    credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
    signal: AbortSignal.timeout(6500), headers: { Accept: "application/xml, text/xml" },
  });
  if (response.status === 404) return null;
  if (!response.ok || !response.body) throw Error("House calendar unavailable");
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
  const results = await Promise.allSettled(houseFloorWeeks(new Date()).map(fetchWeek));
  const payload: HouseSchedule = {
    weeks: results.flatMap(result => result.status === "fulfilled" && result.value ? [result.value] : []),
    partial: results.some(result => result.status === "rejected"),
  };
  return Response.json(payload, {
    headers: { "Cache-Control": payload.partial ? "no-store" : "public, max-age=0, s-maxage=300" },
  });
}
