export type PoliticalParty = "republican" | "dfl" | "democratic" | "independent";
export type ContactLink = { label: string; href: string };
export type Representative = {
  name: string;
  role: string;
  party?: PoliticalParty;
  phone: string;
  email?: string;
  website?: ContactLink;
  detail?: string;
};
export type RepresentativeGroup = {
  id: string;
  title: string;
  description: string;
  contacts: Representative[];
  links: ContactLink[];
  groupEmail?: string;
};

export const representativesUpdated = "2026-12-09";
export const representativesDateLabel = "December 9, 2026";

export const districtLookups: ContactLink[] = [
  { label: "Find state and congressional districts", href: "https://gis.lcc.mn.gov/iMaps/districts/" },
  { label: "Find your county voting precinct", href: "https://pollfinder.sos.mn.gov/" },
  { label: "Check ISD 194 boundaries", href: "https://www.isd194.org/district/enroll/district-maps-and-boundaries" },
];

export const representatives: RepresentativeGroup[] = [
  {
    id: "city",
    title: "Lakeville City Council",
    description: "The mayor and four council members are elected citywide. Start here for city streets, parks, zoning, and municipal services.",
    groupEmail: "councilinfo@lakevillemn.gov",
    links: [{ label: "Official council directory", href: "https://www.lakevillemn.gov/428/City-Council" }],
    contacts: [
      { name: "Luke Hellier", role: "Mayor", phone: "612-237-2551", email: "lhellier@lakevillemn.gov" },
      { name: "John Bermel", role: "Council member", phone: "612-709-0180", email: "jbermel@lakevillemn.gov" },
      { name: "Joshua Lee", role: "Council member", phone: "763-245-3677", email: "jlee@lakevillemn.gov" },
      { name: "Michelle Volk", role: "Council member", phone: "952-270-7125", email: "mvolk@lakevillemn.gov" },
      { name: "Dan Wolter", role: "Council member", phone: "952-479-0020", email: "dwolter@lakevillemn.gov" },
    ],
  },
  {
    id: "school",
    title: "ISD 194 School Board",
    description: "Board members serve the whole district. Six members are currently serving on the seven-seat board; one seat is vacant.",
    links: [
      { label: "Official board directory", href: "https://www.isd194.org/district/school-board" },
      { label: "Meetings and public comment", href: "https://www.isd194.org/district/school-board/meetings-and-public" },
    ],
    contacts: [
      { name: "Amber Cameron", role: "Chair", phone: "952-232-2055", email: "Amber.Cameron@isd194.org" },
      { name: "Carly Anderson", role: "Vice chair", phone: "952-232-2056", email: "Carly.Anderson@isd194.org" },
      { name: "Paul Carbone", role: "Board member", phone: "952-232-2054", email: "Paul.Carbone@isd194.org" },
      { name: "Tony Reichenberger", role: "Treasurer", phone: "952-232-2059", email: "Tony.Reichenberger@isd194.org" },
      { name: "Matt Swanson", role: "Board member", phone: "952-232-2058", email: "Matt.Swanson@isd194.org" },
      { name: "Brian Thompson", role: "Board member", phone: "952-232-2057", email: "Brian.Thompson@isd194.org" },
    ],
  },
  {
    id: "county",
    title: "Dakota County Board",
    description: "Lakeville spans two county districts. Match your precinct below for county roads, libraries, and county services.",
    links: [
      { label: "Official county board directory", href: "https://dakotacountymn.gov/government/board-of-commissioners" },
      { label: "Look up your precinct", href: "https://pollfinder.sos.mn.gov/" },
    ],
    contacts: [
      { name: "Bill Droste", role: "County commissioner · District 4", detail: "Lakeville precincts 16 and 18.", phone: "651-438-4428", email: "bill.droste@co.dakota.mn.us", website: { label: "Official profile", href: "https://dakotacountymn.gov/government/board-of-commissioners/district4" } },
      { name: "Mary Liz Holberg", role: "County commissioner · District 6", detail: "Lakeville precincts 1–15 and 17.", phone: "651-438-4243", email: "maryliz.holberg@co.dakota.mn.us", website: { label: "Official profile", href: "https://dakotacountymn.gov/government/board-of-commissioners/district6" } },
    ],
  },
  {
    id: "state",
    title: "Minnesota Legislature",
    description: "State laws, the state budget, and constituent help with Minnesota agencies.",
    links: [{ label: "Official Minnesota district lookup", href: "https://gis.lcc.mn.gov/iMaps/districts/" }],
    contacts: [
      { name: "Jeff Witte", party: "republican", role: "Minnesota House · District 57B", phone: "651-296-4240", email: "rep.jeff.witte@house.mn.gov", website: { label: "Official profile", href: "https://www.house.mn.gov/members/profile/15570" } },
      { name: "Zach Duckworth", party: "republican", role: "Minnesota Senate · District 57", phone: "651-296-7633", website: { label: "Official email form", href: "https://www.mnsenate.gov/members/email-form/1246" } },
    ],
  },
  {
    id: "congress",
    title: "U.S. Congress",
    description: "Federal laws, the federal budget, and constituent help with federal agencies. Both U.S. senators represent all of Minnesota.",
    links: [
      { label: "Official U.S. House district lookup", href: "https://www.house.gov/representatives/find-your-representative" },
      { label: "Official Minnesota Senate delegation", href: "https://www.senate.gov/states/MN/intro.htm" },
    ],
    contacts: [
      { name: "Angie Craig", party: "dfl", role: "U.S. House · Minnesota’s 2nd District", phone: "651-846-2120", detail: "Eagan district office.", website: { label: "Official contact form", href: "https://craig.house.gov/contact" } },
      { name: "Amy Klobuchar", party: "dfl", role: "U.S. Senate · Minnesota", phone: "612-727-5220", detail: "Minnesota office.", website: { label: "Official contact form", href: "https://www.klobuchar.senate.gov/public/index.cfm/email-amy" } },
      { name: "Tina Smith", party: "dfl", role: "U.S. Senate · Minnesota", phone: "651-221-1016", detail: "Minnesota office.", website: { label: "Official contact form", href: "https://www.smith.senate.gov/contact/" } },
    ],
  },
];
