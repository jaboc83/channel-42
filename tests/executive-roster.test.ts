import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { executiveGroups, executiveSources } from "../lib/executive-roster.ts";
import { representatives } from "../lib/representatives.ts";
import { representativePortraits } from "../lib/representative-portraits.ts";
import { describeRepresentativeRole } from "../lib/role-responsibilities.ts";

test("the federal executive directory contains the two elected offices and 15 department heads, with no contacts", () => {
  assert.deepEqual(executiveGroups[0].officials.map(({ role }) => role), ["President", "Vice president"]);
  assert.equal(executiveGroups[1].officials.length, 15);
  assert.ok(executiveGroups[2].officials.length > 0);
  for (const person of executiveGroups.flatMap(group => group.officials)) {
    for (const field of Object.keys(person)) assert.ok(["name", "role", "party"].includes(field));
  }
  assert.ok(executiveSources.every(link => new URL(link.href).hostname === "www.whitehouse.gov"));
});

test("party labels are limited to partisan elected offices", () => {
  for (const section of representatives) {
    const partisan = section.id === "state" || section.id === "congress";
    assert.ok(section.contacts.every(person => Boolean(person.party) === partisan));
  }
  assert.ok(executiveGroups[0].officials.every(person => Boolean(person.party)));
  assert.ok(executiveGroups.slice(1).every(group => group.officials.every(person => !person.party)));
});

test("portraits are local, attributed, and match active people in the directory", () => {
  const names = new Set([...representatives.flatMap(group => group.contacts), ...executiveGroups.flatMap(group => group.officials)].map(person => person.name));
  assert.ok(Object.keys(representativePortraits).length > 5);
  for (const [name, portrait] of Object.entries(representativePortraits)) {
    assert.ok(names.has(name), name);
    assert.match(portrait.image, /^\/portraits\/[a-z0-9-]+\.webp$/);
    assert.ok(existsSync(new URL("../public" + portrait.image, import.meta.url)), portrait.image);
    assert.equal(new URL(portrait.source).protocol, "https:");
    assert.ok(portrait.credit && portrait.license);
    if (portrait.license.startsWith("CC ")) assert.ok(portrait.licenseUrl);
  }
});

test("every listed office title has a concise responsibility description", () => {
  const roles = [...representatives.flatMap(group => group.contacts), ...executiveGroups.flatMap(group => group.officials)].map(person => person.role);
  for (const role of roles) {
    const description = describeRepresentativeRole(role);
    assert.ok(description, role);
    assert.ok(description.length < 150, role);
  }
  assert.equal(describeRepresentativeRole("Acting Secretary of Labor"), describeRepresentativeRole("Secretary of Labor"));
});
