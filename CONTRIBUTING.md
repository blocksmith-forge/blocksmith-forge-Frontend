# Contributing

## Setup

```bash
git clone https://github.com/blocksmith-forge/blocksmith-forge-Frontend.git
cd blocksmith-forge-Frontend
cp .env.local.example .env.local
npm ci
npm run dev
```

## Development checks

Run all checks before opening a pull request:

```bash
npm run lint
npm run typecheck
npm run test
npm run coverage
npm run build
```

## Pull requests

- Keep changes small and focused.
- Do not silently change wallet or transaction behavior.
- Add or update tests for behavior changes.
- Do not commit secrets, private keys, local environment files, build output, or coverage artifacts.
- Document new environment variables and public integration status.
- Use conventional commit messages.
