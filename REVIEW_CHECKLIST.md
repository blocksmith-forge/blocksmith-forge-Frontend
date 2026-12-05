# Review Checklist

## Contract logic changes

- None. This checkout is the frontend repository and contains no Soroban contract source.

## Contract-only checks not applicable here

- `cargo fmt`, Clippy, workspace tests, wasm build, and `cargo llvm-cov`.
- AMM rounding, slippage/deadline, minimum-liquidity, admin/pause, TTL, event, and invariant changes.
- Soroban instruction/ledger benchmarks and testnet contract deployment/interaction scripts.
- `cargo audit` and `cargo deny`.

## Frontend refactors and verification changes

- Created branch `improvements-round-2`.
- Added LF line-ending attributes.
- Updated direct PostCSS and Vitest/coverage packages. Next.js 15 still pins a vulnerable nested PostCSS; the limitation and audit threshold are documented in `SECURITY.md`.
- Kept tests, coverage report artifact generation, and build checks in CI.
- Removed the fixed coverage badge/percentage from README; coverage is now reported by each CI artifact.

## Documentation and repository changes

- Reframed `AUDIT.md` as an internal review, not an audit.
- Added a threat model with mitigation and existing test references.
- Added known limitations, release entry draft, roadmap milestones, and branch-protection recommendations.
- Added suggested repository topics: `soroban`, `stellar`, `amm`, `defi`, `rust` (contract topics are suggestions only; this repository itself is frontend).
- Added TODOs for security contact, deployed IDs/hashes, demo URL, and maintainer confirmation.

## Completed

- Completed a frontend internal review in `AUDIT.md`.
- Pinned the application dependency versions and committed `package-lock.json`.
- Replaced bespoke Freighter window access with the installed Freighter SDK.
- Added validated, cancelled API requests and typed API errors.
- Removed success-like behavior from unimplemented swap/liquidity actions.
- Added positive-number and same-token validation.
- Added loading, error, wallet, and integration-status feedback.
- Removed hard-coded pool/position presentation where live data is unavailable.
- Added 34 passing unit/component tests.
- Coverage is generated per CI run; no static number is claimed.
- Added lint, typecheck, test, coverage, build, and audit CI.
- Added Makefile, environment example, README, architecture, security, contributing, changelog, API reference, license, code of conduct, and GitHub templates.

## Verification

- `npm run lint`: pass
- `npm run typecheck`: pass
- `npm run test`: pass
- `npm run coverage`: pass
- `npm run build`: pass
- `npm audit --omit=dev --audit-level=critical`: exit 0; output still reports 1 high and 1 moderate finding in Next.js 15's nested PostCSS dependency.
- `npm audit --json`: reports 16 findings in the full dependency tree (11 moderate, 2 high, 3 critical), largely in development dependencies; full audit exits non-zero.
- Secret-pattern search across current files and reachable Git history: no matches for Stellar seeds, PEM private-key headers, common GitHub tokens, or AWS access-key patterns. This is not a comprehensive secret scanner.
- Tracked and working-tree files inspected for line endings: LF.

## Manual input still required

- [ ] Verify and add a deployed testnet API URL.
- [ ] Add deployed testnet AMM and token contract addresses.
- [ ] Add a verified demo URL.
- [ ] Provide team and maintainer contact details.
- [ ] Confirm a monitored security disclosure address and code-of-conduct contact.
- [ ] Implement and review the actual Soroban AMM transaction lifecycle.
- [ ] Decide whether to upgrade Next.js to a compatible patched major version to remove its nested PostCSS advisory.
- [ ] Review remaining development-tool advisories and decide whether major toolchain upgrades are appropriate.
- [ ] Decide whether the frontend package version should align with the draft v0.1.0 changelog entry; current package version remains 1.0.0.
- [ ] Configure Vercel or the production host and required environment variables.
- [ ] Add the suggested repository topics in GitHub settings.
