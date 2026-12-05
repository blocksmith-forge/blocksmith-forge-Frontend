# Review Checklist

## Completed

- Audited the frontend source and configuration in `AUDIT.md`.
- Pinned the application dependency versions and committed `package-lock.json`.
- Replaced bespoke Freighter window access with the installed Freighter SDK.
- Added validated, cancelled API requests and typed API errors.
- Removed success-like behavior from unimplemented swap/liquidity actions.
- Added positive-number and same-token validation.
- Added loading, error, wallet, and integration-status feedback.
- Removed hard-coded pool/position presentation where live data is unavailable.
- Added 34 passing unit/component tests.
- Measured statement coverage at 86.29%.
- Added lint, typecheck, test, coverage, build, and audit CI.
- Added Makefile, environment example, README, architecture, security, contributing, changelog, API reference, license, code of conduct, and GitHub templates.

## Verification

- `npm run lint`: pass
- `npm run typecheck`: pass
- `npm run test`: pass
- `npm run coverage`: pass
- `npm run build`: pass
- `npm audit --omit=dev --audit-level=critical`: needs final run in local environment

## Manual input still required

- [ ] Verify and add a deployed testnet API URL.
- [ ] Add deployed testnet AMM and token contract addresses.
- [ ] Add a verified demo URL.
- [ ] Provide team and maintainer contact details.
- [ ] Replace `security@blocksmith-forge.com` and `conduct@blocksmith-forge.com` if those addresses are not maintained.
- [ ] Implement and review the actual Soroban AMM transaction lifecycle.
- [ ] Decide whether to upgrade Next.js major versions to resolve the PostCSS advisory.
- [ ] Configure Vercel or the production host and required environment variables.
