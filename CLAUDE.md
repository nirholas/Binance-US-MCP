# Binance-US-MCP: notes for coding agents

Binance-US-MCP is a TypeScript MCP server for the Binance.US API. It registers 93 tools and talks to MCP clients over stdio. See [README.md](README.md) for usage.

## Commands

- `npm install`, then `npm run build` (`tsc` to `build/`).
- `npm test` runs `tsx --test tests/*.test.ts`. The server tests start `src/index.ts` over stdio with no credentials and no network.
- `npm run dev` watches `src/index.ts`. `npm run inspect` opens MCP Inspector.
- Node.js 22.20 or newer (or 24.5 and newer).

## Layout

- `src/index.ts`: creates the `McpServer`, registers every tool module, connects stdio. `serverInfo.version` comes from `package.json`.
- `src/config/binanceUsClient.ts`: signing (HMAC SHA256), request helpers, error classes. Reads `BINANCE_US_API_KEY` and `BINANCE_US_API_SECRET`.
- `src/tools/<group>/index.ts`: one folder per tool group (general, market, trade, wallet, account, otc, staking, subaccount, userdata-stream, custodial, custodial-solution, creditline). Tool names are `binance_us_*`.
- `src/tools/credit-line/` is not imported by `src/index.ts`; the registered credit line tools live in `src/tools/creditline/`.
- `tests/`: `node:test` suites for the client helpers, the registered tool list, `serverInfo` and `server.json`.
- `server.json` (MCP Registry manifest), `glama.json`, `plugins/binance-us-mcp/` (Claude Code plugin and skill).

## Rules

- Adding or removing a tool changes the count the README, docs and `docs/index.html` state (93) and the assertion in `tests/server.test.ts`. Update all of them together.
- Keep `package.json`, `server.json` and `.claude-plugin` versions in step. `tests/server.test.ts` checks `server.json` against `package.json`.
- Env var names are `BINANCE_US_API_KEY` and `BINANCE_US_API_SECRET`. Do not introduce other spellings.
- Never commit real keys, and never call signed endpoints from tests.
- Tools that move money must keep their descriptions explicit about the effect. Prefer adding a validate-only variant, as `test_order` does.
- The license is all rights reserved. Do not change `LICENSE`.
