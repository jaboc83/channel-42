import Reader from "./reader";
import { getBrief } from "../lib/brief-server";

export const dynamic = "force-dynamic";

export default async function Home() {
  return <Reader initialBrief={await getBrief()} />;
}
