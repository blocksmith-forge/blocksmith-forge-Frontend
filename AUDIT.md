# Frontend Internal Review

Review date: 2026-12-05

This is an internal frontend review, not an independent security audit. It covers the source, tests, configuration, CI, and documentation in this checkout. No Soroban contract or backend source is present.

## Stack and architecture

- Next.js 15 App Router, React 18, TypeScript, Tailwind CSS.
- `src/app/page.tsx` is a client-rendered swap/liquidity dashboard.
- `src/lib/freighter.ts` wraps the Freighter API for public-key lookup and signing.
- `src/lib/api.ts` contains REST helpers for pools and volume metrics.
- `src/lib/validation.ts` handles local amount and token-pair validation.
- Vitest, Testing Library, ESLint, and GitHub Actions provide tests and CI.

```mermaid
flowchart LR
  Browser --> UI[Next.js App Router]
  UI --> Wallet[Freighter API]
  Wallet --> Extension[Freighter extension]
  UI --> API[Pool REST API]
  API -. deployed system absent from this repository .-> AMM[Soroban AMM]
```

## Findings ranked by severity

### High — release/product readiness

1. **No contract transaction client or simulation flow**
   - Swap/add/remove handlers validate basic form input, then state that no transaction was submitted.
   - There is no simulation, fee estimate, slippage bound, minimum received amount, contract error mapping, or pending/confirmed transaction state.
   - This is an explicit limitation, not a transaction-success bug: do not present this frontend as a functioning DEX until the contract interface and transaction lifecycle are supplied and reviewed.

2. **Wallet network is not checked against app configuration**
   - The app checks permission and retrieves a public key, but it does not inspect Freighter's selected network.
   - `signTransaction` accepts an arbitrary caller-supplied network with a testnet default.
   - Wrong-network, not-installed, rejected, and disconnected states are not reliably distinguished in the UI.

### Medium — correctness and security

3. **API responses are not runtime-validated**
   - `response.json()` is cast directly to TypeScript interfaces.
   - Invalid field types can reach numeric reductions and rendering.

4. **API configuration failures are masked**
   - `getApiUrl()` is called inside the fetch `try` block; an invalid/missing URL is caught and reported as a network failure.
   - The sample network and contract-ID environment variables are not consumed by a central configuration module.

5. **Displayed slippage is unused**
   - Slippage buttons update UI state only; no quote, `min_received`, or contract call uses the selected value.
   - The user-entered output amount is not a trusted quote.

6. **Connection lookup suppresses errors**
   - `getPublicKey()` converts SDK failures to an empty string, obscuring extension errors and preventing actionable state.
   - Local storage is used for presentation only, which is appropriate, but there is no disconnect control in the UI.

7. **Client-side form checks are incomplete**
   - Swap validation requires positive amounts and distinct symbols only.
   - Liquidity inputs lack native `min`/`step` attributes, and LP removal duplicates parsing logic.
   - No balance, asset precision, reserve, deadline, or contract rounding checks are possible without live data and contract rules.

### Medium — UX and accessibility

8. **Form labels are not programmatically associated**
   - Several `label` elements have no `htmlFor`/matching input `id`; inputs rely on placeholder text.

9. **Focus and tab semantics are incomplete**
   - Selects and inputs remove outlines without a replacement focus ring.
   - The Swap/Liquidity controls do not expose selected state or tab-panel relationships.

10. **Empty and failure states are incomplete**
    - An empty pool list is rendered as zero values rather than an explicit empty state.
    - One failed stats request suppresses all combined data because the requests use `Promise.all`.
    - Wallet status is not consistently announced to assistive technology.

11. **No browser-level or Lighthouse verification**
    - Existing component tests use jsdom mocks.
    - There is no Playwright E2E setup, real/mock contract client, or recorded Lighthouse run.

### Low — maintainability and performance

12. **No Prettier configuration or check**
    - ESLint and TypeScript checks exist, but formatting is inconsistent across existing source files.

13. **TypeScript strict mode can be stronger**
    - `strict` is enabled, but indexed access and optional property checks are not additionally strict.
    - No explicit `any` types were found in the application source during this review.

14. **External font build dependency**
    - `next/font/google` requires fetching Google Fonts during build; a transient network retry was observed in the previous local build.

15. **Dependency advisories remain**
    - `npm audit` has documented findings, including Next 15's nested PostCSS advisory; CI uses a critical-only production threshold. See `SECURITY.md`.

## Existing test coverage

- Unit tests cover simple validation and key formatting.
- API tests cover URL handling, successful JSON, HTTP status errors, and selected request validation.
- Wallet tests cover permission, connection, signing, and local state through SDK mocks.
- Page tests cover rendering and a few validation/connection paths.
- Tests do not exercise a contract client, transaction simulation, full swap/liquidity lifecycle, real extension, browser accessibility, or responsive layout.

## Scope boundary

No contract ID, ABI/client, authoritative rounding rule, error-code list, deployment address, or transaction endpoint is present. These values and behaviors must remain TODO until the contract/backend maintainers provide them. No transaction behavior should be fabricated in this frontend.
