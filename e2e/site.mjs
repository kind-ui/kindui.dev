// Serves the built site in `out/` with Wrangler, the way Cloudflare serves it.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const root = path.resolve(import.meta.dirname, "..");

const freePort = () =>
  new Promise((resolve) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

export async function serveSite() {
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn("npx", ["wrangler", "dev", "--ip", "127.0.0.1", "--port", String(port)], {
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
      server.exitCode === null &&
      server.signalCode === null &&
      !(await fetch(origin).then(
        (response) => response.ok,
        () => false,
      ))
    )
      await sleep(500);
  })();
  await Promise.race([ready, exited]);
  return {
    origin,
    close: () => {
      if (server.exitCode === null) process.kill(-server.pid);
    },
  };
}
