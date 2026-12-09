import { getBrief } from "../../../lib/brief-server";

export async function GET() {
  const brief = await getBrief();
  const cache = brief.sources.every((source) => source.state === "live") ? "public, max-age=0, s-maxage=300" : "no-store";
  return Response.json(brief, { headers: { "Cache-Control": cache, "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" } });
}
