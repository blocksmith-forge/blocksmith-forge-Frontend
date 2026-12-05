# Architecture

## Runtime

The application is a Next.js App Router project using React 18, TypeScript, and Tailwind CSS.

```mermaid
flowchart TD
  Config[src/lib/config.ts] --> Page[src/app/page.tsx]
  Config --> Wallet[src/lib/freighter.ts]
  Config --> API[src/lib/api.ts]
  Page --> Wallet
  Page --> API
  Page --> Validation[src/lib/validation.ts]
  Wallet --> SDK["@stellar/freighter-api"]
  SDK --> Browser[Freighter extension]
  API --> Backend[Blocksmith-forge REST API]
  Backend --> Stellar[Stellar / AMM services]
  Page -. transaction integration not implemented .-> Contract[TODO: reviewed AMM client]
```

## Main modules

- `src/app/page.tsx`: client-side interface state and pool dashboard
- `src/lib/freighter.ts`: wallet detection, permissions, signing, network configuration
- `src/lib/api.ts`: typed REST API request helpers and error handling
- `src/lib/config.ts`: validation for public API URL, Stellar network, and optional contract ID
- `src/lib/validation.ts`: UI amount and token-pair validation
- `src/app/layout.tsx`: document metadata and global layout

## State and data flow

1. The page validates public configuration, loads pool statistics, and inspects wallet state.
2. Wallet connection and signing verify Freighter's selected network against public configuration.
3. Pool data is fetched with `AbortSignal` cancellation.
4. API responses are validated for expected shapes before use; UI actions validate local inputs.
5. Until a contract client and simulation flow exist, actions stop before signing or submission and display an integration notice.

## Trust boundaries

- Browser state and localStorage are not trusted for authorization.
- Public keys are user identities, not secrets.
- Pool API responses are shape-validated by the frontend, but that does not prove their values are accurate or authoritative.
- Freighter must sign all future transactions; private keys must not enter this application.

## Deployment

The build is static/dynamic Next.js output deployed behind HTTPS. API and network values are public build/runtime environment values and must not contain secrets.
