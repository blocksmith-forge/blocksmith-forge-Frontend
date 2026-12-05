# Frontend API Reference

## REST API client

The base URL is `NEXT_PUBLIC_API_URL`.

### `getAllPools(signal?)`

Returns `{ pools, count }` from `GET /api/pools`.

### `getPool(poolId, signal?)`

Returns one pool from `GET /api/pools/{poolId}`.

### `getVolumeMetrics(poolId, signal?)`

Returns pool volume metrics from `GET /api/pools/{poolId}/volume`.

### `getTotalVolume24h(signal?)`

Returns `{ totalVolume24h, timestamp }` from `GET /api/volume/24h`.

### `getPoolReserves(poolId, signal?)`

Returns `{ reserveA, reserveB, lastUpdated }`.

### `recordSwap(poolId, amountIn, amountOut)`

Posts `POST /api/swaps/record` with a JSON body.

This helper validates positive numbers but does not itself prove the transaction occurred on-chain.

### `updatePoolMetrics(poolId, updates)`

Posts `POST /api/pools/{poolId}/update`.

## Freighter helpers

- `connectWallet()`: requests permission and returns the public key
- `getPublicKey()`: returns the public key or an empty string on lookup failure
- `signTransaction(xdr, network)`: signs XDR for testnet or public network
- `signAuthEntry(entryXdr)`: signs an authentication entry
- `disconnectWallet()`: clears application local state only

Freighter itself remains responsible for key custody and transaction approval.
