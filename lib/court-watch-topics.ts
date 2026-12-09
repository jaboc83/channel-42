import { courtOrigin } from "./court-watch";

const qp = courtOrigin + "/qp/";
export const courtTopics: Record<string, { issue: string; source: string }> = {
  "26-426": { issue: "What procedures the federal government must follow before removing someone to a country other than their own.", source: qp + "26-00426qp.pdf" },
  "25-965": { issue: "Whether someone who says a city chilled their religious exercise can sue before the city makes a final land-use decision.", source: qp + "25-00965qp.pdf" },
  "25-1017": { issue: "Whether federal law limits Arizona’s proof-of-citizenship rules for voter registration and changes to voter rolls near an election.", source: qp + "25-01017qp.pdf" },
  "25-840": { issue: "Whether parents have standing to challenge Washington laws they say interfere with decisions about their children’s gender-related care.", source: qp + "25-00840qp.pdf" },
  "25-1311": { issue: "Whether civil contempt requires violating a clear instruction in a court order, rather than the order’s intent.", source: qp + "25-01311qp.pdf" },
};
export const courtCalendarChecked = "2026-12-09";
export const januaryCalendar = courtOrigin + "/oral_arguments/argument_calendars/MonthlyArgumentCalJanuary2027.pdf";
export const scheduledCases = [
  { day: "2027-01-11", docket: "25-1223", title: "Montoya Palacios v. Liggins" },
  { day: "2027-01-11", docket: "25-1311", title: "Apple Inc. v. Epic Games, Inc." },
  { day: "2027-01-12", docket: "24-1016", title: "Riseandshine Corp. v. PepsiCo, Inc." },
  { day: "2027-01-13", docket: "25-6623", title: "Kian v. Florida" },
  { day: "2027-01-19", docket: "25-1349", title: "Marschner v. Marschner" },
  { day: "2027-01-20", docket: "25-1131", title: "Missionaries of St. John the Baptist, Inc. v. Frederic" },
] as const;
