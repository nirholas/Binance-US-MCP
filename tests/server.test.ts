import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const entry = fileURLToPath(new URL("../src/index.ts", import.meta.url));
const root = fileURLToPath(new URL("..", import.meta.url));

// Launch the real server over stdio, with no Binance.US credentials in its environment.
async function connect(): Promise<Client> {
    const env: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
        if (value !== undefined && !key.startsWith("BINANCE_US_")) env[key] = value;
    }
    const transport = new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", entry],
        cwd: root,
        env,
        stderr: "ignore",
    });
    const client = new Client({ name: "binance-us-mcp-test", version: "1.0.0" });
    await client.connect(transport);
    return client;
}

test("server registers a unique, documented set of binance_us tools", async () => {
    const client = await connect();
    try {
        const { tools } = await client.listTools();
        assert.ok(tools.length > 50, `expected the full tool surface, got ${tools.length}`);

        const names = tools.map((tool) => tool.name);
        assert.equal(new Set(names).size, names.length, "tool names must be unique");

        for (const tool of tools) {
            assert.match(tool.name, /^binance_us_[a-z0-9_]+$/, `unexpected tool name ${tool.name}`);
            assert.ok(tool.description && tool.description.length > 10, `${tool.name} needs a description`);
            assert.equal(tool.inputSchema.type, "object", `${tool.name} needs an object input schema`);
        }

        for (const expected of ["binance_us_ping", "binance_us_server_time", "binance_us_account_info"]) {
            assert.ok(names.includes(expected), `missing tool ${expected}`);
        }
    } finally {
        await client.close();
    }
});

test("a signed tool called without credentials fails with an actionable error", async () => {
    const client = await connect();
    try {
        const result = await client.callTool({ name: "binance_us_account_info", arguments: {} });
        assert.equal(result.isError, true);
        const content = result.content as Array<{ type: string; text: string }>;
        assert.match(content[0]?.text ?? "", /BINANCE_US_API_KEY and BINANCE_US_API_SECRET/);
    } finally {
        await client.close();
    }
});
