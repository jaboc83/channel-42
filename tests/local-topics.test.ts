import assert from "node:assert/strict";
import test from "node:test";
import { defaultLocalTopics, localTopicFor, readLocalTopicPrefs } from "../lib/local-topics.ts";

test("Local filters use a single primary topic even when a headline has multiple tags", () => {
  assert.equal(localTopicFor(["local", "outdoors", "civic"]), "civic");
  assert.equal(localTopicFor(["local", "culture"]), "culture");
  assert.equal(localTopicFor(["outdoors"]), "outdoors");
  assert.equal(localTopicFor(["local"]), "local");
  assert.equal(localTopicFor(["state"]), undefined);
  assert.equal(localTopicFor([]), undefined);
});

test("Local topic preferences allow turning every topic off and safely restore old values", () => {
  assert.deepEqual(readLocalTopicPrefs(null), defaultLocalTopics);
  assert.deepEqual(readLocalTopicPrefs({ outdoors: false, culture: "false", newKey: true }),
    { ...defaultLocalTopics, outdoors: false });
  const none = { local: false, civic: false, outdoors: false, culture: false };
  assert.deepEqual(readLocalTopicPrefs(none), none);
});
