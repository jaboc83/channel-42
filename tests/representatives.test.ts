import assert from "node:assert/strict";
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
