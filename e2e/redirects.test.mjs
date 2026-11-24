// Charts' old URLs, from when it was hosted at /charts, take one permanent redirect to their new page.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { serveSite } from "./site.mjs";

let site;

before(async () => {
  site = await serveSite();
});

after(() => site?.close());

// Wrangler deploys exact rules after a splat or placeholder rule as dynamic ones, and in production the
// `/charts/*` catch-all then wins over them. Local `wrangler dev` still picks the first match, so check the order.
test("exact rules come before splat and placeholder rules", () => {
  const sources = readFileSync(new URL("../public/_redirects", import.meta.url), "utf8")
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.trim().split(/\s+/)[0]);
  // Wrangler's SPLAT_REGEX and PLACEHOLDER_REGEX.
  const isDynamic = (source) => /\*/.test(source) || /:[A-Za-z]\w*/.test(source);
  const firstDynamic = sources.findIndex(isDynamic);
  assert.deepEqual(
    sources.slice(firstDynamic).filter((source) => !isDynamic(source)),
    [],
  );
});

for (const [from, to] of [
  ["/charts", "/docs/charts/"],
  ["/charts/", "/docs/charts/"],
  ["/charts/docs/components/line/", "/docs/charts/components/line/"],
  ["/charts/docs/chart-components/legend/", "/docs/charts/building-blocks/legend/"],
  ["/charts/docs/agents/consumer", "/docs/charts/guides/ai-agents/"],
  ["/charts/docs/markdown/components/line.md", "/llms.mdx/docs/charts/components/line.md"],
  ["/charts/docs/examples/line-basic/package.json", "/docs/charts/"],
]) {
  test(`${from} redirects to ${to}`, async () => {
    const response = await fetch(site.origin + from, { redirect: "manual" });
    assert.equal(response.status, 301);
    const location = new URL(response.headers.get("location"), site.origin);
    assert.equal(location.pathname, to);
    assert.equal((await fetch(location, { redirect: "manual" })).status, 200);
  });
}
