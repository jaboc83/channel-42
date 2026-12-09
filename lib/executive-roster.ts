import type { PoliticalParty } from "./representatives";

export type ExecutiveOfficial = { name: string; role: string; party?: PoliticalParty };
type ExecutiveGroup = { title: string; officials: ExecutiveOfficial[] };

export const executiveCheckedAt = "2026-12-09";
export const executiveDateLabel = "December 9, 2026";
export const executiveSources = [
  { label: "White House administration", href: "https://www.whitehouse.gov/administration/" },
  { label: "Official Cabinet roster", href: "https://www.whitehouse.gov/administration/cabinet/" },
];

export const executiveGroups: ExecutiveGroup[] = [
  {
    title: "President and vice president",
    officials: [
      { name: "Donald J. Trump", role: "President", party: "republican" },
      { name: "JD Vance", role: "Vice president", party: "republican" },
    ],
  },
  {
    title: "Cabinet department heads",
    officials: [
      { name: "Marco Rubio", role: "Secretary of State" },
      { name: "Scott Bessent", role: "Secretary of the Treasury" },
      { name: "Pete Hegseth", role: "Secretary of Defense (Secretary of War)" },
      { name: "Todd Blanche", role: "Attorney General" },
      { name: "Doug Burgum", role: "Secretary of the Interior" },
      { name: "Brooke Rollins", role: "Secretary of Agriculture" },
      { name: "Howard Lutnick", role: "Secretary of Commerce" },
      { name: "Keith Sonderling", role: "Secretary of Labor" },
      { name: "Robert F. Kennedy Jr.", role: "Secretary of Health and Human Services" },
      { name: "Scott Turner", role: "Secretary of Housing and Urban Development" },
      { name: "Sean Duffy", role: "Secretary of Transportation" },
      { name: "Chris Wright", role: "Secretary of Energy" },
      { name: "Linda McMahon", role: "Secretary of Education" },
      { name: "Doug Collins", role: "Secretary of Veterans Affairs" },
      { name: "Markwayne Mullin", role: "Secretary of Homeland Security" },
    ],
  },
  {
    title: "Other Cabinet officials listed by the White House",
    officials: [
      { name: "Lee Zeldin", role: "Administrator of the Environmental Protection Agency" },
      { name: "Russ Vought", role: "Director of the Office of Management and Budget" },
      { name: "Jay Clayton", role: "Director of National Intelligence" },
      { name: "John Ratcliffe", role: "Director of the Central Intelligence Agency" },
      { name: "Jamieson Greer", role: "United States Trade Representative" },
      { name: "Kelly Loeffler", role: "Administrator of the Small Business Administration" },
    ],
  },
];
