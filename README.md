# Stellar DevKit

Read-only inspection and diagnostics for Stellar and Soroban. Paste a transaction hash, XDR blob or contract error and find out what happened, without a wallet, keys or sign-up.

[![CI](https://github.com/StellarDevTools/stellar-devkit/actions/workflows/ci.yml/badge.svg)](https://github.com/StellarDevTools/stellar-devkit/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[Live web app](https://stellar-devkit-eta.vercel.app) | [CLI reference](docs/CLI.md) | [API](docs/API.md) | [Architecture](docs/ARCHITECTURE.md) | [Roadmap](ROADMAP.md)

![Stellar DevKit tools page](docs/images/tools.png)

## The problem

When a Soroban transaction fails you usually get `Error(Auth, InvalidAction)` or a base64 blob. Working out what it means means jumping between the Stellar docs, Stellar Lab, an explorer and `stellar-cli`. Stellar DevKit puts the common lookups in one place and runs the same code from four interfaces:

| Interface | Use it for |
| --- | --- |
| Web app | Quick lookups in the browser |
| CLI (`stellar-dev`) | Scripts, terminals and CI |
| MCP server | Letting Claude, Cursor and other assistants query Stellar |
| GitHub Action | Running Project Doctor on every pull request |

It never signs or submits a transaction and never asks for a secret key.

### How it relates to existing tools

`stellar-cli` and Stellar Lab build, sign and deploy. Stellar DevKit does none of that. It only reads, decodes and explains, and it adds a Project Doctor, an MCP server and a GitHub Action. Use `stellar-cli` to deploy and sign, then DevKit to understand what happened.

## Tools

| Tool | What it does | Web | CLI | MCP |
| --- | --- | :---: | :---: | :---: |
| Error Explainer | Maps host, storage, budget, auth, transaction and RPC errors to causes and fixes | yes | yes | yes |
| XDR Decoder | Decodes transaction envelopes into operations, fee, memo and signatures | yes | yes | yes |
| Transaction Inspector | Status, result codes, operations, contract events and a failure explanation | yes | yes | yes |
| Contract Inspector | WASM hash and size, instance modification and TTL ledgers, Stellar Asset Contract detection | yes | yes | yes |
| Event Viewer | Contract events with decoded topics and values, filtered by contract and ledger, with pagination | yes | yes | yes |
| Account Inspector | Balances, signers, thresholds and flags from Horizon | yes | yes | yes |
| RPC Health | Reachability, latest ledger and response time | yes | yes | yes |
| Simulation | Read-only `invokeHostFunction` simulation with fees, resources, auth and events | no | yes | yes |
| Project Doctor | Checks Cargo manifests, contract layout and local toolchain | no | yes | files only |

## Quickstart

Requires Node.js 22 and pnpm 8.15 (via Corepack). The packages are not published to npm yet, so run from source.

```bash
git clone https://github.com/StellarDevTools/stellar-devkit.git
cd stellar-devkit
corepack enable
corepack prepare pnpm@8.15.0 --activate
pnpm install --frozen-lockfile
pnpm build

# CLI
node packages/cli/dist/stellar-dev.mjs --help

# Web app on http://localhost:3000
pnpm --filter @stellar-devkit/web dev
```

On Windows PowerShell with script execution disabled, use `pnpm.cmd`.

### Example: explain an error

```console
$ stellar-dev explain "Error(Storage, MissingValue)"

[STORAGE_MISSING_VALUE] Storage Entry Not Found

Explanation:
  The contract attempted to read a storage entry that does not exist.

Possible Causes:
 1. Reading a key that was never written
 2. Key was deleted
 3. Incorrect storage key

Recommendations:
 1. Check if the key exists before reading
 2. Initialize storage values in the contract constructor
 3. Verify the storage key is correct
```

### Example: inspect a contract

```console
$ stellar-dev contract CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC --network testnet --json
{
  "success": true,
  "network": "testnet",
  "details": {
    "exists": true,
    "executable": "stellar_asset",
    "lastModifiedLedger": 6455384,
    "liveUntilLedger": 9564414
  }
}
```

That ID is the native XLM Stellar Asset Contract on testnet. Contracts deployed from WASM also return `wasmInfo` with the SHA-256 hash and size. Ledger numbers change over time. Output is trimmed for readability.

### More commands

```bash
stellar-dev xdr decode "$TRANSACTION_XDR" --network testnet
stellar-dev rpc health --network testnet
stellar-dev events --start-ledger 12345 --contract-id "$CONTRACT_ID" --json
stellar-dev simulate "$TRANSACTION_XDR" --network testnet --json
stellar-dev doctor ./contracts/hello --no-check-tools --json
```

In a source checkout, replace `stellar-dev` with `node packages/cli/dist/stellar-dev.mjs`. Use public identifiers and XDR only. XDR and RPC responses can contain application data, so review them before sharing.

## Integrations

- **MCP server**: [`integrations/mcp`](integrations/mcp) exposes the inspection tools to MCP clients over stdio. Executable probes are disabled.
- **GitHub Action**: [`integrations/github-action`](integrations/github-action) runs Project Doctor and annotates pull requests. CI uses it on [`examples/doctor-contract`](examples/doctor-contract).
- **VS Code**: [`integrations/vscode`](integrations/vscode) is a foundation only, not a published extension.

## How it is built

A pnpm and Turborepo monorepo:

- `packages/stellar`: network, RPC, XDR and error helpers
- `packages/core`: remote inspection and simulation
- `packages/diagnostics`: local Project Doctor and the error registry
- `packages/cli`, `apps/web`, `integrations/*`: thin interfaces over the packages above

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Tests use mocks and local fixtures, so CI needs no live network and no keys. The web app has component and validation tests, the CLI has command tests, and core covers every inspector.

## Limitations

- Mainnet has no default public RPC. Pass your provider URL (`--rpc-url`, or `--endpoint` for health checks). Account Inspector uses Horizon, which has a public mainnet endpoint.
- Contract function specifications and arbitrary storage enumeration are not implemented. The modification ledger is not the deployment ledger.
- Transaction metadata newer than v3 is preserved as XDR with a warning. Fee-bump inner result analysis is incomplete.
- Project Doctor does not compile contracts, run tests, resolve every workspace dependency inheritance case or audit contract security.
- Error matching is advisory. Custom contract errors such as `Error(Contract, #3)` are defined by the contract.
- RPC event and transaction history depends on the provider's retention window.
- No rate limiter, no browser end-to-end suite, and no npm release yet.
- Some dependency advisories remain open and are documented in [docs/DEPENDENCY_AUDIT.md](docs/DEPENDENCY_AUDIT.md). None involve handling secrets, because DevKit never does.

## Contributing

Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [open backlog](docs/CONTRIBUTOR_BACKLOG.md). See also the [diagnostic guide](docs/DIAGNOSTICS.md), [error registry guide](docs/ERROR_REGISTRY.md) and [deployment guide](docs/DEPLOYMENT.md).

Report vulnerabilities privately using [SECURITY.md](SECURITY.md). Contributions are licensed under [Apache 2.0](LICENSE). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).
