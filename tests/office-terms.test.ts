import assert from "node:assert/strict";
import test from "node:test";
import { executiveGroups } from "../lib/executive-roster.ts";
import { formatOfficeDate, groupOfficeTermSources, officeTerms } from "../lib/office-terms.ts";
import { describeRepresentativeRole } from "../lib/role-responsibilities.ts";
import { supremeCourtJustices, supremeCourtOaths } from "../lib/supreme-court.ts";
import { representatives } from "../lib/representatives.ts";

test("every listed official has a sourced current term or appointment date", () => {
  const elected = [...representatives.flatMap(group => group.contacts), ...executiveGroups[0].officials];
  const appointed = executiveGroups.slice(1).flatMap(group => group.officials);
  assert.deepEqual(Object.keys(officeTerms).sort(), [...elected, ...appointed, ...supremeCourtJustices].map(person => person.name).sort());
  for (const person of elected) {
    const term = officeTerms[person.name];
    assert.equal(term.kind, "elected", person.name);
    assert.match(term.start, /^\d{4}-\d{2}(?:-\d{2})?$/);
    assert.match(term.end, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(term.end > term.start);
    assert.equal(new URL(term.source).protocol, "https:");
  }
  for (const person of appointed) {
    const term = officeTerms[person.name];
    assert.equal(term.kind, "appointed", person.name);
    assert.match(term.start, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!("end" in term));
    assert.equal(new URL(term.source).protocol, "https:");
  }
});
test("display keeps source precision and flags documented in-office dates", () => {
  assert.equal(formatOfficeDate("2025-01"), "Jan 2025");
  assert.equal(formatOfficeDate("2025-02-27"), "Feb 27, 2025");
  for (const name of ["Jamieson Greer", "Russ Vought"]) {
    const term = officeTerms[name];
    assert.equal(term.kind, "appointed");
    assert.equal(term.inOfficeBy, true);
  }
});

test("footer sources include every official without repeating identical URLs", () => {
  const groups = groupOfficeTermSources();
  assert.equal(new Set(groups.map(group => group.href)).size, groups.length);
  assert.deepEqual(groups.flatMap(group => group.names).sort(), Object.keys(officeTerms).sort());
  assert.ok(groups.some(group => group.names.includes("Amber Cameron") && group.names.includes("Carly Anderson")));
  assert.ok(groups.length < Object.keys(officeTerms).length);
});


test("the current Supreme Court roster has one chief, eight associates, and sourced lifetime tenure", () => {
  assert.equal(supremeCourtJustices[0].role, "Chief Justice of the United States");
  const associates = supremeCourtJustices.slice(1);
  assert.equal(associates.length, 8);
  assert.ok(associates.every(person => person.role === "Associate Justice"));
  assert.deepEqual(associates.map(person => person.swornIn), associates.map(person => person.swornIn).sort());
  const sources = groupOfficeTermSources();
  assert.deepEqual(sources.find(group => group.href === supremeCourtOaths)?.names, supremeCourtJustices.map(person => person.name));
  for (const person of supremeCourtJustices) {
    assert.ok(describeRepresentativeRole(person.role));
    assert.match(person.swornIn, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(officeTerms[person.name], { kind: "judicial", start: person.swornIn, source: supremeCourtOaths });
  }
});
