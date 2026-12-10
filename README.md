# Binance.US MCP Server

Binance-US-MCP is a Model Context Protocol (MCP) server that lets AI agents and MCP clients use the Binance.US API: market data, spot and OCO trading, wallets, staking, OTC, sub-accounts, and the Custodial Solution and Credit Line APIs. It registers 93 tools and runs locally over stdio, in TypeScript on Node.js.

## Install

Requires Node.js 22.20 or newer (or 24.5 and newer).

```bash
git clone https://github.com/nirholas/Binance-US-MCP.git
cd Binance-US-MCP
npm install
npm run build
```

Set your Binance.US API credentials in a `.env` file or in your MCP client's `env` block (public market data tools work without them):

```bash
BINANCE_US_API_KEY=your_api_key_here
BINANCE_US_API_SECRET=your_api_secret_here
```

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS (use the path to your clone):

```json
{
  "mcpServers": {
    "binance-us-mcp": {
      "command": "node",
      "args": ["/path/to/Binance-US-MCP/build/index.js"],
      "env": {
        "BINANCE_US_API_KEY": "your_api_key",
        "BINANCE_US_API_SECRET": "your_api_secret"
      }
    }
  }
}
```

### Try it

```bash
npm run inspect   # opens MCP Inspector against src/index.ts
npm test          # starts the server over stdio and checks the tool list, no credentials or network needed
```

Then ask your client for `binance_us_ticker_price` with `{"symbol": "BTCUSD"}`.

## Tools

Every tool name starts with `binance_us_`. The list below is the set the running server registers (93 in total).

| Group | Tools | What they do |
|-------|-------|--------------|
| System and market data (14) | `ping`, `server_time`, `system_status`, `exchange_info`, `order_book`, `recent_trades`, `historical_trades`, `agg_trades`, `klines`, `avg_price`, `ticker_24hr`, `ticker_price`, `ticker_book`, `rolling_window` | Public endpoints, no API key |
| Spot trading (13) | `new_order`, `test_order`, `get_order`, `cancel_order`, `cancel_replace`, `cancel_all_open_orders`, `open_orders`, `all_orders`, `new_oco`, `get_oco`, `cancel_oco`, `open_oco`, `all_oco_orders` | Needs a key with trading permission |
| Account (5) | `account_info`, `my_trades`, `rate_limits`, `trade_fee`, `trade_volume` | Signed |
| Wallet (6) | `asset_config`, `deposit_address`, `deposit_history`, `withdraw_history`, `withdraw_crypto`, `withdraw_fiat` | Signed |
| Staking (6) | `staking_asset_info`, `staking_stake`, `staking_unstake`, `staking_balance`, `staking_history`, `staking_rewards` | Signed |
| OTC (6) | `otc_coin_pairs`, `otc_quote`, `otc_place_order`, `otc_get_order`, `otc_all_orders`, `ocbs_orders` | Signed |
| Sub-accounts (6) | `subaccount_list`, `subaccount_transfer`, `subaccount_transfer_history`, `subaccount_assets`, `subaccount_summary`, `subaccount_status` | Signed |
| User data stream (4) | `create_listen_key`, `keepalive_listen_key`, `close_listen_key`, `websocket_info` | Listen key management for `wss://stream.binance.us:9443` |
| Custodial (19) | `cust_*`, for example `cust_balance`, `cust_new_order`, `cust_cancel_oco` | Custodial Solution API key |
| Custodial transfers and settlement (9) | `custodial_*`, for example `custodial_balance`, `custodial_settlement` | Custodial Solution API key |
| Credit line (5) | `cl_account`, `cl_alert_history`, `cl_transfer_history`, `cl_transfer`, `cl_liquidation_history` | Credit Line API key |

[docs/TOOLS_REFERENCE.md](docs/TOOLS_REFERENCE.md) documents every tool's parameters.

## Binance.US compared with Binance.com

This server calls `https://api.binance.us` and `wss://stream.binance.us:9443`. It does not work with Binance.com keys.

| Feature | Binance.US | Binance.com |
|---------|------------|-------------|
| Base URL | `api.binance.us` | `api.binance.com` |
| WebSocket | `stream.binance.us:9443` | `stream.binance.com:9443` |
| Futures, margin, lending | No tools here, Binance.US has none | Not covered by this server |
| Custodial Solution API | Tools `cust_*` and `custodial_*` | Not covered by this server |
| Credit Line API | Tools `cl_*` | Not covered by this server |

