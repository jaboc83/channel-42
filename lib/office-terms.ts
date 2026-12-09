import { supremeCourtJustices, supremeCourtOaths } from "./supreme-court.ts";

export type OfficeTerm =
  | { kind: "elected"; start: string; end: string; source: string; note?: string }
  | { kind: "appointed"; start: string; source: string; inOfficeBy?: boolean }
  | { kind: "judicial"; start: string; source: string };

const city = "https://www.lakevillemn.gov/428/City-Council";
const cityElection2022 = "https://electionresults.sos.mn.gov/results/Index?ErsElectionId=149&FipsCode=35180&scenario=LocalMunicipality&show=Go";
const cityOath2025 = "https://www.lakevillemn.gov/ArchiveCenter/ViewFile/Item/1711#page=1";
const school = "https://www.isd194.org/district/school-board";
const county = "https://dakota.legistar.com/DepartmentDetail.aspx?GUID=3923E9D5-0BC5-41D1-BCD5-5B41FB31426E&ID=45279&Mode=MainBody";
const twentiethAmendment = "https://www.archives.gov/founding-docs/amendments-11-27";

const elected = (start: string, end: string, source: string, note?: string): OfficeTerm =>
  ({ kind: "elected", start, end, source, ...(note ? { note } : {}) });
const appointed = (start: string, source: string, inOfficeBy = false): OfficeTerm =>
  ({ kind: "appointed", start, source, ...(inOfficeBy ? { inOfficeBy: true } : {}) });

export const officeTerms: Record<string, OfficeTerm> = {
  "Luke Hellier": elected("2023-01-03", "2026-12-31", city),
  "John Bermel": elected("2025-01-06", "2028-12-31", cityOath2025),
  "Joshua Lee": elected("2023-01", "2026-12-31", cityElection2022),
  "Michelle Volk": elected("2023-01", "2026-12-31", cityElection2022),
  "Dan Wolter": elected("2025-01-06", "2028-12-31", cityOath2025),
  "Amber Cameron": elected("2025-01-06", "2029-01-07", school),
  "Carly Anderson": elected("2023-01-03", "2027-01-04", school),
  "Paul Carbone": elected("2025-01-06", "2029-01-07", school),
  "Tony Reichenberger": elected("2025-11-19", "2027-01-04", school, "Elected to finish a partial term."),
  "Matt Swanson": elected("2025-01-06", "2029-01-07", school),
  "Brian Thompson": elected("2023-01-03", "2027-01-04", school),
  "Bill Droste": elected("2025-01", "2029-01-02", county),
  "Mary Liz Holberg": elected("2023-01", "2027-01-05", county),
  "Jeff Witte": elected("2025-01-06", "2027-01-03", "https://www.lrl.mn.gov/legdb/fulldetail?ID=15570"),
  "Zach Duckworth": elected("2023-01-02", "2027-01-03", "https://www.lrl.mn.gov/legdb/fulldetail?ID=15558"),
  "Angie Craig": elected("2025-01-03", "2027-01-03", "https://clerk.house.gov/members/C001119/"),
  "Amy Klobuchar": elected("2025-01-03", "2031-01-03", "https://www.senate.gov/pagelayout/reference/two_column_table/Class_I.htm", "Scheduled Senate term end; the actual departure date has not been confirmed."),
  "Tina Smith": elected("2021-01-03", "2027-01-03", "https://www.senate.gov/pagelayout/reference/two_column_table/Class_II.htm"),
  "Donald J. Trump": elected("2025-01-20", "2029-01-20", twentiethAmendment),
  "JD Vance": elected("2025-01-20", "2029-01-20", twentiethAmendment),
  "Marco Rubio": appointed("2025-01-21", "https://history.state.gov/departmenthistory/people/rubio-marco"),
  "Scott Bessent": appointed("2025-01-28", "https://home.treasury.gov/news/press-releases/sb0001"),
  "Pete Hegseth": appointed("2025-01-25", "https://history.defense.gov/Multimedia/Biographies/Article-View/Article/4244292/peter-b-hegseth/"),
  "Todd Blanche": appointed("2026-08-10", "https://www.justice.gov/ag/staff-profile/meet-attorney-general"),
  "Doug Burgum": appointed("2025-01-31", "https://www.doi.gov/pressreleases/opening-statement-55th-secretary-interior-doug-burgum"),
  "Brooke Rollins": appointed("2025-02-13", "https://www.fna.usda.gov/newsroom/usda-0021.25"),
  "Howard Lutnick": appointed("2025-02-21", "https://www.whitehouse.gov/gallery/president-trump-attends-swearing-in-of-commerce-secretary-howard-lutnick/"),
  "Keith Sonderling": appointed("2026-10-02", "https://www.dol.gov/index.php/newsroom/releases/osec/osec20261009"),
  "Robert F. Kennedy Jr.": appointed("2025-02-13", "https://www.hhs.gov/press-room/eo-maha.html"),
  "Scott Turner": appointed("2025-02-05", "https://www.hud.gov/press/press_releases_media_advisories/hud_no_25_025"),
  "Sean Duffy": appointed("2025-01-28", "https://www.transportation.gov/briefing-room/sean-duffy-sworn-secretary-us-department-transportation-and-takes-immediate-action"),
  "Chris Wright": appointed("2025-02-03", "https://www.energy.gov/articles/statement-energy-secretary-chris-wright"),
  "Linda McMahon": appointed("2025-03-03", "https://www.ed.gov/about/ed-organization/meet-secretary-of-education/linda-e-mcmahon"),
  "Doug Collins": appointed("2025-02-05", "https://department.va.gov/staff-biographies/douglas-a-collins/"),
  "Markwayne Mullin": appointed("2026-03-24", "https://www.whitehouse.gov/releases/2026/03/secretary-markwayne-mullin-is-ready-to-deliver-on-president-trumps-agenda/"),
  "Lee Zeldin": appointed("2025-01-29", "https://www.epa.gov/aboutepa/epa-administrator"),
  "Russ Vought": appointed("2025-02-07", "https://transportation.house.gov/news/documentsingle.aspx?DocumentID=408221", true),
  "Jay Clayton": appointed("2026-08-03", "https://www.odni.gov/14064/pr-12-26/"),
  "John Ratcliffe": appointed("2025-01-23", "https://www.cia.gov/stories/story/john-ratcliffe-sworn-in-as-cia-director"),
  "Jamieson Greer": appointed("2025-02-27", "https://ustr.gov/sites/default/files/files/Calendar%20Logs/Calendar%20Logs%202025/AJG%20Calendar%20Year-to-Date_Redacted.pdf#page=1", true),
  "Kelly Loeffler": appointed("2025-02-20", "https://legacy.sba.gov/article/2025/02/20/sba-administrator-kelly-loeffler-issues-statement"),
  ...Object.fromEntries(supremeCourtJustices.map(({ name, swornIn }) => [
    name, { kind: "judicial", start: swornIn, source: supremeCourtOaths } satisfies OfficeTerm,
  ])),
};

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatOfficeDate(value: string): string {
  return value.length === 7
    ? month.format(new Date(`${value}-01T12:00:00Z`))
    : day.format(new Date(`${value}T12:00:00Z`));
}

export function groupOfficeTermSources(terms: Readonly<Record<string, OfficeTerm>> = officeTerms) {
  const groups = new Map<string, string[]>();
  for (const [name, term] of Object.entries(terms)) {
    const names = groups.get(term.source) ?? [];
    names.push(name);
    groups.set(term.source, names);
  }
  return [...groups].map(([href, names]) => ({ href, names }));
}
