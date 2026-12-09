export const supremeCourtBiographies = "https://www.supremecourt.gov/about/biographies.aspx";
export const supremeCourtOaths = "https://www.supremecourt.gov/about/members_text.aspx";
export const judicialTenure = "https://constitution.congress.gov/browse/article-3/section-1/";

type Justice = {
  name: string;
  role: "Chief Justice of the United States" | "Associate Justice";
  swornIn: string;
};

export const supremeCourtJustices: readonly Justice[] = [
  { name: "John G. Roberts, Jr.", role: "Chief Justice of the United States", swornIn: "2005-09-29" },
  { name: "Clarence Thomas", role: "Associate Justice", swornIn: "1991-10-23" },
  { name: "Samuel A. Alito, Jr.", role: "Associate Justice", swornIn: "2006-01-31" },
  { name: "Sonia Sotomayor", role: "Associate Justice", swornIn: "2009-08-08" },
  { name: "Elena Kagan", role: "Associate Justice", swornIn: "2010-08-07" },
  { name: "Neil M. Gorsuch", role: "Associate Justice", swornIn: "2017-04-10" },
  { name: "Brett M. Kavanaugh", role: "Associate Justice", swornIn: "2018-10-06" },
  { name: "Amy Coney Barrett", role: "Associate Justice", swornIn: "2020-10-27" },
  { name: "Ketanji Brown Jackson", role: "Associate Justice", swornIn: "2022-06-30" },
];
