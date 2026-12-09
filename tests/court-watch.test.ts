import assert from "node:assert/strict";
import test from "node:test";
import { courtDay, courtTerm, docketLink, parseCourtList } from "../lib/court-watch.ts";

test("Supreme Court term rolls over on October’s first Monday in Eastern time", () => {
  assert.equal(courtDay(new Date("2026-10-05T03:59:59Z")), "2026-10-04");
  assert.equal(courtTerm("2026-10-04"), 2025);
  assert.equal(courtTerm("2026-10-05"), 2026);
  assert.equal(courtTerm("2027-09-30"), 2026);
});

test("argument transcripts are dated and local to the official Court site", () => {
  const row = (number: string, day: string, href: string) => `<tr><td><span><a href='${href}'>${number}</a></span><span>Example v. Sample</span></td><td>${day}</td></tr>`;
  const html = `Term Year: 2026 <th>Date Argued</th>
    ${row("26-4","12/09/26","../argument_transcripts/2026/26-4_1234.pdf")}
    ${row("26-4","12/09/26","../argument_transcripts/2026/26-4_1234.pdf")}
    ${row("26-5","12/10/26","../argument_transcripts/2026/26-5_1234.pdf")}
    ${row("26-6","12/09/26","https://example.com/oral_arguments/argument_transcripts/2026/26-6_1234.pdf")}`;
  assert.deepEqual(parseCourtList(html,"arguments",2026,"2026-12-09"), [{
    docket:"26-4",day:"2026-12-09",title:"Example v. Sample",href:"https://www.supremecourt.gov/oral_arguments/argument_transcripts/2026/26-4_1234.pdf",
  }]);
  assert.throws(() => parseCourtList(html,"arguments",2025,"2026-12-09"));
});

test("opinions keep the Court’s summary and distinguish an application docket", () => {
  const html = `Term Year: 2026 Opinions of the Court <tr><td>1</td><td>11/09/26</td><td>26A560</td>
    <td><a href='/opinions/26pdf/610us1r02_g3bi.pdf' title="A &amp; B">Case Name</a></td></tr>`;
  assert.deepEqual(parseCourtList(html,"opinions",2026,"2026-12-09"), [{
    docket:"26A560",day:"2026-11-09",title:"Case Name",href:"https://www.supremecourt.gov/opinions/26pdf/610us1r02_g3bi.pdf",summary:"A & B",
  }]);
  assert.equal(docketLink("26A560"), "https://www.supremecourt.gov/docket/docketfiles/html/public/26a560.html");
});
