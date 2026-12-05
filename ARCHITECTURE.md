# Architecture

## Runtime

The application is a Next.js App Router project using React 18, TypeScript, and Tailwind CSS.

```mermaid
flowchart TD
  Page[src/app/page.tsx] --> Wallet[src/lib/freighter.ts]
  Page --> API[src/lib/api.ts]
  Page --> Validation[src/lib/validation.ts]
  Wallet --> SDK["@stellar/freighter-api"]
  SDK --> Browser[Freighter extension]
  API --> Backend[Blocksmith-forge REST API]
  Backend --> Stellar[Stellar / AMM services]
```

## Main modules

- `src/app/page.tsx`: client-side interface state and pool dashboard
- `src/lib/freighter.ts`: wallet detection, permissions, signing, network configuration
- `src/lib/api.ts`: typed REST API request helpers and error handling
- `src/lib/validation.ts`: UI amount and token-pair validation
- `src/app/layout.tsx`: document metadata and global layout

## State and data flow

1. The page loads pool statistics and checks for a public key.
2. Wallet state is checked in-browser through the Freighter SDK.
3. Pool data is fetched with `AbortSignal` cancellation.
4. UI actions validate local inputs.
5. Until an AMM transaction builder exists, actions stop before submission and display an integration notice.

## Trust boundaries

- Browser state and localStorage are not trusted for authorization.
- Public keys are user identities, not secrets.
- Pool API responses should be treated as untrusted and validated by the backend contract.
- Freighter must sign all future transactions; private keys must not enter this application.

## Deployment

The build is static/dynamic Next.js output deployed behind HTTPS. API and network values are public build/runtime environment values and must not contain secrets.
