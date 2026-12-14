import type { BillBrief, EvidenceLink } from "./bill-briefs.ts";

const link = (label: string, href: string): EvidenceLink => ({ label, href });
const checkedOn = "2026-12-14";
const federalVote = "Listed for possible House consideration Dec. 15 or later that week. No bill-specific vote time was verified.";
const mondayVote = "Listed for possible House consideration Monday, Dec. 14, with votes deferred to 5:30 p.m. Central. No bill-specific vote time or result was verified at review.";
const leaderSchedule = link("House Majority Leader’s schedule", "https://www.majorityleader.gov/schedule/weekly-schedule.htm");
function federal(number: number, chamber: "hr" | "s") {
  const id = chamber + number;
  return {
    id: "119-" + id, level: "federal" as const, stage: "pending" as const,
    number: (chamber === "hr" ? "H.R. " : "S. ") + number, checkedOn, showThrough: "2026-12-18",
    official: link("Bill and actions on Congress.gov", `https://www.congress.gov/bill/119th-congress/${chamber === "hr" ? "house-bill" : "senate-bill"}/${number}`),
  };
}
const billText = (id: string) => link("Official text on GovInfo", `https://www.govinfo.gov/content/pkg/BILLS-119${id}/xhtml/BILLS-119${id}.html`);
const federalStatus = (type: "s" | "hr", id: number, text: string) => ({
  text, nextVote: [255, 2805, 2666].includes(id) ? mondayVote : federalVote, voteSource: leaderSchedule,
  source: link("Official bill action record", `https://www.govinfo.gov/bulkdata/BILLSTATUS/119/${type}/BILLSTATUS-119${type}${id}.xml`),
});

