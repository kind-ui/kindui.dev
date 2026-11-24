// Clicking or tapping never draws a focus ring; Tab still rings the site's own links and buttons.
// Runs against the built site in `out/`, served by Wrangler the way Cloudflare serves it.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "playwright";

const root = path.resolve(import.meta.dirname, "..");

const pages = [
  "/",
  "/docs/agent-ui/",
  ...["composer", "message", "model-selector", "code-block", "attachments"].map(
    (name) => `/docs/agent-ui/components/${name}/`,
  ),
  "/docs/charts/",
  ...["area", "bar", "line", "pie", "heatmap"].map((name) => `/docs/charts/components/${name}/`),
];
const viewports = [
  { name: "desktop", viewport: { width: 1280, height: 900 } },
  { name: "touch", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
];
const themes = ["light", "dark"];

let origin;
let server;
let browser;

const freePort = () =>
  new Promise((resolve) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

before(async () => {
  const port = await freePort();
  origin = `http://127.0.0.1:${port}`;
  server = spawn("npx", ["wrangler", "dev", "--ip", "127.0.0.1", "--port", String(port)], {
    cwd: root,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
    stdio: ["ignore", "ignore", "inherit"],
    detached: true,
  });
  const exited = new Promise((_, reject) =>
    server.once("exit", (code) => reject(new Error(`wrangler dev exited with code ${code}`))),
  );
  const ready = (async () => {
    while (
      !(await fetch(origin).then(
        (response) => response.ok,
        () => false,
      ))
    )
      await sleep(500);
  })();
  await Promise.race([ready, exited]);
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  if (server.exitCode === null) process.kill(-server.pid);
});

// Stops page handlers from running on a click, so links don't navigate and menus don't open, while the browser
// still moves focus as the click's default action.
const blockHandlers = () => {
  for (const type of [
    "pointerdown",
    "mousedown",
    "touchstart",
    "pointerup",
    "mouseup",
    "touchend",
    "click",
  ]) {
    window.addEventListener(
      type,
      (event) => {
        event.stopImmediatePropagation();
        if (type === "click") event.preventDefault();
      },
      true,
    );
  }
};

const focusables =
  'a[href], button, input, textarea, select, summary, [tabindex]:not([tabindex="-1"]), [contenteditable]:not([contenteditable="false"])';

// Reads the focused element's ring, then blurs it, so a box-shadow counts as a ring only when focus adds it. A
// transparent outline isn't one: Agent UI's text fields keep it so forced colors still show focus.
const focusedStyle = () => {
  const element = document.activeElement;
  if (!element || element === document.body) return null;
  const style = getComputedStyle(element);
  const focused = {
    element: `${element.tagName.toLowerCase()}${element.dataset.slot ? `[data-slot=${element.dataset.slot}]` : ""} "${(element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40)}"`,
    outlineStyle: style.outlineStyle,
    hasOutline: style.outlineStyle !== "none" && style.outlineColor !== "rgba(0, 0, 0, 0)",
    boxShadow: style.boxShadow,
    // Fumadocs' mobile table-of-contents trigger opts out of a ring with `focus-visible:outline-none`.
    isSiteControl:
      element.matches("a[href], button") &&
      !element.closest('[data-slot^="kind-"]') &&
      !element.classList.contains("focus-visible:outline-none"),
  };
  element.blur();
  return { ...focused, hasRingShadow: focused.boxShadow !== getComputedStyle(element).boxShadow };
};

const openPage = async (theme, device, url) => {
  const context = await browser.newContext({ ...device, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(origin + url, { waitUntil: "networkidle" });
  // A ring that transitions in would read as its starting value.
  await page.addStyleTag({ content: "*, ::before, ::after { transition: none !important; }" });
  return { context, page };
};

for (const url of pages) {
  describe(url, { concurrency: true }, () => {
    for (const theme of themes) {
      for (const { name, ...device } of viewports) {
        test(`${theme}, ${name}: clicking never draws a ring`, async () => {
          const { context, page } = await openPage(theme, device, url);
          await page.evaluate(blockHandlers);
          const targets = await page.locator(focusables).all();
          const ringed = [];
          let checked = 0;
          for (const target of targets) {
            if (!(await target.isVisible())) continue;
            await target.evaluate((element) => element.scrollIntoView({ block: "center" }));
            const box = await target.boundingBox();
            if (!box || box.width < 1 || box.height < 1) continue;
            const x = box.x + box.width / 2;
            const y = box.y + box.height / 2;
            if (device.hasTouch) await page.touchscreen.tap(x, y);
            else await page.mouse.click(x, y);
            // A tap leaves `:active` on for a moment, and its pressed style isn't a ring.
            await page
              .waitForFunction(() => !document.querySelector(":active"), null, { timeout: 1000 })
              .catch(() => {});
            const focused = await page.evaluate(focusedStyle);
            if (!focused) continue;
            checked++;
            if (focused.hasOutline || focused.hasRingShadow) ringed.push(focused);
          }
          await context.close();
          assert.ok(checked > 0, "no element took focus from a click");
          assert.deepEqual(ringed, [], "a click drew a focus ring");
        });

        test(`${theme}, ${name}: Tab rings the site's links and buttons`, async () => {
          const { context, page } = await openPage(theme, device, url);
          const unringed = [];
          let checked = 0;
          for (let press = 0; press < 40; press++) {
            await page.keyboard.press("Tab");
            const focused = await page.evaluate(focusedStyle);
            if (!focused?.isSiteControl) continue;
            checked++;
            if (!focused.hasOutline && !focused.hasRingShadow) unringed.push(focused);
          }
          await context.close();
          assert.ok(checked > 0, "Tab never reached a site link or button");
          assert.deepEqual(unringed, [], "keyboard focus drew no ring");
        });
      }
    }
  });
}
