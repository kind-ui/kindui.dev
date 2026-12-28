import type { ToolCall } from "@kind-ui/agent-ui";
import type { ToolFrameResource } from "@kind-ui/agent-ui/core";
import { siVercel } from "simple-icons";

// An MCP Apps view, written to the spec without its SDK: it shows the deploy the tool returned, follows the host's
// theme, reports its height as it changes, and Redeploy asks the host to call the tool again.
const html = `<!doctype html>
<html>
  <head>
    <style>
      body { margin: 0; padding: 16px; font: 14px/1.5 system-ui; color: #1c1917; background: #fff; }
      body.dark { color: #f5f5f5; background: #171717; }
      p { margin: 0; }
      .head { display: flex; align-items: center; gap: 6px; }
      .muted { opacity: 0.65; }
      #status { margin: 4px 0 12px; font-size: 22px; font-weight: 600; }
      button { font: inherit; padding: 4px 12px; border-radius: 8px; border: 1px solid #a8a29e66; background: none; color: inherit; cursor: pointer; }
    </style>
  </head>
  <body>
    <p class="muted head"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="${siVercel.path}"/></svg> acme-shop · Production</p>
    <p id="status">Loading…</p>
    <p id="commit" class="muted" style="margin-bottom:12px"></p>
    <button id="redeploy">Redeploy</button>
    <script>
      let next = 0;
      const pending = new Map();
      const send = (message) => parent.postMessage({ jsonrpc: "2.0", ...message }, "*");
      const request = (method, params) =>
        new Promise((resolve) => { pending.set(++next, resolve); send({ id: next, method, params }); });
      const theme = (context) => context?.theme && document.body.classList.toggle("dark", context.theme === "dark");
      const show = (result) => {
        const { status, commit } = result.structuredContent;
        document.getElementById("status").textContent = status;
        document.getElementById("commit").textContent = commit;
      };
      addEventListener("message", ({ source, data }) => {
        if (source !== parent) return;
        if (pending.has(data.id)) return pending.get(data.id)(data);
        if (data.method === "ui/notifications/tool-result") show(data.params);
        if (data.method === "ui/notifications/host-context-changed") theme(data.params);
      });
      request("ui/initialize", { protocolVersion: "2026-01-26", appCapabilities: {}, appInfo: { name: "deploys", version: "1" } })
        .then(({ result }) => {
          theme(result?.hostContext);
          send({ method: "ui/notifications/initialized", params: {} });
          new ResizeObserver(() =>
            send({ method: "ui/notifications/size-changed", params: { height: document.body.scrollHeight } }),
          ).observe(document.body);
        });
      document.getElementById("redeploy").onclick = () =>
        request("tools/call", { name: "deploy_status", arguments: { project: "acme-shop" } })
          .then(({ result }) => result && show(result));
    </script>
  </body>
</html>`;

export const deployView: ToolFrameResource = {
  uri: "ui://deploys/status",
  mimeType: "text/html;profile=mcp-app",
  text: html,
};

const deploy = (status: string) => ({
  content: [{ type: "text", text: `acme-shop, Production: ${status}` }],
  structuredContent: { status, commit: "a1c9e2f · Add retries to the payment webhook" },
});

export const deployCall: ToolCall = {
  toolCallId: "deploy",
  name: "deploy_status",
  dynamic: false,
  input: { state: "ready", value: { project: "acme-shop" } },
  output: { state: "available", value: deploy("Live, deployed 4 min ago") },
};

// Your MCP client's `callTool`, once a person approved the view's request.
export const redeploy = async () => deploy("Live, deployed just now");
