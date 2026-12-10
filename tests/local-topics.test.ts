import assert from "node:assert/strict";
import test from "node:test";
import { defaultLocalTopics, localTopicFor, localTopicOrder, matchesLocalTopics, readLocalTopicPrefs } from "../lib/local-topics.ts";

test("Local filters use a single primary topic even when a headline has multiple tags", () => {
  assert.equal(localTopicFor(["local", "outdoors", "civic"]), "civic");
  assert.equal(localTopicFor(["local", "culture"]), "culture");
  assert.equal(localTopicFor(["outdoors"]), "outdoors");
  assert.equal(localTopicFor(["local"]), "local");
  assert.equal(localTopicFor(["state"]), undefined);
  assert.equal(localTopicFor([]), undefined);
});

test("Local topic preferences ignore the old Around town toggle and preserve the other values", () => {
  assert.deepEqual(readLocalTopicPrefs(null), defaultLocalTopics);
  assert.deepEqual(readLocalTopicPrefs({ outdoors: false, culture: "false", newKey: true }),
    { ...defaultLocalTopics, outdoors: false });
  const none = { civic: false, outdoors: false, culture: false };
  assert.deepEqual(readLocalTopicPrefs({ ...none, local: false }), none);
  assert.deepEqual(localTopicOrder, ["civic", "outdoors", "culture"]);
});


test("general Local stories remain visible when all three optional filters are off", () => {
  const none = readLocalTopicPrefs({ local: false, civic: false, outdoors: false, culture: false });
  assert.equal(matchesLocalTopics(["local"], none), true);
  assert.equal(matchesLocalTopics(["local", "civic"], none), false);
  assert.equal(matchesLocalTopics(["state"], none), false);
  assert.equal(matchesLocalTopics(["local", "culture"], { ...none, culture: true }), true);
});