// Reviewed bill versions and dated statuses. Maintenance requirements: docs/bill-briefs.md.
export const legislationBriefs: readonly BillBrief[] = [
  {
    ...federal(2666, "s"), title: "Coordinate efforts against unlawful robocalls from abroad",
    version: link("Official text posted for House consideration", "https://docs.house.gov/billsthisweek/20261214/BILLS-119s2666es.pdf"),
    versionLabel: "Senate-passed text posted for the House floor",
    does: "Requires the Federal Communications Commission to set up a government and industry task force and report to Congress on ways to curb unlawful robocalls from abroad. It does not automatically block calls.",
    legalChange: "Changes one federal notice about tracing suspected illegal calls from annual to every three years. It adds protections from legal liability for certain information-sharing by the designated industry tracing group and requires rules for bonds of up to $100,000 for certain voice providers.",
    affected: "Phone users could benefit if enforcement improves. Federal agencies and the tracing group would take on new responsibilities, and some voice providers could have to post a bond.",
    fiscal: { basis: "earlier-estimate", text: "For the earlier committee version, CBO estimated less than $500,000 in net federal implementation costs over 2026–2031, subject to appropriations. It could not determine the costs of the private-sector mandates.", source: link("CBO committee-version estimate", "https://www.cbo.gov/publication/62470") },
    arguments: { basis: "analysis", for: "Better coordination and bonding could make it easier to identify and deter unlawful callers.", against: "Bonds could burden affected providers, and immunity could reduce legal recourse for covered disclosures. A task force report does not guarantee fewer calls." },
    status: federalStatus("s", 2666, "The Senate passed it August 3, 2026. The House received it and held it at the desk August 10. No House passage was verified at review."),
    sources: [],
  },
  {
    ...federal(2805, "hr"), title: "Coordinate federal broadband programs",
    version: link("Official text posted for House consideration", "https://docs.house.gov/billsthisweek/20261214/h2805_rh_xml.pdf"),
    versionLabel: "House floor text",
    does: "Requires the federal telecommunications agency in the Commerce Department to send Congress a national broadband strategy within one year, then develop and carry out a plan with other agencies. The Government Accountability Office would review the results.",
    legalChange: "Adds planning, coordination and reporting duties to existing broadband programs. It does not create a grant, pay for an internet connection, or guarantee service at an address.",
    affected: "Federal agencies would do the planning. State, local and Tribal governments that apply for broadband support could benefit if it becomes easier to use the existing programs. Effects on households would depend on implementation.",
    fiscal: { basis: "earlier-estimate", text: "CBO estimated about $5 million for the committee version over 2027–2031, if Congress provides the funds. That estimate is for the version ordered reported, not a separate score of the posted floor text.", source: link("CBO estimate", "https://www.cbo.gov/publication/62863") },
    arguments: { basis: "analysis", for: "Coordinating existing programs could reduce duplicate work and help communities find funding or navigate permits.", against: "The strategy and reporting take staff time and money without guaranteeing more connections or lower prices." },
    status: federalStatus("hr", 2805, "The House Energy and Commerce Committee voted 34–0 to advance it on Sept. 16, 2026. It has not passed the House."),
    sources: [link("Official committee vote", "https://docs.house.gov/meetings/IF/IF00/20260916/119573/CRPT-119-IF00-Vote015-20260916.pdf")],
  },
  {
    id: "119-hjres152", level: "federal", stage: "pending", number: "H.J. Res. 152",
    title: "Put the federal voting citizenship rule in the Constitution", checkedOn, showThrough: "2026-12-18",
    official: link("Resolution and actions on Congress.gov", "https://www.congress.gov/bill/119th-congress/house-joint-resolution/152"),
    version: billText("hjres152ih"), versionLabel: "Introduced text posted for the House floor",
    does: "Proposes a constitutional amendment limiting voting in federal primaries and other elections for president, vice president, presidential electors and Congress to U.S. citizens.",
    legalChange: "Federal law already generally bars noncitizens from voting for federal offices. This would put the rule in the Constitution if ratified. State legislatures would have to set enforcement rules, which Congress could make or change. The proposal doesn’t prescribe proof-of-citizenship documents or directly change state and local races.",
    affected: "The amendment would bind lawmakers and election officials. The text does not add a new step for eligible voters. Any specific voter verification steps would depend on later implementing legislation.",
    fiscal: { basis: "no-verified-estimate", text: "The resolution does not appropriate money or specify a new verification program. No official cost estimate was verified." },
    arguments: { basis: "analysis", for: "Making the rule constitutional would give it a uniform, durable basis that Congress could not change through ordinary legislation.", against: "Federal law already generally bars the practice, so a constitutional amendment may be unnecessary. Putting the rule in the Constitution would also make future changes more difficult." },
    status: { text: "Referred to the House Judiciary Committee on March 19, 2026. It has not been adopted. A proposed amendment requires two-thirds support in both chambers and ratification by conventions in three-fourths of the states.", nextVote: "Listed for possible House consideration Dec. 15 or later that week. No resolution-specific vote time was verified.", source: link("Official resolution action record", "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hjres/BILLSTATUS-119hjres152.xml"), voteSource: leaderSchedule },
    sources: [link("Current federal law (18 U.S.C. § 611)", "https://uscode.house.gov/us/usc/119-136/t18/s611/"), link("Amendment process (Article V)", "https://constitution.congress.gov/browse/article-5/")],
  },
  {
    ...federal(4009, "s"), title: "Sanctions for forced organ harvesting",
    version: billText("s4009es"), versionLabel: "Senate-passed text",
    does: "Requires the president to identify and sanction foreign people and entities found to knowingly and directly carry out or facilitate forced organ harvesting in China. It also requires a federal report assessing the practice.",
    legalChange: "Makes targeted sanctions mandatory in these cases, rather than relying on broader existing sanctions authority. It blocks covered property and financial dealings and restricts entry to the U.S. for listed individuals. It has exceptions and a five-year sunset.",
    affected: "People and organizations placed on the sanctions list, federal agencies enforcing the restrictions, and banks and businesses that deal with listed parties. Any benefit to victims would come indirectly through investigation and pressure.",
    fiscal: { basis: "earlier-estimate", text: "For the Senate committee version, CBO estimated less than $500,000 in report costs over 2026–2031 if funded, and a net federal deficit reduction of less than $500,000 over 2026–2036. That is not a score of the Senate-passed text.", source: link("CBO estimate", "https://www.cbo.gov/publication/62605") },
    arguments: { basis: "analysis", for: "Targeted restrictions could impose consequences without broadly restricting trade.", against: "Identifying responsible parties is difficult, compliance takes resources, and U.S. sanctions do not guarantee accountability abroad." },
    status: federalStatus("s",4009,"The Senate passed it Sept. 28, 2026. The House received it and held it at the desk Oct. 5. It is not law."),
    sources: [link("Senate passage in the Congressional Record","https://www.govinfo.gov/content/pkg/CREC-2026-09-28/html/CREC-2026-09-28-pt1-PgS5120-5.htm")],
  },
  {
    ...federal(3307, "hr"), title: "U.S. cooperation in the eastern Mediterranean",
    version: billText("hr3307ih"), versionLabel: "Introduced text posted for the floor",
    does: "Tells the State Department to prioritize energy security and defense cooperation with Egypt, Greece, Cyprus and Israel. It allows talks with regional partners and requires studies and reports to Congress.",
    legalChange: "Adds diplomacy, studies and reporting duties alongside existing regional cooperation policy. It does not approve a construction project or create an entitlement.",
    affected: "Federal agencies and cooperating governments have the main responsibilities. Energy, transport and technology businesses might benefit from later agreements, but this bill does not award them money.",
    fiscal: { basis: "earlier-estimate", text: "CBO estimated $1 million over 2026–2030 for the committee-ordered version, if Congress provides funding. That is not a score of the introduced version posted for the floor.", source: link("CBO estimate", "https://www.cbo.gov/publication/62031") },
    arguments: { basis: "analysis", for: "Closer cooperation could diversify energy links and strengthen security partnerships.", against: "It adds work for agencies and prioritizes one region without guaranteeing new projects or agreements." },
    status: federalStatus("hr",3307,"The House Foreign Affairs Committee voted 45–2 on Jan. 21, 2026 to send it forward. It has not passed the House."),
    sources: [link("House Foreign Affairs Committee action","https://foreignaffairs.house.gov/committee-activity/markups/various-measures-30")],
  },
  {
    ...federal(1744, "s"), title: "Faster review of certain defense transfers to Taiwan",
    version: billText("s1744es"), versionLabel: "Senate-passed text",
    does: "Speeds up parts of the U.S. approval and congressional notice process for certain defense transfers to Taiwan and requires a study on speeding up certain allied transfers.",
    legalChange: "Changes how parts of the Arms Export Control Act apply to Taiwan for seven years. It does not itself approve a sale or replace the Taiwan Relations Act.",
    affected: "Taiwan, federal agencies, Congress and allied governments involved in certain transfers.",
    fiscal: { basis: "earlier-estimate", text: "For the committee version, CBO estimated less than $500,000 in direct spending changes and less than $500,000 for the report over 2026–2030 if funded, with no change in federal revenue.", source: link("CBO estimate", "https://www.cbo.gov/publication/61917") },
    arguments: { basis: "analysis", for: "Shorter review could reduce delays and make coordination easier.", against: "A shorter notice period leaves Congress less time to scrutinize individual transfers, and faster transfers could heighten regional tensions." },
    status: federalStatus("s",1744,"The Senate passed it Dec. 11, 2025. The House received it and held it at the desk Dec. 15. It is not law."),
    sources: [],
  },
  {
    ...federal(1144, "hr"), title: "Renew and expand anti-trafficking programs",
    version: link("Official text posted for House consideration", "https://docs.house.gov/billsthisweek/20261214/August%2030,%202025%20HR%201144.Submit%20for%20July%202026%20Floor%20(2).pdf"),
    versionLabel: "Replacement text posted for the House floor",
    does: "Renews federal anti-trafficking programs and adds an employment and education program for survivors. It updates prevention education and calls for more attention to trafficking in U.S. overseas development and assistance.",
    legalChange: "Changes grants and extends funding authority under the Trafficking Victims Protection Act and International Megan’s Law through fiscal year 2030. This brief describes the replacement text, not the bill as introduced.",
    affected: "Trafficking survivors who may qualify for housing, employment or educational assistance; schools and community organizations that may receive grants; federal agencies and overseas aid partners.",
    fiscal: { basis: "earlier-estimate", text: "The floor text sets aside up to $35 million a year in authorization for housing grants and $5 million a year for the hotline, public education and cybersecurity. Authorization is not spending. CBO’s earlier committee-version estimate was $654 million over 2026–2030 and $419 million over 2031–2035 if funded; those figures do not score this floor text.", source: link("CBO estimate of the committee version", "https://www.cbo.gov/publication/61603") },
    arguments: { basis: "mixed", for: "The sponsor and survivor advocates say training and survivor services can help identify trafficking and avoid punishing the people it harms.", against: "Larger authorizations compete with other uses of federal money. Oversight matters to make sure aid reaches survivors. No documented opposition to this text was verified.", sources: [link("Sponsor and advocates’ statements", "https://chrissmith.house.gov/news/documentsingle.aspx?DocumentID=415540")] },
    status: federalStatus("hr",1144,"The House Foreign Affairs Committee voted to advance an amended bill July 22, 2025. It has not passed the House in this Congress."),
    sources: [],
  },
  {
    ...federal(11158, "hr"), title: "Immigration rules for children and families",
    version: billText("hr11158ih"), versionLabel: "Introduced text posted for the floor",
    does: "Requires immigration officials to keep certain adults charged only with misdemeanor improper entry with their children in detention while charges are pending. Extends expedited screening and possible return to unaccompanied children regardless of nationality, and requires sharing certain sponsors’ information with immigration officials.",
    legalChange: "Amends federal anti-trafficking and immigration law. It removes state licensing authority over covered detention facilities, changes transfer and hearing rules, and tightens eligibility for a form of immigration protection for children who can safely reunite with one parent or guardian.",
    affected: "Children and parents in immigration proceedings, prospective sponsors, detention providers, state regulators and federal agencies.",
    fiscal: { basis: "no-verified-estimate", text: "More detention, screening and hearings could increase costs; faster returns could reduce some placements. The net effect isn’t verified." },
    arguments: { basis: "analysis", for: "Keeping specified families in the same facility avoids separating them during proceedings, and a common screening process may make enforcement more consistent.", against: "Detention and fewer state safeguards could harm children; faster returns could make protection claims harder, and broader information sharing could deter sponsors." },
    status: federalStatus("hr",11158,"It was referred to the House Judiciary Committee Nov. 24, 2026. It has not passed the House."),
    sources: [link("Current law on unaccompanied children","https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title8-section1232&num=0&edition=prelim")],
  },
  {
    ...federal(255, "hr"), title: "Rename a VA outpatient clinic in Lubbock",
    version: link("Official amended floor text", "https://docs.house.gov/billsthisweek/20261214/H255_SUS_xml.pdf"), versionLabel: "Replacement text posted for the House floor",
    does: "Names the existing Department of Veterans Affairs outpatient clinic in Lubbock, Texas, the Lieutenant General Bernie Mittemeyer VA Clinic.",
    legalChange: "Updates federal references to that clinic. It does not change which veterans are eligible or what care they can receive.",
    affected: "Veterans and staff using the clinic, and agencies that update its signs, maps and records.",
    fiscal: { basis: "no-verified-estimate", text: "The bill does not appropriate money. Signs and documents may need updating; no cost total was verified." },
    arguments: { basis: "analysis", for: "The name would recognize Mittemeyer’s service.", against: "Changing signs and records takes resources without changing care. No documented opposition was found in the sources reviewed." },
    status: federalStatus("hr",255,"It was referred to the House Veterans’ Affairs Subcommittee on Health Feb. 11, 2025. It has not passed the House."),
    sources: [],
  },
  {
    id: "mn94-hf1141", level: "minnesota", stage: "enacted", number: "H.F. 1141", title: "Affordable housing financing and emergency assistance",
    checkedOn, showThrough: "2027-01-12",
    official: link("Official Minnesota bill and actions","https://www.revisor.mn.gov/bills/94/2025/0/HF/1141/?body=House"),
    version: link("Chapter 100 session law","https://www.revisor.mn.gov/laws/2026/0/Session%2BLaw/chapter/100/"),
    versionLabel: "Enacted law, with later changes noted",
    does: "Expands financing for affordable housing and adds money to an existing emergency housing-assistance program.",
    legalChange: "Raises the amount of housing infrastructure bonds Minnesota Housing can issue by up to $100 million and provides for state general-fund transfers to repay bonds that are issued. It also expands some local housing investment options.",
    affected: "Eligible households at risk of losing housing may receive help through the existing program. Qualifying housing developments can receive bond-backed financing.",
    fiscal: { basis: "authorized-funding", text: "Up to $100 million in additional bond authority is not an immediate $100 million appropriation. The law adds $40 million to the Family Homeless Prevention and Assistance Program. The general fund pays debt service on issued bonds.", source: link("House Fiscal Analysis tracking", "https://www.house.mn.gov/Fiscal/VFiscalDocs/2be6efde-3da3-4002-a9e2-17e6ec98cc9a.pdf#page=36") },
    arguments: { basis: "mixed", for: "The sponsor said the bonds could help build more homes, including more affordable homes. The added emergency aid is intended to help households keep their housing.", against: "Repaying the bonds takes future general-fund money, and one-time resources used here are not available for other purposes.", sources: [link("House reporting on the sponsor’s case","https://www.house.mn.gov/sessiondaily/Story/19145")] },
    status: { text: "Signed May 18, 2026 as Chapter 100, later amended by Chapter 128.", nextVote: "Already law; no upcoming vote on this bill.", source: link("Official Minnesota action history","https://www.revisor.mn.gov/bills/94/2025/0/HF/1141/?body=House") },
    sources: [link("Updated nonpartisan Senate Counsel summary","https://assets.mnsenate.gov/summ/chapter/2026/0/Chapter%20100%20Act%20Summary%202026.pdf"), link("House new-laws recap","https://www.house.mn.gov/newlaws/consolidated/2026")],
  },
];
