# Frontend Audit

Audit date: 2026-12-05

## Remediation status

The following items were addressed during the production-readiness pass:

- Replaced the bespoke wallet window API with `@stellar/freighter-api`.
- Removed fake transaction success alerts and added explicit integration notices.
- Added API abort/error handling and input validation.
- Replaced hard-coded position presentation with unavailable/live-status states.
- Added 34 passing tests and 86.29% statement coverage.
- Added lint/typecheck scripts, CI, lockfile tracking, documentation, license, and templates.

AMM transaction execution, live wallet balances, runtime API response schemas, deployed addresses, and a major Next.js dependency upgrade remain manual follow-up items.

## Scope

This audit covers the complete Next.js frontend currently present in this repository:

- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/lib/api.ts`
- `src/lib/freighter.ts`
- project configuration and package scripts

No smart contracts are present in this repository. This document therefore assesses the frontend integration surface and not on-chain code.

## Project Summary

Blocksmith-forge Frontend is a Next.js 15 App Router application for a Stellar-based decentralized exchange interface. It provides a swap/liquidity UI, a custom Freighter wallet adapter, and API functions for pool statistics and pool data.

The current implementation is a prototype: several balances and positions are hard-coded, pool actions display alerts instead of constructing or submitting transactions, and backend API calls are limited to read endpoints plus a few unused mutation helpers.

## Architecture

```mermaid
flowchart LR
  U[Browser user] --> UI[Next.js App Router UI]
  UI --> FW[Freighter wallet adapter]
  FW --> W[Freighter browser extension]
  UI --> API[Backend REST API]
  API --> AMM[Blocksmith-forge AMM / Stellar network]
```

- `src/app/page.tsx` owns UI state and fetches dashboard metrics.
- `src/lib/freighter.ts` wraps browser wallet access.
- `src/lib/api.ts` wraps REST API requests.
- `src/app/layout.tsx` supplies metadata and the root document.
- Tailwind CSS supplies styling.

## Findings

### Critical

1. **Transaction actions are non-functional**
   - Location: `src/app/page.tsx`
   - Swap, add-liquidity, and remove-liquidity handlers only display alerts.
   - They do not construct transactions, validate balances/slippage, invoke the wallet, or submit signed transactions.
   - User-facing calls therefore misleadingly imply that an action succeeded.

### High

2. **Hard-coded financial values can cause incorrect decisions**
   - Token balances, LP position, pool statistics fallbacks, and derived output values are static or manually entered.
   - A user may act on inaccurate balances or positions.

3. **API base URL is unsafe for local/prototype fallback**
   - Location: `src/lib/api.ts`
   - `NEXT_PUBLIC_API_URL` defaults to `http://localhost:3000`, while Next.js also commonly serves on port 3000.
   - Relative API assumptions are not validated and mixed HTTP/HTTPS deployment can fail.

4. **No automated tests**
   - There are no unit, integration, or browser tests.
   - Wallet, API, validation, and user-flow behavior are unverified.

5. **Wallet integration is bespoke and may not match installed SDK**
   - `@stellar/freighter-api` is a dependency, but the application declares its own window API and does not use the SDK.
   - There is no shared network selection, permission lifecycle, or disconnect behavior.

### Medium

6. **Lint command is broken**
   - `npm run lint` invokes deprecated `next lint`, which exits to an interactive configuration prompt and is unsuitable for CI.

7. **Missing API response validation**
   - API helpers trust `response.json()` without runtime validation or typed error details.
   - Malformed or unexpected backend responses can produce undefined UI behavior.

8. **No request cancellation or loading/error state**
   - Pool metrics have no loading/error UI and no protection against stale or abandoned requests.
   - UI fetch failures are only logged to the console.

9. **No input constraints**
   - Numeric inputs allow negative values and scientific notation; no same-token, balance, precision, or slippage validation exists.

10. **Accessibility gaps**
    - Interactive controls lack complete labels and accessible status/error announcements.
    - Footer links use placeholder `href="#"`.
    - Native notifications use blocking `alert()`.

11. **Responsive/visual behavior is not covered**
    - No component tests or browser screenshots are present.

12. **Production metadata and security headers are incomplete**
    - No explicit robots/Open Graph metadata, CSP, security headers, or deployment hardening is configured.
    - `next.config.js` contains an unrecognized `swcMinify` option.

13. **Dependency lockfile is not tracked**
    - `package-lock.json` is ignored and not in git history.
    - Reproducible installs and dependency review are weakened.

14. **Version documentation is inconsistent**
    - README says Next.js 14, package.json and the lock-based install use Next.js 15.

### Low

15. **Documentation gaps**
    - No architecture, security, contributing, API reference, changelog, code of conduct, or issue/PR templates.
    - Deployed addresses and team/demo details are unknown.

16. **Repository hygiene gaps**
    - No LICENSE despite package and README declaring MIT.
    - No CI workflow.
    - No Makefile or `.nvmrc`.
    - Generated `next-env.d.ts` is untracked; build state and coverage directories are ignored but package-lock ignore is too broad.

17. **Minor code quality issues**
    - Several unused imports/APIs.
    - No centralized UI error mechanism.
    - Footer year is hard-coded.
    - API and wallet modules lack consistent runtime configuration and errors.

## Missing Tests

- Wallet detection, permission, connection, and signing tests.
- API URL construction and HTTP success/failure tests.
- Malformed response tests.
- Swap/liquidity input validation tests.
- Same-token selection tests.
- Loading, stale-response, and fetch-failure tests.
- Full wallet → quote → confirmation → submission user flow.
- Responsive browser tests.

## Documentation Gaps

- Correct stack and compatibility matrix.
- Backend/API contract and environment setup.
- Transaction lifecycle and on-chain integration status.
- Threat model and responsible disclosure.
- Deployment instructions with required domains and secrets.
- Test coverage and CI badge/status.
- Known limitations, roadmap, and team information.

## Severity Summary

| Severity | Count |
| --- | ---: |
| Critical | 1 |
| High | 4 |
| Medium | 8 |
| Low | 4 |
