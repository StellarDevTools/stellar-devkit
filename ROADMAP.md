# Roadmap

This is an engineering backlog, not a delivery guarantee. The [public issue backlog](docs/CONTRIBUTOR_BACKLOG.md) is authoritative.

## Available now

- Web app, CLI, MCP server and GitHub Action built on shared packages.
- Inspection: XDR, accounts, RPC health, contracts (WASM identity, Stellar Asset Contract detection, TTL), transactions, events with pagination.
- Read-only simulation in the web app, CLI and MCP.
- Project Doctor for Soroban manifests and layout, and a shared error registry.

## Next

1. Publish the CLI to npm and tag releases, after verifying packed tarballs install in a clean project.
2. Contract specification extraction from WASM.
3. Storage key and TTL inspection.
4. Transaction metadata v4 and fee-bump inner results.
5. Workspace-aware Project Doctor.
6. Browser end-to-end tests and optional live-network smoke tests.

## Later

A VS Code extension, richer contract diagnostics, and security or performance recommendations. These need separate designs. Signing and transaction submission are out of scope by design.