## API key types

1. **Exchange API keys**: standard keys from Binance.US > Profile > API Management. They cover market data, trading, wallet, staking, OTC, sub-account and account tools.
2. **Custodial Solution API keys**: for users with a Custody Exchange Network agreement. They work with the custodial tools only.
3. **Credit Line API keys**: for institutional users with a credit line agreement. They work with the credit line tools only.

## Security

- Treat API keys like passwords. Use IP restrictions, give each key only the permissions it needs, and rotate keys.
- Prefer a key without withdrawal permission unless you need `withdraw_crypto` or `withdraw_fiat`.
- Money-moving tools place real requests. Run `binance_us_test_order` first: it validates an order against `/api/v3/order/test` without trading.
- Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## Errors and rate limits

The server does not throttle or retry requests. HTTP 429 becomes a rate limit error that includes the `Retry-After` seconds, and HTTP 418 becomes an IP ban error with the ban duration. Other API errors return the Binance.US code and message, for example:

```json
{
  "success": false,
  "error": {
    "code": -1121,
    "msg": "Invalid symbol."
  }
}
```

Common codes: `-1000` unknown error, `-1002` unauthorized, `-1021` timestamp outside recvWindow, `-1022` invalid signature, `-2010` new order rejected, `-2011` cancel rejected. See [docs/ERROR_CODES.md](docs/ERROR_CODES.md).

## Hosted market data endpoint

Separately from this repository's 93-tool local server, a hosted MCP endpoint serves three public market data tools over HTTP (checked with `tools/list` on 2026-12-10):

```bash
curl -X POST https://modelcontextprotocol.name/mcp/binance-us-mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_ticker_price","arguments":{"symbol":"BTCUSD"}}}'
```

Its tools are `get_ticker_price`, `get_24h_stats` and `get_order_book`. It needs no API key and cannot trade.

## FAQ

### What is Binance-US-MCP?

An MCP server written in TypeScript that exposes the Binance.US exchange API as 93 tools, so a client such as Claude Desktop or MCP Inspector can read prices and, with your API key, manage orders, wallets, staking and OTC trades.

### How do I install and run it?

Clone the repository, run `npm install` and `npm run build`, then point your MCP client at `build/index.js` with `node`. The server speaks MCP over stdio. See the Install section above.

### Which environment variables does it need?

`BINANCE_US_API_KEY` and `BINANCE_US_API_SECRET`. Public market data tools work without them. A signed tool called without them returns an error that names both variables.

### Can it place real trades and move money?

Yes. `new_order`, `cancel_all_open_orders`, `withdraw_crypto`, `withdraw_fiat`, `staking_stake`, `staking_unstake` and `otc_place_order` act on your real account. Use `binance_us_test_order` to validate an order first, use a key with only the permissions you need, and review what your client asks to run.

### Does it support futures, margin or lending?

No. Binance.US does not offer them, so the server has no tools for them.

### Does it work with Binance.com?

No. It is hard-wired to `api.binance.us`. Binance.com keys will not work.

### How does it handle rate limits?

It does not retry or throttle. A 429 response is returned as an error with the `Retry-After` seconds, and a 418 response as an IP ban error. Call `binance_us_rate_limits` to see your limits.

### What are the Custodial Solution and Credit Line tools?

Tools prefixed `cust_`, `custodial_` and `cl_`. They need special API keys issued under a Custody Exchange Network or credit line agreement, and standard exchange keys do not work with them.

### What license is it under?

All rights reserved. See [LICENSE](LICENSE).

## Documentation

- [Getting started](docs/getting-started.md)
- [Tools reference](docs/TOOLS_REFERENCE.md) for all 93 tools, and the [quick reference](docs/QUICK_REFERENCE.md)
- [Trading tools](docs/TRADING.md) and the [trading cheat sheet](docs/TRADING_QUICK_REF.md)
- [OTC trading](docs/OTC_TRADING.md) and [credit line](docs/CREDIT_LINE.md)
- [Configuration](docs/CONFIGURATION.md), [error codes](docs/ERROR_CODES.md), [prompt examples](docs/PROMPT_EXAMPLES.md)
- [Changelog](docs/CHANGELOG.md)
- [Binance.US API documentation](https://docs.binance.us/) and the [Model Context Protocol](https://modelcontextprotocol.io/)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
