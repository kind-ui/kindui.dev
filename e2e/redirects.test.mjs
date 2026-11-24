// Charts' old URLs, from when it was hosted at /charts, take one permanent redirect to their new page.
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
  ["/charts/docs/markdown/components/line.md", "/llms.mdx/docs/charts/components/line.md"],
]) {
  test(`${from} redirects to ${to}`, async () => {
    const response = await fetch(site.origin + from, { redirect: "manual" });
    assert.equal(response.status, 301);
    const location = new URL(response.headers.get("location"), site.origin);
    assert.equal(location.pathname, to);
    assert.equal((await fetch(location, { redirect: "manual" })).status, 200);
  });
}
