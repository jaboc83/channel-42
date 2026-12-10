import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { representativePortraits } from "../lib/representative-portraits.ts";
import test from "node:test";
import { districtLookups, representatives, representativesUpdated } from "../lib/representatives.ts";

test("the contact directory covers school, city, county, state and federal offices", () => {
  assert.deepEqual(representatives.map(({ id }) => id), ["city", "school", "county", "state", "congress"]);
  assert.match(representativesUpdated, /^\d{4}-\d{2}-\d{2}$/);
  const school = representatives.find(({ id }) => id === "school")!;
  assert.ok(school.contacts.length >= 5);
  const county = representatives.find(({ id }) => id === "county")!;
  assert.deepEqual(county.contacts.map(({ role }) => role.match(/District \d+/)?.[0]), ["District 4", "District 6"]);
  assert.ok(representatives.find(({ id }) => id === "state")!.contacts.some(({ role }) => role.includes("57B")));
  assert.equal(representatives.find(({ id }) => id === "congress")!.contacts.filter(({ role }) => role.startsWith("U.S. Senate")).length, 2);
});
test("official contacts have dialable phone numbers and safe outbound links", () => {
  for (const group of representatives) {
    for (const contact of group.contacts) {
      assert.match(contact.phone, /^\d{3}-\d{3}-\d{4}$/);
      assert.ok(contact.email || contact.website, contact.name);
      if (contact.email) assert.match(contact.email, /^[\w.-]+@[\w.-]+\.(?:gov|us|org)$/i);
    }
  }
  const links = [...districtLookups, ...representatives.flatMap(({ links, contacts }) =>
    [...links, ...contacts.flatMap(({ website }) => website ? [website] : [])])];
  for (const link of links) {
    const url = new URL(link.href);
    assert.equal(url.protocol, "https:");
    assert.ok(/\.(?:gov|us)$/.test(url.hostname) || url.hostname === "www.isd194.org");
    assert.equal(url.username, "");
    assert.equal(url.password, "");
  }
});

test("Lakeville council portraits are local and credit the City of Lakeville", () => {
  for (const name of ["Luke Hellier", "John Bermel", "Joshua Lee", "Michelle Volk", "Dan Wolter"]) {
    const portrait = representativePortraits[name];
    assert.ok(portrait, name);
    assert.match(portrait.image, /^\/portraits\/[a-z-]+\.webp$/);
    assert.equal(portrait.source, "https://www.lakevillemn.gov/428/City-Council");
    assert.equal(portrait.credit, "City of Lakeville");
    assert.match(portrait.license, /Used with permission/);
    const image = readFileSync(new URL(`../public${portrait.image}`, import.meta.url));
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});

test("ISD 194 school board portraits are local and credit Lakeville Area Schools", () => {
  for (const name of ["Amber Cameron","Carly Anderson","Paul Carbone","Tony Reichenberger","Matt Swanson","Brian Thompson"]) {
    const portrait = representativePortraits[name];
    assert.ok(portrait, name);
    assert.match(portrait.image, /^\/portraits\/[a-z-]+\.webp$/);
    assert.equal(portrait.source, "https://www.isd194.org/district/school-board");
    assert.equal(portrait.credit, "Lakeville Area Schools (ISD 194)");
    assert.match(portrait.license, /Used with permission/);
    const image = readFileSync(new URL(`../public${portrait.image}`, import.meta.url));
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});

test("Dakota County commissioners have credited local thumbnails and larger portraits", () => {
  for (const [name, district] of [["Bill Droste", "4"], ["Mary Liz Holberg", "6"]]) {
    const portrait = representativePortraits[name];
    assert.ok(portrait, name);
    assert.match(portrait.image, /^\/portraits\/[a-z-]+\.webp$/);
    assert.match(portrait.largeImage ?? "", /^\/portraits\/large\/[a-z-]+\.webp$/);
    assert.equal(portrait.source, `https://dakotacountymn.gov/government/board-of-commissioners/district${district}`);
    assert.equal(portrait.credit, "Dakota County");
    assert.match(portrait.license, /Used with permission/);
  }
});

test("every larger portrait maps to a distinct same-origin image file", () => {
  for (const portrait of Object.values(representativePortraits)) {
    if (!portrait.largeImage) continue;
    assert.equal(portrait.largeImage, portrait.image.replace("/portraits/", "/portraits/large/"));
    const image = readFileSync(new URL(`../public${portrait.largeImage}`, import.meta.url));
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});
