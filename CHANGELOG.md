# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- `serverInfo.version` now reports the version in `package.json` instead of a hardcoded `1.0.0`.
- `server.json` declares `BINANCE_US_API_SECRET` (the variable the client reads) and the current package version.
- Removed `docs/API_REFERENCE.md` and `docs/CUSTODIAL_SOLUTION.md`, which documented tool names and a `rail` parameter that the server does not have. Use `docs/TOOLS_REFERENCE.md`.

## [1.0.0] - 2026-02-11

### Added

- Initial release
