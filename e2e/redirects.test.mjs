// Charts' old URLs, from when it was hosted at /charts, redirect permanently to its docs under /docs/charts/.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { serveSite } from "./site.mjs";

let site;

before(async () => {
  site = await serveSite();
});

after(() => site?.close());

for (const [from, to] of [
  ["/charts", "/docs/charts/"],
  ["/charts/", "/docs/charts/"],
  ["/charts/docs/components/line/", "/docs/charts/components/line/"],
  ["/charts/docs/chart-components/legend/", "/docs/charts/building-blocks/legend/"],
  ["/charts/docs/agents/consumer", "/docs/charts/guides/ai-agents/"],
]) {
  test(`${from} redirects to ${to}`, async () => {
    const response = await fetch(site.origin + from, { redirect: "manual" });
    assert.ok([301, 308].includes(response.status), `status ${response.status}`);
    const location = new URL(response.headers.get("location"), site.origin);
    assert.equal(location.pathname, to);
    assert.equal((await fetch(location)).status, 200);
  });
}
