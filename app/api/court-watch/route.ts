import { courtDay, courtOpinions, courtTerm, courtTranscripts, parseCourtList, type CourtList, type CourtWatch } from "../../../lib/court-watch";
import saved from "../../../lib/court-watch-snapshot.json";

async function readList(kind: "arguments" | "opinions", term: number, today: string): Promise<CourtList> {
  try {
    const url = kind === "arguments" ? `${courtTranscripts}/${term}` : `${courtOpinions}/${String(term).slice(-2)}`;
    const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", redirect: "error",
      signal: AbortSignal.timeout(6500), headers: { Accept: "text/html", "User-Agent": "Channel42/1.0 (public court calendars)" } });
    if (!response.ok || !response.body) throw Error("Court listing unavailable");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let html = "", bytes = 0;
    try {
      for (;;) {
        const next = await reader.read();
        if (next.done) break;
        bytes += next.value.length;
        if (bytes > 2_000_000) {
          await reader.cancel();
          throw Error("Court listing exceeds size limit");
        }
        html += decoder.decode(next.value, { stream: true });
      }
    } finally { reader.releaseLock(); }
    const entries = parseCourtList(html + decoder.decode(), kind, term, today);
    if (!entries.length && saved.term === term && today >= saved.checkedOn && saved[kind].length) {
      throw Error("Current term listing is unexpectedly empty");
    }
    return { state: "live", entries };
  } catch {
    const age = (Date.parse(today) - Date.parse(saved.checkedOn)) / 86_400_000;
    if (term === saved.term && age >= 0 && age <= 21) return { state: "saved", entries: saved[kind] };
    return { state: "unavailable", entries: [] };
  }
}

export async function GET() {
  const checkedOn = courtDay(new Date());
  const term = courtTerm(checkedOn);
  const [args, opinions] = await Promise.all([readList("arguments", term, checkedOn), readList("opinions", term, checkedOn)]);
  const result: CourtWatch = { term, checkedOn, arguments: args, opinions };
  return Response.json(result, {
    headers: { "Cache-Control": args.state === "live" && opinions.state === "live" ? "public, max-age=0, s-maxage=600" : "no-store" },
  });
}
