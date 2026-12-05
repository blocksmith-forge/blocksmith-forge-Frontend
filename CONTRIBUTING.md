# Contributing

## Setup

```bash
git clone https://github.com/blocksmith-forge/blocksmith-forge-Frontend.git
cd blocksmith-forge-Frontend
cp .env.example .env.local
npm ci
npm run dev
```

## Development checks

Run all checks before opening a pull request:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run coverage
npm run build
npm audit
```

## Pull requests

- Keep changes small and focused.
- Do not silently change wallet or transaction behavior.
- Add or update tests for behavior changes.
- Do not commit secrets, private keys, local environment files, build output, or coverage artifacts.
- Document new environment variables and public integration status.
- Use conventional commit messages.
- Do not enable AMM signing until the contract client, simulation, slippage bounds, and transaction lifecycle are implemented and reviewed.

## Branch protection recommendations

For `main`, require the CI workflow to pass before merging and require at least one approving review. Dismiss stale approvals when new commits are pushed, require branches to be up to date, and restrict force pushes/deletions.
