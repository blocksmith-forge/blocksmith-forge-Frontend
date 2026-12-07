# Blocksmith-forge Frontend

[![CI](https://github.com/blocksmith-forge/blocksmith-forge-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/blocksmith-forge/blocksmith-forge-Frontend/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A responsive Next.js interface for interacting with the Blocksmith-forge Stellar AMM and pool APIs.

## Problem and solution

DeFi users need a clear, wallet-aware interface for swap, liquidity, and pool activities. This repository provides the frontend shell, Freighter wallet integration, pool API client, input validation, and accessible status feedback for that experience.

## Architecture

```mermaid
flowchart LR
  Browser --> NextJS[Next.js App Router]
  Config[Validated public config] --> NextJS
  NextJS --> Wallet[Freighter SDK]
  Wallet --> Freighter[Freighter extension]
  NextJS --> API[Pool REST API]
  API --> Stellar[Stellar network / AMM]
```

### Features

- Swap, liquidity, and pool-statistics interface
- Freighter connection status and configured-network checks
- Runtime-validated pool API responses with cancellation and HTTP error handling
- Validated public API, Stellar network, and optional contract ID configuration
- Positive-number and same-token validation
- Loading, partial-data, empty, error, and wallet status feedback
- Responsive Tailwind CSS interface

## Known integration status

Pool statistics require `NEXT_PUBLIC_API_URL`. Wallet connection and network checks are implemented, but this repository does not contain an AMM contract client or quote service. Swap and liquidity actions validate input and explicitly prevent an unconfigured transaction from being submitted. Quotes, fees, slippage bounds, wallet balances, and user positions are not presented as live financial data. Transaction simulation and submission must be implemented against the actual contract interface before these actions can be enabled.

## Quick start

Requirements: Node.js 22 and npm.

```bash
git clone https://github.com/blocksmith-forge/blocksmith-forge-Frontend.git
cd blocksmith-forge-Frontend
cp .env.example .env.local
npm ci
npm run dev
```

Open `http://localhost:3000`.

For a one-command project check:

```bash
make check
```

## Environment

| Variable                      | Purpose                                                      |
| ----------------------------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`         | Blocksmith-forge pool API base URL                           |
| `NEXT_PUBLIC_STELLAR_NETWORK` | Selected Stellar network, `testnet` or `public`              |
| `NEXT_PUBLIC_AMM_CONTRACT_ID` | AMM contract ID; TODO until transaction integration is added |

No private keys or secrets should be placed in `NEXT_PUBLIC_*` variables.
These values are public and are embedded at build time by Next.js.

## Wallet usage

```typescript
import { connectWallet } from '@/lib/freighter';

const publicKey = await connectWallet();
```

The connection helper distinguishes missing extension, denied permission, and
network mismatch. Low-level Freighter signing helpers are not a transaction
integration: the UI has no transaction builder or simulation and does not call
them.

## Build and test

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run coverage
npx playwright install chromium
npm run test:e2e
npm run build
```

Coverage is measured by `npm run coverage`; CI uploads each run's report as a workflow artifact. No fixed coverage percentage is claimed because it can change with each revision.

## Screenshots and demo

- Application screenshot/GIF: **TODO — add a current screenshot after browser review**
- Deployed frontend URL: **TODO**
- Deployed testnet contract IDs and transaction hashes: **TODO**

## Deployment

The frontend can be deployed to a Node-compatible host or Vercel:

```bash
npm run build
npm run start
```

For Vercel production deployment:

```bash
npx vercel --prod
```

Deployed testnet contract addresses: **TODO**. This repository has no verified deployed addresses.

## Roadmap

| Milestone                   | Deliverable                                                                                 | Status      |
| --------------------------- | ------------------------------------------------------------------------------------------- | ----------- |
| M1: Frontend foundation     | CI, typed API client, validated configuration, network-aware wallet adapter                 | Implemented |
| M2: Live market data        | Verified API deployment, current balances, and pool units                                   | TODO        |
| M3: Transaction integration | Contract-backed quote, simulation, fees, slippage bounds, and submit/confirmation lifecycle | TODO        |
| M4: Release readiness       | Browser E2E and Lighthouse results, production demo, verified addresses                     | TODO        |

## Known limitations

- This repository contains no Soroban contract or backend source.
- Swap and liquidity transaction construction/submission are not implemented.
- Transaction simulation, fee estimates, minimum received amounts, contract error mapping, and transaction confirmation states are not implemented.
- Token balances and personal LP positions are not available.
- API response JSON is runtime-validated, but API correctness and value units have not been independently verified.
- The Playwright flow uses a mocked wallet and API to verify the demo UI and its safe non-submission behavior; it does not exercise a real contract. No browser accessibility test or Lighthouse report is available.
- Deployed contract IDs, transaction hashes, and demo URL are TODO.
- The production dependency audit and remaining development dependency advisories are reported in [SECURITY.md](SECURITY.md); major framework upgrades require compatibility testing.

## Documentation

- [Architecture](ARCHITECTURE.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [API reference](docs/API.md)
- [Changelog](CHANGELOG.md)
- [Internal review](AUDIT.md)

## License

MIT. See [LICENSE](LICENSE).
