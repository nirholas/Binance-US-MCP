import test from "node:test";
import assert from "node:assert/strict";

// The client module reads credentials at import time, so set them first.
// The secret and expected signature are the HMAC SHA256 example from the Binance API docs.
process.env.BINANCE_US_API_KEY = "vmPUZE6mv9SD5VNHk4HlWFsOr6aKE2zvsw0MuIgwCIPy6utIco14y7Ju91duEh8A";
process.env.BINANCE_US_API_SECRET = "NhqPtmdSJYdKjVHjA7PZj4Mge3R5YNiP1e3UZjInClVN65XAbvqqM6A7H5fATj0j";

const client = await import("../src/config/binanceUsClient.js");

test("generateSignature matches the documented HMAC SHA256 vector", () => {
    const query =
        "symbol=LTCBTC&side=BUY&type=LIMIT&timeInForce=GTC&quantity=1&price=0.1&recvWindow=5000&timestamp=1499827319559";
    assert.equal(
        client.generateSignature(query),
        "c8db56825ae71d6d79447849e617115f4a920fa2acdcab2b053c4b2838bd6b71",
    );
});

test("buildQueryString drops undefined and null values and URL-encodes the rest", () => {
    const query = client.buildQueryString({ symbol: "BTCUSD", limit: 5, skip: undefined, none: null, note: "a b&c" });
    assert.equal(query, "symbol=BTCUSD&limit=5&note=a%20b%26c");
});

test("credential helpers report the configured credentials", () => {
    assert.equal(client.hasApiCredentials(), true);
    assert.equal(client.hasApiKey(), true);
});

test("formatKline maps the raw kline tuple to named fields", () => {
    const raw: client.KlineRaw = [
        1499040000000, "0.01634790", "0.80000000", "0.01575800", "0.01577100", "148976.11427815",
        1499644799999, "2434.19055334", 308, "1756.87402397", "28.46694368", "0",
    ];
    const formatted = client.formatKline(raw);
    assert.equal(formatted.open, "0.01634790");
    assert.equal(formatted.high, "0.80000000");
    assert.equal(formatted.low, "0.01575800");
    assert.equal(formatted.close, "0.01577100");
});
