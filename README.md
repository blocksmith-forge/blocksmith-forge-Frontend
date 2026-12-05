# Blocksmith-forge Frontend

[![CI](https://github.com/blocksmith-forge/blocksmith-forge-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/blocksmith-forge/blocksmith-forge-Frontend/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/coverage-86.29%25-brightgreen)](coverage/index.html)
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

Current statement coverage: **86.29%** (measured 2026-12-05). Coverage is not an audit claim.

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

- Add the live AMM transaction builder and submission flow
- Replace demo token balances with wallet trust-line balances
- Add live personal LP positions
- Add quote simulation and route display
- Add Playwright browser tests

## Documentation

- [Architecture](ARCHITECTURE.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [API reference](docs/API.md)
- [Changelog](CHANGELOG.md)
- [Audit](AUDIT.md)

## License

MIT. See [LICENSE](LICENSE).
