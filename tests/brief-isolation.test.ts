import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import test from "node:test";
import { getBrief } from "../lib/brief-server.ts";

test("concurrent briefs use each request’s own pending feed reads", async (t) => {
  const scope = new AsyncLocalStorage<string>();
  const requests = new Set<string | undefined>();
  t.mock.method(globalThis, "fetch", async () => {
    requests.add(scope.getStore());
    return new Response(null, { status: 503 });
  });
  const [first, second] = await Promise.all([
    scope.run("first", getBrief),
    scope.run("second", getBrief),
  ]);
  assert.deepEqual(requests, new Set(["first", "second"]));
  assert.notEqual(first, second);
  assert.ok(first.sources.some(source => source.state === "unavailable"));
  assert.ok(second.sources.some(source => source.state === "unavailable"));
});
