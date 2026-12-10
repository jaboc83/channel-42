import assert from "node:assert/strict";
import test from "node:test";
import { legislationBriefs } from "../lib/bill-brief-roster.ts";
import { type BillBrief, billSourceGuide, houseWeeksForBill, visibleBillBriefs } from "../lib/bill-briefs.ts";

const evidence = { label:"Official", href:"https://www.congress.gov/bill/119th-congress/house-bill/255" };
const sample: BillBrief = {
  id:"sample", level:"federal", stage:"pending", number:"H.R. 255", title:"Fixture", official:evidence, version:evidence,
  versionLabel:"Version", checkedOn:"2026-12-09", showThrough:"2026-12-18", does:"Fixture", legalChange:"Fixture", affected:"Fixture",
  fiscal:{basis:"no-verified-estimate", text:"Fixture"}, arguments:{basis:"analysis", for:"Fixture", against:"Fixture"},
  status:{text:"Fixture",nextVote:"Fixture",source:evidence}, sources:[],
};

test("reviewed legislation includes complete briefs with authoritative text and a dated status", () => {
  const all = legislationBriefs;
  assert.equal(new Set(all.map(b => b.id)).size, all.length);
  for (const bill of all) {
    assert.match(bill.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(bill.showThrough >= bill.checkedOn);
    for (const field of [bill.does,bill.legalChange,bill.affected,bill.fiscal.text,bill.status.text,bill.status.nextVote,bill.arguments.for,bill.arguments.against]) assert.ok(field.trim());
    for (const source of [bill.official,bill.version,bill.status.source,...bill.sources]) assert.equal(new URL(source.href).protocol, "https:");
    if (bill.fiscal.basis !== "no-verified-estimate") assert.ok(bill.fiscal.source);
    if (bill.arguments.basis !== "analysis") assert.ok(bill.arguments.sources?.length);
  }
  for (const required of ["Congress.gov","Minnesota House Research","Minnesota Senate Research","Keeping Law Simple","VoteImpact"]) assert.ok(billSourceGuide.some(s => s.label === required));
});

test("future and out-of-date briefs do not appear", () => {
  const brief = { ...sample, checkedOn: "2026-12-09", showThrough: "2026-12-18" };
  assert.equal(visibleBillBriefs([brief], "2026-12-08").length, 0);
  assert.equal(visibleBillBriefs([brief], "2026-12-18").length, 1);
  assert.equal(visibleBillBriefs([brief], "2026-12-19").length, 0);
});

test("a weekly floor listing only matches the same congress and bill, never a state law", () => {
  const bill = sample;
  const schedule = [{ monday: "2026-12-14", measures:[{ bill:bill.number,title:bill.title, href:bill.official.href }] }];
  assert.equal(houseWeeksForBill(bill, schedule).length, 1);
  assert.equal(houseWeeksForBill({ ...bill, level:"minnesota" }, schedule).length, 0);
  assert.equal(houseWeeksForBill({ ...bill, stage:"enacted" }, schedule).length, 0);
});
