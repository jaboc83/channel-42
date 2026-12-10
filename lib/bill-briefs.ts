import type { HouseWeek } from "./upcoming-votes.ts";

export type EvidenceLink = { label: string; href: string };
export type BillBrief = {
  id: string;
  level: "federal" | "minnesota";
  stage: "pending" | "enacted" | "closed";
  number: string;
  title: string;
  official: EvidenceLink;
  version: EvidenceLink;
  versionLabel: string;
  checkedOn: string;
  showThrough: string;
  does: string;
  legalChange: string;
  affected: string;
  fiscal: { basis: "official-estimate" | "earlier-estimate" | "authorized-funding" | "no-verified-estimate"; text: string; source?: EvidenceLink };
  arguments: {
    basis: "documented" | "analysis" | "mixed";
    for: string;
    against: string;
    sources?: readonly EvidenceLink[];
  };
  status: { text: string; nextVote: string; source: EvidenceLink; voteSource?: EvidenceLink };
  sources: readonly EvidenceLink[];
};

export const billSourceGuide = [
  { label: "Congress.gov", href: "https://www.congress.gov/", note: "Official federal bill text, actions, votes and Congressional Research Service summaries when available. GovInfo hosts official text versions and the Congressional Record." },
  { label: "Congressional Budget Office", href: "https://www.cbo.gov/about/products/ce-faq", note: "Use a score for the version it analyzes. An authorization to spend is not an appropriation or a cost estimate." },
  { label: "Minnesota House Research", href: "https://www.house.mn.gov/hrdX/Redesign/billsum.aspx", note: "Nonpartisan research; match the summary to the bill’s version or amendment." },
  { label: "Minnesota Senate Research", href: "https://www.mnsenate.gov/summaries/bill/", note: "Nonpartisan summaries for selected bills and side-by-side comparisons. The Revisor’s text controls." },
  { label: "Minnesota Legislative Budget Office", href: "https://www.lbo.mn.gov/fn/fiscalnotes.html", note: "Official fiscal notes estimate the effects of a particular version, when available." },
  { label: "Keeping Law Simple", href: "https://www.keepinglawsimple.org/editorial-standards", note: "Independent plain-English reference. Useful for leads, not a substitute for checking the official text and actions." },
  { label: "VoteImpact", href: "https://www.voteimpact.org/sources", note: "Uses public records and AI-generated summaries and scores. Useful for discovery; Channel 42 does not import its analysis or scores." },
] as const;

export const mnSession = {
  checkedOn: "2026-12-10", convenes: "2027-01-12",
  calendar: { label: "Minnesota combined legislative calendar", href: "https://www.leg.mn.gov/cal?type=all" },
  session: { label: "Official session dates", href: "https://www.lrl.mn.gov/history/sessions" },
};

export function visibleBillBriefs(briefs: readonly BillBrief[], today: string) {
  return briefs.filter(bill => bill.checkedOn <= today && bill.showThrough >= today);
}

export function houseWeeksForBill(bill: BillBrief, weeks: readonly HouseWeek[]) {
  if (bill.level !== "federal" || bill.stage !== "pending") return [];
  return weeks.filter(week => week.measures.some(measure => measure.href === bill.official.href));
}
