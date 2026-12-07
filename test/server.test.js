import test from "node:test";
import assert from "node:assert";
import { TOOLS, buildRunUrl, runActor } from "../src/server.js";
test("9 tools with schemas", () => {
  assert.equal(TOOLS.length, 9);
  for (const t of TOOLS) { assert.match(t.actor, /^tidy_pollock\//); assert.equal(t.inputSchema.type, "object"); assert.ok(t.description.includes("$")); }
});
test("run url has charge cap", () => {
  const u = buildRunUrl("tidy_pollock/x", { maxChargeUsd: 1, timeoutSecs: 300 });
  assert.ok(u.startsWith("https://api.apify.com/v2/acts/tidy_pollock~x/run-sync-get-dataset-items?"));
  assert.ok(u.includes("maxTotalChargeUsd=1"));
});
test("runActor requires token and sends bearer", async () => {
  await assert.rejects(runActor(TOOLS[0], {}, {}), /APIFY_TOKEN/);
  let seen;
  const out = await runActor(TOOLS[0], { maxResults: 1 }, { APIFY_TOKEN: "t" }, async (url, opts) => { seen = { url, opts }; return { ok: true, text: async () => "[]" }; });
  assert.equal(out, "[]"); assert.equal(seen.opts.headers.Authorization, "Bearer t");
});
