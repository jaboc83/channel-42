export type Topic = "local" | "state" | "civic" | "outdoors" | "culture";
export type NewsSource = {
  id: string; name: string; area: string; url: string; homepage: string;
  topics: Topic[]; format?: "dnr"; localCoverage?: "lakeville" | "nearby";
};
export type EventSource = {
  id: string; name: string; area: string; url: string; homepage: string;
  format: "ical" | "civic";
  kind?: "library" | "community";
  publicProgramsOnly?: boolean;
};

export const newsSources: NewsSource[] = [
  { id: "scoop", name: "South Metro Scoop", area: "Dakota & Scott counties", url: "https://www.southmetroscoop.com/blog/rss.xml", homepage: "https://www.southmetroscoop.com/blog", topics: ["local"], localCoverage: "nearby" },
  { id: "scoop-lakeville", name: "South Metro Scoop", area: "Lakeville", url: "https://www.southmetroscoop.com/blog/rss.xml?city=lakeville", homepage: "https://www.southmetroscoop.com/blog?city=lakeville", topics: ["local"], localCoverage: "lakeville" },
  { id: "scoop-burnsville", name: "South Metro Scoop", area: "Burnsville", url: "https://www.southmetroscoop.com/blog/rss.xml?city=burnsville", homepage: "https://www.southmetroscoop.com/blog?city=burnsville", topics: ["local"], localCoverage: "nearby" },
  { id: "scoop-food", name: "South Metro Scoop", area: "South metro", url: "https://www.southmetroscoop.com/blog/rss.xml?topic=food-drink", homepage: "https://www.southmetroscoop.com/blog/topic/food-drink", topics: ["local"], localCoverage: "nearby" },
  { id: "kdwa", name: "KDWA", area: "Hastings area", url: "https://kdwa.com/feed/", homepage: "https://kdwa.com/", topics: ["local"], localCoverage: "nearby" },
  { id: "apple-valley", name: "City of Apple Valley", area: "Apple Valley", url: "https://www.applevalleymn.gov/RSSFeed.aspx?ModID=1", homepage: "https://www.applevalleymn.gov/CivicAlerts.aspx", topics: ["local"], localCoverage: "nearby" },
  { id: "burnsville", name: "City of Burnsville", area: "Burnsville", url: "https://www.burnsvillemn.gov/RSSFeed.aspx?ModID=1", homepage: "https://burnsvillemn.gov/CivicAlerts.aspx", topics: ["local"], localCoverage: "nearby" },
  { id: "rosemount", name: "City of Rosemount", area: "Rosemount", url: "https://www.rosemountmn.gov/RSSFeed.aspx?ModID=1", homepage: "https://www.rosemountmn.gov/CivicAlerts.aspx", topics: ["local"], localCoverage: "nearby" },
  { id: "mendota", name: "City of Mendota Heights", area: "Mendota Heights", url: "https://www.mendotaheightsmn.gov/RSSFeed.aspx?ModID=1", homepage: "https://mendotaheightsmn.gov/CivicAlerts.aspx", topics: ["local"], localCoverage: "nearby" },
  { id: "minnpost-state", name: "MinnPost · State Government", area: "Minnesota", url: "https://www.minnpost.com/state-government/feed/", homepage: "https://www.minnpost.com/state-government/", topics: ["state"] },
  { id: "minnpost-greater", name: "MinnPost · Greater Minnesota", area: "Greater Minnesota", url: "https://www.minnpost.com/greater-minnesota/feed/", homepage: "https://www.minnpost.com/greater-minnesota/", topics: ["state"] },
  { id: "mpr-twin-cities", name: "MPR News · Twin Cities", area: "Twin Cities", url: "https://www.mprnews.org/feed/minnesota/twin-cities", homepage: "https://www.mprnews.org/minnesota/twin-cities", topics: ["state"] },
  { id: "mn-dnr", name: "Minnesota DNR", area: "Minnesota", url: "https://www.dnr.state.mn.us/news/index.html", homepage: "https://www.dnr.state.mn.us/news/index.html", topics: ["outdoors"], format: "dnr" },
  { id: "racket", name: "Racket", area: "Twin Cities", url: "https://racketmn.com/feed", homepage: "https://racketmn.com/", topics: ["culture"] },
];

