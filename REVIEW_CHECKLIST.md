# Review Checklist

## Contract logic changes

- None. This checkout contains the frontend only; no Soroban contract source or contract client is available.
- AMM rounding, slippage/deadline enforcement, minimum liquidity, admin/pause, storage/TTL, events, and contract invariants were not changed or claimed.

## Frontend behavior and correctness changes

- Centralized and validated the public API URL, Stellar network, and optional AMM contract ID in `src/lib/config.ts`.
- Added runtime response-shape validation for pool, volume, reserve, and API mutation responses. Configuration errors are no longer reported as network failures.
- Added Freighter detection, permission/network status, network verification at connection and before signing, and explicit local-only disconnect behavior.
- Kept low-level signing helpers separate from the UI; there is still no contract transaction builder, simulation, fee/slippage/minimum-received handling, or submission lifecycle.
- Removed editable quote output, demo balances, unused slippage controls, and cross-pool liquidity/supply sums. Added clear demo, unverified-unit, empty, partial-data, and error states.
- Added associated form labels, focus indicators, accessible action pressed state, and wallet/status live regions.
- Strengthened TypeScript with unchecked-index, exact-optional, and unused-code checks.

## Refactors, tests, and CI

- Added pinned Prettier, repository formatting configuration, and a CI format check.
- Added config parsing, malformed API payload, wallet network, and component-state test coverage.
- Added `.env.example` with public-only values; no secret values are required by the client.
- Preserved the existing CI audit threshold and documented the outstanding advisory details in `SECURITY.md`.

## Documentation and repository changes

- Updated `README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `docs/API.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, and this checklist.
- Reframed `AUDIT.md` as an internal review, not an audit.
- Kept deployed frontend/contract IDs, transaction hashes, screenshot, demo URL, and monitored security contact as TODO.
- Added suggested repository topics: `soroban`, `stellar`, `amm`, `defi`, `rust`. These are suggestions; the repository itself is a frontend.
- Branch protection recommendations remain in `CONTRIBUTING.md`.

## Verification

- `npm run check`: pass (Prettier, ESLint, TypeScript, unit/component tests, production build).
- `npm run test`: 53 tests passed across 5 files.
- `npm run coverage`: pass; local V8 result: 83.15% statements/lines, 82.11% branches, 81.35% functions. This is a local run, not a CI result; no fixed coverage number is claimed in the README.
- `npm audit --omit=dev --audit-level=critical`: exit 0 at the configured threshold; audit output still reports 1 high and 1 moderate finding in Next.js 15's nested PostCSS.
- Full `npm audit`: 16 findings (11 moderate, 2 high, 3 critical), mostly in development dependencies. Available fixes require major upgrades to Vitest, Next.js, and ESLint; `npm audit fix --dry-run` found no compatible non-major remediation. No clean-audit claim is made.
- Secret-pattern scan of the current tree and reachable Git history found no matches for Stellar seeds, PEM private-key headers, common GitHub tokens, AWS access keys, or the checked Stripe key pattern. No local `.env`/`.env.local` files were found. This targeted scan is not a comprehensive secret scanner.
- Playwright end-to-end and Lighthouse/browser accessibility runs were not completed. No transaction client exists, and the current tests use mocked wallet/API behavior.

## Manual input and remaining work

- [ ] Provide the actual AMM client/ABI, API contract, error codes, asset precision, rounding rules, and authoritative units before implementing transaction simulation or swap/liquidity signing.
- [ ] Implement and review quote, simulation, fee, slippage/minimum-received, deadline, pending/failure/confirmation behavior against that interface.
- [ ] Verify Freighter behavior in a real browser, including rejected permission and network-switch paths.
- [ ] Add a Playwright flow using the agreed testnet or a faithful transaction-client mock, then run browser accessibility and Lighthouse checks.
- [ ] Provide the deployed API URL, frontend demo URL, testnet contract IDs, and transaction hashes.
- [ ] Add a current application screenshot/GIF after browser review.
- [ ] Confirm a monitored security disclosure address and code-of-conduct contact.
- [ ] Decide whether to take the major dependency upgrades needed to resolve current full-audit findings; run compatibility tests afterward.
- [ ] Decide whether package version `1.0.0` should align with the unreleased `v0.1.0` changelog draft.
- [ ] Add the suggested repository topics and configure `main` branch protection with passing CI and one approving review.

## Branch and publication

- Working branch: `review-readiness`.
- Changes are local and have not been pushed.
