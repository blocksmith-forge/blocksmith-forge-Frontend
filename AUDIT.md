# Frontend Internal Review

Review date: 2026-12-05

This is an internal repository review, not an independent security audit or assurance report.

## Scope and purpose

This review covers the files in the Blocksmith-forge Frontend repository: its Next.js 15 App Router UI, Freighter adapter, pool API client, tests, configuration, CI, and documentation. No Soroban contract or backend source exists in this checkout, so no claim is made about on-chain correctness, access control, upgradeability, or backend security.

The application is a wallet-aware Stellar DEX interface prototype. It displays pool statistics from a configured REST API and provides swap/liquidity form surfaces. It does not currently build, sign, or submit AMM transactions.

## Architecture

```mermaid
flowchart LR
  Browser --> Next[Next.js App Router]
  Next --> Wallet[Freighter SDK]
  Wallet --> Extension[Freighter extension]
  Next --> API[Pool REST API]
  API -. deployed system not included .-> AMM[Stellar AMM]
```

- `src/app/page.tsx`: interface state, wallet display, pool metrics, and form validation.
- `src/lib/freighter.ts`: Freighter permission, key lookup, signing, network settings, and local UI state.
- `src/lib/api.ts`: pool and volume REST requests with typed interfaces and HTTP/JSON error handling.
- `src/lib/validation.ts`: positive amount, distinct-token, and public-key display helpers.
- `src/app/layout.tsx`: root layout and metadata.

## Findings, ranked by severity

### High

1. **AMM actions are not transaction flows**
   - Swap/add/remove currently validate form state and report that transaction execution is unavailable.
   - This is safer than simulating success, but means the application must not be presented as a production DEX until the transaction flow is implemented and reviewed.

2. **Known dependency advisories**
   - `npm audit` reports a high PostCSS advisory through Next.js 15's pinned nested PostCSS version. The direct PostCSS dependency has been updated, but this does not patch Next's nested copy.
   - The complete development dependency tree also reports advisories. CI exposes the production audit output and fails on critical-level production findings; it does not claim a clean full dependency audit.
   - Upgrading Next.js to a patched major version is deferred pending compatibility review.

### Medium

3. **No runtime API schema validation**
   - JSON is parsed into TypeScript interfaces, which do not validate API data at runtime.
   - Invalid field types can still reach calculations and render paths.

4. **No live balances or personal liquidity positions**
   - Token choices are demonstration values; balance text is labeled `Demo`.
   - Personal LP position is reported unavailable rather than shown as fabricated data.

5. **No end-to-end browser or real-extension tests**
   - Unit/component tests cover core helper and representative UI behavior.
   - Real Freighter browser behavior, production network selection, mobile layouts, and a complete on-chain transaction lifecycle are not verified.

6. **Security reporting contact is unconfirmed**
   - `SECURITY.md` correctly marks the monitored disclosure address as TODO pending maintainer confirmation.

### Low

7. **Operational deployment values remain unknown**
   - API URL, contract IDs, transaction hashes, production/demo URL, and maintainer contacts require owner input.

## Existing tests

The current test suite contains 34 tests across:

- `src/lib/validation.test.ts`: positive finite amounts, distinct token pairs, and public-key display.
- `src/lib/api.test.ts`: URL handling, successful requests, HTTP failures, and mutation input validation.
- `src/lib/freighter.test.ts`: connection permission, key handling, signing network, and local UI state.
- `src/app/page.test.tsx`: rendered pool data and representative swap/liquidity input paths.

These are frontend tests; they are not contract invariant, fuzz, ledger, or integration tests.

## Follow-up before production

1. Obtain the backend response schema and add runtime validation.
2. Implement the contract-compatible quote, deadline/slippage, signing, and submission flow.
3. Upgrade the framework to a patched compatible release and re-run the full checks.
4. Add browser tests with Freighter test doubles and a testnet end-to-end environment.
5. Confirm deployment endpoints, contract IDs, transaction hashes, disclosure contacts, and demo URL.
