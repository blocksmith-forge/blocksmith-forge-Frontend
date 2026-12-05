# Security

## Supported scope

This repository covers the Next.js frontend and its Freighter/API integration. Smart-contract, backend, and wallet-extension implementations are outside this repository and must be reviewed separately.

## Threat model

| Asset                        | Threat                                                            | Mitigation                                                                                                                                                          | Test coverage                                                                                           |
| ---------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Wallet signing authority     | Unexpected transaction signing or wrong network                   | Signing is delegated to Freighter; the selected network is checked against validated public configuration before signing. Signing helpers are not called by the UI. | `src/lib/freighter.test.ts` covers network mismatch and configured-network signing                      |
| User-entered amounts         | Zero, negative, non-finite, or same-token swap inputs             | Positive finite amount and distinct-token validation before action                                                                                                  | `src/lib/validation.test.ts`; `src/app/page.test.tsx`                                                   |
| Pool API data                | HTTP errors, malformed JSON, untrusted response shape             | HTTP failures and invalid JSON are surfaced; runtime validators reject unexpected response shapes                                                                   | `src/lib/api.test.ts` covers malformed data and HTTP failures                                           |
| Public user key              | Incorrect local connection state                                  | Wallet key queried from Freighter; local storage is presentation state only; selected network is verified before connection                                         | `src/lib/freighter.test.ts` covers connection, network mismatch, and local state lifecycle              |
| Public runtime configuration | Malformed URL, unsupported network, or accidental URL credentials | One public configuration parser validates URL protocol, network selection, and optional contract ID before API/wallet use                                           | `src/lib/config.test.ts` covers invalid and valid configuration values                                  |
| Dependency chain             | Vulnerable or compromised packages                                | Exact dependency pins, lockfile, Dependabot, CI production dependency audit; known Next 15/PostCSS finding remains visible pending framework upgrade                | CI runs `npm audit --omit=dev --audit-level=critical`; full audit currently reports additional findings |
| Deployment configuration     | Secret exposure through public environment variables              | `.env*` ignored; only public non-secret config uses `NEXT_PUBLIC_*`                                                                                                 | Manual review; automated secret scanning is TODO                                                        |

The test list describes the specific behavior tested; it does not establish a full security review or audit.

## Current limitations

- AMM transaction construction and submission are not implemented.
- Simulation, fees, minimum received amounts, slippage bounds, contract error mapping, and transaction confirmation states are not implemented. Do not enable signing from UI code until these are integrated with the actual contract.
- Token balances and LP positions are not live.
- API response shape validation does not establish that the API is authoritative, correct, or denominated in a particular unit.
- `npm audit` currently reports 16 findings across the dependency tree (11 moderate, 2 high, 3 critical). The critical findings affect the pinned Vitest/Tinypool toolchain; fixing them requires a major Vitest upgrade. The production-only audit reports 1 high and 1 moderate finding in Next.js 15's nested PostCSS dependency; the available fix requires a major Next.js upgrade. `npm audit fix --dry-run` found no compatible non-major remediation. CI keeps the production audit visible with a critical-only failure threshold. These are documented unresolved findings, not a clean-audit claim; reassess and update the toolchain before production release.
- Deployed testnet contract addresses are unknown.
- Contract upgradeability and administrator control cannot be determined because no contract source is present.

## Reporting

Do not open a public issue for a suspected security vulnerability. Private reporting contact: **TODO — maintainer to confirm a monitored security address**. Include affected files, reproduction steps, impact, and suggested remediation.

If that address is unavailable, open a private security report through GitHub Security Advisories for this repository.

Until a monitored contact is confirmed, use GitHub's private security reporting feature if enabled for this repository. A response-time commitment is TODO.
