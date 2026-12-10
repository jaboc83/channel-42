export const exploreFragment = "#explore";
export const exploreChecked = "2026-12-09";

export const historyCalendarLink = {
  label: "Dakota County Historical Society events",
  href: "https://dakotahistory.org/events/",
} as const;

type GuideLink = { label: string; href: string };
type ExploreCard = {
  title: string;
  location: string;
  access: string;
  description: string;
  links: readonly [GuideLink, ...GuideLink[]];
};
type ExploreGroup = { id: string; title: string; cards: readonly ExploreCard[] };

const library = "https://dakotacountymn.gov/library/services";
const heritageReservations = {
  label: "Reserve at Heritage Library",
  href: "https://dakotacountylibrary.libcal.com/spaces?c=0&gid=9528&lid=5218",
};
const lab = { label: "Equipment and rules", href: library + "/ilab" };

export const exploreGroups: readonly ExploreGroup[] = [
  {
    id: "history", title: "Local history", cards: [
      { title: "Lakeville Area Historical Society Museum", location: "Lakeville · Heritage Center", access: "Free admission",
        description: "See photographs and artifacts from Lakeville’s past at 20110 Holyoke Avenue. Check the museum page for visiting hours and how to arrange a tour.",
        links: [{ label: "Plan your visit", href: "https://www.mnlahs.org/museum" }] },
      { title: "LeDuc Historic Estate", location: "Hastings", access: "Check tour schedule",
        description: "Visit an 1860s Gothic Revival home and learn about life on the estate. Tour dates and admission vary.",
        links: [{ label: "Tours and admission", href: "https://dakotahistory.org/leduc-historic-estate/" }] },
      { title: "Lawshe Memorial Museum", location: "South St. Paul", access: "Check museum hours",
        description: "Browse Dakota County exhibits or use the research collections to look into local and family history.",
        links: [{ label: "Museum and research info", href: "https://dakotahistory.org/lawshe-memorial-museum/" }] },
      { title: "Sibley Historic Site", location: "Mendota", access: "Seasonal tours",
        description: "Tour restored buildings and learn about the fur trade, the Dakota people and Minnesota’s early statehood. Check for seasonal openings.",
        links: [{ label: "Hours and tour information", href: "https://dakotahistory.org/sibley-historic-site/" }] },
    ],
  },
  {
    id: "make", title: "Make something", cards: [
      { title: "Sew at the library", location: "Lakeville · Heritage Library", access: "Reserve equipment",
        description: "Use an iLAB sewing machine or serger to mend clothes or work on a project. Bring your own fabric and thread.",
        links: [heritageReservations, lab] },
      { title: "Try 3D printing", location: "Lakeville · Heritage Library", access: "Reserve equipment",
        description: "Bring a 3D model to print in the iLAB. The library supplies PLA filament. Check the equipment guide for other branches.",
        links: [heritageReservations, lab] },
    ],
  },
  {
    id: "borrow", title: "Borrow a pass", cards: [
      { title: "Minnesota state park vehicle pass", location: "Inver Glen or Kaposia Library", access: "Free · Seven days",
        description: "Pick one up in person with a library card. Dakota County issues passes first come, first served at these two branches; they can’t be reserved or renewed.",
        links: [{ label: "Dakota County checkout rules", href: library + "/state-park-pass" },
          { label: "Other participating libraries", href: "https://www.dnr.state.mn.us/state-parks/minnesota-state-parks-library-program.html" }] },
      { title: "Arts and museum passes", location: "Via Dakota County Library", access: "Library card and PIN",
        description: "Use smARTpass to find free or discounted offers from participating arts organizations. Availability depends on the venue and date.",
        links: [{ label: "See how smARTpass works", href: library + "/smartpass" }] },
    ],
  },
];

export const exploreSources = [
  { label: "Lakeville Area Historical Society", href: "https://www.mnlahs.org/museum" },
  { label: "Dakota County Historical Society sites", href: "https://dakotahistory.org/plan-a-visit/" },
  lab,
  { label: "Dakota County Library state park passes", href: library + "/state-park-pass" },
  { label: "Minnesota DNR library pass program", href: "https://www.dnr.state.mn.us/state-parks/minnesota-state-parks-library-program.html" },
  { label: "smARTpass", href: library + "/smartpass" },
] as const;
