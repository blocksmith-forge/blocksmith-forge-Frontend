# Frontend Internal Review

Review date: 2026-12-05

This is an internal frontend review, not an independent security audit. It covers the source, tests, configuration, CI, and documentation in this checkout. No Soroban contract or backend source is present.

## Stack and architecture

- Next.js 15 App Router, React 18, TypeScript, Tailwind CSS.
- `src/app/page.tsx` provides the client-rendered swap/liquidity dashboard and pool statistics.
- `src/lib/config.ts` validates public API, Stellar network, and optional contract configuration.
- `src/lib/freighter.ts` wraps the Freighter API, checks its selected network, and exposes wallet status/signing helpers.
- `src/lib/api.ts` contains REST helpers with runtime response-shape validation.
- `src/lib/validation.ts` handles local amount and token-pair validation.
- Vitest, Testing Library, ESLint, Prettier, and GitHub Actions provide tests and CI.

```mermaid
flowchart LR
  Browser --> Config[Validated public configuration]
  Config --> UI[Next.js App Router]
  UI --> Wallet[Freighter API]
  Wallet --> Extension[Freighter extension]
  UI --> API[Pool REST API]
  API -. deployed system absent from this repository .-> AMM[Soroban AMM]
  UI -. transaction client absent .-> Client[TODO: reviewed AMM client]
```

## Findings ranked by severity

### High - release/product readiness

1. **No contract transaction client or simulation flow**
   - Swap/add/remove handlers validate basic form input, then state that no transaction was submitted.
   - There is no quote, simulation, fee estimate, slippage bound, minimum received amount, contract error mapping, or pending/confirmed transaction state.
   - Low-level Freighter signing helpers exist but are not used by the UI. They do not replace transaction construction or simulation.
   - This is an explicit integration blocker, not a transaction-success bug. Do not present this frontend as a functioning DEX until the contract interface and transaction lifecycle are supplied and reviewed.

### Medium - correctness and security

2. **API trust and value semantics are not established**

   - API response shapes are validated at runtime before use.
   - This does not establish that the API is authoritative, correct, or that aggregate values share a unit. The 24-hour figure is labeled API-reported without an assumed currency; cross-pool liquidity and LP supply are not summed.
   - API deployment, authentication requirements, authoritative units, and freshness guarantees remain TODO.

3. **Wallet errors and network states depend on Freighter availability**

   - Connection and signing compare Freighter's reported passphrase with the selected public network.
   - A missing extension, denied permission, mismatched network, or generic SDK failure is surfaced, but this uses mocked SDK tests; real-extension behavior has not been browser-tested.
   - Local storage is presentation state only and does not authorize actions.

4. **Form validation cannot enforce contract rules**
   - Local checks cover positive finite amounts and distinct token symbols.
   - Asset precision, balances, reserves, deadlines, slippage, minimum amounts, and contract rounding cannot be validated without the actual contract/API rules.

### Medium - UX and accessibility

5. **Browser-level accessibility and responsive behavior are unverified**

   - Form labels are associated with controls, the action selector exposes pressed state, focus indicators are provided, and status messages use live regions.
   - Existing component tests use jsdom mocks. There is no Playwright flow, real/mock contract client, browser screen-reader check, or recorded Lighthouse run.

6. **Unavailable actions remain visible**
   - The interface labels itself as a demo and disables quote output rather than presenting fabricated prices or balances.
   - Swap and liquidity buttons remain available to validate inputs and explain that no transaction is submitted. Product owners should confirm whether these controls should remain visible in a public demo.

### Low - maintainability and performance

7. **External font build dependency**

   - `next/font/google` requires fetching Google Fonts during build; a transient network retry was observed in a prior local build.

8. **Dependency advisories remain**
   - `npm audit` has documented findings, including Next 15's nested PostCSS advisory. CI uses a critical-only production threshold. See `SECURITY.md`.

## Existing test coverage

- Unit tests cover configuration parsing, amount validation, token-pair validation, and key formatting.
- API tests cover URL handling, runtime rejection of malformed response shapes, HTTP status errors, and selected request validation.
- Wallet tests cover permission, connection, wrong-network rejection, signing configuration, and local state through SDK mocks.
- Page tests cover rendering, wallet failures, demo-only output, and selected validation paths.
- Tests do not exercise a contract client, transaction simulation, full swap/liquidity lifecycle, real extension, browser accessibility, or responsive layout.

## Scope boundary

No contract ID, ABI/client, authoritative rounding rule, error-code list, deployment address, or transaction endpoint is present. These values and behaviors must remain TODO until the contract/backend maintainers provide them. No transaction behavior should be fabricated in this frontend.
