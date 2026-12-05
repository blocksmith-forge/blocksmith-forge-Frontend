# Security

## Supported scope

This repository covers the Next.js frontend and its Freighter/API integration. Smart-contract, backend, and wallet-extension implementations are outside this repository and must be reviewed separately.

## Threat model

Relevant risks include malicious API responses, unvalidated transaction amounts, phishing UI, supply-chain dependencies, XSS, unsafe environment configuration, and misleading financial values. The frontend must use HTTPS, pin dependencies, verify API origins, and never request or persist secret keys.

## Current limitations

- AMM transaction construction and submission are not implemented.
- Token balances and LP positions are not live.
- Pool API responses currently have no runtime schema validation.
- The Next.js dependency audit reports a dependency advisory that requires a major Next.js upgrade to resolve; upgrading is deferred until compatibility is verified.
- Deployed testnet contract addresses are unknown.

## Reporting

Do not open a public issue for a suspected security vulnerability. Send a report to `security@blocksmith-forge.com` with affected files, reproduction steps, impact, and suggested remediation.

If that address is unavailable, open a private security report through GitHub Security Advisories for this repository.

We aim to acknowledge reports within five business days and coordinate a fix and disclosure where possible.
