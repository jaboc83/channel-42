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
export type ExploreGroupId = "history" | "art" | "make" | "borrow";
type ExploreGroup = { id: ExploreGroupId; title: string; cards: readonly ExploreCard[] };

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
      { title: "Dakota City Heritage Village", location: "Farmington · Dakota County Fairgrounds", access: "Public events or tours by appointment",
        description: "See a recreated 1900-era rural village. The grounds are not a regular drop-in museum; visit during a public event or arrange a tour.",
        links: [{ label: "Visiting and tour information", href: "https://dakotacity.org/" }] },
      { title: "Northfield History Center", location: "Northfield · Downtown", access: "Check hours and admission",
        description: "See the original site of the 1876 bank raid, or follow Digital Division for a self-guided tour of downtown buildings.",
        links: [{ label: "Museum hours and admission", href: "https://www.northfieldhistory.org/" },
          { label: "Downtown self-guided tour", href: "https://www.northfieldhistory.org/digital-division-home" }] },
    ],
  },
  {
    id: "art", title: "Art & galleries", cards: [
      { title: "Lakeville Area Arts Center galleries", location: "Lakeville · Downtown", access: "Free admission",
        description: "See work by local artists, from ceramics to photography. The exhibit page lists which pieces are at the Arts Center or other city locations.",
        links: [{ label: "Exhibits and locations", href: "https://www.lakevilleareaartscenter.com/153/View-the-Galleries" }] },
      { title: "Ames Center Art Gallery", location: "Burnsville · Nicollet Avenue", access: "Check exhibit schedule",
        description: "Visit the gallery inside the Ames Center. Check the posted exhibition dates and confirm hours before making a special trip.",
        links: [{ label: "Gallery and exhibit details", href: "https://www.ames-center.com/p/art-gallery" }] },
      { title: "Northfield Arts Guild galleries", location: "Northfield · Downtown", access: "Check gallery hours",
        description: "Catch rotating regional art exhibitions in the Main and Up galleries at 304 Division Street.",
        links: [{ label: "Current exhibitions", href: "https://northfieldartsguild.org/arts/visual-arts-2/galleries/main/" },
          { label: "Hours and location", href: "https://northfieldartsguild.org/visit/" }] },
      { title: "Caponi Art Park", location: "Eagan · Diffley Road", access: "Free · Seasonal",
        description: "Walk wooded trails and see sculptures outdoors. The park is closed for winter; check the seasonal schedule before visiting.",
        links: [{ label: "Park hours and directions", href: "https://www.caponiartpark.org/visit/contact/" },
          { label: "Trail and visitor information", href: "https://www.caponiartpark.org/visit/" }] },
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
  { label: "Dakota City Heritage Village", href: "https://dakotacity.org/" },
  { label: "Northfield History Center", href: "https://www.northfieldhistory.org/" },
  { label: "Lakeville Area Arts Center galleries", href: "https://www.lakevilleareaartscenter.com/153/View-the-Galleries" },
  { label: "Ames Center Art Gallery", href: "https://www.ames-center.com/p/art-gallery" },
  { label: "Northfield Arts Guild galleries", href: "https://northfieldartsguild.org/arts/visual-arts-2/galleries/main/" },
  { label: "Caponi Art Park", href: "https://www.caponiartpark.org/visit/contact/" },
  lab,
  { label: "Dakota County Library state park passes", href: library + "/state-park-pass" },
  { label: "Minnesota DNR library pass program", href: "https://www.dnr.state.mn.us/state-parks/minnesota-state-parks-library-program.html" },
  { label: "smARTpass", href: library + "/smartpass" },
] as const;
