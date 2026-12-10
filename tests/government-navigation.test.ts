import assert from "node:assert/strict";
import test from "node:test";
import { courtWatchId, governmentFragment, governmentTarget, upcomingVotesId } from "../lib/government-navigation.ts";

test("the Government tab and section anchors resolve without breaking old bookmarks", () => {
  assert.equal(governmentTarget(governmentFragment), "overview");
  assert.equal(governmentTarget(`#${upcomingVotesId}`), "votes");
  assert.equal(governmentTarget(`#${courtWatchId}`), "court");
  assert.equal(governmentTarget("#representatives-votes"), "votes");
  assert.equal(governmentTarget("#representatives-court-cases"), "court");
  for (const hash of ["#representatives", "#representatives-supreme-court", "#representatives-school", "#events", ""]) {
    assert.equal(governmentTarget(hash), undefined);
  }
});