export const metroEventLabels = { Minneapolis: "MPLS", "St. Paul": "STP" } as const;
export type MetroEventLabel = (typeof metroEventLabels)[keyof typeof metroEventLabels];

export function metroEventLabel(area: string): MetroEventLabel | undefined {
  if (area === "Minneapolis" || area === "St. Paul") return metroEventLabels[area];
}

export const calendarSources: EventSource[] = [
  { id: "dakota-library", name: "Dakota County Library", area: "Dakota County", url: "https://dakotacountylibrary.libcal.com/ical_subscribe.php?src=p&cid=9306", homepage: "https://dakotacountylibrary.libcal.com/calendar?cid=9306", format: "ical" },
  { id: "apple-valley-calendar", name: "Apple Valley calendar", area: "Apple Valley", url: "https://www.applevalleymn.gov/RSSFeed.aspx?ModID=58", homepage: "https://www.applevalleymn.gov/Calendar.aspx", format: "civic" },
  { id: "burnsville-calendar", name: "Burnsville calendar", area: "Burnsville", url: "https://www.burnsvillemn.gov/RSSFeed.aspx?ModID=58", homepage: "https://burnsvillemn.gov/Calendar.aspx", format: "civic" },
  { id: "rosemount-calendar", name: "Rosemount calendar", area: "Rosemount", url: "https://www.rosemountmn.gov/RSSFeed.aspx?ModID=58", homepage: "https://www.rosemountmn.gov/Calendar.aspx", format: "civic" },
  { id: "minneapolis-parks", name: "Minneapolis Park & Recreation Board", area: "Minneapolis", url: "https://www.minneapolisparks.org/activities-events/events/?ical=1", homepage: "https://www.minneapolisparks.org/activities-events/events/", format: "ical", kind: "community" },
  { id: "st-paul-landmark", name: "Landmark Center", area: "St. Paul", url: "https://www.landmarkcenter.org/events/?ical=1", homepage: "https://www.landmarkcenter.org/events/", format: "ical", kind: "community" },
  { id: "northfield-library", name: "Northfield Public Library", area: "Northfield", url: "https://mynpl.libcal.com/ical_subscribe.php?src=p&cid=5442", homepage: "https://mynpl.libcal.com/calendar?cid=5442", format: "ical", kind: "library", publicProgramsOnly: true },
  { id: "northfield-arts-guild", name: "Northfield Arts Guild", area: "Northfield", url: "https://northfieldartsguild.org/eventscalendar/?ical=1", homepage: "https://northfieldartsguild.org/eventscalendar/", format: "ical", kind: "community", publicProgramsOnly: true },
];

export const patchLinks = [
  { name: "Apple Valley–Rosemount", slug: "applevalley-rosemount" },
  { name: "Eagan", slug: "eagan" },
  { name: "Burnsville", slug: "burnsville" },
  { name: "Lakeville", slug: "lakeville" },
  { name: "Inver Grove Heights", slug: "invergroveheights" },
].map(({ name, slug }) => ({ name, url: `https://patch.com/minnesota/${slug}`, calendar: `https://patch.com/minnesota/${slug}/calendar` }));

export const extraLinks = [
  { name: "Bring Me The News · South Metro", url: "https://bringmethenews.com/tag/south-metro" },
  { name: "Lakeville city news", url: "https://www.lakevillemn.gov/CivicAlerts.aspx" },
  { name: "Lakeville city calendar", url: "https://www.lakevillemn.gov/Calendar.aspx" },
  { name: "Dakota County news", url: "https://dakotacountymn.gov/government/news" },
  { name: "Dakota County Parks programs", url: "https://dakotacountymn.gov/parks/programs-events" },
  { name: "Eagan city calendar", url: "https://cityofeagan.com/calendar" },
];
