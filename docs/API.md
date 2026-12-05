# Frontend API Reference

## REST API client

`loadPublicConfig()` validates `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STELLAR_NETWORK`,
and the optional `NEXT_PUBLIC_AMM_CONTRACT_ID`. Only `testnet` and `public`
network settings are accepted. API JSON is validated at runtime before being
returned to the application.

### `getAllPools(signal?)`

Returns `{ pools, count }` from `GET /api/pools`.

### `getPool(poolId, signal?)`

Returns one shape-validated pool from `GET /api/pools/{poolId}`.

### `getVolumeMetrics(poolId, signal?)`

Returns shape-validated pool volume metrics from `GET /api/pools/{poolId}/volume`.

### `getTotalVolume24h(signal?)`

Returns `{ totalVolume24h, timestamp }` from `GET /api/volume/24h`.

### `getPoolReserves(poolId, signal?)`

Returns `{ reserveA, reserveB, lastUpdated }` after runtime shape validation.

### `recordSwap(poolId, amountIn, amountOut)`

Posts `POST /api/swaps/record` with a JSON body.

This helper validates positive numbers but does not itself prove the transaction occurred on-chain.

### `updatePoolMetrics(poolId, updates)`

Posts `POST /api/pools/{poolId}/update`.

## Freighter helpers

- `inspectWallet()`: reports not-installed, disconnected, wrong-network, connected, or error state against the configured network
- `connectWallet()`: requests permission, verifies the selected network, and returns the public key; throws `WalletError` with a typed code on known failures
- `getPublicKey()`: returns the SDK public key; rejects if Freighter is unavailable or the SDK request fails
- `signTransaction(xdr, network?)`: verifies the configured network and delegates XDR signing to Freighter
- `signAuthEntry(entryXdr)`: verifies the configured network and delegates signing to Freighter
- `disconnectWallet()`: clears application-local connection presentation state only; it does not revoke the extension's permission

The low-level signing helpers are not used by the UI. No transaction builder,
simulation, fee estimate, slippage protection, contract error mapping, or
submission lifecycle is implemented in this repository. Do not treat signing
helpers as a complete transaction integration.
