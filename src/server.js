import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const here = dirname(fileURLToPath(import.meta.url));
export const TOOLS = JSON.parse(readFileSync(join(here, "..", "tools.json"), "utf8"));
const MAX_OUTPUT_CHARS = 200_000;

export function buildRunUrl(actor, { maxChargeUsd, timeoutSecs }) {
  const id = actor.replace("/", "~");
  const q = new URLSearchParams({ timeout: String(timeoutSecs), format: "json", clean: "1" });
  if (maxChargeUsd > 0) q.set("maxTotalChargeUsd", String(maxChargeUsd));
  return `https://api.apify.com/v2/acts/${id}/run-sync-get-dataset-items?${q}`;
}

export async function runActor(tool, input, env = process.env, fetchImpl = fetch) {
  const token = env.APIFY_TOKEN;
  if (!token) throw new Error("APIFY_TOKEN is not set. Create one at https://console.apify.com/settings/integrations and add it to the server's env.");
  const url = buildRunUrl(tool.actor, {
    maxChargeUsd: Number(env.MAX_CHARGE_USD ?? 1),
    timeoutSecs: Number(env.RUN_TIMEOUT_SECS ?? 300),
  });
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(input ?? {}),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Apify returned HTTP ${res.status}: ${text.slice(0, 500)}`);
  return text;
}

export function createServer() {
  const server = new Server({ name: "us-public-records-mcp", version: "0.1.0" }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema })),
  }));
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const tool = TOOLS.find((t) => t.name === req.params.name);
    if (!tool) return { isError: true, content: [{ type: "text", text: `Unknown tool ${req.params.name}` }] };
    try {
      let text = await runActor(tool, req.params.arguments);
      let count = null;
      try { count = JSON.parse(text).length; } catch {}
      if (text.length > MAX_OUTPUT_CHARS) text = text.slice(0, MAX_OUTPUT_CHARS) + "\n... [truncated; lower maxResults or open the run's dataset in Apify Console]";
      const head = count === null ? "" : `${count} records from ${tool.url}\n`;
      return { content: [{ type: "text", text: head + text }] };
    } catch (e) {
      return { isError: true, content: [{ type: "text", text: String(e.message ?? e) }] };
    }
  });
  return server;
}
