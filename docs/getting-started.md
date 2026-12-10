# Getting started with Binance-US-MCP

Binance-US-MCP is a Model Context Protocol server for the Binance.US API. It registers 93 tools and talks to your MCP client over stdio.

## Install and build

Requires Node.js 22.20 or newer (or 24.5 and newer).

```bash
git clone https://github.com/nirholas/Binance-US-MCP.git
cd Binance-US-MCP
npm install
npm run build
```

## Configure credentials

Public market data tools need no key. Signed tools (account, trading, wallet, staking, OTC, sub-account) read two environment variables:

```bash
BINANCE_US_API_KEY=your_api_key_here
BINANCE_US_API_SECRET=your_api_secret_here
```

Put them in a `.env` file in the directory you start the server from, or in the `env` block of your MCP client config. A signed tool called without them returns an error that names both variables.

## Add it to an MCP client

```json
{
  "mcpServers": {
    "binance-us-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/Binance-US-MCP/build/index.js"],
      "env": {
        "BINANCE_US_API_KEY": "your_api_key",
        "BINANCE_US_API_SECRET": "your_api_secret"
      }
    }
  }
}
```

## Commands

| Command | Runs |
|---|---|
| `npm run build` | `tsc` |
| `npm start` | `node build/index.js` |
| `npm run dev` | `tsx watch src/index.ts` |
| `npm test` | `tsx --test tests/*.test.ts` (starts the server over stdio, no credentials or network needed) |
| `npm run inspect` | `npx @modelcontextprotocol/inspector tsx src/index.ts` |

## Next steps

- [Examples](./examples.md) shows runnable snippets.
- [TOOLS_REFERENCE.md](./TOOLS_REFERENCE.md) documents all 93 tools.
- The [README](https://github.com/nirholas/Binance-US-MCP#readme) is the overview.
- Found a problem? [Open an issue](https://github.com/nirholas/Binance-US-MCP/issues).
