export const exploreFragment = "#explore";
export const exploreChecked = "2026-12-14";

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
  amenities?: readonly string[];
  links: readonly [GuideLink, ...GuideLink[]];
};
export type ExploreGroupId = "history" | "art" | "parks" | "make" | "borrow";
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
      { title: "Hoċokata Ṫi: Dwellers of the Spirit Lake", location: "Shakopee · 2300 Tiwahe Circle", access: "Timed tickets · Check hours",
        description: "Visit the Shakopee Mdewakanton Sioux Community’s public exhibit on Mdewakanton Dakota history and culture, including creation stories and seasonal lifeways.",
        links: [{ label: "Public exhibit", href: "https://hocokatati.org/exhibits-collections/mdewakanton-dwellers-of-the-spirit-lake/" },
          { label: "Hours and tickets", href: "https://hocokatati.ticketspice.com/httickets" }] },
      { title: "The Bakken Museum", location: "Minneapolis · 3537 Zenith Ave. S.", access: "Museum admission · Check hours",
        description: "Explore Mary Shelley’s life and an illustrated story puzzle, then see a ten-minute Frankenstein object theater show that may frighten children under nine.",
        links: [{ label: "Hours and admission", href: "https://thebakken.org/visit" },
          { label: "Mary & Her Monster", href: "https://thebakken.org/exhibit/mary-her-monster" },
          { label: "Frankenstein’s Laboratory", href: "https://thebakken.org/exhibit/frankenstein-laboratory" }] },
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
    id: "parks", title: "Parks & zoos", cards: [
      { title: "Antlers Park", location: "Lakeville · 20141 Ipava Ave.", access: "Free park · Seasonal swimming",
        description: "On the east side of Lake Marion. The city lists accessible beach access and an accessible playground. Check beach status before swimming.",
        amenities: ["Swimming beach", "Accessible playground", "Fishing", "Bike & walking trails", "Picnic shelters", "Restrooms"],
        links: [{ label: "Park amenities and hours", href: "https://lakevillemn.gov/1290/Antlers-Park" }] },
      { title: "Casperson Park", location: "Lakeville · 19720 Juno Trail", access: "Free park",
        description: "A Lake Marion stop for fishing, getting on the water, or connecting to the Lake Marion Greenway.",
        amenities: ["Boat launch", "Fishing pier", "Playground", "Bike & walking trails", "Picnic shelters", "Restrooms"],
        links: [{ label: "Park and boat launch details", href: "https://www.lakevillemn.gov/1292/Casperson-Park" }] },
      { title: "Ritter Farm Park", location: "Lakeville · 19300 Ritter Trail", access: "Free park · Check trail conditions",
        description: "Wooded trails and former farmland to explore. Follow posted rules for shared and designated routes.",
        amenities: ["Hiking trails", "Cross-country skiing", "Horse trails", "Fishing", "Portable restrooms"],
        links: [{ label: "Park and trail information", href: "https://www.lakevillemn.gov/1295/Ritter-Farm-Park" }] },
      { title: "Lebanon Hills Regional Park", location: "Eagan · Visitor Center trailhead", access: "Free entry · Some activities cost extra",
        description: "Start at the Visitor Center for maps and seasonal gear rentals. Swimming is seasonal, and cross-country skiing has a separate trail fee.",
        amenities: ["Hiking", "Swimming beach", "Paddling", "Snowshoe rentals", "Fishing gear loans", "Restrooms"],
        links: [{ label: "Visitor Center and rentals", href: "https://dakotacountymn.gov/parks/parks-trails/lebanon-hills/visitor-center" },
          { label: "Park and trail conditions", href: "https://dakotacountymn.gov/parks/parks-trails/trail-conditions" }] },
      { title: "Whitetail Woods Regional Park", location: "Farmington · 17100 Station Trail", access: "Free entry · Cabin reservations extra",
        description: "Explore the trails and let kids climb and play at Fawn Crossing. For an overnight visit, reserve a camper cabin.",
        amenities: ["Hiking", "Nature play area", "Picnic shelter", "Camper cabins"],
        links: [{ label: "Park amenities and maps", href: "https://dakotacountymn.gov/parks/parks-trails/whitetail-woods" },
          { label: "Camper cabin information", href: "https://dakotacountymn.gov/parks/parks-trails/whitetail-woods/camper-cabins" }] },
      { title: "Minnesota Zoo", location: "Apple Valley", access: "Online tickets required for general admission",
        description: "Visit the indoor Tropics Trail and Discovery Bay, or try the outdoor Treetop Trail when weather permits.",
        amenities: ["Indoor exhibits", "Outdoor trails", "Treetop Trail", "Food service"],
        links: [{ label: "Hours and tickets", href: "https://mnzoo.org/plan-a-visit-2/" },
          { label: "Exhibits and trails", href: "https://mnzoo.org/trails/" }] },
      { title: "Como Park Zoo & Conservatory", location: "St. Paul", access: "Free admission · Donations welcome",
        description: "Pair the zoo’s animal exhibits with indoor gardens at the Marjorie McNeely Conservatory. Check the two facilities’ hours before going.",
        amenities: ["Zoo exhibits", "Indoor conservatory", "Wheelchair and scooter rentals"],
        links: [{ label: "Visitor map and hours", href: "https://comozooconservatory.org/visitors/visitor-map-hours/" }] },
    ],
  },
  {
    id: "make", title: "Make something", cards: [
      { title: "Dakota County Seed Library", location: "Farmington and Kaposia libraries", access: "Free for Dakota County residents",
        description: "Take up to five seed packets per person without a library card. Native seeds are typically available starting in January, and other seeds starting the first weekend in March, while supplies last. Check branch hours before visiting.",
        links: [{ label: "Seed selection and checkout rules", href: library + "/seed-library" }] },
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
  { label: "Lakeville city parks and amenities", href: "https://www.lakevillemn.gov/1291/City-Parks-and-Park-Facilities" },
  { label: "Dakota County park and trail conditions", href: "https://dakotacountymn.gov/parks/parks-trails/trail-conditions" },
  { label: "Minnesota Zoo visitor information", href: "https://mnzoo.org/plan-a-visit-2/" },
  { label: "Como Zoo and Conservatory visitor information", href: "https://comozooconservatory.org/visitors/visitor-map-hours/" },
  lab,
  { label: "Dakota County Library state park passes", href: library + "/state-park-pass" },
  { label: "Minnesota DNR library pass program", href: "https://www.dnr.state.mn.us/state-parks/minnesota-state-parks-library-program.html" },
  { label: "smARTpass", href: library + "/smartpass" },
] as const;
