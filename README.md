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
  NextJS --> Wallet[Freighter SDK]
  Wallet --> Freighter[Freighter extension]
  NextJS --> API[Pool REST API]
  API --> Stellar[Stellar network / AMM]
```

### Features

- Swap, liquidity, and pool-statistics interface
- Official `@stellar/freighter-api` integration
- Pool API client with cancellation and HTTP error handling
- Positive-number and same-token validation
- Loading, error, and wallet status feedback
- Responsive Tailwind CSS interface

## Known integration status

Pool statistics require `NEXT_PUBLIC_API_URL`. Wallet connection is implemented, but this repository does not yet contain the AMM contract transaction builder or submission flow. Swap and liquidity actions therefore validate input and explicitly prevent an unconfigured transaction from being submitted. Demo token balances and unavailable user positions are not presented as live financial data.

## Quick start

Requirements: Node.js 22 and npm.

```bash
git clone https://github.com/blocksmith-forge/blocksmith-forge-Frontend.git
cd blocksmith-forge-Frontend
cp .env.local.example .env.local
npm ci
npm run dev
```

Open `http://localhost:3000`.

For a one-command project check:

```bash
make check
```

## Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Blocksmith-forge pool API base URL |
| `NEXT_PUBLIC_STELLAR_NETWORK` | Selected Stellar network, `testnet` or `public` |
| `NEXT_PUBLIC_AMM_CONTRACT_ID` | AMM contract ID; TODO until transaction integration is added |

No private keys or secrets should be placed in `NEXT_PUBLIC_*` variables.

## Wallet usage

```typescript
import { connectWallet, signTransaction } from '@/lib/freighter';

const publicKey = await connectWallet();
const signedXdr = await signTransaction(unsignedXdr, 'testnet');
```

## Build and test

```bash
npm run lint
npm run typecheck
npm run test
npm run coverage
npm run build
```

Coverage is measured by `npm run coverage`; CI uploads each run's report as a workflow artifact. No fixed coverage percentage is claimed because it can change with each revision.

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

| Milestone | Deliverable | Status |
| --- | --- | --- |
| M1: Frontend foundation | CI, typed API client, wallet adapter, validation | Implemented |
| M2: Live market data | Schema-validated pool API and current balances | TODO |
| M3: Transaction integration | Reviewed AMM quote/sign/submit lifecycle | TODO |
| M4: Release readiness | Browser E2E tests, production demo, verified addresses | TODO |

## Known limitations

- This repository contains no Soroban contract or backend source.
- Swap and liquidity transaction construction/submission are not implemented.
- Token balances and personal LP positions are not live.
- API response JSON is not validated against runtime schemas.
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
